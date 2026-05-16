import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import Notification from '@/Components/Notification';
import ConfirmationModal from '@/Components/ConfirmationModal';
import RideMap from '@/Components/RideMap';

export default function Dashboard({ auth }) {
    const [options, setOptions] = useState({ sources: [], destinations: [], dates: [] });
    const [searchForm, setSearchForm] = useState({ source: '', destination: '', date: '', preference: 'bus' });
    const [results, setResults] = useState(null);
    const [bookings, setBookings] = useState([]);
    const [message, setMessage] = useState('');
    
    // Notification State
    const [notification, setNotification] = useState({ show: false, type: 'success', message: '' });

    const notify = (message, type = 'success') => {
        setNotification({ show: true, type, message });
        if (type !== 'error') {
            setTimeout(() => setNotification(prev => ({ ...prev, show: false })), 5000);
        }
    };
    
    // Confirmation State
    const [confirmModal, setConfirmModal] = useState({ show: false, data: null });

    const openConfirm = (type, data, fare, seats) => {
        const totalFare = type === 'cab' ? fare : (seatSelector.baseFare + (seatSelector.fare * seats.length));
        setConfirmModal({
            show: true,
            data: { type, data, fare, seats, totalFare }
        });
    };
    
    // Seat Selector State
    const [selectedSeats, setSelectedSeats] = useState([]);
    const [seatSelector, setSeatSelector] = useState({ 
        show: false, 
        type: '', 
        data: null, 
        fare: 0, 
        bookedSeats: [], 
        capacity: 40,
        busName: '',
        baseFare: 0
    });

    useEffect(() => {
        axios.get('/api/transport/options').then(res => setOptions(res.data));
        fetchBookings();
    }, []);

    const fetchBookings = () => {
        axios.get('/api/bookings').then(res => setBookings(res.data));
    };

    const ongoingBookings = bookings.filter(b => {
        const isCancelled = b.status === 'cancelled';
        const isCompleted = b.status === 'completed';
        if (isCancelled || isCompleted) return false;

        const cabStarted = b.cab_booking && b.cab_booking.status === 'started';
        const busBookingData = (Array.isArray(b.bus_booking) && b.bus_booking.length > 0) 
            ? b.bus_booking[0] 
            : (b.bus_booking || null);
        
        const busObj = busBookingData?.schedule?.bus || busBookingData?.bus || null;
        const busStarted = busObj && busObj.status === 'started';
        
        const hybridCabStarted = b.hybrid_route?.cab_booking && b.hybrid_route.cab_booking.status === 'started';
        
        return cabStarted || busStarted || hybridCabStarted;
    });

    const handleSearch = (e) => {
        e.preventDefault();
        axios.post('/api/transport/search', searchForm).then(res => {
            setResults(res.data);
        });
    };

    const openSeatSelector = (type, data, fare, bookedSeats, capacity, busName, baseFare = 0) => {
        setSelectedSeats([]); // Reset seats
        // Ensure bookedSeats are treated as strings for consistent comparison
        const sanitizedBookedSeats = (bookedSeats || []).map(s => s.toString());
        setSeatSelector({ show: true, type, data, fare, bookedSeats: sanitizedBookedSeats, capacity, busName, baseFare });
    };

    const handleBooking = (type, data, fare, seatsOverride = null) => {
        const seats = seatsOverride || [];
        
        // Check if we need to open seat selector
        if ((type === 'bus' || type === 'hybrid') && seats.length === 0) {
            const isBus = type === 'bus';
            const busData = isBus ? data : data.bus;
            const cabData = isBus ? { fare: 0 } : data.cab;

            openSeatSelector(
                type, 
                data, 
                busData.fare, 
                busData.booked_seats || [], 
                busData.capacity || 40,
                isBus ? data.name : busData.name,
                cabData.fare || 0
            );
            return;
        }

        openConfirm(type, data, fare, seats);
    };

    const processBooking = () => {
        const { type, data, seats } = confirmModal.data;
        setConfirmModal({ ...confirmModal, show: false });

        let endpoint = `/api/bookings/${type}`;
        const bookingData = { 
            ...searchForm,
            seats,
            ...(type === 'bus' ? { schedule_id: data.schedule_id || null, bus_id: data.bus_id || null } : {}),
            ...(type === 'cab' ? { cab_id: data.cab_id } : {}),
            ...(type === 'hybrid' ? { cab_id: data.cab.cab_id, schedule_id: data.bus.id } : {}),
        };

        axios.post(endpoint, bookingData).then(res => {
            notify(res.data.message);
            setResults(null);
            setSeatSelector(prev => ({ ...prev, show: false }));
            setSelectedSeats([]);
            fetchBookings();
            router.reload({ only: ['auth'] });
            setTimeout(() => setMessage(''), 5000);
        }).catch(err => {
            notify(err.response?.data?.message || 'Booking failed', 'error');
        });
    };

    const cancelBooking = (id) => {
        axios.post(`/api/bookings/${id}/cancel`).then((res) => {
            notify(res.data.message);
            fetchBookings();
            router.reload({ only: ['auth'] });
        });
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    Passenger Dashboard
                </h2>
            }
        >
            <Head title="Passenger Dashboard" />

            <Notification 
                show={notification.show} 
                type={notification.type} 
                message={notification.message} 
                onClose={() => setNotification({ ...notification, show: false })} 
            />

            <ConfirmationModal 
                show={confirmModal.show}
                onClose={() => setConfirmModal({ ...confirmModal, show: false })}
                onConfirm={processBooking}
                title="Confirm Booking"
                message={confirmModal.data ? `This will deduct ₹${confirmModal.data.totalFare} from your wallet balance. Do you want to proceed?` : ''}
                confirmText="Yes, Book Now"
            />

            {/* Live Tracking Section */}
            {ongoingBookings.length > 0 && (
                <div className="pt-12 pb-6">
                    <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-4">
                        <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter flex items-center">
                            <span className="mr-2 animate-pulse text-red-600">●</span>
                            Live Journey Tracking
                        </h3>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {ongoingBookings.map(b => {
                                const busBookingData = (Array.isArray(b.bus_booking) && b.bus_booking.length > 0) 
                                    ? b.bus_booking[0] 
                                    : (b.bus_booking || null);

                                const busObj = busBookingData?.schedule?.bus || busBookingData?.bus || null;

                                const isCab = b.type === 'cab' || (b.type === 'hybrid' && b.cab_booking?.status === 'started');
                                const isBus = b.type === 'bus' || (b.type === 'hybrid' && busObj?.status === 'started');

                                const rideId = isCab ? b.cab_booking?.id : busObj?.id;

                                if (!rideId) return null;

                                return (
                                    <div key={b.id} className="bg-white p-2 rounded-3xl shadow-lg border border-indigo-100 overflow-hidden">
                                        <div className="p-4 flex justify-between items-center">
                                            <div>
                                                <span className={`text-[10px] font-black uppercase ${isCab ? 'bg-blue-100 text-blue-700' : 'bg-indigo-100 text-indigo-700'} px-2 py-0.5 rounded mr-2`}>
                                                    {isCab ? 'Cab' : 'Bus'}
                                                </span>
                                                <span className="text-sm font-black text-gray-800 uppercase tracking-tighter">
                                                    {isCab ? (b.cab_booking?.cab?.vehicle_number) : (busObj?.bus_number)}
                                                </span>
                                            </div>
                                            <div className="flex items-center text-xs font-bold text-gray-400">
                                                <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                                                Real-time Tracking
                                            </div>
                                        </div>
                                        <RideMap 
                                            rideType={isCab ? 'cab' : 'bus'} 
                                            rideId={rideId} 
                                        />
                                    </div>
                                );
                            })}

                        </div>
                    </div>
                </div>
            )}

            {seatSelector.show && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden">
                        <div className="p-6 border-b flex justify-between items-center bg-indigo-50">
                            <div>
                                <h3 className="text-xl font-black text-indigo-900">{seatSelector.busName}</h3>
                                <p className="text-sm text-indigo-600 font-bold uppercase tracking-widest">Select Your Seats</p>
                            </div>
                            <button onClick={() => setSeatSelector({...seatSelector, show: false})} className="text-gray-400 hover:text-gray-600">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                            </button>
                        </div>
                        
                        <div className="p-8">
                            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3 mb-8">
                                {Array.from({ length: seatSelector.capacity }, (_, i) => i + 1).map(seat => {
                                    const isBooked = seatSelector.bookedSeats.includes(seat.toString());
                                    const isSelected = selectedSeats.includes(seat);
                                    return (
                                        <button
                                            key={seat}
                                            disabled={isBooked}
                                            onClick={() => setSelectedSeats(prev => prev.includes(seat) ? prev.filter(s => s !== seat) : [...prev, seat])}
                                            className={`h-10 w-10 rounded-lg flex items-center justify-center text-xs font-black transition-all transform active:scale-90
                                                ${isBooked ? 'bg-gray-100 text-gray-300 cursor-not-allowed border-2 border-gray-200' : 
                                                  isSelected ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 ring-2 ring-indigo-300' : 
                                                  'bg-white text-indigo-600 border-2 border-indigo-100 hover:border-indigo-400 hover:bg-indigo-50'}`}
                                        >
                                            {seat}
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="flex flex-wrap gap-4 mb-8 text-xs font-bold uppercase tracking-wider justify-center">
                                <div className="flex items-center"><span className="w-4 h-4 bg-indigo-600 rounded mr-2"></span> Selected</div>
                                <div className="flex items-center"><span className="w-4 h-4 bg-gray-100 border border-gray-200 rounded mr-2"></span> Booked</div>
                                <div className="flex items-center"><span className="w-4 h-4 bg-white border-2 border-indigo-100 rounded mr-2"></span> Available</div>
                            </div>

                            <div className="bg-indigo-950 p-6 rounded-2xl text-white flex justify-between items-center">
                                <div>
                                    <p className="text-indigo-300 text-[10px] font-black uppercase mb-1">Total Bill Amount</p>
                                    <p className="text-3xl font-black">₹{seatSelector.baseFare + (selectedSeats.length * seatSelector.fare)}</p>
                                    {seatSelector.baseFare > 0 && <p className="text-[10px] text-orange-400 font-bold uppercase">Incl. ₹{seatSelector.baseFare} Cab Fare</p>}
                                    <p className="text-[10px] text-indigo-400 font-bold italic mt-1">{selectedSeats.length} seats selected</p>
                                </div>
                                <button 
                                    disabled={selectedSeats.length === 0}
                                    onClick={() => handleBooking(seatSelector.type, seatSelector.data, seatSelector.fare, selectedSeats)}
                                    className={`px-8 py-3 rounded-xl font-black transition-all ${selectedSeats.length === 0 ? 'bg-white/10 text-white/30 cursor-not-allowed' : 'bg-white text-indigo-900 hover:bg-indigo-50 shadow-xl shadow-indigo-950/50'}`}
                                >
                                    Confirm Booking
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-6">
                    {/* Wallet Section */}
                    <div className="bg-indigo-900 p-6 rounded-2xl shadow-xl text-white flex justify-between items-center border-b-4 border-indigo-500">
                        <div>
                            <p className="text-indigo-200 text-xs font-black uppercase tracking-widest mb-1">Your EzRide Wallet</p>                            <p className="text-4xl font-black">₹{new Intl.NumberFormat().format(auth.user.wallet_balance)}</p>
                        </div>
                        <div className="bg-white/10 p-4 rounded-2xl">
                            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path></svg>
                        </div>
                    </div>

                    {/* Ongoing Rides Section */}
                    {ongoingBookings.length > 0 && (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-black text-indigo-900 flex items-center uppercase tracking-tighter">
                                    <span className="relative flex h-3 w-3 mr-3">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                                    </span>
                                    Ongoing Rides ({ongoingBookings.length})
                                </h3>
                                <span className="text-[10px] font-black text-indigo-400 bg-indigo-50 px-3 py-1 rounded-full uppercase">Real-time Tracking Active</span>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {ongoingBookings.map(b => {
                                    const busBookingData = Array.isArray(b.bus_booking) ? b.bus_booking[0] : b.bus_booking;
                                    const busObj = busBookingData?.schedule ? busBookingData.schedule.bus : busBookingData?.bus;
                                    const busNumber = busObj?.bus_number;
                                    const cabNumber = b.cab_booking?.cab?.vehicle_number || b.hybrid_route?.cab_booking?.cab?.vehicle_number;
                                    
                                    return (
                                        <div key={b.id} className="bg-white p-5 rounded-2xl border-2 border-green-100 shadow-sm flex items-center justify-between group hover:border-green-300 transition-all">
                                            <div className="flex items-center space-x-4">
                                                <div className={`p-3 rounded-xl ${b.type === 'cab' ? 'bg-blue-100 text-blue-600' : 'bg-indigo-100 text-indigo-600'}`}>
                                                    {b.type === 'cab' ? (
                                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                                    ) : (
                                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path></svg>
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="text-xs font-black text-gray-400 uppercase tracking-widest">{b.type} Trip</p>
                                                    <p className="text-lg font-black text-gray-900 leading-tight">
                                                        {b.type === 'bus' ? busNumber : (b.type === 'cab' ? cabNumber : 'Hybrid Journey')}
                                                    </p>
                                                    <p className="text-xs text-green-600 font-bold flex items-center mt-1">
                                                        <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1.5 animate-pulse"></span>
                                                        Journey in Progress
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-xs font-bold text-gray-400 uppercase">Paid</p>
                                                <p className="text-lg font-black text-indigo-950">₹{b.total_fare}</p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {message && (
                        <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded shadow-sm">
                            <p className="font-bold">Success</p>
                            <p>{message}</p>
                        </div>
                    )}

                    {/* Search Form */}
                    <div className="bg-white p-6 shadow-lg sm:rounded-2xl border border-gray-100">
                        <h3 className="text-lg font-black text-gray-900 mb-6 flex items-center">
                            <span className="bg-indigo-100 p-1.5 rounded-lg mr-2">🔍</span>
                            Search Your Journey
                        </h3>
                        <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-5 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">From</label>
                                <select 
                                    className="mt-1 block w-full border-gray-200 rounded-xl shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                                    value={searchForm.source}
                                    onChange={e => setSearchForm({...searchForm, source: e.target.value})}
                                    required
                                >
                                    <option value="">Starting Point</option>
                                    {options.sources.map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">To</label>
                                <select 
                                    className="mt-1 block w-full border-gray-200 rounded-xl shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                                    value={searchForm.destination}
                                    onChange={e => setSearchForm({...searchForm, destination: e.target.value})}
                                    required
                                >
                                    <option value="">Destination</option>
                                    {options.destinations.map(d => <option key={d} value={d}>{d}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Date</label>
                                <select 
                                    className="mt-1 block w-full border-gray-200 rounded-xl shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                                    value={searchForm.date}
                                    onChange={e => setSearchForm({...searchForm, date: e.target.value})}
                                    required
                                >
                                    <option value="">Travel Date</option>
                                    {options.dates.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Preference</label>
                                <select 
                                    className="mt-1 block w-full border-gray-200 rounded-xl shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                                    value={searchForm.preference}
                                    onChange={e => setSearchForm({...searchForm, preference: e.target.value})}
                                >
                                    <option value="bus">Prefer Bus First</option>
                                    <option value="cab">Prefer Cab First</option>
                                </select>
                            </div>
                            <div className="flex items-end">
                                <button type="submit" className="w-full bg-indigo-600 text-white h-[42px] rounded-xl font-black hover:bg-indigo-700 transition shadow-lg shadow-indigo-100 uppercase tracking-tighter">
                                    Find Rides
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Results */}
                    {results && (
                        <div className="space-y-6">
                            <section className="bg-white p-6 shadow-lg sm:rounded-2xl border border-gray-100">
                                <h3 className="text-lg font-black text-gray-900 mb-6 flex items-center uppercase tracking-tighter">
                                    <span className="mr-2">🚀</span> Available Options
                                </h3>
                                {results.results.length > 0 ? results.results.map((item, i) => (
                                    <div key={item.id} className={`border p-5 rounded-2xl mb-4 flex flex-col md:flex-row justify-between items-center transition-all hover:border-indigo-300 ${item.type === 'cab' ? 'bg-blue-50/50' : 'bg-gray-50/50'}`}>
                                        <div className="mb-4 md:mb-0">
                                            <div className="flex items-center space-x-2 mb-1">
                                                <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${item.type === 'cab' ? 'bg-blue-600 text-white' : 'bg-indigo-600 text-white'}`}>
                                                    {item.type}
                                                </span>
                                                <p className="font-black text-lg text-gray-800">{item.name}</p>
                                            </div>
                                            {item.type === 'bus' ? (
                                                <p className="text-sm text-gray-600 font-medium">
                                                    {item.departure} ➔ {item.arrival} • {item.operator}
                                                </p>
                                            ) : (
                                                <p className="text-sm text-gray-600 font-medium">
                                                    Driver: {item.driver} • {item.status}
                                                </p>
                                            )}
                                        </div>
                                        <div className="text-center md:text-right">
                                            <p className="text-2xl font-black text-indigo-950">₹{item.fare}</p>
                                            <button 
                                                onClick={() => handleBooking(item.type, item, item.fare)} 
                                                className={`mt-2 ${item.type === 'cab' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-indigo-600 hover:bg-indigo-700'} text-white text-xs py-2 px-6 rounded-xl font-black shadow-md transition transform active:scale-95`}
                                            >
                                                Book This {item.type}
                                            </button>
                                        </div>
                                    </div>
                                )) : <p className="text-gray-500 italic text-center py-10">No direct rides found matching your criteria.</p>}
                            </section>

                            {results.hybrid_routes.length > 0 && (
                                <section className="bg-orange-50 p-6 shadow-lg sm:rounded-2xl border-2 border-orange-200">
                                    <h3 className="text-lg font-black text-orange-600 mb-6 flex items-center uppercase tracking-tighter">
                                        <span className="mr-2">⚡</span> Smart Hybrid Recommendation
                                    </h3>
                                    {results.hybrid_routes.map((h, i) => (
                                        <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-orange-100 mb-4">
                                            <div className="flex flex-col md:flex-row justify-between items-center mb-6">
                                                <div className="flex-1 text-center md:text-left">
                                                    <p className="text-[10px] font-black text-orange-500 uppercase">Part 1: Cab</p>
                                                    <p className="font-bold text-gray-800">{searchForm.source} ➔ {h.transfer_point}</p>
                                                </div>
                                                <div className="mx-4 text-orange-300 font-black text-2xl animate-pulse my-2 md:my-0">➔</div>
                                                <div className="flex-1 text-center md:text-right">
                                                    <p className="text-[10px] font-black text-indigo-500 uppercase">Part 2: Bus</p>
                                                    <p className="font-bold text-gray-800">{h.transfer_point} ➔ {searchForm.destination}</p>
                                                    <p className="text-xs text-gray-400">Dept: {h.bus.departure}</p>
                                                </div>
                                            </div>
                                            <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                                                <div>
                                                    <p className="text-[10px] font-bold text-gray-400 uppercase">Total Trip Fare</p>
                                                    <p className="text-2xl font-black text-gray-900">₹{h.total_fare}</p>
                                                </div>
                                                <button 
                                                    onClick={() => handleBooking('hybrid', h, h.total_fare)} 
                                                    className="bg-orange-600 text-white py-3 px-8 rounded-xl font-black shadow-lg shadow-orange-100 hover:bg-orange-700 transition transform active:scale-95"
                                                >
                                                    Book Complete Journey
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </section>
                            )}
                        </div>
                    )}

                    {/* Bookings */}
                    <div className="bg-white p-6 shadow-lg sm:rounded-2xl border border-gray-100">
                        <h3 className="text-lg font-black text-gray-900 mb-6 uppercase tracking-tighter">Your Recent Bookings</h3>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-100 text-sm">
                                <thead>
                                    <tr className="bg-gray-50/50">
                                        <th className="px-6 py-4 text-left font-black text-gray-400 uppercase tracking-widest text-[10px]">Type</th>
                                        <th className="px-6 py-4 text-left font-black text-gray-400 uppercase tracking-widest text-[10px]">Details</th>
                                        <th className="px-6 py-4 text-left font-black text-gray-400 uppercase tracking-widest text-[10px]">Fare</th>
                                        <th className="px-6 py-4 text-left font-black text-gray-400 uppercase tracking-widest text-[10px]">Status</th>
                                        <th className="px-6 py-4 text-left font-black text-gray-400 uppercase tracking-widest text-[10px]">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {bookings.map(b => (
                                        <tr key={b.id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${b.type === 'cab' ? 'bg-blue-100 text-blue-700' : 'bg-indigo-100 text-indigo-700'}`}>
                                                    {b.type}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-gray-700 font-medium">
                                                {b.type === 'bus' && ((Array.isArray(b.bus_booking) ? b.bus_booking[0] : b.bus_booking)?.schedule?.bus?.bus_number || 'Reserved Bus')}
                                                {b.type === 'cab' && (b.cab_booking?.cab?.vehicle_number || 'Pending Assignment')}
                                                {b.type === 'hybrid' && 'Cab + Bus Transfer'}
                                            </td>
                                            <td className="px-6 py-4 font-black text-gray-900">₹{b.total_fare}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${b.status === 'confirmed' || b.status === 'completed' ? 'bg-green-100 text-green-700' : (b.status === 'cancelled' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700')}`}>
                                                    {b.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                {(() => {
                                                    const isCancelled = b.status === 'cancelled';
                                                    const isCompleted = b.status === 'completed';
                                                    
                                                    // Cab progress check
                                                    const cabStarted = b.cab_booking && b.cab_booking.status === 'started';
                                                    const cabCompleted = b.cab_booking && b.cab_booking.status === 'completed';
                                                    
                                                    // Bus progress check
                                                    const busBookingData = Array.isArray(b.bus_booking) ? b.bus_booking[0] : b.bus_booking;
                                                    const busObj = busBookingData?.schedule ? busBookingData.schedule.bus : busBookingData?.bus;
                                                    const busStarted = busObj && busObj.status === 'started';
                                                    // Bus booking itself can also have completed status
                                                    const busBookingCompleted = busBookingData && busBookingData.status === 'completed';

                                                    // Hybrid progress check
                                                    const hybridCabStarted = b.hybrid_route?.cab_booking && b.hybrid_route.cab_booking.status === 'started';
                                                    const hybridBusBookingData = Array.isArray(b.bus_booking) ? b.bus_booking[0] : b.bus_booking;
                                                    const hybridBusObj = hybridBusBookingData?.schedule ? hybridBusBookingData.schedule.bus : hybridBusBookingData?.bus;
                                                    const hybridBusStarted = hybridBusObj && hybridBusObj.status === 'started';

                                                    if (isCancelled) return <span className="text-gray-400 text-xs italic">Cancelled</span>;
                                                    if (isCompleted || cabCompleted || busBookingCompleted) return <span className="text-green-600 font-bold text-xs uppercase tracking-tighter">Completed</span>;
                                                    
                                                    if (cabStarted || busStarted || hybridCabStarted || hybridBusStarted) {
                                                        return <span className="text-indigo-600 font-bold text-xs uppercase tracking-tighter animate-pulse">Journey in Progress</span>;
                                                    }

                                                    return (
                                                        <button onClick={() => cancelBooking(b.id)} className="text-red-500 font-bold hover:underline text-xs">
                                                            Cancel & Refund
                                                        </button>
                                                    );
                                                })()}
                                            </td>
                                        </tr>
                                    ))}
                                    {bookings.length === 0 && (
                                        <tr><td colSpan="5" className="py-10 text-center text-gray-400 italic font-medium">No bookings found in your account.</td></tr>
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
