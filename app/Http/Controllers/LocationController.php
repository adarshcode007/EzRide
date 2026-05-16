<?php

namespace App\Http\Controllers;

use App\Events\LocationUpdated;
use App\Models\LiveLocation;
use Illuminate\Http\Request;

class LocationController extends Controller
{
    public function update(Request $request)
    {
        $validated = $request->validate([
            'ride_type' => 'required|string|in:bus,cab',
            'ride_id' => 'required|integer',
            'latitude' => 'required|numeric',
            'longitude' => 'required|numeric',
            'speed' => 'nullable|numeric',
            'heading' => 'nullable|numeric',
        ]);

        $location = LiveLocation::updateOrCreate(
            [
                'ride_type' => $validated['ride_type'],
                'ride_id' => $validated['ride_id'],
            ],
            [
                'driver_id' => auth()->id(),
                'latitude' => $validated['latitude'],
                'longitude' => $validated['longitude'],
                'speed' => $validated['speed'] ?? null,
                'heading' => $validated['heading'] ?? null,
            ]
        );

        broadcast(new LocationUpdated(
            $validated['ride_type'],
            $validated['ride_id'],
            $validated['latitude'],
            $validated['longitude'],
            $validated['heading'] ?? null
        ))->toOthers();

        return response()->json(['success' => true]);
    }

    public function getLatest($rideType, $rideId)
    {
        $location = LiveLocation::where('ride_type', $rideType)
            ->where('ride_id', $rideId)
            ->first();

        return response()->json($location);
    }
}
