import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import Notification from '@/Components/Notification';
import PassengerNav from './Partials/PassengerNav';

export default function History({ auth }) {
    const [bookings, setBookings] = useState([]);
    const [notification, setNotification] = useState({ show: false, type: 'success', message: '' });

    const notify = (message, type = 'success') => {
        setNotification({ show: true, type, message });
        if (type !== 'error') {
            setTimeout(() => setNotification(prev => ({ ...prev, show: false })), 5000);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = () => {
        axios.get('/api/bookings').then(res => setBookings(res.data));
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
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Trip History</h2>}
        >
            <Head title="Trip History" />

            <Notification 
                show={notification.show} 
                type={notification.type} 
                message={notification.message} 
                onClose={() => setNotification({ ...notification, show: false })} 
            />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-6">
                    <PassengerNav activeTab="history" />

                    <div className="bg-white p-6 shadow-lg sm:rounded-2xl border border-gray-100">
                        <h3 className="text-lg font-black text-gray-900 mb-6 uppercase tracking-tighter">Manage Your Bookings</h3>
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
                                                {b.type === 'bus' && (b.first_bus_booking?.schedule?.bus?.bus_number || 'Reserved Bus')}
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
                                                    
                                                    const cabStarted = b.cab_booking && b.cab_booking.status === 'started';
                                                    const cabCompleted = b.cab_booking && b.cab_booking.status === 'completed';
                                                    
                                                    const busBookingData = b.first_bus_booking;
                                                    const busObj = busBookingData?.schedule ? busBookingData.schedule.bus : busBookingData?.bus;
                                                    const busStarted = busObj && busObj.status === 'started';
                                                    const busBookingCompleted = busBookingData && busBookingData.status === 'completed';

                                                    const hybridCabStarted = b.hybrid_route?.cab_booking && b.hybrid_route.cab_booking.status === 'started';
                                                    const hybridBusBookingData = b.first_bus_booking;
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
