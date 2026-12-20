<?php

namespace App\Services;

use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use App\Notifications\DriveAssistNotification;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class OrderWorkflowService
{
    public function __construct(private readonly CartService $carts) {}

    public function checkout(User $user, array $attributes): array
    {
        return DB::transaction(function () use ($user, $attributes): array {
            $cart = $this->carts->lockedCart($user);
            $existing = Order::query()
                ->where('user_id', $user->id)
                ->where('idempotency_key', $attributes['idempotency_key'])
                ->lockForUpdate()
                ->first();

            if ($existing) {
                return ['order' => $existing->load('items'), 'replayed' => true];
            }

            $cartItems = $cart->items()->orderBy('product_id')->get();
            if ($cartItems->isEmpty()) {
                throw ValidationException::withMessages([
                    'cart' => ['Your cart is empty. Add available products before checkout.'],
                ]);
            }

            $subtotalCents = 0;
            $lines = [];
            foreach ($cartItems as $cartItem) {
                $product = Product::query()->whereKey($cartItem->product_id)->lockForUpdate()->firstOrFail();
                $category = $product->category()->lockForUpdate()->firstOrFail();
                if (! $product->is_active || ! $category->is_active) {
                    throw ValidationException::withMessages([
                        'cart' => ["{$product->name} is no longer available."],
                    ]);
                }
                $this->carts->ensureStock($product, $cartItem->quantity);
                $unitCents = (int) round(((float) $product->price) * 100);
                $lineCents = $unitCents * $cartItem->quantity;
                $subtotalCents += $lineCents;
                $lines[] = [$product, $cartItem->quantity, $unitCents, $lineCents];
            }

            $deliveryFee = max(0, (int) config('commerce.delivery_fee', 350));
            $order = Order::query()->create([
                'reference' => $this->newReference(),
                'user_id' => $user->id,
                'status' => Order::STATUS_PENDING,
                'payment_method' => $attributes['payment_method'],
                'payment_status' => 'pending',
                'currency' => 'PKR',
                'customer_name' => $attributes['customer_name'],
                'customer_email' => $attributes['customer_email'],
                'customer_phone' => $attributes['customer_phone'],
                'delivery_address' => $attributes['delivery_address'],
                'delivery_city' => $attributes['delivery_city'],
                'subtotal' => number_format($subtotalCents / 100, 2, '.', ''),
                'delivery_fee' => number_format($deliveryFee, 2, '.', ''),
                'total' => number_format(($subtotalCents + ($deliveryFee * 100)) / 100, 2, '.', ''),
                'idempotency_key' => $attributes['idempotency_key'],
            ]);

            foreach ($lines as [$product, $quantity, $unitCents, $lineCents]) {
                $order->items()->create([
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'brand' => $product->brand,
                    'sku' => $product->sku,
                    'image_url' => $product->image_url,
                    'unit_price' => number_format($unitCents / 100, 2, '.', ''),
                    'quantity' => $quantity,
                    'subtotal' => number_format($lineCents / 100, 2, '.', ''),
                ]);
                $product->decrement('stock', $quantity);
            }

            $cart->items()->delete();
            $user->notify(new DriveAssistNotification(
                'order.confirmed',
                'Order received',
                "Your order {$order->reference} has been received. Payment is pending.",
                ['order_reference' => $order->reference, 'payment_method' => $order->payment_method],
                '/my-orders/'.$order->reference,
            ));

            return ['order' => $order->load('items'), 'replayed' => false];
        }, 3);
    }

    public function cancelCustomerOrder(User $user, string $reference): Order
    {
        return DB::transaction(function () use ($user, $reference): Order {
            $order = $user->orders()->where('reference', $reference)->lockForUpdate()->firstOrFail();
            if (! in_array($order->status, [Order::STATUS_PENDING, Order::STATUS_CONFIRMED], true)) {
                throw ValidationException::withMessages([
                    'status' => ['Only pending or confirmed orders can be cancelled.'],
                ]);
            }

            $this->restoreInventory($order);
            $order->update(['status' => Order::STATUS_CANCELLED]);
            $user->notify(new DriveAssistNotification(
                'order.cancelled',
                'Order cancelled',
                "Your order {$order->reference} was cancelled.",
                ['order_reference' => $order->reference],
                '/my-orders/'.$order->reference,
            ));

            return $order->load('items');
        }, 3);
    }

    public function updateStatus(Order $order, string $status): Order
    {
        return DB::transaction(function () use ($order, $status): Order {
            $lockedOrder = Order::query()->whereKey($order->id)->lockForUpdate()->firstOrFail();
            $allowed = [
                Order::STATUS_PENDING => [Order::STATUS_CONFIRMED, Order::STATUS_CANCELLED],
                Order::STATUS_CONFIRMED => [Order::STATUS_PROCESSING, Order::STATUS_CANCELLED],
                Order::STATUS_PROCESSING => [Order::STATUS_SHIPPED, Order::STATUS_CANCELLED],
                Order::STATUS_SHIPPED => [Order::STATUS_DELIVERED],
                Order::STATUS_DELIVERED => [],
                Order::STATUS_CANCELLED => [],
            ];
            if (! in_array($status, $allowed[$lockedOrder->status] ?? [], true)) {
                throw ValidationException::withMessages([
                    'status' => ['The requested order status transition is not allowed.'],
                ]);
            }

            if ($status === Order::STATUS_CANCELLED) {
                $this->restoreInventory($lockedOrder);
            }

            $lockedOrder->update(['status' => $status]);
            $lockedOrder->user?->notify(new DriveAssistNotification(
                'order.status',
                'Order status updated',
                "Order {$lockedOrder->reference} is now {$status}.",
                ['order_reference' => $lockedOrder->reference, 'status' => $status],
                '/my-orders/'.$lockedOrder->reference,
            ));

            return $lockedOrder->load('items');
        }, 3);
    }

    private function restoreInventory(Order $order): void
    {
        foreach ($order->items as $item) {
            if (! $item->product_id) {
                continue;
            }
            $product = Product::query()->whereKey($item->product_id)->lockForUpdate()->first();
            if ($product) {
                $product->increment('stock', $item->quantity);
            }
        }
    }

    private function newReference(): string
    {
        do {
            $reference = 'DA-'.now()->format('ymd').'-'.Str::upper(Str::random(8));
        } while (Order::query()->where('reference', $reference)->exists());

        return $reference;
    }
}
