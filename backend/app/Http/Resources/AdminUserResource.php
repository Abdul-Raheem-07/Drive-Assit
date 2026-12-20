<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AdminUserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'phone' => $this->phone,
            'role' => $this->role,
            'is_active' => (bool) $this->is_active,
            'status' => $this->is_active ? 'Active' : 'Inactive',
            'joined_at' => $this->created_at?->toIso8601String(),
            'provider_profile' => $this->whenLoaded('providerProfile', fn () => $this->providerProfile ? [
                'id' => $this->providerProfile->id,
                'business_name' => $this->providerProfile->business_name,
                'approval_status' => $this->providerProfile->approval_status,
            ] : null),
        ];
    }
}
