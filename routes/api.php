<?php

use App\Http\Controllers\ApiController;
use Illuminate\Support\Facades\Route;

Route::get('/health', [ApiController::class, 'health']);
Route::post('/preregistrations', [ApiController::class, 'preregister']);
Route::post('/register', [ApiController::class, 'register']);
Route::post('/login', [ApiController::class, 'login']);
Route::put('/profile', [ApiController::class, 'saveProfile']);
Route::put('/test', [ApiController::class, 'saveTest']);
