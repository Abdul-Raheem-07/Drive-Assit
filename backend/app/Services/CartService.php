<?php

namespace App\Services;

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CartService
{
    public function show(User $user): Cart
    {
        return DB::transaction(function () use ($user): Cart {
            $lockedUser = User::query()->whereKey($user->id)->lockForUpdate()->firstOrFail();
            $cart = $lockedUser->cart()->firstOrCreate([]);

            return $cart->load(['items.product.category']);
        });
    }

    public function add(User $user, string $productId, int $quantity): Cart
    {
        return DB::transaction(function () use ($user, $productId, $quantity): Cart {
            $cart = $this->lockedCart($user);
            $product = $this->availableProduct($productId);
            $item = $cart->items()->where('product_id', $productId)->lockForUpdate()->first();
            $newQuantity = ($item?->quantity ?? 0) + $quantity;
            $this->ensureStock($product, $newQuantity);

            $cart->items()->updateOrCreate(
                ['product_id' => $productId],
                ['quantity' => $newQuantity],
            );

            return $cart->load(['items.product.category']);
        });
    }

    public function merge(User $user, array $items): Cart
    {
        return DB::transaction(function () use ($user, $items): Cart {
            $cart = $this->lockedCart($user);
            usort($items, fn (array $left, array $right) => $left['product_id'] <=> $right['product_id']);
            foreach ($items as $entry) {
                $product = $this->availableProduct($entry['product_id']);
                $item = $cart->items()->where('product_id', $product->id)->lockForUpdate()->first();
                $quantity = ($item?->quantity ?? 0) + $entry['quantity'];
                $this->ensureStock($product, $quantity);
                $cart->items()->updateOrCreate(
                    ['product_id' => $product->id],
                    ['quantity' => $quantity],
                );
            }

            return $cart->load(['items.product.category']);
        }, 3);
    }

    public function setQuantity(User $user, string $productId, int $quantity): Cart
    {
        return DB::transaction(function () use ($user, $productId, $quantity): Cart {
            $cart = $this->lockedCart($user);
            $product = $this->availableProduct($productId);
            $this->ensureStock($product, $quantity);
            $item = $cart->items()->where('product_id', $productId)->lockForUpdate()->firstOrFail();
            $item->update(['quantity' => $quantity]);

            return $cart->load(['items.product.category']);
        });
    }

    public function remove(User $user, string $productId): Cart
    {
        return DB::transaction(function () use ($user, $productId): Cart {
            $cart = $this->lockedCart($user);
            $cart->items()->where('product_id', $productId)->delete();

            return $cart->load(['items.product.category']);
        });
    }

    public function clear(User $user): Cart
    {
        return DB::transaction(function () use ($user): Cart {
            $cart = $this->lockedCart($user);
            $cart->items()->delete();

            return $cart->load(['items.product.category']);
        });
    }

    public function lockedCart(User $user): Cart
    {
        $lockedUser = User::query()->whereKey($user->id)->lockForUpdate()->firstOrFail();
        $cart = $lockedUser->cart()->lockForUpdate()->first();

        return $cart ?? $lockedUser->cart()->create();
    }

    public function availableProduct(string $productId): Product
    {
        $product = Product::query()->whereKey($productId)->lockForUpdate()->with('category')->firstOrFail();
        if (! $product->is_active || ! $product->category->is_active) {
            throw ValidationException::withMessages([
                'product_id' => ['This product is no longer available.'],
            ]);
        }

        return $product;
    }

    public function ensureStock(Product $product, int $quantity): void
    {
        if ($quantity > $product->stock) {
            throw ValidationException::withMessages([
                'quantity' => ["Only {$product->stock} units are currently available."],
            ]);
        }
    }
}
