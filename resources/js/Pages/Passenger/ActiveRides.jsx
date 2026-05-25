import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import Notification from '@/Components/Notification';
import RideMap from '@/Components/RideMap';
import PassengerNav from './Partials/PassengerNav';

export default function ActiveRides({ auth }) {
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

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Live Journey Tracking</h2>}
        >
            <Head title="Live Tracking" />

            <Notification 
                show={notification.show} 
                type={notification.type} 
                message={notification.message} 
                onClose={() => setNotification({ ...notification, show: false })} 
            />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-6">
                    <PassengerNav activeTab="active" />

                    {ongoingBookings.length > 0 ? (
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                {ongoingBookings.map(b => {
                                    const busBookingData = (Array.isArray(b.bus_booking) && b.bus_booking.length > 0) 
                                        ? b.bus_booking[0] 
                                        : (b.bus_booking || null);

                                    const busObj = busBookingData?.schedule?.bus || busBookingData?.bus || null;

                                    const isCab = b.type === 'cab' || (b.type === 'hybrid' && b.cab_booking?.status === 'started');
                                    
                                    const rideId = isCab ? b.cab_booking?.id : busObj?.id;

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
                    ) : (
                        <div className="bg-white p-12 rounded-3xl border border-dashed border-gray-200 text-center">
                            <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center text-4xl mx-auto mb-4">🛰️</div>
                            <h3 className="text-xl font-black text-gray-900 mb-2">No Active Journeys</h3>
                            <p className="text-gray-400 font-medium max-w-sm mx-auto">You don't have any rides currently in progress. Start a journey to see live tracking here.</p>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
