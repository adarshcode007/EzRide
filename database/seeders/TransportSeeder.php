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

        // 2. Bus Drivers (Single bus per account)
        $busDriver1 = User::create([
            'name' => 'John Bus Driver',
            'email' => 'op1@example.com',
            'password' => Hash::make('password'),
            'role' => User::ROLE_BUS_DRIVER,
            'wallet_balance' => 10000.00,
        ]);

        $bus1 = $busDriver1->bus()->create([
            'bus_number' => $this->generateVehicleCode(),
            'model' => 'Volvo Multi-Axle AC',
            'capacity' => 45,
            'status' => 'active',
            'current_location' => 'Bangalore',
            'available_date' => now()->format('Y-m-d'),
            'serviceable_destinations' => ['Mysore', 'Chennai'],
        ]);

        $busDriver2 = User::create([
            'name' => 'Mike Bus Driver',
            'email' => 'op2@example.com',
            'password' => Hash::make('password'),
            'role' => User::ROLE_BUS_DRIVER,
            'wallet_balance' => 10000.00,
        ]);

        $bus2 = $busDriver2->bus()->create([
            'bus_number' => $this->generateVehicleCode(),
            'model' => 'Non-AC Sleeper',
            'capacity' => 30,
            'status' => 'active',
        ]);

        // 3. Cab Drivers
        $drivers = [];
        for ($i = 1; $i <= 5; $i++) {
            $driver = User::create([
                'name' => "Cab Driver $i",
                'email' => "driver$i@example.com",
                'password' => Hash::make('password'),
                'role' => User::ROLE_DRIVER,
                'wallet_balance' => 10000.00,
            ]);

            $drivers[] = $driver;

            Cab::create([
                'driver_id' => $driver->id,
                'vehicle_number' => $this->generateVehicleCode(),
                'model' => $i % 2 == 0 ? 'Toyota Innova' : 'Maruti Suzuki Dzire',
                'status' => 'available',
                'latitude' => 12.9716 + ($i * 0.01),
                'longitude' => 77.5946 + ($i * 0.01),
                'base_fare' => 300.00 + ($i * 50),
            ]);
        }

        // 4. Routes
        $routes = [
            Route::create(['name' => 'Bangalore ➔ Mysore', 'source' => 'Bangalore', 'destination' => 'Mysore', 'stops' => []]),
            Route::create(['name' => 'Bangalore ➔ Chennai', 'source' => 'Bangalore', 'destination' => 'Chennai', 'stops' => []]),
            Route::create(['name' => 'Bangalore ➔ Hyderabad', 'source' => 'Bangalore', 'destination' => 'Hyderabad', 'stops' => []]),
            Route::create(['name' => 'Mysore ➔ Madikeri', 'source' => 'Mysore', 'destination' => 'Madikeri', 'stops' => []]),
            Route::create(['name' => 'Chennai ➔ Pondicherry', 'source' => 'Chennai', 'destination' => 'Pondicherry', 'stops' => []]),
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

        // 6. Passengers
        $passengers = [];
        for ($i = 1; $i <= 3; $i++) {
            $passengers[] = User::create([
                'name' => "Passenger $i",
                'email' => "passenger$i@example.com",
                'password' => Hash::make('password'),
                'role' => User::ROLE_PASSENGER,
                'wallet_balance' => 10000.00,
            ]);
        }

        // 7. Initial Bookings for Driver 1 (driver1@example.com)
        foreach (['Airport', 'Railway Station'] as $index => $loc) {
            $b = $passengers[0]->bookings()->create([
                'type' => 'cab',
                'total_fare' => 300,
                'status' => 'pending',
            ]);
            $b->cabBooking()->create([
                'cab_id' => $drivers[0]->cab->id,
                'pickup_location' => 'Point ' . ($index + 1),
                'drop_location' => $loc,
                'status' => 'pending',
            ]);
        }

        // 8. Initial Booking for Bus Driver 1 (op1@example.com)
        $bBus = $passengers[1]->bookings()->create([
            'type' => 'bus',
            'total_fare' => 450,
            'status' => 'confirmed',
        ]);
        $bBus->busBooking()->create([
            'bus_id' => $bus1->id,
            'seat_number' => 'A12',
            'status' => 'booked',
        ]);
    }
}
