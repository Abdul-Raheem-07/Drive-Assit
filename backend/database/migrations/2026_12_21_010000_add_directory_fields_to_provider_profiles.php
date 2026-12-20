<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('provider_profiles', function (Blueprint $table) {
            $table->string('slug', 180)->nullable()->unique();
            $table->string('city', 100)->nullable()->index();
            $table->text('image_url')->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->boolean('is_demo')->default(false)->index();
        });
    }

    public function down(): void
    {
        Schema::table('provider_profiles', function (Blueprint $table) {
            $table->dropUnique(['slug']);
            $table->dropIndex(['city']);
            $table->dropIndex(['is_active']);
            $table->dropIndex(['is_demo']);
            $table->dropColumn(['slug', 'city', 'image_url', 'is_active', 'is_demo']);
        });
    }
};
