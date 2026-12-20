<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('service_categories')) {
            Schema::create('service_categories', function (Blueprint $table) {
                $table->string('id', 100)->primary();
                $table->string('name', 120)->unique();
                $table->string('description', 500)->nullable();
                $table->boolean('is_active')->default(true)->index();
                $table->boolean('is_demo')->default(false)->index();
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('services')) {
            Schema::create('services', function (Blueprint $table) {
                $table->string('id', 100)->primary();
                $table->string('service_category_id', 100);
                $table->foreign('service_category_id')->references('id')->on('service_categories')->cascadeOnUpdate()->restrictOnDelete();
                $table->string('name', 160);
                $table->text('description');
                $table->text('image_url')->nullable();
                $table->decimal('base_price', 10, 2);
                $table->unsignedSmallInteger('duration_minutes');
                $table->string('duration_label', 80);
                $table->json('features')->nullable();
                $table->unsignedInteger('sort_order')->default(0);
                $table->boolean('is_active')->default(true)->index();
                $table->boolean('is_demo')->default(false)->index();
                $table->timestamps();
                $table->index(['service_category_id', 'is_active'], 'services_category_active_index');
            });
        }

        if (! Schema::hasTable('provider_services')) {
            Schema::create('provider_services', function (Blueprint $table) {
                $table->id();
                $table->foreignId('provider_profile_id')->constrained()->cascadeOnDelete();
                $table->string('service_id', 100);
                $table->foreign('service_id')->references('id')->on('services')->cascadeOnUpdate()->restrictOnDelete();
                $table->decimal('price', 10, 2);
                $table->unsignedSmallInteger('duration_minutes');
                $table->boolean('is_active')->default(true)->index();
                $table->timestamps();
                $table->unique(['provider_profile_id', 'service_id'], 'provider_services_provider_service_unique');
                $table->index(['service_id', 'is_active'], 'provider_services_service_active_index');
            });
        }

        if (! Schema::hasTable('provider_availability_slots')) {
            Schema::create('provider_availability_slots', function (Blueprint $table) {
                $table->id();
                $table->foreignId('provider_profile_id')->constrained()->cascadeOnDelete();
                $table->unsignedTinyInteger('weekday');
                $table->time('start_time');
                $table->boolean('is_active')->default(true);
                $table->timestamps();
                $table->unique(['provider_profile_id', 'weekday', 'start_time'], 'provider_slots_provider_day_time_unique');
                $table->index(['weekday', 'is_active'], 'provider_slots_weekday_active_index');
            });
        } else {
            Schema::table('provider_availability_slots', function (Blueprint $table) {
                if (! Schema::hasIndex('provider_availability_slots', 'provider_slots_provider_day_time_unique')) {
                    $table->unique(['provider_profile_id', 'weekday', 'start_time'], 'provider_slots_provider_day_time_unique');
                }
                if (! Schema::hasIndex('provider_availability_slots', 'provider_slots_weekday_active_index')) {
                    $table->index(['weekday', 'is_active'], 'provider_slots_weekday_active_index');
                }
            });
        }

        if (! Schema::hasTable('provider_unavailabilities')) {
            Schema::create('provider_unavailabilities', function (Blueprint $table) {
                $table->id();
                $table->foreignId('provider_profile_id')->constrained()->cascadeOnDelete();
                $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
                $table->dateTime('starts_at');
                $table->dateTime('ends_at');
                $table->string('reason', 500)->nullable();
                $table->timestamps();
                $table->index(['provider_profile_id', 'starts_at', 'ends_at'], 'provider_blocks_provider_time_index');
            });
        }

        if (! Schema::hasTable('bookings')) {
            Schema::create('bookings', function (Blueprint $table) {
                $table->id();
                $table->string('reference', 32)->unique();
                $table->foreignId('customer_id')->constrained('users')->restrictOnDelete();
                $table->foreignId('provider_profile_id')->constrained()->restrictOnDelete();
                $table->string('service_id', 100);
                $table->foreign('service_id')->references('id')->on('services')->cascadeOnUpdate()->restrictOnDelete();
                $table->string('service_name_snapshot', 160);
                $table->string('provider_name_snapshot', 160);
                $table->string('provider_city_snapshot', 100)->nullable();
                $table->string('customer_name_snapshot', 100);
                $table->string('customer_phone_snapshot', 24);
                $table->string('vehicle_make', 100);
                $table->string('vehicle_model', 100);
                $table->string('vehicle_registration', 32)->nullable();
                $table->string('service_address', 500);
                $table->text('instructions')->nullable();
                $table->decimal('price_snapshot', 10, 2);
                $table->char('currency', 3)->default('PKR');
                $table->unsignedSmallInteger('duration_minutes');
                $table->dateTime('starts_at');
                $table->dateTime('ends_at');
                $table->string('timezone', 64)->default('Asia/Karachi');
                $table->string('status', 20)->default('pending')->index();
                $table->text('cancellation_reason')->nullable();
                $table->timestamps();
                $table->index(['customer_id', 'created_at'], 'bookings_customer_created_index');
                $table->index(['provider_profile_id', 'starts_at', 'ends_at'], 'bookings_provider_time_index');
                $table->index(['provider_profile_id', 'status'], 'bookings_provider_status_index');
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('bookings');
        Schema::dropIfExists('provider_unavailabilities');
        Schema::dropIfExists('provider_availability_slots');
        Schema::dropIfExists('provider_services');
        Schema::dropIfExists('services');
        Schema::dropIfExists('service_categories');
    }
};
