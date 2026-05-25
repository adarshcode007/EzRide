import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import Notification from '@/Components/Notification';
import ConfirmationModal from '@/Components/ConfirmationModal';
import PassengerNav from './Partials/PassengerNav';

export default function Search({ auth }) {
    const [options, setOptions] = useState({ sources: [], destinations: [], dates: [] });
    const [searchForm, setSearchForm] = useState({ source: '', destination: '', date: '', preference: 'bus' });
    const [results, setResults] = useState(null);
    const [message, setMessage] = useState('');
    const [processing, setProcessing] = useState(false);
    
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
        capacity: 45,
        busName: '',
        baseFare: 0
    });

    useEffect(() => {
        axios.get('/api/transport/options').then(res => setOptions(res.data));
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        axios.post('/api/transport/search', searchForm).then(res => {
            setResults(res.data);
        });
    };

    const openSeatSelector = (type, data, fare, bookedSeats, capacity, busName, baseFare = 0) => {
        setSelectedSeats([]); // Reset seats
        const sanitizedBookedSeats = (bookedSeats || []).map(s => s.toString());
        setSeatSelector({ show: true, type, data, fare, bookedSeats: sanitizedBookedSeats, capacity, busName, baseFare });
    };

    const handleBooking = (type, data, fare, seatsOverride = null) => {
        const seats = seatsOverride || [];
        
        if ((type === 'bus' || type === 'hybrid') && seats.length === 0) {
            const isBus = type === 'bus';
            const busData = isBus ? data : data.bus;
            const cabData = isBus ? { fare: 0 } : data.cab;

            openSeatSelector(
                type, 
                data, 
                busData.fare, 
                busData.booked_seats || [], 
                busData.capacity || 45,
                isBus ? data.name : busData.name,
                cabData.fare || 0
            );
            return;
        }

        openConfirm(type, data, fare, seats);
    };

    const processBooking = () => {
        if (processing) return;

        const { type, data, seats } = confirmModal.data;
        setProcessing(true);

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
            setConfirmModal({ show: false, data: null });
            setSeatSelector(prev => ({ ...prev, show: false }));
            setSelectedSeats([]);
            router.reload({ only: ['auth'] });
        }).catch(err => {
            notify(err.response?.data?.message || 'Booking failed', 'error');
        }).finally(() => {
            setProcessing(false);
        });
    };

    const handleSeatConfirm = () => {
        if (selectedSeats.length === 0) {
            notify('Please select at least one seat', 'error');
            return;
        }
        setSeatSelector({ ...seatSelector, show: false });
        handleBooking(seatSelector.type, seatSelector.data, seatSelector.fare, selectedSeats);
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800 tracking-tight">Book Your Ride</h2>}
        >
            <Head title="Book a Ride" />

            <Notification 
                show={notification.show} 
                type={notification.type} 
                message={notification.message} 
                onClose={() => setNotification({ ...notification, show: false })} 
            />

            <ConfirmationModal 
                show={confirmModal.show}
                onClose={() => !processing && setConfirmModal({ ...confirmModal, show: false })}
                onConfirm={processBooking}
                disabled={processing}
                title="Confirm Booking"
                message={confirmModal.data ? `This will deduct ₹${confirmModal.data.totalFare} from your wallet balance. Do you want to proceed?` : ''}
                confirmText={processing ? 'Processing...' : 'Yes, Book Now'}
            />

            {seatSelector.show && (
                <div className="fixed inset-0 bg-indigo-950/90 backdrop-blur-md flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden border border-indigo-100/50">
                        {/* Header */}
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-indigo-50/50 shrink-0">
                            <div>
                                <h3 className="text-xl font-black text-indigo-950 tracking-tight">{seatSelector.busName}</h3>
                                <p className="text-[10px] text-indigo-600 font-black uppercase tracking-[0.2em]">Select Your Seats</p>
                            </div>
                            <button onClick={() => setSeatSelector({...seatSelector, show: false})} className="bg-white p-2 rounded-full text-gray-400 hover:text-red-500 shadow-sm border border-gray-100 transition-all">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                            </button>
                        </div>

                        {/* Scrollable Content */}
                        <div className="p-4 md:p-8 bg-gray-50/30 overflow-y-auto flex-grow custom-scrollbar">
                            <div className="max-w-xs mx-auto bg-white p-6 rounded-[2.5rem] shadow-sm border border-indigo-100 mb-6">
                                <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-100">
                                    <div className="bg-gray-900 text-white px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] shadow-lg">Driver</div>
                                    <div className="w-12 h-6 bg-indigo-50 rounded-t-full relative overflow-hidden border border-indigo-100">
                                        <div className="absolute inset-x-0 bottom-0 h-2 bg-indigo-200"></div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-5 gap-2 mb-3">
                                    {Array.from({ length: 10 }).map((_, rowIndex) => {
                                        return [0, 1, 2, 3, 4].map(colIndex => {
                                            if (colIndex === 2) {
                                                return <div key={`aisle-${rowIndex}`} className="w-4 flex items-center justify-center">
                                                    <div className="w-px h-full bg-indigo-50/50"></div>
                                                </div>;
                                            }
                                            
                                            const seatNum = (rowIndex * 4) + (colIndex < 2 ? colIndex + 1 : colIndex);
                                            const isBooked = seatSelector.bookedSeats.includes(seatNum.toString());
                                            const isSelected = selectedSeats.includes(seatNum);
                                            
                                            return (
                                                <button
                                                    key={seatNum}
                                                    disabled={isBooked}
                                                    onClick={() => setSelectedSeats(prev => prev.includes(seatNum) ? prev.filter(s => s !== seatNum) : [...prev, seatNum])}
                                                    className={`h-9 w-full rounded-lg flex items-center justify-center text-[10px] font-black transition-all transform active:scale-95 border-2
                                                        ${isBooked ? 'bg-gray-100 border-gray-200 text-gray-300 cursor-not-allowed' : 
                                                          isSelected ? 'bg-indigo-600 border-indigo-700 text-white shadow-xl shadow-indigo-200 -translate-y-0.5' : 
                                                          'bg-white border-indigo-50 text-indigo-900 hover:border-indigo-300 hover:bg-indigo-50/50 shadow-sm'}`}
                                                >
                                                    {seatNum}
                                                </button>
                                            );
                                        });
                                    })}
                                </div>

                                <div className="grid grid-cols-5 gap-2">
                                    {[41, 42, 43, 44, 45].map(seatNum => {
                                        const isBooked = seatSelector.bookedSeats.includes(seatNum.toString());
                                        const isSelected = selectedSeats.includes(seatNum);
                                        return (
                                            <button
                                                key={seatNum}
                                                disabled={isBooked}
                                                onClick={() => setSelectedSeats(prev => prev.includes(seatNum) ? prev.filter(s => s !== seatNum) : [...prev, seatNum])}
                                                className={`h-9 w-full rounded-lg flex items-center justify-center text-[10px] font-black transition-all transform active:scale-95 border-2
                                                    ${isBooked ? 'bg-gray-100 border-gray-200 text-gray-300 cursor-not-allowed' : 
                                                      isSelected ? 'bg-indigo-600 border-indigo-700 text-white shadow-xl shadow-indigo-200 -translate-y-0.5' : 
                                                      'bg-white border-indigo-50 text-indigo-900 hover:border-indigo-300 hover:bg-indigo-50/50 shadow-sm'}`}
                                            >
                                                {seatNum}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
                                <div className="bg-white p-4 rounded-2xl border border-indigo-100 shadow-sm">
                                    <p className="text-[9px] font-black text-indigo-300 uppercase tracking-widest mb-1">Selected</p>
                                    <p className="text-sm font-black text-indigo-950 truncate">{selectedSeats.length > 0 ? selectedSeats.sort((a,b)=>a-b).join(', ') : 'None'}</p>
                                </div>
                                <div className="bg-indigo-900 p-4 rounded-2xl shadow-xl border-b-4 border-indigo-700">
                                    <p className="text-[9px] font-black text-indigo-300 uppercase tracking-widest mb-1">Total Fare</p>
                                    <p className="text-lg font-black text-white">₹{(selectedSeats.length * seatSelector.fare) + (selectedSeats.length > 0 ? seatSelector.baseFare : 0)}</p>
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="p-6 border-t border-gray-100 bg-white flex justify-end shrink-0">
                            <button 
                                onClick={handleSeatConfirm}
                                className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-base hover:bg-indigo-700 shadow-2xl shadow-indigo-200 transition-all transform active:scale-[0.98] uppercase tracking-tighter"
                            >
                                Confirm & Pay ₹{(selectedSeats.length * seatSelector.fare) + (selectedSeats.length > 0 ? seatSelector.baseFare : 0)}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-6">
                    <PassengerNav activeTab="search" />

                    {/* Search Form */}
                    <div className="bg-white p-8 shadow-xl sm:rounded-[2.5rem] border border-gray-100 text-gray-900">
                        <h3 className="text-xl font-black text-indigo-950 mb-8 flex items-center tracking-tight">
                            <span className="bg-indigo-100 p-2 rounded-xl mr-3 text-lg">🔍</span>
                            Search Your Journey
                        </h3>
                        <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-5 gap-6">
                            <div>
                                <label className="block text-xs font-black text-indigo-400 uppercase tracking-widest mb-2">From</label>
                                <select 
                                    className="block w-full border-gray-200 bg-gray-50/50 rounded-2xl shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-sm font-bold text-gray-800 p-4 transition-all"
                                    value={searchForm.source}
                                    onChange={e => setSearchForm({...searchForm, source: e.target.value})}
                                    required
                                >
                                    <option value="">Starting Point</option>
                                    {options.sources.map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-black text-indigo-400 uppercase tracking-widest mb-2">To</label>
                                <select 
                                    className="block w-full border-gray-200 bg-gray-50/50 rounded-2xl shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-sm font-bold text-gray-800 p-4 transition-all"
                                    value={searchForm.destination}
                                    onChange={e => setSearchForm({...searchForm, destination: e.target.value})}
                                    required
                                >
                                    <option value="">Destination</option>
                                    {options.destinations.map(d => <option key={d} value={d}>{d}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-black text-indigo-400 uppercase tracking-widest mb-2">Date</label>
                                <select 
                                    className="block w-full border-gray-200 bg-gray-50/50 rounded-2xl shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-sm font-bold text-gray-800 p-4 transition-all"
                                    value={searchForm.date}
                                    onChange={e => setSearchForm({...searchForm, date: e.target.value})}
                                    required
                                >
                                    <option value="">Travel Date</option>
                                    {options.dates.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-black text-indigo-400 uppercase tracking-widest mb-2">Preference</label>
                                <select 
                                    className="block w-full border-gray-200 bg-gray-50/50 rounded-2xl shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-sm font-bold text-gray-800 p-4 transition-all"
                                    value={searchForm.preference}
                                    onChange={e => setSearchForm({...searchForm, preference: e.target.value})}
                                >
                                    <option value="bus">Prefer Bus First</option>
                                    <option value="cab">Prefer Cab First</option>
                                </select>
                            </div>
                            <div className="flex items-end">
                                <button type="submit" className="w-full bg-indigo-600 text-white h-[58px] rounded-2xl font-black hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 uppercase tracking-tighter transform active:scale-95">
                                    Find Rides
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Results */}
                    {results && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <section className="bg-white p-8 shadow-xl sm:rounded-[2.5rem] border border-gray-100">
                                <h3 className="text-xl font-black text-indigo-950 mb-8 flex items-center uppercase tracking-tighter">
                                    <span className="mr-3">🚀</span> Available Options
                                </h3>
                                {results.results.length > 0 ? results.results.map((item, i) => (
                                    <div key={item.id} className={`border p-6 rounded-[2rem] mb-6 flex flex-col md:flex-row justify-between items-center transition-all hover:border-indigo-300 hover:shadow-lg ${item.type === 'cab' ? 'bg-blue-50/30' : 'bg-gray-50/30'}`}>
                                        <div className="mb-6 md:mb-0">
                                            <div className="flex items-center space-x-3 mb-2">
                                                <span className={`text-[10px] font-black uppercase px-3 py-1 rounded-full ${item.type === 'cab' ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' : 'bg-indigo-600 text-white shadow-lg shadow-indigo-100'}`}>
                                                    {item.type}
                                                </span>
                                                <p className="font-black text-xl text-indigo-950 tracking-tight">{item.name}</p>
                                            </div>
                                            {item.type === 'bus' ? (
                                                <p className="text-sm text-gray-500 font-black uppercase tracking-widest">
                                                    {item.departure} <span className="mx-2 text-indigo-200">➔</span> {item.arrival} • {item.operator}
                                                </p>
                                            ) : (
                                                <p className="text-sm text-gray-500 font-black uppercase tracking-widest">
                                                    Driver: {item.driver} • <span className="text-green-600">{item.status}</span>
                                                </p>
                                            )}
                                        </div>
                                        <div className="text-center md:text-right">
                                            <p className="text-3xl font-black text-indigo-950 tabular-nums">₹{item.fare}</p>
                                            <button 
                                                onClick={() => handleBooking(item.type, item, item.fare)} 
                                                className={`mt-3 ${item.type === 'cab' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-indigo-600 hover:bg-indigo-700'} text-white text-[10px] py-3 px-8 rounded-2xl font-black shadow-lg transition transform active:scale-95 uppercase tracking-widest`}
                                            >
                                                Book This {item.type}
                                            </button>
                                        </div>
                                    </div>
                                )) : <div className="text-center py-16">
                                    <div className="text-4xl mb-4 text-gray-200">🔍</div>
                                    <p className="text-gray-400 font-black uppercase text-xs tracking-[0.2em]">No direct rides found</p>
                                </div>}
                            </section>

                            {results.hybrid_routes.length > 0 && (
                                <section className="bg-orange-50/50 p-8 shadow-xl sm:rounded-[2.5rem] border-2 border-orange-200">
                                    <h3 className="text-xl font-black text-orange-600 mb-8 flex items-center uppercase tracking-tighter">
                                        <span className="mr-3 text-2xl">⚡</span> Smart Hybrid Recommendation
                                    </h3>
                                    {results.hybrid_routes.map((h, i) => (
                                        <div key={i} className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-orange-100 mb-6 group hover:shadow-xl transition-all">
                                            <div className="flex flex-col md:flex-row justify-between items-center mb-10">
                                                <div className="flex-1 text-center md:text-left">
                                                    <p className="text-[10px] font-black text-orange-400 uppercase tracking-widest mb-2">Part 1: Cab</p>
                                                    <p className="text-lg font-black text-indigo-950">{searchForm.source} <span className="mx-2 text-orange-200">➔</span> {h.transfer_point}</p>
                                                </div>
                                                <div className="mx-8 text-orange-200 font-black text-3xl animate-pulse my-4 md:my-0 group-hover:text-orange-400 transition-colors">➔</div>
                                                <div className="flex-1 text-center md:text-right">
                                                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2">Part 2: Bus</p>
                                                    <p className="text-lg font-black text-indigo-950">{h.transfer_point} <span className="mx-2 text-indigo-100">➔</span> {searchForm.destination}</p>
                                                    <p className="text-[10px] font-black text-gray-400 mt-1 uppercase tracking-[0.2em]">Dept: {h.bus.departure}</p>
                                                </div>
                                            </div>
                                            <div className="flex justify-between items-center pt-6 border-t border-gray-50">
                                                <div>
                                                    <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mb-1">Total Trip Fare</p>
                                                    <p className="text-4xl font-black text-indigo-950 tabular-nums">₹{h.total_fare}</p>
                                                </div>
                                                <button 
                                                    onClick={() => handleBooking('hybrid', h, h.total_fare)} 
                                                    className="bg-orange-600 text-white py-5 px-12 rounded-[2rem] font-black shadow-2xl shadow-orange-100 hover:bg-orange-700 transition-all transform active:scale-95 uppercase tracking-tighter"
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
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
