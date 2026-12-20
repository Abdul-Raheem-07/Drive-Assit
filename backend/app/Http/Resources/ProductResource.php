<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'name' => $this->name,
            'brand' => $this->brand,
            'category_id' => $this->category_id,
            'category' => $this->whenLoaded('category', fn () => $this->category->name),
            'description' => $this->description,
            'price' => (float) $this->price,
            'stock' => $this->stock,
            'image' => $this->image_url,
            'image_url' => $this->image_url,
            'specifications' => $this->specifications ?? (object) [],
            'featured' => $this->is_featured,
            'is_active' => $this->is_active,
            'active' => $this->is_active,
            'is_demo' => $this->is_demo,
            'created_at' => $this->created_at?->toIso8601String(),
            'average_rating' => isset($this->approved_reviews_avg_rating)
                ? round((float) $this->approved_reviews_avg_rating, 1)
                : null,
            'reviews_count' => isset($this->approved_reviews_count) ? (int) $this->approved_reviews_count : 0,
            'availability' => $this->stock > 0 ? 'In stock' : 'Out of stock',
        ];
    }
}
