<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProviderServiceResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'category_id' => $this->service_category_id,
            'category' => $this->category?->name,
            'description' => $this->description,
            'image_url' => $this->image_url,
            'price' => (float) $this->pivot->price,
            'duration_minutes' => (int) $this->pivot->duration_minutes,
            'duration' => $this->duration_label,
            'is_active' => (bool) $this->pivot->is_active,
        ];
    }
}
