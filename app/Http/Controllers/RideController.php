<?php

namespace App\Http\Controllers;

use App\Models\CabBooking;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class RideController extends Controller
{
    public function accept($id)
    {
        $ride = CabBooking::with('cab')->findOrFail($id);
        
        if ($ride->cab->driver_id !== auth()->id()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $ride->update(['status' => 'assigned']);
        $ride->booking->update(['status' => 'confirmed']);
        $ride->cab->update(['status' => 'busy']);

        return response()->json(['message' => 'Ride accepted!']);
    }

    public function start($id)
    {
        $ride = CabBooking::with('cab')->findOrFail($id);
        
        if ($ride->cab->driver_id !== auth()->id()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $ride->update(['status' => 'started']);

        return response()->json(['message' => 'Ride started!']);
    }

    public function end($id)
    {
        $ride = CabBooking::with(['cab.driver', 'booking'])->findOrFail($id);
        
        if ($ride->cab->driver_id !== auth()->id()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        if ($ride->status === 'completed') {
            return response()->json(['message' => 'Ride already completed'], 400);
        }

        return DB::transaction(function() use ($ride) {
            $ride->update(['status' => 'completed']);
            $ride->booking->update(['status' => 'completed']);
            $ride->cab->update(['status' => 'available']);

            // Payout to driver
            $fare = $ride->booking->total_fare;
            $ride->cab->driver->increment('wallet_balance', $fare);

            return response()->json(['message' => 'Ride completed! ₹' . $fare . ' added to your wallet.']);
        });
    }

    public function startBusTrip(Request $request)
    {
        $bus = auth()->user()->bus;
        if (!$bus) return response()->json(['message' => 'No bus found'], 404);

        $bus->update(['status' => 'started']);
        
        if ($request->wantsJson()) {
            return response()->json(['message' => 'Bus trip started! No more bookings allowed.']);
        }
        return back()->with('message', 'Bus trip started! No more bookings allowed.');
    }

    public function endBusTrip(Request $request)
    {
        $bus = auth()->user()->bus;
        if (!$bus) return response()->json(['message' => 'No bus found'], 404);

        return DB::transaction(function() use ($bus, $request) {
            // Find all active bus bookings for this bus that are currently "booked"
            $activeBusBookings = \App\Models\BusBooking::where('bus_id', $bus->id)
                ->where('status', 'booked')
                ->get();

            $totalPayout = 0;
            $processedBookingIds = [];

            foreach ($activeBusBookings as $bb) {
                $bb->update(['status' => 'completed']);
                
                // Update parent booking status if not already processed in this trip
                if ($bb->booking && !in_array($bb->booking_id, $processedBookingIds)) {
                    // For hybrid, we only mark as completed if it's the final part or if we don't care about cab status here
                    $bb->booking->update(['status' => 'completed']);
                    $totalPayout += $bb->booking->total_fare;
                    $processedBookingIds[] = $bb->booking_id;
                }
            }

            // Reset bus status for new cycle
            $bus->update(['status' => 'active']);

            // Payout to operator
            if ($totalPayout > 0) {
                auth()->user()->increment('wallet_balance', $totalPayout);
            }

            $msg = 'Bus trip completed! ' . count($processedBookingIds) . ' bookings processed. Payout: ₹' . $totalPayout;
            if ($request->wantsJson()) {
                return response()->json(['message' => $msg]);
            }
            return back()->with('message', $msg);
        });
    }
}
