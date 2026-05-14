<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Bus extends Model
{
    use HasFactory;

    protected $fillable = [
        'operator_id',
        'bus_number',
        'model',
        'capacity',
        'status',
        'current_location',
        'serviceable_destinations',
        'available_date',
    ];

    protected $casts = [
        'serviceable_destinations' => 'array',
        'available_date' => 'date',
    ];

    public function driver()
    {
        return $this->belongsTo(User::class, 'operator_id');
    }

    public function schedules()
    {
        return $this->hasMany(Schedule::class);
    }
}
