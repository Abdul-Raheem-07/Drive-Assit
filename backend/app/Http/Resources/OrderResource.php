<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->reference,
            'reference' => $this->reference,
            'status' => $this->status,
            'payment_method' => $this->payment_method,
            'paymentMethod' => $this->payment_method === 'cod' ? 'Cash on Delivery' : 'Demo payment',
            'payment_status' => $this->payment_status,
            'currency' => $this->currency,
            'date' => $this->created_at?->toDateString(),
            'created_at' => $this->created_at?->toIso8601String(),
            'subtotal' => (float) $this->subtotal,
            'delivery_fee' => (float) $this->delivery_fee,
            'deliveryCharge' => (float) $this->delivery_fee,
            'total' => (float) $this->total,
            'delivery' => [
                'name' => $this->customer_name,
                'email' => $this->customer_email,
                'phone' => $this->customer_phone,
                'address' => $this->delivery_address,
                'city' => $this->delivery_city,
            ],
            'customer' => $this->whenLoaded('user', fn () => [
                'id' => $this->user->id,
                'name' => $this->user->name,
                'email' => $this->user->email,
                'phone' => $this->user->phone,
            ]),
            'items' => $this->items->map(fn ($item) => [
                'id' => $item->id,
                'product_id' => $item->product_id,
                'productId' => $item->product_id,
                'product_name' => $item->product_name,
                'productName' => $item->product_name,
                'brand' => $item->brand,
                'image' => $item->image_url,
                'unit_price' => (float) $item->unit_price,
                'unitPrice' => (float) $item->unit_price,
                'quantity' => $item->quantity,
                'subtotal' => (float) $item->subtotal,
            ]),
        ];
    }
}
