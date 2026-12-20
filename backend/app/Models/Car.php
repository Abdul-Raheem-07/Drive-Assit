<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Car extends Model
{
    protected $fillable = [
        'slug',
        'brand',
        'model',
        'variant',
        'manufacturing_year',
        'assembly_status',
        'price',
        'price_min',
        'price_max',
        'price_basis',
        'price_source_name',
        'price_source_url',
        'price_source_updated_at',
        'price_checked_at',
        'spec_source_name',
        'spec_source_url',
        'spec_source_updated_at',
        'spec_checked_at',
        'currency',
        'fuel_type',
        'engine_capacity_cc',
        'engine_capacity_min_cc',
        'engine_capacity_max_cc',
        'transmission',
        'fuel_efficiency',
        'fuel_efficiency_min',
        'fuel_efficiency_max',
        'fuel_efficiency_unit',
        'seating_capacity',
        'body_type',
        'description',
        'image_url',
        'additional_specifications',
        'is_active',
        'is_demo',
    ];

    protected function casts(): array
    {
        return [
            'manufacturing_year' => 'integer',
            'price' => 'decimal:2',
            'price_min' => 'decimal:2',
            'price_max' => 'decimal:2',
            'price_source_updated_at' => 'date',
            'price_checked_at' => 'date',
            'spec_source_updated_at' => 'date',
            'spec_checked_at' => 'date',
            'engine_capacity_cc' => 'integer',
            'engine_capacity_min_cc' => 'integer',
            'engine_capacity_max_cc' => 'integer',
            'fuel_efficiency' => 'decimal:2',
            'fuel_efficiency_min' => 'decimal:2',
            'fuel_efficiency_max' => 'decimal:2',
            'seating_capacity' => 'integer',
            'additional_specifications' => 'array',
            'is_active' => 'boolean',
            'is_demo' => 'boolean',
        ];
    }
}
