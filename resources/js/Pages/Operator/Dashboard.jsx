import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import Notification from '@/Components/Notification';

const SeatOccupancyModal = ({ show, onClose, bookedSeats, capacity, busNumber }) => {
    if (!show) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden">
                <div className="p-6 border-b flex justify-between items-center bg-indigo-50">
                    <div>
                        <h3 className="text-xl font-black text-indigo-900">{busNumber}</h3>
                        <p className="text-sm text-indigo-600 font-bold uppercase tracking-widest">Live Seat Occupancy</p>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                    </button>
                </div>
                
                <div className="p-8 max-h-[70vh] overflow-y-auto">
                    <div className="flex justify-center mb-8 space-x-6 text-[10px] font-black uppercase">
                        <div className="flex items-center"><span className="w-4 h-4 bg-indigo-600 rounded mr-2"></span> Occupied</div>
                        <div className="flex items-center"><span className="w-4 h-4 bg-white border-2 border-gray-100 rounded mr-2"></span> Available</div>
                    </div>

                    <div className="bg-gray-50/50 p-8 rounded-3xl border-2 border-dashed border-gray-200">
                        <div className="max-w-md mx-auto">
                            {/* Front/Engine Area */}
                            <div className="flex justify-between items-center mb-10 pb-6 border-b border-gray-200">
                                <div className="bg-gray-800 text-white p-3 rounded-lg text-[10px] font-black uppercase tracking-widest shadow-lg">Driver</div>
                                <div className="w-12 h-6 bg-gray-200 rounded-t-full border-2 border-gray-300"></div>
                            </div>

                            <div className="grid grid-cols-4 gap-4">
                                {Array.from({ length: capacity || 40 }, (_, i) => i + 1).map(seat => {
                                    const isBooked = bookedSeats.includes(seat);
                                    return (
                                        <div
                                            key={seat}
                                            className={`h-12 w-full rounded-xl flex flex-col items-center justify-center transition-all
                                                ${isBooked ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100 scale-105 border-b-4 border-indigo-800' : 'bg-white text-gray-400 border-2 border-gray-100'}`}
                                        >
                                            <span className="text-[10px] font-black">{seat}</span>
                                            {isBooked && <span className="text-[8px] font-bold opacity-75">Occupied</span>}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
                
                <div className="p-6 border-t bg-gray-50 flex justify-end">
                    <button onClick={onClose} className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-black hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition">
                        Close View
                    </button>
                </div>
            </div>
        </div>
    );
};

export default function BusDriverDashboard({ auth, bus, ride_bookings }) {
    const [isEditing, setIsEditing] = useState(false);
    const [showOccupancy, setShowOccupancy] = useState(false);
    const [availForm, setAvailForm] = useState({
        current_location: bus?.current_location || '',
        serviceable_destinations: bus?.serviceable_destinations || [],
        available_date: bus?.available_date || '',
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
        setAvailForm({
            current_location: bus?.current_location || '',
            serviceable_destinations: bus?.serviceable_destinations || [],
            available_date: bus?.available_date || '',
        });
    }, [bus]);

    const handleAvailSubmit = (e) => {
        e.preventDefault();
        if (!isEditing) {
            setIsEditing(true);
            return;
        }
        
        axios.post('/api/dashboard/availability', availForm).then(res => {
            setIsEditing(false);
            notify('Bus availability updated!');
            router.reload({ 
                only: ['bus'],
                preserveScroll: true 
            });
        }).catch(err => {
            notify('Failed to update availability', 'error');
        });
    };

    const handleTripAction = (action) => {
        router.post(`/api/rides/bus/${action}`, {}, {
            onSuccess: (page) => {
                // If the controller returns a message in flash session or we need to notify manually
                notify(action === 'start' ? 'Bus trip started! No more bookings allowed.' : 'Bus trip completed! Ready for next journey.');
            },
            onError: (errors) => {
                notify('Action failed. Please try again.', 'error');
            }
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
        if (bus?.status === 'started' && !locationInterval) {
            console.log('Starting GPS tracking for bus:', bus.id);
            const interval = setInterval(() => {
                if ("geolocation" in navigator) {
                    navigator.geolocation.getCurrentPosition((position) => {
                        const { latitude, longitude, heading, speed } = position.coords;
                        axios.post('/api/location/update', {
                            ride_type: 'bus',
                            ride_id: bus.id,
                            latitude,
                            longitude,
                            heading,
                            speed
                        }).catch(err => console.error('Bus location update failed:', err));
                    }, (err) => console.error('Geolocation error:', err), {
                        enableHighAccuracy: true
                    });
                }
            }, 10000);
            setLocationInterval(interval);
        } else if (bus?.status !== 'started' && locationInterval) {
            console.log('Stopping Bus GPS tracking');
            clearInterval(locationInterval);
            setLocationInterval(null);
        }

        return () => {
            if (locationInterval) clearInterval(locationInterval);
        };
    }, [bus, locationInterval]);

    const bookedSeatNumbers = ride_bookings.filter(rb => rb.status === 'booked').map(rb => parseInt(rb.seat_number));

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Bus Driver Dashboard</h2>}
        >
            <Head title="Bus Driver Dashboard" />

            <Notification 
                show={notification.show} 
                type={notification.type} 
                message={notification.message} 
                onClose={() => setNotification({ ...notification, show: false })} 
            />

            <SeatOccupancyModal 
                show={showOccupancy} 
                onClose={() => setShowOccupancy(false)} 
                bookedSeats={bookedSeatNumbers}
                capacity={bus?.capacity}
                busNumber={bus?.bus_number}
            />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-6">
                    {/* Wallet Section */}
                    <div className="bg-orange-600 p-6 rounded-2xl shadow-lg text-white flex justify-between items-center">
                        <div>
                            <p className="text-orange-100 text-xs font-black uppercase tracking-widest">Earnings Wallet</p>
                            <p className="text-4xl font-black mt-1">₹{new Intl.NumberFormat().format(auth.user.wallet_balance)}</p>
                        </div>
                        <div className="bg-white/10 p-3 rounded-full">
                            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Bus Info & Quick Stats */}
                        <div className="bg-white p-6 shadow-sm rounded-2xl border border-gray-100">
                            <div className="flex justify-between items-start mb-6">
                                <div>
                                    <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest mb-1">Your Managed Bus</p>
                                    <h3 className="text-3xl font-black text-gray-900">{bus?.bus_number}</h3>
                                    <p className="text-sm text-gray-400 font-bold uppercase tracking-tight">{bus?.model}</p>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${bus?.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                                    {bus?.status}
                                </span>
                            </div>
                            
                            <div className="grid grid-cols-3 gap-4 mb-8">
                                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                                    <p className="text-[10px] font-black text-gray-400 uppercase">Capacity</p>
                                    <p className="text-xl font-black text-gray-800">{bus?.capacity}</p>
                                </div>
                                <div className="bg-indigo-50 p-4 rounded-2xl border border-indigo-100">
                                    <p className="text-[10px] font-black text-indigo-400 uppercase">Booked</p>
                                    <p className="text-xl font-black text-indigo-700">{bookedSeatNumbers.length}</p>
                                </div>
                                <div className="bg-green-50 p-4 rounded-2xl border border-green-100">
                                    <p className="text-[10px] font-black text-green-400 uppercase">Available</p>
                                    <p className="text-xl font-black text-green-700">{bus?.capacity - bookedSeatNumbers.length}</p>
                                </div>
                            </div>

                            <button 
                                onClick={() => setShowOccupancy(true)}
                                className="w-full bg-indigo-50 text-indigo-600 py-4 rounded-xl font-black hover:bg-indigo-100 transition flex items-center justify-center border-2 border-indigo-100"
                            >
                                <span className="mr-2">💺</span> View Live Seat Map
                            </button>
                        </div>

                        {/* Trip Management Controls */}
                        <div className="bg-white p-6 shadow-sm rounded-2xl border border-gray-100 flex flex-col justify-between">
                            <div>
                                <h3 className="text-sm font-black text-gray-900 mb-2 uppercase tracking-tighter">Ride Lifecycle Control</h3>
                                <p className="text-xs text-gray-400 font-medium mb-6">Manage the current trip status to control bookings and passenger visibility.</p>
                            </div>

                            <div className="space-y-4">
                                {bus?.status === 'active' ? (
                                    <button 
                                        onClick={() => handleTripAction('start')}
                                        className="w-full bg-blue-600 text-white py-5 rounded-2xl font-black hover:bg-blue-700 shadow-xl shadow-blue-100 transition transform active:scale-[0.98] flex items-center justify-center"
                                    >
                                        <span className="mr-3 text-2xl">▶</span> Start Today's Ride
                                    </button>
                                ) : (
                                    <button 
                                        onClick={() => handleTripAction('end')}
                                        className="w-full bg-red-600 text-white py-5 rounded-2xl font-black hover:bg-red-700 shadow-xl shadow-red-100 transition transform active:scale-[0.98] flex items-center justify-center"
                                    >
                                        <span className="mr-3 text-2xl">■</span> Mark Journey as Completed
                                    </button>
                                )}
                                <div className="p-4 bg-gray-50 rounded-xl text-center">
                                    <p className="text-[10px] text-gray-500 font-bold uppercase italic">
                                        {bus?.status === 'active' 
                                            ? "Locks further bookings for today." 
                                            : "Clears current bookings for the next cycle."}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Availability Form */}
                        <div className="bg-white p-6 shadow-sm rounded-2xl border border-gray-100">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-sm font-black text-gray-900 uppercase tracking-tighter">Set Coverage & Availability</h3>
                                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${isEditing ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                                    {isEditing ? 'Editing Mode' : 'Active View'}
                                </span>
                            </div>
                            <form onSubmit={handleAvailSubmit} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">Starting Location</label>
                                        <select 
                                            className={`mt-1 block w-full border-gray-300 rounded-xl shadow-sm ${!isEditing && 'bg-gray-50 cursor-not-allowed'}`}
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
                                        <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">Available Date</label>
                                        <input 
                                            type="date" 
                                            className={`mt-1 block w-full border-gray-300 rounded-xl shadow-sm ${!isEditing && 'bg-gray-50 cursor-not-allowed'}`}
                                            value={availForm.available_date}
                                            onChange={e => setAvailForm({...availForm, available_date: e.target.value})}
                                            disabled={!isEditing}
                                            required
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black text-gray-400 uppercase mb-2">Serviceable Destinations</label>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                        {locations.map(loc => (
                                            <label key={loc} className={`flex items-center space-x-2 p-2 rounded-xl border transition-colors ${availForm.serviceable_destinations.includes(loc) ? 'bg-indigo-50 border-indigo-200' : 'bg-gray-50 border-gray-200'} ${isEditing ? 'cursor-pointer hover:bg-gray-100' : 'cursor-default'}`}>
                                                <input 
                                                    type="checkbox" 
                                                    checked={availForm.serviceable_destinations.includes(loc)}
                                                    onChange={() => toggleDest(loc)}
                                                    disabled={!isEditing}
                                                    className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                                />
                                                <span className="text-sm font-medium">{loc}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                                <div className="flex space-x-3 pt-2">
                                    <button type="submit" className={`flex-1 py-3 rounded-xl font-black shadow-sm transition-colors ${isEditing ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-indigo-600 hover:bg-indigo-700 text-white uppercase tracking-tighter'}`}>
                                        {isEditing ? 'Save Availability' : 'Edit Availability'}
                                    </button>
                                    {isEditing && (
                                        <button type="button" onClick={() => setIsEditing(false)} className="bg-gray-200 text-gray-700 px-6 py-3 rounded-xl font-black hover:bg-gray-300 transition-colors uppercase tracking-tighter">
                                            Cancel
                                        </button>
                                    )}
                                </div>
                            </form>
                        </div>
                    </div>

                    <div className="bg-white p-6 shadow-xl sm:rounded-2xl overflow-hidden border border-gray-100">
                        <h3 className="text-lg font-black text-gray-900 mb-6 flex items-center">
                            <span className="bg-green-100 p-1.5 rounded-lg mr-2">👥</span>
                            Booked Passengers ({ride_bookings.length})
                        </h3>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200 text-sm">
                                <thead>
                                    <tr className="bg-gray-50/50">
                                        <th className="px-6 py-4 text-left font-black text-gray-400 uppercase tracking-widest text-[10px]">Passenger Name</th>
                                        <th className="px-6 py-4 text-left font-black text-gray-400 uppercase tracking-widest text-[10px]">Route Details</th>
                                        <th className="px-6 py-4 text-left font-black text-gray-400 uppercase tracking-widest text-[10px]">Seat No</th>
                                        <th className="px-6 py-4 text-left font-black text-gray-400 uppercase tracking-widest text-[10px]">Fare Paid</th>
                                        <th className="px-6 py-4 text-left font-black text-gray-400 uppercase tracking-widest text-[10px]">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-100">
                                    {ride_bookings.map(rb => (
                                        <tr key={rb.id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="px-6 py-4 font-bold text-gray-800">{rb.booking.user.name}</td>
                                            <td className="px-6 py-4">
                                                {rb.schedule ? (
                                                    <span className="text-indigo-600 font-medium">{rb.schedule.route.name}</span>
                                                ) : (
                                                    <span className="text-orange-600 font-medium italic">On-Demand Request</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 font-mono text-gray-600">{rb.seat_number}</td>
                                            <td className="px-6 py-4 font-black">₹{rb.booking.total_fare}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${rb.status === 'booked' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                                                    {rb.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                    {ride_bookings.length === 0 && (
                                        <tr><td colSpan="5" className="py-10 text-center text-gray-400 italic font-medium">No passengers booked for your bus yet.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
