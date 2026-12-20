<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cars', function (Blueprint $table): void {
            $table->id();
            $table->string('slug', 180)->unique();
            $table->string('brand', 120);
            $table->string('model', 120);
            $table->unsignedSmallInteger('manufacturing_year')->index();
            $table->decimal('price', 12, 2);
            $table->char('currency', 3)->default('PKR');
            $table->string('fuel_type', 40)->index();
            $table->unsignedInteger('engine_capacity_cc')->nullable();
            $table->string('transmission', 40)->nullable();
            $table->decimal('fuel_efficiency', 7, 2)->nullable();
            $table->string('fuel_efficiency_unit', 24)->nullable();
            $table->unsignedTinyInteger('seating_capacity')->nullable();
            $table->string('body_type', 50)->nullable()->index();
            $table->text('description')->nullable();
            $table->text('image_url')->nullable();
            $table->json('additional_specifications')->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->boolean('is_demo')->default(false)->index();
            $table->timestamps();
            $table->index(['brand', 'model'], 'cars_brand_model_idx');
            $table->index(['fuel_type', 'manufacturing_year'], 'cars_fuel_year_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cars');
    }
};
