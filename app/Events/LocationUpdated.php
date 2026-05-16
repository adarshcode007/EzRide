<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class LocationUpdated implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $rideType;
    public $rideId;
    public $latitude;
    public $longitude;
    public $heading;

    /**
     * Create a new event instance.
     */
    public function __construct($rideType, $rideId, $latitude, $longitude, $heading = null)
    {
        $this->rideType = $rideType;
        $this->rideId = $rideId;
        $this->latitude = $latitude;
        $this->longitude = $longitude;
        $this->heading = $heading;
    }

    /**
     * Get the channels the event should broadcast on.
     *
     * @return array<int, \Illuminate\Broadcasting\Channel>
     */
    public function broadcastOn(): array
    {
        if ($this->rideType === 'cab') {
            return [
                new PrivateChannel("cab.ride.{$this->rideId}"),
            ];
        }

        return [
            new Channel("bus.trip.{$this->rideId}"),
        ];
    }

    public function broadcastAs(): string
    {
        return 'location.updated';
    }
}
