<?php

namespace Database\Seeders;

use App\Models\Bus;
use App\Models\Cab;
use App\Models\Route;
use App\Models\Schedule;
use App\Models\User;
use App\Models\Booking;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class TransportSeeder extends Seeder
{
    private function generateVehicleCode()
    {
        $pool = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        return substr(str_shuffle(str_repeat($pool, 5)), 0, 5);
    }

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 1. Admin
        User::create([
            'name' => 'Admin User',
            'email' => 'admin@example.com',
            'password' => Hash::make('password'),
            'role' => User::ROLE_ADMIN,
            'wallet_balance' => 10000.00,
        ]);

        // 2. Bus Driver (op1@example.com)
        $busDriver1 = User::create([
            'name' => 'John Bus Driver',
            'email' => 'op1@example.com',
            'password' => Hash::make('password'),
            'role' => User::ROLE_BUS_DRIVER,
            'wallet_balance' => 10000.00,
        ]);

        $bus1 = $busDriver1->bus()->create([
            'bus_number' => 'BUS-001',
            'model' => 'Volvo Multi-Axle AC',
            'capacity' => 45,
            'status' => 'active',
            'current_location' => 'Bangalore',
            'available_date' => now()->format('Y-m-d'),
            'serviceable_destinations' => ['Mysore', 'Chennai'],
        ]);

        // 3. Cab Driver (driver1@example.com)
        $driver1 = User::create([
            'name' => "Cab Driver 1",
            'email' => "driver1@example.com",
            'password' => Hash::make('password'),
            'role' => User::ROLE_DRIVER,
            'wallet_balance' => 10000.00,
        ]);

        Cab::create([
            'driver_id' => $driver1->id,
            'vehicle_number' => 'CAB-001',
            'model' => 'Maruti Suzuki Dzire',
            'status' => 'available',
            'latitude' => 12.9716,
            'longitude' => 77.5946,
            'base_fare' => 350.00,
        ]);

        // 4. Routes
        $routes = [
            Route::create(['name' => 'Bangalore ➔ Mysore', 'source' => 'Bangalore', 'destination' => 'Mysore', 'stops' => []]),
            Route::create(['name' => 'Bangalore ➔ Chennai', 'source' => 'Bangalore', 'destination' => 'Chennai', 'stops' => []]),
            Route::create(['name' => 'Village A ➔ Bus Stop B', 'source' => 'Village A', 'destination' => 'Bus Stop B', 'stops' => []]),
        ];

        // 5. Schedules
        $today = now()->format('Y-m-d');
        Schedule::create([
            'bus_id' => $bus1->id,
            'route_id' => $routes[0]->id,
            'departure_time' => "$today 10:00:00",
            'arrival_time' => "$today 14:00:00",
            'fare' => 450,
        ]);

        // 6. Passenger
        $passenger1 = User::create([
            'name' => "Passenger 1",
            'email' => "passenger1@example.com",
            'password' => Hash::make('password'),
            'role' => User::ROLE_PASSENGER,
            'wallet_balance' => 10000.00,
        ]);

        // 7. Initial Cab Booking
        $b = $passenger1->bookings()->create([
            'type' => 'cab',
            'total_fare' => 350,
            'status' => 'pending',
        ]);
        $b->cabBooking()->create([
            'cab_id' => $driver1->cab->id,
            'pickup_location' => 'Point 1',
            'drop_location' => 'Railway Station',
            'status' => 'pending',
        ]);
    }
}
