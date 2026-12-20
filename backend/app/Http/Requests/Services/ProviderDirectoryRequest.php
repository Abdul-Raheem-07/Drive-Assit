<?php

namespace App\Http\Requests\Services;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProviderDirectoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'search' => ['sometimes', 'string', 'max:120'],
            'service_id' => ['sometimes', 'string', Rule::exists('services', 'id')->where('is_active', true)],
            'category' => ['sometimes', 'string', Rule::in(['repair', 'towing', 'ev-charging', 'tyres', 'inspection', 'detailing', 'other'])],
            'location' => ['sometimes', 'string', 'max:100'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:50'],
        ];
    }
}
