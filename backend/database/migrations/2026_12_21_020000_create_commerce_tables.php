<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->boolean('is_active')->default(true)->index();
        });

        Schema::create('product_categories', function (Blueprint $table): void {
            $table->string('id', 100)->primary();
            $table->string('slug', 120)->unique();
            $table->string('name', 120)->unique();
            $table->string('description', 500)->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->boolean('is_demo')->default(false)->index();
            $table->timestamps();
        });

        Schema::create('products', function (Blueprint $table): void {
            $table->string('id', 100)->primary();
            $table->string('slug', 160)->unique();
            $table->string('category_id', 100);
            $table->foreign('category_id', 'products_category_fk')->references('id')->on('product_categories')
                ->cascadeOnUpdate()->restrictOnDelete();
            $table->string('name', 180);
            $table->string('brand', 120)->nullable();
            $table->string('sku', 100)->nullable()->unique();
            $table->text('description');
            $table->decimal('price', 10, 2);
            $table->unsignedInteger('stock')->default(0);
            $table->text('image_url')->nullable();
            $table->json('specifications')->nullable();
            $table->boolean('is_featured')->default(false);
            $table->boolean('is_active')->default(true)->index();
            $table->boolean('is_demo')->default(false)->index();
            $table->timestamps();
            $table->index(['category_id', 'is_active'], 'products_category_active_idx');
            $table->index(['price', 'is_active'], 'products_price_active_idx');
        });

        Schema::create('carts', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
            $table->timestamps();
        });

        Schema::create('cart_items', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('cart_id')->constrained()->cascadeOnDelete();
            $table->string('product_id', 100);
            $table->foreign('product_id', 'cart_items_product_fk')->references('id')->on('products')
                ->cascadeOnUpdate()->restrictOnDelete();
            $table->unsignedInteger('quantity');
            $table->timestamps();
            $table->unique(['cart_id', 'product_id'], 'cart_items_cart_product_unique');
        });

        Schema::create('orders', function (Blueprint $table): void {
            $table->id();
            $table->string('reference', 40)->unique();
            $table->foreignId('user_id')->constrained()->restrictOnDelete();
            $table->string('status', 24)->default('pending')->index();
            $table->string('payment_method', 16)->default('cod');
            $table->string('payment_status', 16)->default('pending')->index();
            $table->char('currency', 3)->default('PKR');
            $table->string('customer_name', 120);
            $table->string('customer_email', 180);
            $table->string('customer_phone', 24);
            $table->string('delivery_address', 500);
            $table->string('delivery_city', 100);
            $table->decimal('subtotal', 12, 2);
            $table->decimal('delivery_fee', 10, 2)->default(0);
            $table->decimal('total', 12, 2);
            $table->string('idempotency_key', 100)->nullable();
            $table->timestamps();
            $table->unique(['user_id', 'idempotency_key'], 'orders_user_idempotency_unique');
            $table->index(['user_id', 'created_at'], 'orders_user_created_idx');
        });

        Schema::create('order_items', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->string('product_id', 100)->nullable();
            $table->foreign('product_id', 'order_items_product_fk')->references('id')->on('products')
                ->cascadeOnUpdate()->nullOnDelete();
            $table->string('product_name', 180);
            $table->string('brand', 120)->nullable();
            $table->string('sku', 100)->nullable();
            $table->text('image_url')->nullable();
            $table->decimal('unit_price', 10, 2);
            $table->unsignedInteger('quantity');
            $table->decimal('subtotal', 12, 2);
            $table->timestamps();
            $table->index(['order_id', 'product_id'], 'order_items_order_product_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('order_items');
        Schema::dropIfExists('orders');
        Schema::dropIfExists('cart_items');
        Schema::dropIfExists('carts');
        Schema::dropIfExists('products');
        Schema::dropIfExists('product_categories');
        Schema::table('users', function (Blueprint $table): void {
            $table->dropColumn('is_active');
        });
    }
};
