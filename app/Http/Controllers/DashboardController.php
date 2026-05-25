<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\User;
use App\Models\Booking;
use App\Models\Cab;
use App\Models\Bus;
use App\Models\CabBooking;
use App\Models\BusBooking;

class DashboardController extends Controller
{
    public function index()
    {
        $role = auth()->user()->role;

        if ($role === User::ROLE_ADMIN) {
            return Inertia::render('Admin/Dashboard', [
                'stats' => [
                    'passengers' => User::where('role', User::ROLE_PASSENGER)->count(),
                    'cab_drivers' => User::where('role', User::ROLE_DRIVER)->count(),
                    'bus_drivers' => User::where('role', User::ROLE_BUS_DRIVER)->count(),
                    'total_bookings' => Booking::count(),
                    'active_cabs' => Cab::where('status', 'available')->count(),
                    'revenue' => Booking::where('status', 'completed')->sum('total_fare'),
                ],
                'recent_bookings' => Booking::with('user')->latest()->take(10)->get(),
            ]);
        }

        if ($role === User::ROLE_DRIVER) {
            $cab = auth()->user()->cab;
            return Inertia::render('Driver/Dashboard', [
                'cab' => $cab,
                'ride_requests' => $cab ? CabBooking::where('cab_id', $cab->id)->where('status', 'pending')->with('booking.user')->latest()->get() : [],
                'active_rides' => $cab ? CabBooking::where('cab_id', $cab->id)->whereIn('status', ['assigned', 'started'])->with('booking.user')->latest()->get() : [],
                'ride_history' => $cab ? CabBooking::where('cab_id', $cab->id)->whereIn('status', ['assigned', 'started', 'completed'])->with('booking.user')->orderBy('updated_at', 'desc')->take(10)->get() : [],
            ]);
        }

        if ($role === User::ROLE_BUS_DRIVER) {
            $bus = auth()->user()->bus;
            
            // Fetch bookings for this bus (either via direct bus_id or via schedule_id)
            $ride_bookings = [];
            if ($bus) {
                $ride_bookings = BusBooking::where(function($query) use ($bus) {
                    $query->where('bus_id', $bus->id)
                          ->orWhereHas('schedule', function($q) use ($bus) {
                              $q->where('bus_id', $bus->id);
                          });
                })->with(['booking.user', 'schedule.route'])->latest()->get();
            }

            return Inertia::render('Operator/Dashboard', [
                'bus' => $bus,
                'ride_bookings' => $ride_bookings,
            ]);
        }

        return Inertia::render('Dashboard');
    }

    public function search()
    {
        return Inertia::render('Passenger/Search');
    }

    public function active()
    {
        return Inertia::render('Passenger/ActiveRides');
    }

    public function history()
    {
        return Inertia::render('Passenger/History');
    }

    public function updateAvailability(Request $request)
    {
        $validated = $request->validate([
            'current_location' => 'nullable|string',
            'serviceable_destinations' => 'nullable|array',
            'available_date' => 'nullable|date',
            'status' => 'required|string|in:available,active,offline',
        ]);

        $user = auth()->user();
        
        if ($user->role === User::ROLE_DRIVER) {
            $user->cab()->update($validated);
        } elseif ($user->role === User::ROLE_BUS_DRIVER) {
            $user->bus()->update($validated);
        }

        return response()->json(['message' => 'Availability updated successfully!']);
    }
}
