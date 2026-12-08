<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\ApiController;
use App\Http\Controllers\HomeController;
use App\Http\Middleware\EnsureAdmin;
use Illuminate\Support\Facades\Route;

Route::get('/', HomeController::class)->name('home');

Route::get('/screens/{screen}', function (string $screen) {
    $screens = ['home', 'signup', 'login', 'dashboard', 'profile', 'test', 'waiting'];

    abort_unless(in_array($screen, $screens, true), 404);

    return view("screens.{$screen}");
});

Route::view('/admin', 'admin')->name('admin');

Route::prefix('api')->group(function () {
    Route::post('/register', [ApiController::class, 'register'])->middleware('throttle:5,1');
    Route::post('/login', [ApiController::class, 'login'])->middleware('throttle:login');

    Route::middleware('auth')->group(function () {
        Route::post('/logout', [ApiController::class, 'logout']);
        Route::put('/profile', [ApiController::class, 'saveProfile'])->middleware('throttle:30,1');
        Route::put('/test', [ApiController::class, 'saveTest'])->middleware('throttle:10,1');
    });
});

Route::prefix('api/admin')->group(function () {
    Route::get('/csrf-token', [AdminController::class, 'csrfToken']);
    Route::get('/session', [AdminController::class, 'session']);
    Route::post('/login', [AdminController::class, 'login'])->middleware('throttle:5,1');

    Route::middleware(EnsureAdmin::class)->group(function () {
        Route::post('/logout', [AdminController::class, 'logout']);
        Route::get('/me', [AdminController::class, 'current']);
        Route::get('/summary', [AdminController::class, 'summary']);
        Route::get('/profiles', [AdminController::class, 'profiles']);
    });
});
