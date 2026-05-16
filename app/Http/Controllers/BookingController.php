<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\Schedule;
use App\Models\Cab;
use App\Models\Bus;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;

class BookingController extends Controller
{
    public function index()
    {
        $bookings = auth()->user()->bookings()
            ->with([
                'busBooking.schedule.bus', 
                'busBooking.bus',
                'cabBooking.cab', 
                'hybridRoute.cabBooking.cab', 
                'hybridRoute.busBooking.schedule.bus',
                'hybridRoute.busBooking.bus'
            ])
            ->latest()
            ->get();

        // Append the virtual bus_booking attribute for frontend compatibility
        $bookings->each->append('bus_booking');

        return response()->json($bookings);
    }

    public function bookBus(Request $request)
    {
        $seats = $request->seats; // Array of seat numbers
        if (empty($seats)) return response()->json(['message' => 'No seats selected'], 400);

        $scheduleId = $request->schedule_id;
        $busId = $request->bus_id;
        $farePerSeat = 0;

        if ($scheduleId) {
            $schedule = Schedule::with('bus')->findOrFail($scheduleId);
            $bus = $schedule->bus;
            $farePerSeat = $schedule->fare;
            $busId = $busId ?: $schedule->bus_id;
            
            // Validate seat availability
            $alreadyBooked = \App\Models\BusBooking::where('schedule_id', $scheduleId)
                ->whereIn('seat_number', $seats)
                ->where('status', 'booked')
                ->exists();
            if ($alreadyBooked) {
                return response()->json(['message' => 'One or more selected seats are already booked!'], 400);
            }
        } else {
            $bus = Bus::findOrFail($busId);
            $farePerSeat = 500; // Standard for on-demand
            
            // Validate seat availability for on-demand
            $alreadyBooked = \App\Models\BusBooking::where('bus_id', $busId)
                ->whereNull('schedule_id')
                ->whereIn('seat_number', $seats)
                ->where('status', 'booked')
                ->exists();
            if ($alreadyBooked) {
                return response()->json(['message' => 'One or more selected seats are already booked!'], 400);
            }
        }

        if ($bus->status !== 'active') {
            return response()->json(['message' => 'This bus has already started its journey or is unavailable.'], 400);
        }
        
        $totalFare = $farePerSeat * count($seats);
        $user = auth()->user();
        if ($user->wallet_balance < $totalFare) {
            return response()->json(['message' => 'Insufficient wallet balance!'], 400);
        }

        return DB::transaction(function() use ($user, $totalFare, $scheduleId, $busId, $seats) {
            $user->decrement('wallet_balance', $totalFare);

            $booking = $user->bookings()->create([
                'type' => 'bus',
                'total_fare' => $totalFare,
                'status' => 'confirmed',
            ]);

            foreach ($seats as $seat) {
                $booking->busBooking()->create([
                    'schedule_id' => $scheduleId,
                    'bus_id' => $busId,
                    'seat_number' => $seat,
                    'status' => 'booked',
                ]);
            }

            return response()->json(['message' => 'Bus booking confirmed! Total fare deducted: ₹' . $totalFare]);
        });
    }

    public function requestCab(Request $request)
    {
        $cab = Cab::findOrFail($request->cab_id);
        $fare = $cab->base_fare;
        
        $user = auth()->user();
        if ($user->wallet_balance < $fare) {
            return response()->json(['message' => 'Insufficient wallet balance!'], 400);
        }

        return DB::transaction(function() use ($user, $fare, $cab, $request) {
            $user->decrement('wallet_balance', $fare);

            $booking = $user->bookings()->create([
                'type' => 'cab',
                'total_fare' => $fare,
                'status' => 'pending',
            ]);

            $booking->cabBooking()->create([
                'cab_id' => $cab->id,
                'pickup_location' => $request->source,
                'drop_location' => $request->destination,
            ]);

            $cab->update(['status' => 'busy']);

            return response()->json(['message' => 'Cab request sent! Fare deducted: ₹' . $fare]);
        });
    }

