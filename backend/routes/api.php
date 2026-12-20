<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ProfileController;
use Illuminate\Support\Facades\Route;

Route::middleware('throttle:5,1')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
});

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [ProfileController::class, 'show']);
    Route::match(['put', 'patch'], '/user/profile', [ProfileController::class, 'update']);

    Route::get('/admin/access-check', fn () => response()->json([
        'data' => ['authorized' => true, 'role' => 'admin'],
    ]))->middleware('role:admin');
});
