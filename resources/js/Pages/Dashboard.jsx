import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import PassengerNav from './Passenger/Partials/PassengerNav';

export default function Dashboard({ auth }) {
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

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-6">
                    <PassengerNav activeTab="overview" />

                    {/* Wallet Overview */}
                    <div className="bg-indigo-900 p-8 rounded-3xl shadow-xl text-white flex flex-col md:flex-row justify-between items-center border-b-8 border-indigo-500 relative overflow-hidden">
                        <div className="relative z-10 text-center md:text-left">
                            <p className="text-indigo-200 text-xs font-black uppercase tracking-[0.2em] mb-2">Available EzRide Balance</p>
                            <p className="text-6xl font-black tabular-nums">₹{new Intl.NumberFormat().format(auth.user.wallet_balance)}</p>
                        </div>
                        <div className="mt-6 md:mt-0 relative z-10 flex space-x-3">
                            <Link 
                                href={route('passenger.search')}
                                className="bg-white text-indigo-900 px-8 py-4 rounded-2xl font-black shadow-lg hover:bg-indigo-50 transition transform active:scale-95 flex items-center"
                            >
                                <span className="mr-2">🔍</span> Book Ride
                            </Link>
                        </div>
                        {/* Decorative Background Icon */}
                        <div className="absolute -right-10 -bottom-10 text-white/5 transform -rotate-12 scale-[3]">
                            <svg className="w-64 h-64" fill="currentColor" viewBox="0 0 24 24"><path d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path></svg>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Quick Navigation Cards */}
                        <Link href={route('passenger.search')} className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl transition group overflow-hidden relative">
                            <div className="relative z-10">
                                <div className="bg-indigo-50 w-14 h-14 rounded-2xl flex items-center justify-center text-2xl mb-4 group-hover:bg-indigo-600 group-hover:text-white transition">🔍</div>
                                <h3 className="text-xl font-black text-gray-900 mb-1">Search Rides</h3>
                                <p className="text-gray-400 text-sm font-medium">Find direct or hybrid trips.</p>
                            </div>
                            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition">
                                <span className="text-6xl">🚗</span>
                            </div>
                        </Link>

                        <Link href={route('passenger.active')} className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl transition group overflow-hidden relative">
                            <div className="relative z-10">
                                <div className="bg-green-50 w-14 h-14 rounded-2xl flex items-center justify-center text-2xl mb-4 group-hover:bg-green-600 group-hover:text-white transition">📍</div>
                                <h3 className="text-xl font-black text-gray-900 mb-1">Live Tracking</h3>
                                <p className="text-gray-400 text-sm font-medium">Track your ongoing journey.</p>
                            </div>
                            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition">
                                <span className="text-6xl">📡</span>
                            </div>
                        </Link>

                        <Link href={route('passenger.history')} className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl transition group overflow-hidden relative">
                            <div className="relative z-10">
                                <div className="bg-orange-50 w-14 h-14 rounded-2xl flex items-center justify-center text-2xl mb-4 group-hover:bg-orange-600 group-hover:text-white transition">📜</div>
                                <h3 className="text-xl font-black text-gray-900 mb-1">Trip History</h3>
                                <p className="text-gray-400 text-sm font-medium">View and manage past trips.</p>
                            </div>
                            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition">
                                <span className="text-6xl">🗓️</span>
                            </div>
                        </Link>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
