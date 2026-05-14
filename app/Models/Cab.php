<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Cab extends Model
{
    use HasFactory;

    protected $fillable = [
        'driver_id',
        'vehicle_number',
        'model',
        'status',
        'latitude',
        'longitude',
        'current_location',
        'serviceable_destinations',
        'available_date',
        'base_fare',
    ];

    protected $casts = [
        'serviceable_destinations' => 'array',
        'available_date' => 'date',
    ];

    public function driver()
    {
        return $this->belongsTo(User::class, 'driver_id');
    }

    public function cabBookings()
    {
        return $this->hasMany(CabBooking::class);
    }
}
