<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Booking extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'type',
        'total_fare',
        'status',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function busBooking()
    {
        return $this->hasMany(BusBooking::class);
    }

    // Helper to get the first bus booking for simple access
    public function getFirstBusBookingAttribute()
    {
        return $this->busBooking->first();
    }

    public function cabBooking()
    {
        return $this->hasOne(CabBooking::class);
    }

    public function hybridRoute()
    {
        return $this->hasOne(HybridRoute::class);
    }
}
