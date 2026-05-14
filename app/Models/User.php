<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Str;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'wallet_balance',
    ];

    const ROLE_PASSENGER = 'passenger';
    const ROLE_DRIVER = 'driver'; // Cab Driver
    const ROLE_BUS_DRIVER = 'bus_driver';
    const ROLE_ADMIN = 'admin';

    public function cab()
    {
        return $this->hasOne(Cab::class, 'driver_id');
    }

    public function bus()
    {
        return $this->hasOne(Bus::class, 'operator_id');
    }

    public function bookings()
    {
        return $this->hasMany(Booking::class);
    }

    public function generateOtp()
    {
        $this->otp = rand(100000, 999999);
        $this->otp_expires_at = now()->addMinutes(10);
        $this->save();
        
        // In a real app, send this via SMS/Email
        return $this->otp;
    }

    public function verifyOtp($otp)
    {
        if ($this->otp === $otp && now()->isBefore($this->otp_expires_at)) {
            $this->otp = null;
            $this->otp_expires_at = null;
            $this->save();
            return true;
        }
        return false;
    }

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'otp_expires_at' => 'datetime',
            'wallet_balance' => 'decimal:2',
        ];
    }

    /**
     * Get the user's initials
     */
    public function initials(): string
    {
        return Str::of($this->name)
            ->explode(' ')
            ->map(fn (string $name) => Str::of($name)->substr(0, 1))
            ->implode('');
    }
}
