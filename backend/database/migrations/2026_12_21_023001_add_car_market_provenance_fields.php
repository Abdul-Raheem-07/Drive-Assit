<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('cars', function (Blueprint $table): void {
            $table->string('variant', 120)->nullable()->after('model');
            $table->string('assembly_status', 24)->default('unknown')->after('manufacturing_year');
            $table->decimal('price_min', 12, 2)->nullable()->after('price');
            $table->decimal('price_max', 12, 2)->nullable()->after('price_min');
            $table->string('price_basis', 32)->nullable()->after('price_max');
            $table->string('price_source_name', 120)->nullable()->after('price_basis');
            $table->text('price_source_url')->nullable()->after('price_source_name');
            $table->date('price_source_updated_at')->nullable()->after('price_source_url');
            $table->date('price_checked_at')->nullable()->after('price_source_updated_at');
            $table->string('spec_source_name', 120)->nullable()->after('price_checked_at');
            $table->text('spec_source_url')->nullable()->after('spec_source_name');
            $table->date('spec_source_updated_at')->nullable()->after('spec_source_url');
            $table->date('spec_checked_at')->nullable()->after('spec_source_updated_at');
            $table->unsignedInteger('engine_capacity_min_cc')->nullable()->after('engine_capacity_cc');
            $table->unsignedInteger('engine_capacity_max_cc')->nullable()->after('engine_capacity_min_cc');
            $table->decimal('fuel_efficiency_min', 7, 2)->nullable()->after('fuel_efficiency');
            $table->decimal('fuel_efficiency_max', 7, 2)->nullable()->after('fuel_efficiency_min');
            $table->decimal('price', 12, 2)->nullable()->change();
            $table->unsignedSmallInteger('manufacturing_year')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('cars', function (Blueprint $table): void {
            $table->decimal('price', 12, 2)->nullable(false)->change();
            $table->unsignedSmallInteger('manufacturing_year')->nullable(false)->change();
            $table->dropColumn([
                'variant',
                'assembly_status',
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
                'engine_capacity_min_cc',
                'engine_capacity_max_cc',
                'fuel_efficiency_min',
                'fuel_efficiency_max',
            ]);
        });
    }
};
