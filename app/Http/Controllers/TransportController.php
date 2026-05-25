<?php

namespace App\Http\Controllers;

use App\Models\Schedule;
use App\Models\Cab;
use App\Models\Route;
use App\Models\Bus;
use App\Models\BusBooking;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TransportController extends Controller
{
    public function search(Request $request)
    {
        $validated = $request->validate([
            'source' => 'required|string',
            'destination' => 'required|string',
            'date' => 'required|date',
            'preference' => 'nullable|string|in:bus,cab',
        ]);

        $source = $validated['source'];
        $destination = $validated['destination'];
        $date = $validated['date'];
        $preference = $validated['preference'] ?? 'bus';

        // 1. Fetch Buses (Exclude 'started' rides)
        $busResults = Schedule::whereHas('route', function($query) use ($source, $destination) {
            $query->where('source', $source)
                  ->where('destination', $destination);
        })
        ->whereDate('departure_time', $date)
        ->whereHas('bus', function($q) {
            $q->where('status', 'active');
        })
        ->with(['bus.driver', 'route'])->get()->map(function($item) {
            return [
                'id' => 'bus-' . $item->id,
                'schedule_id' => $item->id,
                'bus_id' => $item->bus->id,
                'type' => 'bus',
                'name' => $item->bus->bus_number . ' - ' . $item->bus->model,
                'operator' => $item->bus->driver->name,
                'departure' => $item->departure_time->format('h:i A'),
                'arrival' => $item->arrival_time->format('h:i A'),
                'fare' => $item->fare,
                'route_name' => $item->route->name,
                'capacity' => $item->bus->capacity,
                'booked_seats' => BusBooking::where('schedule_id', $item->id)->where('status', 'booked')->pluck('seat_number')->toArray(),
            ];
        });

        // Add coverage-based buses (Exclude 'started' rides and buses already in scheduled results)
        $scheduledBusIds = $busResults->pluck('bus_id')->toArray();
        
        $coverageBuses = Bus::whereNotIn('id', $scheduledBusIds)
            ->where('current_location', $source)
            ->whereJsonContains('serviceable_destinations', $destination)
            ->whereDate('available_date', $date)
            ->where('status', 'active')
            ->with('driver')
            ->get()->map(function($cb) use ($source, $destination) {
                return [
                    'id' => 'cbus-' . $cb->id,
                    'bus_id' => $cb->id,
                    'type' => 'bus',
                    'name' => $cb->bus_number . ' - ' . $cb->model,
                    'operator' => $cb->driver->name,
                    'departure' => 'Flexible',
                    'arrival' => 'Flexible',
                    'fare' => 500,
                    'route_name' => "$source to $destination (On-Demand)",
                    'capacity' => $cb->capacity,
                    'booked_seats' => BusBooking::where('bus_id', $cb->id)->where('status', 'booked')->pluck('seat_number')->toArray(),
                ];
            });

        $allBuses = $busResults->concat($coverageBuses);

        // 2. Fetch Cabs
        $cabs = Cab::where('status', 'available')
            ->whereDoesntHave('cabBookings', function($q) {
                $q->whereIn('status', ['pending', 'assigned', 'started']);
            })
            ->where(function($query) use ($source, $destination, $date) {
                $query->where('current_location', $source)
                      ->orWhere(function($q) use ($source, $destination, $date) {
                          $q->whereJsonContains('serviceable_destinations', $destination)
                            ->whereDate('available_date', $date);
                      });
            })
            ->with('driver')
            ->get()->map(function($cab) {
                return [
                    'id' => 'cab-' . $cab->id,
                    'cab_id' => $cab->id,
                    'type' => 'cab',
                    'name' => $cab->vehicle_number . ' (' . $cab->model . ')',
                    'driver' => $cab->driver->name,
                    'fare' => $cab->base_fare,
                    'status' => $cab->status,
                ];
            });

        // 3. Hybrid Routes
        $hybrid_routes = [];
        if ($allBuses->isEmpty()) {
            $potential_buses = Schedule::whereHas('route', function($query) use ($destination) {
                $query->where('destination', $destination);
            })
            ->whereDate('departure_time', $date)
            ->whereHas('bus', function($q) {
                $q->where('status', 'active');
            })
            ->with(['bus', 'route'])->get();

            foreach ($potential_buses as $bus_sch) {
                if ($cabs->isNotEmpty()) {
                    $hybrid_routes[] = [
                        'cab' => $cabs->first(),
                        'bus' => [
                            'id' => $bus_sch->id,
                            'bus_id' => $bus_sch->bus->id,
                            'name' => $bus_sch->bus->bus_number,
                            'fare' => $bus_sch->fare,
                            'departure' => $bus_sch->departure_time->format('h:i A'),
                            'capacity' => $bus_sch->bus->capacity,
                            'booked_seats' => BusBooking::where('schedule_id', $bus_sch->id)->where('status', 'booked')->pluck('seat_number')->toArray(),
                        ],
                        'transfer_point' => $bus_sch->route->source,
                        'total_fare' => $cabs->first()['fare'] + $bus_sch->fare,
                    ];
                }
            }
        }

        // Sorting based on preference
        $results = [];
        if ($preference === 'cab') {
            $results = $cabs->concat($allBuses);
        } else {
            $results = $allBuses->concat($cabs);
        }

        return response()->json([
            'results' => $results,
            'hybrid_routes' => $hybrid_routes,
        ]);
    }

    public function getOptions()
    {
        $defaultCities = collect(['Bangalore', 'Mysore', 'Chennai', 'Hyderabad', 'Madikeri', 'Pondicherry']);
        
        $sources = Route::distinct()->pluck('source')
            ->merge($defaultCities)
            ->unique()
            ->sort()
            ->values();

        $destinations = Route::distinct()->pluck('destination')
            ->merge($defaultCities)
            ->unique()
            ->sort()
            ->values();
        
        $dates = [];
        for ($i = 0; $i < 7; $i++) {
            $date = now()->addDays($i);
            $dates[] = [
                'value' => $date->format('Y-m-d'),
                'label' => $date->format('d M (D)'),
            ];
        }

        return response()->json([
            'sources' => $sources,
            'destinations' => $destinations,
            'dates' => $dates,
        ]);
    }
}
