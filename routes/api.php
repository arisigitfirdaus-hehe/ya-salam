<?php

use App\Http\Controllers\Api\AdminMenuController;
use App\Http\Controllers\Api\MenuController;
use App\Http\Controllers\Api\OrderController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/menus', [MenuController::class, 'index']);

Route::get('/orders', [OrderController::class, 'index']);
Route::post('/orders', [OrderController::class, 'store']);
Route::get('/orders/{kode}', [OrderController::class, 'show']);
Route::patch('/orders/{kode}/bayar', [OrderController::class, 'updateBayar']);
Route::patch('/orders/{kode}/status', [OrderController::class, 'updateStatus']);

Route::post('/admin/menus', [AdminMenuController::class, 'store']);
Route::put('/admin/menus/{id}', [AdminMenuController::class, 'update']);
Route::delete('/admin/menus/{id}', [AdminMenuController::class, 'destroy']);

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');
