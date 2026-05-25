<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\TransportController;
use App\Http\Controllers\BookingController;
use App\Http\Controllers\ProfileController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
    ]);
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
    
    // Passenger Sub-routes
    Route::get('/bookings/search', [DashboardController::class, 'search'])->name('passenger.search');
    Route::get('/bookings/active', [DashboardController::class, 'active'])->name('passenger.active');
    Route::get('/bookings/history', [DashboardController::class, 'history'])->name('passenger.history');
    
    // Transport Search & Options
    Route::get('/api/transport/options', [TransportController::class, 'getOptions']);
    Route::post('/api/transport/search', [TransportController::class, 'search']);

    // Bookings
    Route::get('/api/bookings', [BookingController::class, 'index']);
    Route::post('/api/bookings/bus', [BookingController::class, 'bookBus']);
    Route::post('/api/bookings/cab', [BookingController::class, 'requestCab']);
    Route::post('/api/bookings/hybrid', [BookingController::class, 'bookHybrid']);
    Route::post('/api/bookings/{id}/cancel', [BookingController::class, 'cancel']);

    // Availability
    Route::post('/api/dashboard/availability', [DashboardController::class, 'updateAvailability']);

    // Rides
    Route::post('/api/rides/bus/start', [\App\Http\Controllers\RideController::class, 'startBusTrip']);
    Route::post('/api/rides/bus/end', [\App\Http\Controllers\RideController::class, 'endBusTrip']);
    Route::post('/api/rides/{id}/accept', [\App\Http\Controllers\RideController::class, 'accept']);
    Route::post('/api/rides/{id}/start', [\App\Http\Controllers\RideController::class, 'start']);
    Route::post('/api/rides/{id}/end', [\App\Http\Controllers\RideController::class, 'end']);

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    // Location Tracking
    Route::post('/api/location/update', [\App\Http\Controllers\LocationController::class, 'update']);
    Route::get('/api/location/{type}/{id}', [\App\Http\Controllers\LocationController::class, 'getLatest']);
});

require __DIR__.'/auth.php';
