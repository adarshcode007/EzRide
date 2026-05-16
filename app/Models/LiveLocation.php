<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LiveLocation extends Model
{
    use HasFactory;

    protected $fillable = [
        'ride_type',
        'ride_id',
        'driver_id',
        'latitude',
        'longitude',
        'speed',
        'heading',
    ];

    public function driver()
    {
        return $this->belongsTo(User::class, 'driver_id');
    }
}
