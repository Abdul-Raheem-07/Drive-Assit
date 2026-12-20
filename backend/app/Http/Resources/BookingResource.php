<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BookingResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $start = $this->startsAtInTimezone();
        $end = $this->endsAtInTimezone();

        return [
            'reference' => $this->reference,
            'id' => $this->reference,
            'service_id' => $this->service_id,
            'provider_id' => $this->providerProfile?->slug,
            'service' => [
                'id' => $this->service_id,
                'name' => $this->service_name_snapshot,
                'image_url' => $this->service?->image_url,
                'duration_minutes' => $this->duration_minutes,
                'is_demo' => (bool) $this->service?->is_demo,
            ],
            'provider' => [
                'id' => $this->providerProfile?->slug,
                'name' => $this->provider_name_snapshot,
                'location' => $this->provider_city_snapshot,
            ],
            'customer' => [
                'id' => $this->customer_id,
                'name' => $this->customer_name_snapshot,
                'phone' => $this->customer_phone_snapshot,
                'email' => $request->is('api/admin/*') ? $this->customer?->email : null,
            ],
            'vehicle_make' => $this->vehicle_make,
            'vehicle_model' => $this->vehicle_model,
            'vehicle_registration' => $this->vehicle_registration,
            'address' => $this->service_address,
            'instructions' => $this->instructions,
            'date' => $start->format('Y-m-d'),
            'time' => $start->format('H:i'),
            'starts_at' => $start->toIso8601String(),
            'ends_at' => $end->toIso8601String(),
            'timezone' => $this->timezone,
            'price' => (float) $this->price_snapshot,
            'currency' => $this->currency,
            'status' => $this->status,
            'cancellation_reason' => $this->cancellation_reason,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
