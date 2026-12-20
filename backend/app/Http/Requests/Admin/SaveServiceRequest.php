<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveServiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'service_category_id' => ['required', 'string', 'exists:service_categories,id'],
            'name' => ['required', 'string', 'max:160'],
            'description' => ['required', 'string', 'max:10000'],
            'image_url' => ['nullable', 'url', 'max:2048'],
            'base_price' => ['required', 'numeric', 'min:0', 'decimal:0,2'],
            'duration_minutes' => ['required', 'integer', 'min:15', 'max:1440'],
            'duration_label' => ['required', 'string', 'max:80'],
            'features' => ['sometimes', 'array', 'max:30'],
            'features.*' => ['string', 'max:300'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
