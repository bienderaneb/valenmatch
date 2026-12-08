<?php

use App\Http\Controllers\ApiController;
use Illuminate\Support\Facades\Route;

Route::get('/health', [ApiController::class, 'health']);
Route::post('/preregistrations', [ApiController::class, 'preregister'])->middleware('throttle:5,1');
