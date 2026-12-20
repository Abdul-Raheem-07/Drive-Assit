<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CartResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $subtotalCents = 0;
        $items = $this->items->map(function ($item) use (&$subtotalCents): array {
            $product = $item->product;
            $lineCents = (int) round(((float) $product->price) * 100) * $item->quantity;
            $subtotalCents += $lineCents;

            return [
                'product_id' => $item->product_id,
                'quantity' => $item->quantity,
                'line_total' => number_format($lineCents / 100, 2, '.', ''),
                'available' => $product->is_active && $product->category->is_active && $product->stock >= $item->quantity,
                'product' => (new ProductResource($product))->resolve(),
            ];
        });

        return [
            'id' => $this->id,
            'items' => $items,
            'subtotal' => number_format($subtotalCents / 100, 2, '.', ''),
            'delivery_fee' => (int) config('commerce.delivery_fee', 350),
            'currency' => 'PKR',
        ];
    }
}
