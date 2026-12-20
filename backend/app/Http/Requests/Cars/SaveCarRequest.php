<?php

namespace App\Http\Requests\Cars;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveCarRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $hasPrice = $this->filled('price') || $this->filled('price_min') || $this->filled('price_max');
        $requiresPriceSource = $hasPrice && ! $this->boolean('is_demo');

        return [
            'brand' => ['required', 'string', 'max:120'],
            'model' => ['required', 'string', 'max:120'],
            'variant' => ['nullable', 'string', 'max:120'],
            'manufacturing_year' => ['nullable', 'integer', 'between:1886,'.(now()->year + 1)],
            'assembly_status' => ['sometimes', Rule::in(['local_assembly', 'imported', 'unknown'])],
            'price' => ['nullable', 'numeric', 'min:0', 'decimal:0,2'],
            'price_min' => ['nullable', 'numeric', 'min:0', 'decimal:0,2', Rule::when($this->filled('price_max'), ['lte:price_max'])],
            'price_max' => ['nullable', 'numeric', 'min:0', 'decimal:0,2', Rule::when($this->filled('price_min'), ['gte:price_min'])],
            'price_basis' => [$requiresPriceSource ? 'required' : 'nullable', Rule::in(['ex_factory', 'used_market_asking'])],
            'price_source_name' => [$requiresPriceSource ? 'required' : 'nullable', 'string', 'max:120'],
            'price_source_url' => [$requiresPriceSource ? 'required' : 'nullable', 'url', 'max:2048'],
            'price_source_updated_at' => ['nullable', 'date', 'before_or_equal:today'],
            'price_checked_at' => [$requiresPriceSource ? 'required' : 'nullable', 'date', 'before_or_equal:today'],
            'spec_source_name' => ['nullable', 'string', 'max:120'],
            'spec_source_url' => ['nullable', 'url', 'max:2048'],
            'spec_source_updated_at' => ['nullable', 'date', 'before_or_equal:today'],
            'spec_checked_at' => ['nullable', 'date', 'before_or_equal:today'],
            'fuel_type' => ['required', 'string', Rule::in(['Petrol', 'Diesel', 'Hybrid', 'Electric', 'CNG', 'Other'])],
            'engine_capacity_cc' => ['nullable', 'integer', 'min:0', 'max:20000'],
            'engine_capacity_min_cc' => ['nullable', 'integer', 'min:0', 'max:20000', Rule::when($this->filled('engine_capacity_max_cc'), ['lte:engine_capacity_max_cc'])],
            'engine_capacity_max_cc' => ['nullable', 'integer', 'min:0', 'max:20000', Rule::when($this->filled('engine_capacity_min_cc'), ['gte:engine_capacity_min_cc'])],
            'transmission' => ['nullable', 'string', 'max:40'],
            'fuel_efficiency' => ['nullable', 'numeric', 'min:0', 'max:1000', 'decimal:0,2'],
            'fuel_efficiency_min' => ['nullable', 'numeric', 'min:0', 'max:1000', 'decimal:0,2', Rule::when($this->filled('fuel_efficiency_max'), ['lte:fuel_efficiency_max'])],
            'fuel_efficiency_max' => ['nullable', 'numeric', 'min:0', 'max:1000', 'decimal:0,2', Rule::when($this->filled('fuel_efficiency_min'), ['gte:fuel_efficiency_min'])],
            'fuel_efficiency_unit' => [
                'required_with:fuel_efficiency,fuel_efficiency_min,fuel_efficiency_max',
                'nullable',
                Rule::in(['km/l', 'km/kg', 'kWh/100 km', 'km/kWh']),
            ],
            'seating_capacity' => ['nullable', 'integer', 'between:1,100'],
            'body_type' => ['nullable', 'string', 'max:50'],
            'description' => ['nullable', 'string', 'max:2000'],
            'image_url' => ['nullable', 'url', 'max:2048'],
            'additional_specifications' => ['sometimes', 'array', 'max:25'],
            'additional_specifications.*' => ['required', 'string', 'max:200'],
            'is_active' => ['sometimes', 'boolean'],
            'is_demo' => ['sometimes', 'boolean'],
        ];
    }
}
