<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Cab;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    /**
     * Display the registration view.
     */
    public function create(): Response
    {
        return Inertia::render('Auth/Register');
    }

    /**
     * Handle an incoming registration request.
     *
     * @throws ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        $rules = [
            'name' => 'required|string|max:255',
            'email' => 'required|string|lowercase|email|max:255|unique:'.User::class,
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
            'role' => 'required|string|in:passenger,driver,bus_driver',
        ];

        if ($request->role === 'driver' || $request->role === 'bus_driver') {
            $rules['vehicle_model'] = 'required|string|max:255';
        }

        $request->validate($rules);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => $request->role,
            'wallet_balance' => $request->role === 'passenger' ? 2000.00 : 500.00,
        ]);

        if ($request->role === 'driver') {
            $user->cab()->create([
                'model' => $request->vehicle_model,
                'vehicle_number' => $this->generateVehicleCode(),
                'status' => 'available',
            ]);
        } elseif ($request->role === 'bus_driver') {
            $user->bus()->create([
                'model' => $request->vehicle_model,
                'bus_number' => $this->generateVehicleCode(),
                'capacity' => 40,
                'status' => 'active',
            ]);
        }

        event(new Registered($user));

        Auth::login($user);

        return redirect(route('dashboard', absolute: false));
    }

    private function generateVehicleCode()
    {
        // 5 characters of Capital Alphabets and Numbers
        $pool = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        return substr(str_shuffle(str_repeat($pool, 5)), 0, 5);
    }
}
