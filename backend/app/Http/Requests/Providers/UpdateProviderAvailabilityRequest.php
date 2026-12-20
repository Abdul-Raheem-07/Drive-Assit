<?php

namespace App\Http\Requests\Providers;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;

class UpdateProviderAvailabilityRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->role === User::ROLE_PROVIDER;
    }

    public function rules(): array
    {
        return [
            'weekly_slots' => ['present', 'array', 'max:70'],
            'weekly_slots.*.weekday' => ['required', 'integer', 'between:1,7'],
            'weekly_slots.*.start_time' => ['required', 'date_format:H:i'],
        ];
    }
}
