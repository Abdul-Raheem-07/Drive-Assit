<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'phone' => $this->phone,
            'role' => $this->role,
            'provider_profile' => $this->whenLoaded('providerProfile', function () {
                if (! $this->providerProfile) {
                    return null;
                }

                return [
                    'business_name' => $this->providerProfile->business_name,
                    'service_category' => $this->providerProfile->service_category,
                    'description' => $this->providerProfile->description,
                    'address' => $this->providerProfile->address,
                    'approval_status' => $this->providerProfile->approval_status,
                ];
            }),
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
