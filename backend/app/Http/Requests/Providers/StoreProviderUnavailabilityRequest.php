<?php

namespace App\Http\Requests\Providers;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;

class StoreProviderUnavailabilityRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->role === User::ROLE_PROVIDER;
    }

    public function rules(): array
    {
        return [
            'date' => ['required', 'date_format:Y-m-d', 'after_or_equal:today'],
            'all_day' => ['required', 'boolean'],
            'start_time' => ['required_if:all_day,false', 'nullable', 'date_format:H:i'],
            'end_time' => ['required_if:all_day,false', 'nullable', 'date_format:H:i'],
            'reason' => ['sometimes', 'nullable', 'string', 'max:500'],
        ];
    }
}
