<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\KasirController;
use App\Http\Controllers\Api\MenuController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\TransactionController;
use Illuminate\Support\Facades\Route;

Route::get('/menus', [MenuController::class, 'index']);
Route::get('/menu', [MenuController::class, 'index']);
Route::post('/orders', [OrderController::class, 'store']);
Route::get('/orders/{kode}', [OrderController::class, 'show']);
Route::post('/orders/{kode}/pay', [OrderController::class, 'pay']);

Route::post('/login', [AuthController::class, 'login']);
Route::post('/logout', [AuthController::class, 'logout']);

Route::middleware('staff.token:kasir,dapur,admin')->group(function () {
    Route::get('/orders', [OrderController::class, 'index']);
    Route::patch('/orders/{order}/verify', [OrderController::class, 'verify']);

    // === Endpoint khusus halaman Dashboard Kasir ===
    Route::get('/kasir/stats', [KasirController::class, 'stats']);
    Route::get('/kasir/orders', [KasirController::class, 'orders']);
    Route::get('/kasir/orders/{kode}', [KasirController::class, 'show']);
    Route::patch('/kasir/orders/{kode}', [KasirController::class, 'update']);
    Route::get('/kasir/transactions', [KasirController::class, 'transactions']);
    Route::patch('/kasir/orders/{kode}/status', [KasirController::class, 'setStatus']);

    Route::patch('/menu/{menu}/stock', [MenuController::class, 'setStock']);

    Route::post('/kasir/transactions', [TransactionController::class, 'store']);
});
