import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import Notification from '@/Components/Notification';

export default function DriverDashboard({ auth, cab, ride_requests, active_rides, ride_history }) {
    const [localCab, setLocalCab] = useState(cab);
    const [isEditing, setIsEditing] = useState(false);
    const [availForm, setAvailForm] = useState({
        current_location: cab?.current_location || '',
        serviceable_destinations: cab?.serviceable_destinations || [],
        available_date: cab?.available_date || '',
        base_fare: cab?.base_fare || 300,
    });

    // Notification State
    const [notification, setNotification] = useState({ show: false, type: 'success', message: '' });

    const notify = (message, type = 'success') => {
        setNotification({ show: true, type, message });
        if (type !== 'error') {
            setTimeout(() => setNotification(prev => ({ ...prev, show: false })), 5000);
        }
    };

    const locations = ['Bangalore', 'Mysore', 'Chennai', 'Hyderabad', 'Madikeri', 'Pondicherry'];

    useEffect(() => {
        setLocalCab(cab);
        setAvailForm({
            current_location: cab?.current_location || '',
            serviceable_destinations: cab?.serviceable_destinations || [],
            available_date: cab?.available_date || '',
            base_fare: cab?.base_fare || 300,
        });
    }, [cab]);

    const handleAvailSubmit = (e) => {
        e.preventDefault();
        if (!isEditing) {
            setIsEditing(true);
            return;
        }
        
        axios.post('/api/dashboard/availability', availForm).then(res => {
            setIsEditing(false);
            router.reload({ only: ['cab'] });
            notify('Availability and pricing updated!');
        });
    };

    const toggleDest = (loc) => {
        if (!isEditing) return;
        let current = [...availForm.serviceable_destinations];
        if (current.includes(loc)) {
            current = current.filter(l => l !== loc);
        } else {
            current.push(loc);
        }
        setAvailForm({...availForm, serviceable_destinations: current});
    };

    const [locationInterval, setLocationInterval] = useState(null);

    useEffect(() => {
        const activeStartedRide = active_rides.find(r => r.status === 'started');
        
        if (activeStartedRide && !locationInterval) {
            console.log('Starting GPS tracking for ride:', activeStartedRide.id);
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
            console.log('Stopping GPS tracking');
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

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Driver Dashboard</h2>}
        >
            <Head title="Driver Dashboard" />

            <Notification 
                show={notification.show} 
                type={notification.type} 
                message={notification.message} 
                onClose={() => setNotification({ ...notification, show: false })} 
            />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-6">
                    {/* Wallet Section */}
                    <div className="bg-indigo-900 p-6 rounded-xl shadow-lg text-white flex justify-between items-center">
                        <div>
                            <p className="text-indigo-200 text-sm font-bold uppercase tracking-widest">Earnings Wallet</p>
                            <p className="text-4xl font-black mt-1">₹{new Intl.NumberFormat().format(auth.user.wallet_balance)}</p>
                        </div>
                        <div className="bg-white/10 p-3 rounded-full">
                            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                        </div>
                    </div>

                    {/* Availability and Pricing Form */}
                    <div className="bg-white p-6 shadow sm:rounded-lg">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold">Availability & Pricing</h3>
                            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${isEditing ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                                {isEditing ? 'Editing Mode' : 'Active View'}
                            </span>
                        </div>
                        <form onSubmit={handleAvailSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Current Location</label>
                                    <select 
                                        className={`mt-1 block w-full border-gray-300 rounded-md shadow-sm ${!isEditing && 'bg-gray-50 cursor-not-allowed'}`}
                                        value={availForm.current_location}
                                        onChange={e => setAvailForm({...availForm, current_location: e.target.value})}
                                        disabled={!isEditing}
                                        required
                                    >
                                        <option value="">Select Location</option>
                                        {locations.map(loc => <option key={loc} value={loc}>{loc}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Available Date</label>
                                    <input 
                                        type="date" 
                                        className={`mt-1 block w-full border-gray-300 rounded-md shadow-sm ${!isEditing && 'bg-gray-50 cursor-not-allowed'}`}
                                        value={availForm.available_date}
                                        onChange={e => setAvailForm({...availForm, available_date: e.target.value})}
                                        disabled={!isEditing}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Base Ride Fare (₹)</label>
                                    <input 
                                        type="number" 
                                        className={`mt-1 block w-full border-gray-300 rounded-md shadow-sm ${!isEditing && 'bg-gray-50 cursor-not-allowed'}`}
                                        value={availForm.base_fare}
                                        onChange={e => setAvailForm({...availForm, base_fare: e.target.value})}
                                        disabled={!isEditing}
                                        required
                                        min="100"
                                        step="50"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Serviceable Destinations</label>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                    {locations.map(loc => (
                                        <label key={loc} className={`flex items-center space-x-2 p-2 rounded border transition-colors ${availForm.serviceable_destinations.includes(loc) ? 'bg-indigo-50 border-indigo-200' : 'bg-gray-50 border-gray-200'} ${isEditing ? 'cursor-pointer hover:bg-gray-100' : 'cursor-default'}`}>
                                            <input 
                                                type="checkbox" 
                                                checked={availForm.serviceable_destinations.includes(loc)}
                                                onChange={() => toggleDest(loc)}
                                                disabled={!isEditing}
                                                className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                            />
                                            <span className="text-sm">{loc}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                            <div className="flex space-x-3">
                                <button type="submit" className={`px-6 py-2 rounded-md font-bold shadow-sm transition-colors ${isEditing ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-indigo-600 hover:bg-indigo-700 text-white'}`}>
                                    {isEditing ? 'Save Availability' : 'Edit Availability'}
                                </button>
                                {isEditing && (
                                    <button type="button" onClick={() => setIsEditing(false)} className="bg-gray-200 text-gray-700 px-6 py-2 rounded-md font-bold hover:bg-gray-300 transition-colors">
                                        Cancel
                                    </button>
                                )}
                            </div>
                        </form>
                    </div>

                    {/* Cab Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                            <p className="text-gray-500 text-sm">Cab Status</p>
                            <p className="text-2xl font-bold text-indigo-600 capitalize">{cab?.status || 'Offline'}</p>
                        </div>
                        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                            <p className="text-gray-500 text-sm">Vehicle Plate</p>
                            <p className="text-2xl font-bold font-mono tracking-tighter uppercase">{cab?.vehicle_number || '-'}</p>
                        </div>
                        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                            <p className="text-gray-500 text-sm">Model</p>
                            <p className="text-2xl font-bold">{cab?.model || '-'}</p>
                        </div>
                    </div>

                    {/* Pending Requests */}
                    <section className="bg-white p-6 shadow sm:rounded-lg">
                        <h3 className="text-lg font-bold mb-4 text-indigo-900">Pending Ride Requests ({ride_requests.length})</h3>
                        {ride_requests.length > 0 ? ride_requests.map(r => (
                            <div key={r.id} className="border p-4 rounded-lg flex justify-between items-center mb-4 bg-gray-50 hover:border-indigo-300 transition-colors shadow-sm">
                                <div>
                                    <p className="font-bold">Passenger: {r.booking.user.name}</p>
                                    <p className="text-sm text-gray-600">{r.pickup_location} ➔ {r.drop_location}</p>
                                    <p className="text-xs font-bold text-green-600 mt-1">Total Fare: ₹{r.booking.total_fare}</p>
                                </div>
                                <button 
                                    onClick={() => handleAction(r.id, 'accept')}
                                    className="bg-green-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-green-700 shadow-lg shadow-green-100 transition-transform active:scale-95"
                                >
                                    Accept Request
                                </button>
                            </div>
                        )) : <p className="text-gray-500 italic text-center py-6">No pending requests available at the moment.</p>}
                    </section>

                    {/* Active Rides */}
                    <section className="bg-white p-6 shadow sm:rounded-lg">
                        <h3 className="text-lg font-bold mb-4">Active Trip Management</h3>
                        {active_rides.length > 0 ? active_rides.map(r => (
                            <div key={r.id} className="border-l-8 border-indigo-600 p-5 rounded-lg bg-indigo-50/30 flex justify-between items-center mb-4 shadow-sm">
                                <div>
                                    <p className="font-bold text-lg">{r.booking.user.name}</p>
                                    <div className="flex items-center mt-1 space-x-2">
                                        <span className="px-2 py-0.5 bg-indigo-600 text-white text-[10px] font-black rounded uppercase tracking-wider">{r.status}</span>
                                        <p className="text-sm text-gray-500">To: {r.drop_location}</p>
                                    </div>
                                </div>
                                <div className="space-x-3">
                                    {r.status === 'assigned' && (
                                        <button 
                                            onClick={() => handleAction(r.id, 'start')}
                                            className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700 shadow-md shadow-blue-100"
                                        >
                                            Start Trip
                                        </button>
                                    )}
                                    {r.status === 'started' && (
                                        <button 
                                            onClick={() => handleAction(r.id, 'end')}
                                            className="bg-red-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-red-700 shadow-md shadow-red-100"
                                        >
                                            Complete Trip
                                        </button>
                                    )}
                                </div>
                            </div>
                        )) : <p className="text-gray-500 italic text-center py-6">No active trips in progress.</p>}
                    </section>

                    {/* History */}
                    <section className="bg-white p-6 shadow sm:rounded-lg">
                        <h3 className="text-lg font-bold mb-4 text-gray-400">Recent Completed Trips</h3>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead>
                                    <tr className="text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                                        <th className="pb-3">Passenger</th>
                                        <th className="pb-3">Route</th>
                                        <th className="pb-3">Total Fare</th>
                                        <th className="pb-3">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="text-sm divide-y divide-gray-100">
                                    {ride_history.map(h => (
                                        <tr key={h.id}>
                                            <td className="py-4 font-medium">{h.booking.user.name}</td>
                                            <td className="py-4 text-gray-500">{h.pickup_location} ➔ {h.drop_location}</td>
                                            <td className="py-4 font-bold text-gray-700">₹{h.booking.total_fare}</td>
                                            <td className="py-4">
                                                <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">Done</span>
                                            </td>
                                        </tr>
                                    ))}
                                    {ride_history.length === 0 && (
                                        <tr><td colSpan="4" className="py-8 text-center text-gray-400 italic">No trip history found.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
