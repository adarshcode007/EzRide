<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class HybridRoute extends Model
{
    use HasFactory;

    protected $fillable = [
        'booking_id',
        'cab_booking_id',
        'bus_booking_id',
    ];

    public function booking()
    {
        return $this->belongsTo(Booking::class);
    }

    public function cabBooking()
    {
        return $this->belongsTo(CabBooking::class);
    }

    public function busBooking()
    {
        return $this->belongsTo(BusBooking::class);
    }
}
