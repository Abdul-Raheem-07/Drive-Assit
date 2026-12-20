<?php

namespace App\Http\Requests\Cars;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CompareCarsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'ids' => ['required', 'array', 'min:2', 'max:4'],
            'ids.*' => [
                'required',
                'integer',
                'distinct',
                Rule::exists('cars', 'id')->where('is_active', true),
            ],
        ];
    }
}
