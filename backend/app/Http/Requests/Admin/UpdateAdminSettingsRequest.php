<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateAdminSettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:180', Rule::unique('users', 'email')->ignore($this->user()->id)],
            'notifications' => ['required', 'array'],
            'notifications.newUsers' => ['required', 'boolean'],
            'notifications.newBookings' => ['required', 'boolean'],
            'notifications.lowStock' => ['required', 'boolean'],
        ];
    }
}
