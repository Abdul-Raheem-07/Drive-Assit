<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BookingController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\ProviderAvailabilityController;
use App\Http\Controllers\Api\ProviderPortalController;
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

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [ProfileController::class, 'show']);
    Route::match(['put', 'patch'], '/user/profile', [ProfileController::class, 'update']);

    Route::get('/admin/access-check', fn () => response()->json([
        'data' => ['authorized' => true, 'role' => 'admin'],
    ]))->middleware('role:admin');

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
