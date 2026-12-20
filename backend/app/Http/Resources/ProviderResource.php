<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProviderResource extends JsonResource
{
    private const SERVICE_CATEGORY_LABELS = [
        'repair' => 'Repair & Maintenance',
        'towing' => 'Roadside Assistance',
        'ev-charging' => 'EV Charging',
        'tyres' => 'Tyres & Wheels',
        'inspection' => 'Inspection & Diagnostics',
        'detailing' => 'Cleaning & Detailing',
        'battery-electrical' => 'Battery & Electrical',
        'other' => 'Other Automotive Services',
    ];

    public function toArray(Request $request): array
    {
        $services = $this->relationLoaded('services')
            ? $this->services->filter(fn ($service) => $service->pivot->is_active)
            : collect();

        return [
            'id' => $this->slug,
            'name' => $this->business_name,
            'category' => self::SERVICE_CATEGORY_LABELS[$this->service_category] ?? 'Automotive Services',
            'service_category' => $this->service_category,
            'description' => $this->description,
            'location' => $this->city,
            'address' => $this->address,
            'image' => $this->image_url,
            'contact_email' => $this->whenLoaded('user', fn () => $this->user->email),
            'contact_phone' => $this->whenLoaded('user', fn () => $this->user->phone),
            'approval_status' => $this->approval_status,
            'is_active' => (bool) $this->is_active,
            'available' => $this->is_active && $this->approval_status === 'approved' && $services->isNotEmpty(),
            'starting_price' => $services->isNotEmpty()
                ? $services->min(fn ($service) => (float) $service->pivot->price)
                : null,
            'service_ids' => $services->pluck('id')->values(),
            'service_categories' => $services
                ->pluck('category')
                ->filter()
                ->unique('id')
                ->map(fn ($category) => ['id' => $category->id, 'name' => $category->name])
                ->values(),
            'services' => $services->map(fn ($service) => [
                'id' => $service->id,
                'name' => $service->name,
                'category_id' => $service->service_category_id,
                'category' => $service->category?->name,
                'price' => (float) $service->pivot->price,
                'duration_minutes' => (int) $service->pivot->duration_minutes,
                'duration' => $service->duration_label,
            ])->values(),
            'is_demo' => $this->is_demo,
            'average_rating' => isset($this->approved_reviews_avg_rating)
                ? round((float) $this->approved_reviews_avg_rating, 1)
                : null,
            'reviews_count' => isset($this->approved_reviews_count) ? (int) $this->approved_reviews_count : 0,
        ];
    }
}
