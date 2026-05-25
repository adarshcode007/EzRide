import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';

// Global variable to track script loading status
let googleMapsPromise = null;

const loadGoogleMapsScript = (apiKey) => {
    if (googleMapsPromise) return googleMapsPromise;

    googleMapsPromise = new Promise((resolve, reject) => {
        if (window.google && window.google.maps) {
            resolve(window.google);
            return;
        }

        const script = document.createElement('script');
        script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&v=beta&libraries=marker`;
        script.async = true;
        script.defer = true;
        script.onload = () => resolve(window.google);
        script.onerror = (err) => reject(err);
        document.head.appendChild(script);
    });

    return googleMapsPromise;
};

export default function RideMap({ rideType, rideId, initialLocation }) {
    const mapRef = useRef(null);
    const googleMapRef = useRef(null);
    const markerRef = useRef(null);
    const [location, setLocation] = useState(initialLocation);
    const [isMapReady, setIsMapReady] = useState(false);

    // Synchronize location updates with the map marker
    useEffect(() => {
        if (location && googleMapRef.current && markerRef.current) {
            const lat = parseFloat(location.latitude);
            const lng = parseFloat(location.longitude);

            if (!isNaN(lat) && !isNaN(lng)) {
                const newPos = { lat, lng };
                markerRef.current.position = newPos;
                googleMapRef.current.panTo(newPos);
            }
        }
    }, [location]);

    useEffect(() => {
        // Fetch initial location if not provided
        if (!initialLocation) {
            axios.get(`/api/location/${rideType}/${rideId}`)
                .then(res => {
                    if (res.data) {
                        setLocation(res.data);
                    }
                })
                .catch(err => console.error('Failed to fetch initial location:', err));
        }

        const initMap = async () => {
            try {
                const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
                await loadGoogleMapsScript(apiKey);
                
                if (!mapRef.current) return;

                const { Map } = await window.google.maps.importLibrary("maps");
                const { AdvancedMarkerElement } = await window.google.maps.importLibrary("marker");

                const initialPos = location ? 
                    { lat: parseFloat(location.latitude), lng: parseFloat(location.longitude) } : 
                    { lat: 12.9716, lng: 77.5946 }; // Default to Bangalore

                if (!googleMapRef.current && mapRef.current) {
                    googleMapRef.current = new Map(mapRef.current, {
                        center: initialPos,
                        zoom: 15,
                        mapId: 'DEMO_MAP_ID',
                        disableDefaultUI: true,
                    });

                    markerRef.current = new AdvancedMarkerElement({
                        position: initialPos,
                        map: googleMapRef.current,
                        title: rideType === 'cab' ? 'Cab Location' : 'Bus Location',
                    });

                    setIsMapReady(true);
                }
            } catch (error) {
                console.error('Error initializing Google Map:', error);
            }
        };

        initMap();

        // Setup Laravel Echo listener
        if (window.Echo) {
            const channelName = rideType === 'cab' ? `cab.ride.${rideId}` : `bus.trip.${rideId}`;
            const channel = rideType === 'cab' ? window.Echo.private(channelName) : window.Echo.channel(channelName);

            channel.listen('.location.updated', (e) => {
                console.log('Location update received:', e);
                const newPos = { lat: parseFloat(e.latitude), lng: parseFloat(e.longitude) };
                setLocation(e);
            });
        }

        return () => {
            if (window.Echo) {
                const channelName = rideType === 'cab' ? `cab.ride.${rideId}` : `bus.trip.${rideId}`;
                window.Echo.leave(channelName);
            }
        };
    }, [rideId, rideType]);

    return (
        <div className="relative w-full h-64 md:h-96 rounded-2xl overflow-hidden shadow-inner bg-gray-100 border-2 border-indigo-100">
            <div ref={mapRef} className="w-full h-full" />
            
            {(!location || !isMapReady) && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-50/80 backdrop-blur-sm">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600 mx-auto mb-2"></div>
                        <p className="text-gray-500 font-medium">Initializing live map...</p>
                    </div>
                </div>
            )}

            {location && isMapReady && (
                <div className="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur-md p-3 rounded-xl shadow-lg border border-white/20 flex justify-between items-center">
                    <div>
                        <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Live Tracking</p>
                        <p className="text-sm font-black text-indigo-900">
                            {rideType === 'cab' ? 'Cab' : 'Bus'} is on the move
                        </p>
                    </div>
                    <div className="bg-indigo-600 px-3 py-1 rounded-full text-white text-xs font-black animate-pulse">
                        LIVE
                    </div>
                </div>
            )}
        </div>
    );
}
