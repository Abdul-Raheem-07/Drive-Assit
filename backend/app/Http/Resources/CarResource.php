<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CarResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'brand' => $this->brand,
            'model' => $this->model,
            'variant' => $this->variant,
            'manufacturing_year' => $this->manufacturing_year,
            'assembly_status' => $this->assembly_status,
            'price' => $this->price === null ? null : (float) $this->price,
            'price_min' => $this->price_min === null ? null : (float) $this->price_min,
            'price_max' => $this->price_max === null ? null : (float) $this->price_max,
            'price_basis' => $this->price_basis,
            'price_source_name' => $this->price_source_name,
            'price_source_url' => $this->price_source_url,
            'price_source_updated_at' => $this->price_source_updated_at?->toDateString(),
            'price_checked_at' => $this->price_checked_at?->toDateString(),
            'spec_source_name' => $this->spec_source_name,
            'spec_source_url' => $this->spec_source_url,
            'spec_source_updated_at' => $this->spec_source_updated_at?->toDateString(),
            'spec_checked_at' => $this->spec_checked_at?->toDateString(),
            'currency' => $this->currency,
            'fuel_type' => $this->fuel_type,
            'engine_capacity_cc' => $this->engine_capacity_cc,
            'engine_capacity_min_cc' => $this->engine_capacity_min_cc,
            'engine_capacity_max_cc' => $this->engine_capacity_max_cc,
            'transmission' => $this->transmission,
            'fuel_efficiency' => $this->fuel_efficiency === null ? null : (float) $this->fuel_efficiency,
            'fuel_efficiency_min' => $this->fuel_efficiency_min === null ? null : (float) $this->fuel_efficiency_min,
            'fuel_efficiency_max' => $this->fuel_efficiency_max === null ? null : (float) $this->fuel_efficiency_max,
            'fuel_efficiency_unit' => $this->fuel_efficiency_unit,
            'seating_capacity' => $this->seating_capacity,
            'body_type' => $this->body_type,
            'description' => $this->description,
            'image_url' => $this->image_url,
            'additional_specifications' => $this->additional_specifications ?? (object) [],
            'is_active' => $this->is_active,
            'is_demo' => $this->is_demo,
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
