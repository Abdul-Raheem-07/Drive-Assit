<?php

namespace App\Http\Requests\Providers;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProviderProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->role === User::ROLE_PROVIDER;
    }

    public function rules(): array
    {
        return [
            'business_name' => ['sometimes', 'required', 'string', 'max:160'],
            'service_category' => ['sometimes', 'required', 'string', Rule::in(['repair', 'towing', 'ev-charging', 'tyres', 'inspection', 'detailing', 'battery-electrical', 'other'])],
            'description' => ['sometimes', 'nullable', 'string', 'max:5000'],
            'address' => ['sometimes', 'required', 'string', 'max:500'],
            'city' => ['sometimes', 'required', 'string', 'max:100'],
        ];
    }
}
