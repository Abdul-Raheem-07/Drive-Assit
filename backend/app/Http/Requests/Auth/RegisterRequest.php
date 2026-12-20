<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class RegisterRequest extends FormRequest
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
        return true;
    }

    public function rules(): array
    {
        $providerRegistration = $this->input('role', 'customer') === 'provider';

        return [
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')],
            'phone' => ['required', 'string', 'max:24', 'regex:/^(?=.*\\d)\\+?[0-9\\s().-]{7,24}$/'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
            'role' => ['sometimes', 'string', Rule::in(['customer', 'provider'])],
            'business_name' => [$providerRegistration ? 'required' : 'prohibited', 'string', 'max:160'],
            'service_category' => [
                $providerRegistration ? 'required' : 'prohibited',
                'string',
                Rule::in(['repair', 'towing', 'ev-charging', 'tyres', 'inspection', 'detailing', 'battery-electrical', 'other']),
            ],
            'address' => [$providerRegistration ? 'required' : 'prohibited', 'string', 'max:500'],
            'description' => [$providerRegistration ? 'sometimes' : 'prohibited', 'nullable', 'string', 'max:5000'],
        ];
    }
}
