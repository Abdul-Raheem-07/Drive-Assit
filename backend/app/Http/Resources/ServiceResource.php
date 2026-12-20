<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ServiceResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $providers = $this->relationLoaded('providers')
            ? $this->providers->filter(fn ($provider) => $provider->pivot->is_active)
            : collect();

        return [
            'id' => $this->id,
            'name' => $this->name,
            'category_id' => $this->service_category_id,
            'category' => $this->category?->name,
            'description' => $this->description,
            'image_url' => $this->image_url,
            'base_price' => (float) $this->base_price,
            'starting_price' => $providers->isNotEmpty()
                ? $providers->min(fn ($provider) => (float) $provider->pivot->price)
                : (float) $this->base_price,
            'duration_minutes' => $this->duration_minutes,
            'duration' => $this->duration_label,
            'features' => $this->features ?? [],
            'locations' => $providers->pluck('city')->filter()->unique()->values(),
            'provider_ids' => $providers->pluck('slug')->values(),
            'is_active' => (bool) $this->is_active,
            'is_demo' => $this->is_demo,
            'average_rating' => isset($this->approved_reviews_avg_rating)
                ? round((float) $this->approved_reviews_avg_rating, 1)
                : null,
            'reviews_count' => isset($this->approved_reviews_count) ? (int) $this->approved_reviews_count : 0,
        ];
    }
}
