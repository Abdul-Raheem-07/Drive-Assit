<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\Review;
use App\Models\User;
use App\Notifications\DriveAssistNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CommerceTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;
    private User $customer;
    private ProductCategory $category;
    private Product $product;

    protected function setUp(): void
    {
        parent::setUp();
        $this->admin = User::factory()->create(['role' => User::ROLE_ADMIN]);
        $this->customer = User::factory()->create(['role' => User::ROLE_CUSTOMER]);
        $this->category = ProductCategory::query()->create([
            'id' => 'brakes',
            'slug' => 'brakes',
            'name' => 'Brake System',
            'is_active' => true,
        ]);
        $this->product = Product::query()->create([
            'id' => 'brake-pad-set',
            'slug' => 'brake-pad-set',
            'category_id' => $this->category->id,
            'name' => 'Brake Pad Set',
            'brand' => 'RoadSure',
            'sku' => 'BRK-100',
            'description' => 'Sample brake pads.',
            'price' => 100,
            'stock' => 5,
            'image_url' => 'https://example.test/brakes.jpg',
            'specifications' => ['fitment' => 'Front'],
            'is_active' => true,
        ]);
    }

    public function test_public_product_filters_and_admin_product_category_mutations_are_authorized(): void
    {
        $this->getJson('/api/products?category=brakes&min_price=50&max_price=150')
            ->assertOk()
            ->assertJsonPath('data.0.id', 'brake-pad-set')
            ->assertJsonPath('data.0.category', 'Brake System');

        Sanctum::actingAs($this->customer);
        $this->postJson('/api/admin/products', [])->assertForbidden();

        Sanctum::actingAs($this->admin);
        $created = $this->postJson('/api/admin/products', [
            'name' => 'Oil Filter',
            'category_id' => $this->category->id,
            'description' => 'Replacement filter.',
            'price' => 45.50,
            'stock' => 3,
        ])->assertCreated()->assertJsonPath('data.price', 45.5);
        $id = $created->json('data.id');

        $this->putJson('/api/admin/products/'.$id, [
            'name' => 'Oil Filter Updated',
            'category_id' => $this->category->id,
            'description' => 'Updated filter.',
            'price' => 50,
            'stock' => 4,
        ])->assertOk()->assertJsonPath('data.stock', 4);

        $this->deleteJson('/api/admin/categories/'.$this->category->id)
            ->assertOk()
            ->assertJsonPath('data.is_active', false);
        $this->assertDatabaseHas('products', ['id' => 'brake-pad-set']);
    }

    public function test_cart_is_customer_scoped_and_checkout_uses_server_prices_and_idempotency(): void
    {
        Sanctum::actingAs($this->customer);
        $this->postJson('/api/cart/items', ['product_id' => $this->product->id, 'quantity' => 2])
            ->assertCreated()
            ->assertJsonPath('data.subtotal', '200.00');

        $other = User::factory()->create(['role' => User::ROLE_CUSTOMER]);
        Sanctum::actingAs($other);
        $this->getJson('/api/cart')->assertOk()->assertJsonPath('data.items', []);

        Sanctum::actingAs($this->customer);
        $payload = [
            'customer_name' => 'Cart Owner',
            'customer_email' => $this->customer->email,
            'customer_phone' => '+92 300 1112233',
            'delivery_address' => '1 Example Road',
            'delivery_city' => 'Lahore',
            'payment_method' => 'cod',
            'idempotency_key' => 'checkout-attempt-1',
            'total' => 0,
            'items' => [],
        ];
        $order = $this->postJson('/api/orders', $payload)
            ->assertCreated()
            ->assertJsonPath('data.subtotal', 200)
            ->assertJsonPath('data.total', 550)
            ->assertJsonPath('data.items.0.unit_price', 100)
            ->json('data.reference');

        $this->postJson('/api/orders', $payload)
            ->assertOk()
            ->assertJsonPath('data.reference', $order);
        $this->assertDatabaseHas('products', ['id' => $this->product->id, 'stock' => 3]);
        $this->getJson('/api/cart')->assertOk()->assertJsonPath('data.items', []);
        $this->assertDatabaseHas('orders', ['reference' => $order, 'user_id' => $this->customer->id]);
    }

    public function test_checkout_failure_preserves_cart_and_stock_and_customer_order_scope(): void
    {
        Sanctum::actingAs($this->customer);
        $this->postJson('/api/cart/items', ['product_id' => $this->product->id, 'quantity' => 2])->assertCreated();
        $this->product->update(['stock' => 1]);

        $this->postJson('/api/orders', $this->checkoutPayload('checkout-fail'))
            ->assertUnprocessable()
            ->assertJsonValidationErrors('quantity');
        $this->assertDatabaseCount('orders', 0);
        $this->getJson('/api/cart')->assertOk()->assertJsonCount(1, 'data.items');

        $other = User::factory()->create(['role' => User::ROLE_CUSTOMER]);
        Sanctum::actingAs($other);
        $this->getJson('/api/orders')->assertOk()->assertJsonCount(0, 'data');
    }

    public function test_order_status_transitions_and_customer_cancellation_restore_stock(): void
    {
        Sanctum::actingAs($this->customer);
        $this->postJson('/api/cart/items', ['product_id' => $this->product->id, 'quantity' => 2])->assertCreated();
        $reference = $this->postJson('/api/orders', $this->checkoutPayload('checkout-cancel'))
            ->assertCreated()->json('data.reference');
        Sanctum::actingAs($this->admin);

        $this->patchJson('/api/admin/orders/'.$reference.'/status', ['status' => Order::STATUS_SHIPPED])
            ->assertUnprocessable();
        $this->patchJson('/api/admin/orders/'.$reference.'/status', ['status' => Order::STATUS_CONFIRMED])->assertOk();

        Sanctum::actingAs($this->customer);
        $this->patchJson('/api/orders/'.$reference.'/cancel')
            ->assertOk()->assertJsonPath('data.status', Order::STATUS_CANCELLED);
        $this->assertDatabaseHas('products', ['id' => $this->product->id, 'stock' => 5]);
    }

    public function test_only_eligible_delivered_orders_can_be_reviewed_and_hidden_reviews_are_not_public(): void
    {
        Sanctum::actingAs($this->customer);
        $this->postJson('/api/reviews', [
            'product_id' => $this->product->id,
            'rating' => 5,
            'body' => 'Helpful sample item.',
        ])->assertUnprocessable();

        $this->postJson('/api/cart/items', ['product_id' => $this->product->id, 'quantity' => 1])->assertCreated();
        $reference = $this->postJson('/api/orders', $this->checkoutPayload('checkout-review'))
            ->assertCreated()->json('data.reference');
        Sanctum::actingAs($this->admin);
        foreach ([Order::STATUS_CONFIRMED, Order::STATUS_PROCESSING, Order::STATUS_SHIPPED, Order::STATUS_DELIVERED] as $status) {
            $this->patchJson('/api/admin/orders/'.$reference.'/status', ['status' => $status])->assertOk();
        }

        Sanctum::actingAs($this->customer);
        $review = $this->postJson('/api/reviews', [
            'product_id' => $this->product->id,
            'rating' => 5,
            'body' => 'Helpful sample item.',
        ])->assertCreated()->assertJsonPath('data.status', Review::STATUS_PENDING)->json('data.id');
        $this->postJson('/api/reviews', [
            'product_id' => $this->product->id,
            'rating' => 4,
            'body' => 'Second review attempt.',
        ])->assertUnprocessable();

        Sanctum::actingAs($this->admin);
        $this->patchJson('/api/admin/reviews/'.$review.'/status', ['status' => Review::STATUS_HIDDEN])->assertOk();
        $this->getJson('/api/products/'.$this->product->id.'/reviews')
            ->assertOk()->assertJsonCount(0, 'data')->assertJsonPath('meta.reviews_count', 0);
    }

    public function test_notifications_are_private_and_can_be_marked_read(): void
    {
        $this->customer->notify(new DriveAssistNotification('test.event', 'Test', 'Private notification.'));
        $notificationId = $this->customer->notifications()->firstOrFail()->id;
        Sanctum::actingAs($this->customer);
        $this->getJson('/api/notifications/unread-count')->assertOk()->assertJsonPath('data.count', 1);
        $this->patchJson('/api/notifications/'.$notificationId.'/read')->assertOk()
            ->assertJsonPath('data.is_read', true);
        $other = User::factory()->create(['role' => User::ROLE_CUSTOMER]);
        Sanctum::actingAs($other);
        $this->patchJson('/api/notifications/'.$notificationId.'/read')->assertNotFound();
    }

    public function test_admin_can_update_user_account_and_persist_admin_settings_without_role_changes(): void
    {
        Sanctum::actingAs($this->customer);
        $this->patchJson('/api/admin/users/'.$this->customer->id, [
            'name' => 'Updated Customer',
            'email' => 'updated-customer@example.test',
            'phone' => '+92 300 5550101',
            'is_active' => true,
        ])->assertForbidden();

        Sanctum::actingAs($this->admin);
        $this->patchJson('/api/admin/users/'.$this->customer->id, [
            'name' => 'Updated Customer',
            'email' => 'updated-customer@example.test',
            'phone' => '+92 300 5550101',
            'is_active' => true,
        ])->assertOk()->assertJsonPath('data.role', User::ROLE_CUSTOMER);

        $this->putJson('/api/admin/settings', [
            'name' => 'Drive Assist Admin',
            'email' => $this->admin->email,
            'notifications' => [
                'newUsers' => false,
                'newBookings' => true,
                'lowStock' => true,
            ],
        ])->assertOk()->assertJsonPath('data.notifications.newUsers', false)
            ->assertJsonPath('data.notifications.lowStock', true);

        $this->assertDatabaseHas('users', [
            'id' => $this->customer->id,
            'name' => 'Updated Customer',
            'role' => User::ROLE_CUSTOMER,
        ]);
    }

    private function checkoutPayload(string $idempotencyKey): array
    {
        return [
            'customer_name' => 'Cart Owner',
            'customer_email' => $this->customer->email,
            'customer_phone' => '+92 300 1112233',
            'delivery_address' => '1 Example Road',
            'delivery_city' => 'Lahore',
            'payment_method' => 'cod',
            'idempotency_key' => $idempotencyKey,
        ];
    }
}
