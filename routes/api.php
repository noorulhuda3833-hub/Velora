<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CartController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\ProductController;
use Illuminate\Support\Facades\Route;


// =========================
// PUBLIC AUTH
// =========================

Route::post('/register', [AuthController::class, 'register']);

Route::post('/login', [AuthController::class, 'login']);


// =========================
// PUBLIC PRODUCTS
// =========================

Route::get('/products', [ProductController::class, 'index']);

Route::get('/products/{product}', [ProductController::class, 'show']);


// =========================
// AUTHENTICATED
// =========================

Route::middleware('auth:sanctum')->group(function () {

    // =========================
    // AUTH
    // =========================

    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/me', [AuthController::class, 'me']);


    // =========================
    // CART
    // =========================

    Route::get('/cart', [CartController::class, 'index']);

    Route::post('/cart', [CartController::class, 'store']);

    Route::patch('/cart/{cartItem}', [CartController::class, 'update']);

    Route::delete('/cart/{cartItem}', [CartController::class, 'destroy']);


    // =========================
    // CUSTOMER ORDERS
    // =========================

    Route::post('/orders', [OrderController::class, 'store']);

    Route::get('/orders', [OrderController::class, 'index']);

    Route::get('/orders/{order}', [OrderController::class, 'show']);


    // =========================
    // ADMIN
    // =========================

    Route::middleware('admin')->prefix('admin')->group(function () {

        // =========================
        // CATEGORIES
        // =========================

        Route::apiResource(
            'categories',
            CategoryController::class
        );


        // =========================
        // PRODUCTS
        // =========================

        Route::apiResource(
            'products',
            ProductController::class
        )->except(['show']);


        // =========================
        // ORDERS
        // =========================

        Route::get(
            '/orders',
            [OrderController::class, 'adminIndex']
        );

        Route::get(
            '/orders/{order}',
            [OrderController::class, 'adminShow']
        );

        Route::patch(
            '/orders/{order}/status',
            [OrderController::class, 'updateStatus']
        );

    });

});