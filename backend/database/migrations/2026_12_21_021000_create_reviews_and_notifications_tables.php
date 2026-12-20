<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reviews', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained()->restrictOnDelete();
            $table->string('product_id', 100)->nullable();
            $table->foreign('product_id', 'reviews_product_fk')->references('id')->on('products')
                ->cascadeOnUpdate()->restrictOnDelete();
            $table->foreignId('booking_id')->nullable()->constrained()->restrictOnDelete();
            $table->foreignId('provider_profile_id')->nullable()->constrained()->restrictOnDelete();
            $table->string('service_id', 100)->nullable();
            $table->foreign('service_id', 'reviews_service_fk')->references('id')->on('services')
                ->cascadeOnUpdate()->restrictOnDelete();
            $table->unsignedTinyInteger('rating');
            $table->string('title', 160)->nullable();
            $table->text('body');
            $table->string('status', 16)->default('pending')->index();
            $table->timestamps();
            $table->unique(['user_id', 'product_id'], 'reviews_user_product_unique');
            $table->unique(['user_id', 'booking_id'], 'reviews_user_booking_unique');
            $table->index(['product_id', 'status'], 'reviews_product_status_idx');
            $table->index(['provider_profile_id', 'status'], 'reviews_provider_status_idx');
        });

        Schema::create('notifications', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('type');
            $table->morphs('notifiable');
            $table->text('data');
            $table->timestamp('read_at')->nullable();
            $table->timestamps();
            $table->index(['notifiable_type', 'notifiable_id', 'read_at'], 'notifications_owner_read_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notifications');
        Schema::dropIfExists('reviews');
    }
};
