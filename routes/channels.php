<?php

use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('App.Models.User.{id}', function ($user, $id) {
    return (int) $user->id === (int) $id;
});

Broadcast::channel('cab.ride.{rideId}', function ($user, $rideId) {
    $ride = \App\Models\CabBooking::with('cab')->find($rideId);
    
    if (!$ride) return false;

    // Check if user is the driver of the cab or the passenger who booked it
    return (int) $user->id === (int) $ride->cab->driver_id || 
           (int) $user->id === (int) $ride->booking->user_id;
});