    public function bookHybrid(Request $request)
    {
        $cab = Cab::findOrFail($request->cab_id);
        $schedule = Schedule::with('bus')->findOrFail($request->schedule_id);
        $bus = $schedule->bus;

        if ($bus->status !== 'active') {
            return response()->json(['message' => 'The connecting bus has already started its journey.'], 400);
        }

        $seats = $request->seats; // Array of seat numbers for bus part
        
        if (empty($seats)) return response()->json(['message' => 'No bus seats selected'], 400);

        // Validate seat availability
        $alreadyBooked = \App\Models\BusBooking::where('schedule_id', $schedule->id)
            ->whereIn('seat_number', $seats)
            ->where('status', 'booked')
            ->exists();
        if ($alreadyBooked) {
            return response()->json(['message' => 'One or more selected seats are already booked for the connecting bus!'], 400);
        }

        $totalFare = $cab->base_fare + ($schedule->fare * count($seats));

        $user = auth()->user();
        if ($user->wallet_balance < $totalFare) {
            return response()->json(['message' => 'Insufficient wallet balance!'], 400);
        }

        return DB::transaction(function() use ($user, $totalFare, $cab, $schedule, $request, $seats) {
            $user->decrement('wallet_balance', $totalFare);

            $booking = $user->bookings()->create([
                'type' => 'hybrid',
                'total_fare' => $totalFare,
                'status' => 'confirmed',
            ]);

            $cabBooking = $booking->cabBooking()->create([
                'cab_id' => $cab->id,
                'pickup_location' => $request->source,
                'drop_location' => $schedule->route->source,
                'status' => 'assigned',
            ]);

            $cab->update(['status' => 'busy']);

            foreach ($seats as $seat) {
                $busBooking = $booking->busBooking()->create([
                    'schedule_id' => $schedule->id,
                    'bus_id' => $schedule->bus_id,
                    'seat_number' => $seat,
                    'status' => 'booked',
                ]);

                // Link the first seat to the hybrid route pivot
                if ($seat === $seats[0]) {
                    $booking->hybridRoute()->create([
                        'cab_booking_id' => $cabBooking->id,
                        'bus_booking_id' => $busBooking->id,
                    ]);
                }
            }

            return response()->json(['message' => 'Hybrid trip booked! Total deducted: ₹' . $totalFare]);
        });
    }

    public function cancel($id)
    {
        $booking = auth()->user()->bookings()->with(['cabBooking', 'busBooking.bus', 'busBooking.schedule.bus'])->findOrFail($id);
        
        // Check if ride has started (for cabs)
        if ($booking->type === 'cab' && $booking->cabBooking && in_array($booking->cabBooking->status, ['started', 'completed'])) {
            return response()->json(['message' => 'Cannot cancel! The ride has already started or completed.'], 400);
        }

        // Check if ride has started (for hybrid)
        if ($booking->type === 'hybrid' && $booking->cabBooking && in_array($booking->cabBooking->status, ['started', 'completed'])) {
            return response()->json(['message' => 'Cannot cancel! Your journey has already started.'], 400);
        }

        // Check if bus has started
        if (in_array($booking->type, ['bus', 'hybrid']) && $booking->busBooking->isNotEmpty()) {
            $firstBusBooking = $booking->busBooking->first();
            $bus = $firstBusBooking->schedule ? $firstBusBooking->schedule->bus : $firstBusBooking->bus;
            if ($bus && $bus->status === 'started') {
                return response()->json(['message' => 'Cannot cancel! The bus has already started its journey.'], 400);
            }
        }

        // Refund logic
        if ($booking->status !== 'cancelled') {
            auth()->user()->increment('wallet_balance', $booking->total_fare);
        }

        $booking->update(['status' => 'cancelled']);
        if ($booking->cabBooking) {
            $booking->cabBooking->update(['status' => 'cancelled']);
            if ($booking->cabBooking->cab) {
                $booking->cabBooking->cab->update(['status' => 'available']);
            }
        }
        
        if ($booking->busBooking) {
            $booking->busBooking()->update(['status' => 'cancelled']);
        }
        
        return response()->json(['message' => 'Booking cancelled! Fare refunded to wallet.']);
    }
}
