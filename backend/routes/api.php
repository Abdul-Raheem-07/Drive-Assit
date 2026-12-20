<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\BookingController;
use App\Http\Controllers\Api\CarController;
use App\Http\Controllers\Api\CartController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\ProductCategoryController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\ProviderAvailabilityController;
use App\Http\Controllers\Api\ProviderPortalController;
use App\Http\Controllers\Api\ReviewController;
use App\Http\Controllers\Api\ServiceDirectoryController;
use Illuminate\Support\Facades\Route;

Route::middleware('throttle:5,1')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
});

Route::get('/service-categories', [ServiceDirectoryController::class, 'categories']);
Route::get('/services', [ServiceDirectoryController::class, 'services']);
Route::get('/services/{service}', [ServiceDirectoryController::class, 'showService']);
Route::get('/providers', [ServiceDirectoryController::class, 'providers']);
Route::get('/providers/{provider}/services', [ServiceDirectoryController::class, 'providerServices']);
Route::get('/providers/{provider}/availability', [ServiceDirectoryController::class, 'providerAvailability']);
Route::get('/providers/{provider}', [ServiceDirectoryController::class, 'showProvider']);
Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/{product}', [ProductController::class, 'show']);
Route::get('/product-categories', [ProductCategoryController::class, 'index']);
Route::get('/products/{product}/reviews', [ReviewController::class, 'publicForProduct']);
Route::get('/services/{service}/reviews', [ReviewController::class, 'publicForService']);
Route::get('/providers/{provider}/reviews', [ReviewController::class, 'publicForProvider']);
Route::get('/cars', [CarController::class, 'index']);
Route::get('/cars/compare', [CarController::class, 'compare']);
Route::get('/cars/{car}', [CarController::class, 'show'])->whereNumber('car');

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [ProfileController::class, 'show']);
    Route::match(['put', 'patch'], '/user/profile', [ProfileController::class, 'update']);

    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::get('/notifications/unread-count', [NotificationController::class, 'unreadCount']);
    Route::patch('/notifications/read-all', [NotificationController::class, 'markAllRead']);
    Route::patch('/notifications/{notification}/read', [NotificationController::class, 'markRead']);
    Route::delete('/notifications/{notification}', [NotificationController::class, 'destroy']);

    Route::middleware('role:customer')->group(function () {
        Route::get('/cart', [CartController::class, 'show']);
        Route::post('/cart/merge', [CartController::class, 'merge']);
        Route::post('/cart/items', [CartController::class, 'add']);
        Route::patch('/cart/items/{product}', [CartController::class, 'update']);
        Route::delete('/cart/items/{product}', [CartController::class, 'remove']);
        Route::delete('/cart', [CartController::class, 'clear']);
        Route::post('/orders', [OrderController::class, 'checkout']);
        Route::get('/orders', [OrderController::class, 'index']);
        Route::get('/orders/{reference}', [OrderController::class, 'show']);
        Route::patch('/orders/{reference}/cancel', [OrderController::class, 'cancel']);
        Route::get('/user/reviews', [ReviewController::class, 'mine']);
        Route::post('/reviews', [ReviewController::class, 'store']);
        Route::patch('/reviews/{review}', [ReviewController::class, 'update']);
        Route::delete('/reviews/{review}', [ReviewController::class, 'destroy']);
    });

    Route::get('/admin/access-check', fn () => response()->json([
        'data' => ['authorized' => true, 'role' => 'admin'],
    ]))->middleware('role:admin');

    Route::prefix('admin')->middleware('role:admin')->group(function () {
        Route::get('/dashboard', [AdminController::class, 'dashboard']);
        Route::get('/settings', [AdminController::class, 'settings']);
        Route::put('/settings', [AdminController::class, 'updateSettings']);
        Route::get('/users', [AdminController::class, 'users']);
        Route::patch('/users/{user}', [AdminController::class, 'updateUser']);
        Route::get('/providers', [AdminController::class, 'providers']);
        Route::patch('/providers/{provider}/approval', [AdminController::class, 'updateProviderApproval']);
        Route::get('/products', [ProductController::class, 'adminIndex']);
        Route::post('/products', [ProductController::class, 'store']);
        Route::put('/products/{product}', [ProductController::class, 'update']);
        Route::patch('/products/{product}', [ProductController::class, 'update']);
        Route::delete('/products/{product}', [ProductController::class, 'deactivate']);
        Route::get('/categories', [ProductCategoryController::class, 'adminIndex']);
        Route::post('/categories', [ProductCategoryController::class, 'store']);
        Route::put('/categories/{category}', [ProductCategoryController::class, 'update']);
        Route::patch('/categories/{category}', [ProductCategoryController::class, 'update']);
        Route::delete('/categories/{category}', [ProductCategoryController::class, 'destroy']);
        Route::get('/services', [AdminController::class, 'services']);
        Route::post('/services', [AdminController::class, 'createService']);
        Route::put('/services/{service}', [AdminController::class, 'updateService']);
        Route::patch('/services/{service}', [AdminController::class, 'updateService']);
        Route::delete('/services/{service}', [AdminController::class, 'deactivateService']);
        Route::get('/orders', [OrderController::class, 'adminIndex']);
        Route::patch('/orders/{order}/status', [OrderController::class, 'adminUpdate']);
        Route::get('/bookings', [AdminController::class, 'bookings']);
        Route::patch('/bookings/{reference}', [AdminController::class, 'updateBooking']);
        Route::get('/reviews', [ReviewController::class, 'adminIndex']);
        Route::patch('/reviews/{review}/status', [ReviewController::class, 'moderate']);
        Route::delete('/reviews/{review}', [ReviewController::class, 'adminDestroy']);
        Route::get('/cars', [CarController::class, 'adminIndex']);
        Route::post('/cars', [CarController::class, 'store']);
        Route::put('/cars/{car}', [CarController::class, 'update'])->whereNumber('car');
        Route::patch('/cars/{car}', [CarController::class, 'update'])->whereNumber('car');
        Route::delete('/cars/{car}', [CarController::class, 'deactivate'])->whereNumber('car');
    });

    Route::middleware('role:customer')->group(function () {
        Route::get('/bookings', [BookingController::class, 'index']);
        Route::post('/bookings', [BookingController::class, 'store']);
        Route::get('/bookings/{reference}', [BookingController::class, 'show']);
        Route::patch('/bookings/{reference}/cancel', [BookingController::class, 'cancel']);
    });

    Route::prefix('provider')->middleware('role:provider')->group(function () {
        Route::get('/dashboard', [ProviderPortalController::class, 'dashboard']);
        Route::patch('/profile', [ProviderPortalController::class, 'updateProfile']);
        Route::get('/services', [ProviderPortalController::class, 'services']);
        Route::put('/services', [ProviderPortalController::class, 'updateServices']);
        Route::get('/availability', [ProviderAvailabilityController::class, 'index']);
        Route::put('/availability/weekly', [ProviderAvailabilityController::class, 'updateWeekly']);
        Route::post('/availability/blocks', [ProviderAvailabilityController::class, 'storeBlock']);
        Route::delete('/availability/blocks/{block}', [ProviderAvailabilityController::class, 'deleteBlock']);
        Route::get('/bookings', [ProviderPortalController::class, 'bookings']);
        Route::get('/bookings/{reference}', [ProviderPortalController::class, 'showBooking']);
        Route::patch('/bookings/{reference}/decision', [ProviderPortalController::class, 'decideBooking']);
        Route::patch('/bookings/{reference}/status', [ProviderPortalController::class, 'updateBookingStatus']);
    });
});
