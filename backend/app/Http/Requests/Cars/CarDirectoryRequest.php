<?php

namespace App\Http\Requests\Cars;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CarDirectoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'search' => ['sometimes', 'string', 'max:120'],
            'brand' => ['sometimes', 'string', 'max:120'],
            'model' => ['sometimes', 'string', 'max:120'],
            'fuel_type' => ['sometimes', 'string', 'max:40'],
            'body_type' => ['sometimes', 'string', 'max:50'],
            'year' => ['sometimes', 'integer', 'between:1886,'.(now()->year + 1)],
            'price_min' => ['sometimes', 'numeric', 'min:0', Rule::when($this->filled('price_max'), ['lte:price_max'])],
            'price_max' => ['sometimes', 'numeric', 'min:0', Rule::when($this->filled('price_min'), ['gte:price_min'])],
            'page' => ['sometimes', 'integer', 'min:1'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:50'],
        ];
    }
}
