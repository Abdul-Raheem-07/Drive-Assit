<?php

namespace App\Http\Requests\Auth;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class UpdateProfileRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        if ($this->has('email')) {
            $this->merge(['email' => Str::lower(trim((string) $this->input('email')))]);
        }

        if ($this->has('name')) {
            $this->merge(['name' => trim((string) $this->input('name'))]);
        }
    }

    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        $isProvider = $this->user()->role === User::ROLE_PROVIDER;

        return [
            'name' => ['sometimes', 'required', 'string', 'max:100'],
            'email' => [
                'sometimes',
                'required',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($this->user()->id),
            ],
            'phone' => ['sometimes', 'required', 'string', 'max:24', 'regex:/^(?=.*\\d)\\+?[0-9\\s().-]{7,24}$/'],
            'role' => ['prohibited'],
            'password' => ['prohibited'],
            'provider_profile' => [
                Rule::prohibitedIf(! $isProvider),
                'sometimes',
                'array:business_name,service_category,description,address',
            ],
            'provider_profile.business_name' => ['sometimes', 'required', 'string', 'max:160'],
            'provider_profile.service_category' => [
                'sometimes',
                'required',
                'string',
                Rule::in(['repair', 'towing', 'ev-charging', 'tyres', 'inspection', 'detailing', 'battery-electrical', 'other']),
            ],
            'provider_profile.description' => ['sometimes', 'nullable', 'string', 'max:5000'],
            'provider_profile.address' => ['sometimes', 'required', 'string', 'max:500'],
        ];
    }
}
