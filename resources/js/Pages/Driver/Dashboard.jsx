import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import Notification from '@/Components/Notification';
import StatusToggle from './Partials/StatusToggle';

export default function DriverDashboard({ auth, cab, ride_requests, active_rides, ride_history }) {
    const [localCab, setLocalCab] = useState(cab);
    const [locationInterval, setLocationInterval] = useState(null);
    const [notification, setNotification] = useState({ show: false, type: 'success', message: '' });

    const notify = (message, type = 'success') => {
        setNotification({ show: true, type, message });
        if (type !== 'error') {
            setTimeout(() => setNotification(prev => ({ ...prev, show: false })), 5000);
        }
    };

    // Tracking logic
    useEffect(() => {
        const activeStartedRide = active_rides.find(r => r.status === 'started');
        
        if (activeStartedRide && !locationInterval) {
            const interval = setInterval(() => {
                if ("geolocation" in navigator) {
                    navigator.geolocation.getCurrentPosition((position) => {
                        const { latitude, longitude, heading, speed } = position.coords;
                        axios.post('/api/location/update', {
                            ride_type: 'cab',
                            ride_id: activeStartedRide.id,
                            latitude,
                            longitude,
                            heading,
                            speed
                        }).catch(err => console.error('Location update failed:', err));
                    }, (err) => console.error('Geolocation error:', err), {
                        enableHighAccuracy: true
                    });
                }
            }, 5000);
            setLocationInterval(interval);
        } else if (!activeStartedRide && locationInterval) {
            clearInterval(locationInterval);
            setLocationInterval(null);
        }

        return () => {
            if (locationInterval) clearInterval(locationInterval);
        };
    }, [active_rides, locationInterval]);

    const handleAction = (id, action) => {
        axios.post(`/api/rides/${id}/${action}`).then(res => {
            notify(res.data.message);
            router.reload();
        }).catch(err => {
            notify('Error: ' + (err.response?.data?.message || 'Something went wrong'), 'error');
        });
    };

    const toggleOnlineStatus = () => {
        if (active_rides.length > 0) {
            notify('Cannot change status while a ride is active!', 'error');
            return;
        }

        const newStatus = (localCab.status === 'offline') ? 'available' : 'offline';
        axios.post('/api/dashboard/availability', {
            current_location: localCab.current_location || 'Unknown',
            serviceable_destinations: localCab.serviceable_destinations || [],
            available_date: new Date().toISOString().split('T')[0],
            status: newStatus
        }).then(() => {
            setLocalCab({...localCab, status: newStatus});
            notify(`You are now ${newStatus}`);
            router.reload();
        });
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight text-center md:text-left">Driver Console</h2>}
        >
            <Head title="Driver Console" />

            <Notification 
                show={notification.show} 
                type={notification.type} 
                message={notification.message} 
                onClose={() => setNotification({ ...notification, show: false })} 
            />

            <div className="py-8 px-4 sm:px-0">
                <div className="max-w-4xl mx-auto space-y-6">
                    
                    {/* Header: Earnings & Status */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-indigo-900 p-6 rounded-3xl shadow-xl text-white flex justify-between items-center relative overflow-hidden border-b-4 border-indigo-500">
                            <div>
                                <p className="text-indigo-200 text-[10px] font-black uppercase tracking-widest mb-1">Today's Earnings</p>
                                <p className="text-4xl font-black tabular-nums">₹{new Intl.NumberFormat().format(auth.user.wallet_balance)}</p>
                            </div>
                            <div className="bg-white/10 p-3 rounded-2xl relative z-10">
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path></svg>
                            </div>
                        </div>
                        <StatusToggle 
                            status={localCab?.status || 'offline'} 
                            onToggle={toggleOnlineStatus} 
                            label={localCab ? `${localCab.model} (${localCab.vehicle_number})` : "Vehicle Status"}
                        />
                    </div>

                    {/* Active Work Area */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-black text-gray-400 uppercase tracking-[0.2em] px-2">Work Queue</h3>

                        {/* Incoming Requests (Cards) */}
                        {ride_requests.map(req => (
                            <div key={req.id} className="bg-white border-2 border-indigo-100 p-6 rounded-[2.5rem] shadow-lg animate-pulse-slow">
                                <div className="flex justify-between items-start mb-6">
                                    <div className="bg-indigo-100 text-indigo-700 px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
                                        New Request
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[10px] font-black text-gray-400 uppercase">Est. Fare</p>
                                        <p className="text-xl font-black text-indigo-900">₹{req.booking.total_fare}</p>
                                    </div>
                                </div>
                                
                                <div className="space-y-4 mb-8">
                                    <div className="flex items-start space-x-3">
                                        <div className="w-2 h-2 rounded-full bg-green-500 mt-1.5 shrink-0 shadow-[0_0_10px_rgba(34,197,94,0.5)]"></div>
                                        <div>
                                            <p className="text-[10px] font-black text-gray-400 uppercase">Pickup</p>
                                            <p className="font-bold text-gray-800 leading-tight">{req.pickup_location}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start space-x-3">
                                        <div className="w-2 h-2 rounded-full bg-red-500 mt-1.5 shrink-0"></div>
                                        <div>
                                            <p className="text-[10px] font-black text-gray-400 uppercase">Drop</p>
                                            <p className="font-bold text-gray-800 leading-tight">{req.drop_location}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <button 
                                        onClick={() => handleAction(req.id, 'accept')}
                                        className="bg-indigo-600 text-white py-4 rounded-2xl font-black hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition transform active:scale-95 text-sm uppercase"
                                    >
                                        Accept Ride
                                    </button>
                                    <button className="bg-gray-50 text-gray-400 py-4 rounded-2xl font-black hover:bg-gray-100 transition text-sm uppercase">
                                        Pass
                                    </button>
                                </div>
                            </div>
                        ))}

                        {/* Active Rides (Navigation Mode) */}
                        {active_rides.map(ride => (
                            <div key={ride.id} className="bg-white border-4 border-amber-400 p-2 rounded-[3rem] shadow-2xl overflow-hidden">
                                <div className="bg-amber-50 p-6 rounded-[2.5rem] mb-2">
                                    <div className="flex justify-between items-center mb-6">
                                        <div className="flex items-center space-x-3">
                                            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-lg shadow-sm">👤</div>
                                            <div>
                                                <p className="text-[10px] font-black text-gray-400 uppercase leading-none">Passenger</p>
                                                <p className="font-black text-gray-800 tracking-tight">{ride.booking.user.name}</p>
                                            </div>
                                        </div>
                                        <div className="bg-white px-4 py-2 rounded-2xl border border-amber-200">
                                            <p className="text-[10px] font-black text-amber-600 uppercase text-center">Status</p>
                                            <p className="text-xs font-black text-gray-800 uppercase text-center">{ride.status}</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 mb-4">
                                        <div className="bg-white/50 p-3 rounded-2xl">
                                            <p className="text-[10px] font-black text-gray-400 uppercase mb-1">From</p>
                                            <p className="text-xs font-bold text-gray-700">{ride.pickup_location}</p>
                                        </div>
                                        <div className="bg-white/50 p-3 rounded-2xl">
                                            <p className="text-[10px] font-black text-gray-400 uppercase mb-1">To</p>
                                            <p className="text-xs font-bold text-gray-700">{ride.drop_location}</p>
                                        </div>
                                    </div>

                                    {ride.status === 'assigned' ? (
                                        <button 
                                            onClick={() => handleAction(ride.id, 'start')}
                                            className="w-full bg-green-600 text-white py-5 rounded-3xl font-black text-lg hover:bg-green-700 shadow-xl shadow-green-100 transition transform active:scale-[0.98] flex items-center justify-center"
                                        >
                                            🚀 START RIDE
                                        </button>
                                    ) : (
                                        <button 
                                            onClick={() => handleAction(ride.id, 'end')}
                                            className="w-full bg-red-600 text-white py-5 rounded-3xl font-black text-lg hover:bg-red-700 shadow-xl shadow-red-100 transition transform active:scale-[0.98] flex items-center justify-center animate-pulse-slow"
                                        >
                                            🏁 END RIDE
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}

                        {ride_requests.length === 0 && active_rides.length === 0 && (
                            <div className="bg-white/50 p-12 rounded-[2.5rem] border-2 border-dashed border-gray-200 text-center">
                                <div className="text-4xl mb-4">😴</div>
                                <p className="text-gray-400 font-black uppercase text-xs tracking-widest">Waiting for incoming rides...</p>
                                {localCab?.status === 'offline' && (
                                    <p className="text-indigo-400 text-[10px] font-bold mt-2 italic">You are currently hidden from passengers.</p>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Compact History Table */}
                    <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                        <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-4">Recent Shifts</h3>
                        <div className="space-y-3">
                            {ride_history.map(h => (
                                <div key={h.id} className="flex justify-between items-center p-3 hover:bg-gray-50 rounded-2xl transition">
                                    <div className="flex items-center space-x-3">
                                        <div className={`w-2 h-2 rounded-full ${h.status === 'completed' ? 'bg-green-500' : 'bg-amber-500 animate-pulse'}`}></div>
                                        <div>
                                            <p className="font-bold text-gray-800 text-sm">{h.drop_location}</p>
                                            <p className="text-[10px] text-gray-400 font-medium lowercase italic">
                                                {h.status} • {new Date(h.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                        </div>
                                    </div>
                                    <p className="font-black text-indigo-900 text-sm">₹{h.booking.total_fare}</p>
                                </div>
                            ))}
                            {ride_history.length === 0 && (
                                <p className="text-center py-4 text-gray-300 text-xs italic">No trip history yet.</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
