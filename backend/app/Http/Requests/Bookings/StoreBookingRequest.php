<?php

namespace App\Http\Requests\Bookings;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreBookingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->role === User::ROLE_CUSTOMER;
    }

    public function rules(): array
    {
        return [
            'service_id' => ['required', 'string', Rule::exists('services', 'id')->where('is_active', true)],
            'provider_id' => ['required', 'string', Rule::exists('provider_profiles', 'slug')
                ->where('approval_status', 'approved')
                ->where('is_active', true)],
            'date' => ['required', 'date_format:Y-m-d', 'after_or_equal:today'],
            'time' => ['required', 'date_format:H:i'],
            'vehicle_make' => ['required', 'string', 'max:100'],
            'vehicle_model' => ['required', 'string', 'max:100'],
            'vehicle_registration' => ['nullable', 'string', 'max:32'],
            'address' => ['required', 'string', 'max:500'],
            'instructions' => ['nullable', 'string', 'max:5000'],
        ];
    }
}
