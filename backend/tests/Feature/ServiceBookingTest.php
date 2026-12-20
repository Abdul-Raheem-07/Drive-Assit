<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\ProviderProfile;
use App\Models\Service;
use App\Models\ServiceCategory;
use App\Models\User;
use Database\Seeders\ServiceCatalogSeeder;
use Illuminate\Support\Facades\Artisan;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ServiceBookingTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_service_directory_filters_inactive_services_and_lists_categories(): void
    {
        $fixture = $this->createProviderFixture();
        Service::query()->create([
            'id' => 'inactive-service',
            'service_category_id' => $fixture['category']->id,
            'name' => 'Inactive Service',
            'description' => 'Not publicly listed.',
            'base_price' => 1000,
            'duration_minutes' => 60,
            'duration_label' => '1 hour',
            'is_active' => false,
        ]);

        $this->getJson('/api/services?category=repair')
            ->assertOk()
            ->assertJsonPath('data.0.id', 'brake-repair')
            ->assertJsonMissing(['id' => 'inactive-service']);

        $this->getJson('/api/service-categories')
            ->assertOk()
            ->assertJsonPath('data.0.id', 'repair');
    }

    public function test_admin_can_approve_provider_and_cancel_booking_and_service_admin_data_is_complete(): void
    {
        $fixture = $this->createProviderFixture('approved', 'approved-garage');
        $pending = $this->createProviderFixture('pending', 'pending-garage');
        $customer = User::factory()->create();
        Sanctum::actingAs($customer);
        $reference = $this->postJson('/api/bookings', $this->bookingPayload($fixture))
            ->assertCreated()
            ->json('data.reference');

        $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);
        Sanctum::actingAs($admin);
        $this->getJson('/api/admin/services')
            ->assertOk()
            ->assertJsonPath('data.0.base_price', 5000)
            ->assertJsonPath('data.0.is_active', true);

        $this->patchJson('/api/admin/providers/'.$pending['provider']->slug.'/approval', ['status' => 'approved'])
            ->assertOk()
            ->assertJsonPath('data.approval_status', 'approved');
        $this->patchJson('/api/admin/bookings/'.$reference, [
            'status' => Booking::STATUS_CANCELLED,
            'cancellation_reason' => 'Cancelled by administrator.',
        ])->assertOk()->assertJsonPath('data.status', Booking::STATUS_CANCELLED);
    }

    public function test_public_provider_directory_only_exposes_approved_active_profiles(): void
    {
        $fixture = $this->createProviderFixture();
        $pending = $this->createProviderFixture('pending', 'pending-garage');
        $suspended = $this->createProviderFixture('approved', 'inactive-garage', false);

        $this->getJson('/api/providers')
            ->assertOk()
            ->assertJsonFragment(['id' => $fixture['provider']->slug])
            ->assertJsonMissing(['id' => $pending['provider']->slug])
            ->assertJsonMissing(['id' => $suspended['provider']->slug]);

        $this->getJson('/api/providers/pending-garage')->assertNotFound();
    }

    public function test_provider_directory_filters_by_every_linked_service_category(): void
    {
        $fixture = $this->createProviderFixture();
        $batteryCategory = ServiceCategory::query()->updateOrCreate(
            ['id' => 'battery-electrical'],
            ['name' => 'Battery & Electrical', 'is_active' => true, 'is_demo' => false],
        );
        $batteryService = Service::query()->create([
            'id' => 'battery-check',
            'service_category_id' => $batteryCategory->id,
            'name' => 'Battery Check',
            'description' => 'Battery health check.',
            'base_price' => 1500,
            'duration_minutes' => 45,
            'duration_label' => '45 minutes',
            'is_active' => true,
        ]);
        $fixture['provider']->services()->attach($batteryService->id, [
            'price' => 1600,
            'duration_minutes' => 45,
            'is_active' => true,
        ]);

        $this->getJson('/api/providers?category=battery-electrical')
            ->assertOk()
            ->assertJsonPath('data.0.id', $fixture['provider']->slug)
            ->assertJsonFragment(['id' => 'battery-electrical', 'name' => 'Battery & Electrical'])
            ->assertJsonFragment(['category_id' => 'battery-electrical'])
            ->assertJsonFragment(['category_id' => 'repair']);
    }

    public function test_seeded_demo_providers_cover_active_services_without_overwriting_moderation(): void
    {
        Artisan::call('db:seed', ['--class' => ServiceCatalogSeeder::class]);

        foreach (Service::query()->where('is_active', true)->get() as $service) {
            $this->assertTrue(
                ProviderProfile::query()
                    ->where('approval_status', 'approved')
                    ->where('is_active', true)
                    ->whereHas('services', fn ($query) => $query
                        ->where('services.id', $service->id)
                        ->where('provider_services.is_active', true))
                    ->exists(),
                "No approved active sample provider is linked to {$service->id}.",
            );
        }

        $profile = ProviderProfile::query()->where('slug', 'demo-roadside-support')->firstOrFail();
        $profile->update(['approval_status' => 'pending', 'is_active' => false]);
        Artisan::call('db:seed', ['--class' => ServiceCatalogSeeder::class]);

        $this->assertDatabaseHas('provider_profiles', [
            'id' => $profile->id,
            'approval_status' => 'pending',
            'is_active' => false,
        ]);
    }

    public function test_customer_can_book_an_available_slot_and_receives_immutable_snapshots(): void
    {
        $fixture = $this->createProviderFixture();
        $customer = User::factory()->create(['name' => 'Customer One', 'phone' => '+92 300 1234567']);
        Sanctum::actingAs($customer);

        $response = $this->postJson('/api/bookings', $this->bookingPayload($fixture));

        $response->assertCreated()
            ->assertJsonPath('data.status', Booking::STATUS_PENDING)
            ->assertJsonPath('data.service.name', 'Brake Repair')
            ->assertJsonPath('data.provider.name', 'Northside Garage')
            ->assertJsonPath('data.customer.name', 'Customer One')
            ->assertJsonPath('data.price', 5200)
            ->assertJsonPath('data.date', $fixture['date'])
            ->assertJsonPath('data.time', '10:00')
            ->assertJsonPath('data.timezone', 'Asia/Karachi');

        $this->assertDatabaseHas('bookings', [
            'customer_id' => $customer->id,
            'provider_profile_id' => $fixture['provider']->id,
            'service_name_snapshot' => 'Brake Repair',
            'price_snapshot' => '5200.00',
            'status' => Booking::STATUS_PENDING,
        ]);
    }

    public function test_guest_and_non_customer_cannot_create_bookings(): void
    {
        $fixture = $this->createProviderFixture();
        $payload = $this->bookingPayload($fixture);

        $this->postJson('/api/bookings', $payload)->assertUnauthorized();

        Sanctum::actingAs($fixture['user']);
        $this->postJson('/api/bookings', $payload)->assertForbidden();
    }

    public function test_booking_rejects_unassigned_provider_and_unavailable_slot(): void
    {
        $fixture = $this->createProviderFixture();
        $other = $this->createProviderFixture('approved', 'other-garage');
        $other['provider']->services()->detach($fixture['service']->id);
        $customer = User::factory()->create();
        Sanctum::actingAs($customer);

        $this->postJson('/api/bookings', array_merge($this->bookingPayload($fixture), [
            'provider_id' => $other['provider']->slug,
        ]))->assertUnprocessable()->assertJsonValidationErrors('time');

        $this->postJson('/api/bookings', array_merge($this->bookingPayload($fixture), [
            'time' => '18:30',
        ]))->assertUnprocessable()->assertJsonValidationErrors('time');
    }

    public function test_pending_booking_reserves_overlapping_slot_and_customer_history_is_isolated(): void
    {
        $fixture = $this->createProviderFixture();
        $customer = User::factory()->create();
        $otherCustomer = User::factory()->create();
        Sanctum::actingAs($customer);

        $created = $this->postJson('/api/bookings', $this->bookingPayload($fixture))->assertCreated();
        $reference = $created->json('data.reference');

        $this->postJson('/api/bookings', $this->bookingPayload($fixture))
            ->assertUnprocessable()
            ->assertJsonValidationErrors('time');

        $this->getJson('/api/bookings')->assertOk()->assertJsonPath('data.0.reference', $reference);
        $this->getJson('/api/bookings/'.$reference)->assertOk();

        Sanctum::actingAs($otherCustomer);
        $this->getJson('/api/bookings')->assertOk()->assertJsonCount(0, 'data');
        $this->getJson('/api/bookings/'.$reference)->assertNotFound();
    }

    public function test_customer_can_cancel_only_their_own_pending_booking(): void
    {
        $fixture = $this->createProviderFixture();
        $customer = User::factory()->create();
        Sanctum::actingAs($customer);
        $created = $this->postJson('/api/bookings', $this->bookingPayload($fixture))->assertCreated();
        $reference = $created->json('data.reference');

        $this->patchJson('/api/bookings/'.$reference.'/cancel', ['reason' => 'Plans changed'])
            ->assertOk()
            ->assertJsonPath('data.status', Booking::STATUS_CANCELLED)
            ->assertJsonPath('data.cancellation_reason', 'Plans changed');

        $another = $this->postJson('/api/bookings', $this->bookingPayload($fixture))->assertCreated();
        $anotherReference = $another->json('data.reference');
        Sanctum::actingAs($fixture['user']);
        $this->patchJson('/api/bookings/'.$anotherReference.'/cancel')->assertForbidden();
    }

    public function test_provider_can_decide_pending_booking_and_only_make_valid_status_transitions(): void
    {
        $fixture = $this->createProviderFixture();
        $customer = User::factory()->create();
        Sanctum::actingAs($customer);
        $created = $this->postJson('/api/bookings', $this->bookingPayload($fixture))->assertCreated();
        $reference = $created->json('data.reference');

        Sanctum::actingAs($fixture['user']);
        $this->patchJson('/api/provider/bookings/'.$reference.'/decision', ['decision' => 'accept'])
            ->assertOk()
            ->assertJsonPath('data.status', Booking::STATUS_ACCEPTED);

        $this->patchJson('/api/provider/bookings/'.$reference.'/status', ['status' => Booking::STATUS_COMPLETED])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('status');

        $this->patchJson('/api/provider/bookings/'.$reference.'/status', ['status' => Booking::STATUS_IN_PROGRESS])
            ->assertOk()
            ->assertJsonPath('data.status', Booking::STATUS_IN_PROGRESS);

        $this->patchJson('/api/provider/bookings/'.$reference.'/status', ['status' => Booking::STATUS_COMPLETED])
            ->assertOk()
            ->assertJsonPath('data.status', Booking::STATUS_COMPLETED);
    }

    public function test_provider_cannot_access_another_provider_booking_and_pending_provider_is_restricted(): void
    {
        $fixture = $this->createProviderFixture();
        $other = $this->createProviderFixture('approved', 'other-garage');
        $pending = $this->createProviderFixture('pending', 'pending-garage');
        $customer = User::factory()->create();
        Sanctum::actingAs($customer);
        $created = $this->postJson('/api/bookings', $this->bookingPayload($fixture))->assertCreated();
        $reference = $created->json('data.reference');

        Sanctum::actingAs($other['user']);
        $this->getJson('/api/provider/bookings/'.$reference)->assertNotFound();

        Sanctum::actingAs($pending['user']);
        $this->putJson('/api/provider/availability/weekly', [
            'weekly_slots' => [['weekday' => $pending['weekday'], 'start_time' => '10:00']],
        ])->assertForbidden();
        $this->patchJson('/api/provider/bookings/'.$reference.'/decision', ['decision' => 'accept'])->assertForbidden();
    }

    public function test_provider_can_update_weekly_slots_and_block_a_future_period(): void
    {
        $fixture = $this->createProviderFixture();
        Sanctum::actingAs($fixture['user']);

        $this->putJson('/api/provider/availability/weekly', [
            'weekly_slots' => [
                ['weekday' => $fixture['weekday'], 'start_time' => '10:00'],
                ['weekday' => $fixture['weekday'], 'start_time' => '14:00'],
            ],
        ])->assertOk()->assertJsonCount(2, 'data.weekly_slots');

        $this->postJson('/api/provider/availability/blocks', [
            'date' => $fixture['date'],
            'all_day' => false,
            'start_time' => '09:30',
            'end_time' => '10:30',
            'reason' => 'Unavailable',
        ])->assertCreated();

        $this->getJson('/api/provider/availability')
            ->assertOk()
            ->assertJsonFragment(['starts_at' => $fixture['date'].'T09:30:00+05:00']);

        $this->getJson('/api/providers/'.$fixture['provider']->slug.'/availability?date='.$fixture['date'].'&service_id='.$fixture['service']->id)
            ->assertOk()
            ->assertJsonMissing(['time' => '10:00'])
            ->assertJsonFragment(['time' => '14:00']);

        $this->putJson('/api/provider/availability/weekly', ['weekly_slots' => []])
            ->assertOk()
            ->assertJsonCount(0, 'data.weekly_slots');
    }

    public function test_provider_cannot_block_a_period_reserved_by_a_booking(): void
    {
        $fixture = $this->createProviderFixture();
        $customer = User::factory()->create();
        Sanctum::actingAs($customer);
        $this->postJson('/api/bookings', $this->bookingPayload($fixture))->assertCreated();

        Sanctum::actingAs($fixture['user']);
        $this->postJson('/api/provider/availability/blocks', [
            'date' => $fixture['date'],
            'all_day' => false,
            'start_time' => '09:30',
            'end_time' => '10:30',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors('date');
    }

    public function test_provider_can_manage_own_profile_and_service_pricing(): void
    {
        $fixture = $this->createProviderFixture();
        Sanctum::actingAs($fixture['user']);

        $this->getJson('/api/provider/dashboard')
            ->assertOk()
            ->assertJsonPath('data.provider.id', $fixture['provider']->slug)
            ->assertJsonPath('data.provider.approval_status', 'approved');

        $this->patchJson('/api/provider/profile', [
            'business_name' => 'Northside Auto Care',
            'city' => 'Karachi',
        ])->assertOk()
            ->assertJsonPath('data.name', 'Northside Auto Care')
            ->assertJsonPath('data.location', 'Karachi');

        $this->putJson('/api/provider/services', [
            'services' => [[
                'id' => $fixture['service']->id,
                'price' => 6500,
                'duration_minutes' => 75,
            ]],
        ])->assertOk()
            ->assertJsonPath('data.assigned.0.id', $fixture['service']->id)
            ->assertJsonPath('data.assigned.0.price', 6500)
            ->assertJsonPath('data.assigned.0.duration_minutes', 75);

        $this->assertDatabaseHas('provider_profiles', [
            'id' => $fixture['provider']->id,
            'business_name' => 'Northside Auto Care',
            'city' => 'Karachi',
        ]);
    }

    public function test_public_availability_does_not_expose_pending_provider_slots(): void
    {
        $fixture = $this->createProviderFixture('pending');

        $this->getJson('/api/providers/'.$fixture['provider']->slug.'/availability?date='.$fixture['date'].'&service_id='.$fixture['service']->id)
            ->assertNotFound();
    }

    private function createProviderFixture(
        string $approvalStatus = 'approved',
        string $slug = 'northside-garage',
        bool $active = true,
    ): array {
        $category = ServiceCategory::query()->updateOrCreate(
            ['id' => 'repair'],
            [
                'name' => 'Repair & Maintenance',
                'is_active' => true,
                'is_demo' => false,
            ],
        );

        $service = Service::query()->updateOrCreate(
            ['id' => 'brake-repair'],
            [
                'service_category_id' => $category->id,
                'name' => 'Brake Repair',
                'description' => 'Brake inspection and repair.',
                'base_price' => 5000,
                'duration_minutes' => 60,
                'duration_label' => '1 hour',
                'features' => ['Inspection'],
                'is_active' => true,
                'is_demo' => false,
            ],
        );

        $user = User::factory()->create([
            'role' => User::ROLE_PROVIDER,
            'name' => 'Northside Garage',
        ]);
        if (ProviderProfile::query()->where('slug', $slug)->exists()) {
            $slug .= '-'.$user->id;
        }

        $provider = $user->providerProfile()->create([
            'slug' => $slug,
            'business_name' => 'Northside Garage',
            'service_category' => 'repair',
            'description' => 'Automotive repair.',
            'address' => '123 Garage Road',
            'city' => 'Lahore',
            'approval_status' => $approvalStatus,
            'is_active' => $active,
            'is_demo' => false,
        ]);
        $provider->services()->attach($service->id, [
            'price' => 5200,
            'duration_minutes' => 60,
            'is_active' => true,
        ]);

        $date = CarbonImmutable::now('Asia/Karachi')->addDays(7)->format('Y-m-d');
        $weekday = CarbonImmutable::createFromFormat('!Y-m-d', $date, 'Asia/Karachi')->dayOfWeekIso;
        $provider->availabilitySlots()->create([
            'weekday' => $weekday,
            'start_time' => '10:00',
            'is_active' => true,
        ]);

        return compact('category', 'service', 'user', 'provider', 'date', 'weekday');
    }

    private function bookingPayload(array $fixture): array
    {
        return [
            'service_id' => $fixture['service']->id,
            'provider_id' => $fixture['provider']->slug,
            'date' => $fixture['date'],
            'time' => '10:00',
            'vehicle_make' => 'Toyota',
            'vehicle_model' => 'Corolla',
            'vehicle_registration' => 'ABC-123',
            'address' => '45 Example Street, Lahore',
            'instructions' => 'Please call on arrival.',
        ];
    }
}
