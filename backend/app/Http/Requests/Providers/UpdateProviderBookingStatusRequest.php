<?php

namespace App\Http\Requests\Providers;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProviderBookingStatusRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->role === User::ROLE_PROVIDER;
    }

    public function rules(): array
    {
        return ['status' => ['required', 'string', Rule::in(['in_progress', 'completed'])]];
    }
}
