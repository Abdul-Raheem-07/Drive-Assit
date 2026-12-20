<?php

namespace App\Http\Requests\Providers;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProviderServicesRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->role === User::ROLE_PROVIDER;
    }

    public function rules(): array
    {
        return [
            'services' => ['required', 'array', 'max:50'],
            'services.*.id' => ['required', 'string', 'distinct', Rule::exists('services', 'id')->where('is_active', true)],
            'services.*.price' => ['required', 'numeric', 'min:0', 'max:99999999.99'],
            'services.*.duration_minutes' => ['required', 'integer', 'between:5,1440'],
        ];
    }
}
