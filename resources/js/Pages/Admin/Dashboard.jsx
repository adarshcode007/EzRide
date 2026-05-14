import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';

export default function AdminDashboard({ auth, stats, recent_bookings }) {
    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Admin System Control</h2>}
        >
            <Head title="Admin Dashboard" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-6">
                    {/* User Breakdown Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white p-6 rounded-2xl shadow-sm border-b-4 border-indigo-500">
                            <div className="flex justify-between items-center mb-2">
                                <p className="text-gray-500 text-xs font-black uppercase tracking-widest">Total Passengers</p>
                                <span className="bg-indigo-100 text-indigo-700 p-2 rounded-lg">👤</span>
                            </div>
                            <p className="text-4xl font-black text-indigo-900">{stats.passengers}</p>
                        </div>
                        <div className="bg-white p-6 rounded-2xl shadow-sm border-b-4 border-blue-500">
                            <div className="flex justify-between items-center mb-2">
                                <p className="text-gray-500 text-xs font-black uppercase tracking-widest">Cab Drivers</p>
                                <span className="bg-blue-100 text-blue-700 p-2 rounded-lg">🚕</span>
                            </div>
                            <p className="text-4xl font-black text-blue-900">{stats.cab_drivers}</p>
                        </div>
                        <div className="bg-white p-6 rounded-2xl shadow-sm border-b-4 border-orange-500">
                            <div className="flex justify-between items-center mb-2">
                                <p className="text-gray-500 text-xs font-black uppercase tracking-widest">Bus Operators</p>
                                <span className="bg-orange-100 text-orange-700 p-2 rounded-lg">🚌</span>
                            </div>
                            <p className="text-4xl font-black text-orange-900">{stats.bus_operators}</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                            <p className="text-gray-500 text-xs font-bold uppercase mb-1">System Bookings</p>
                            <p className="text-2xl font-black text-gray-800">{stats.total_bookings}</p>
                        </div>
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                            <p className="text-gray-500 text-xs font-bold uppercase mb-1">Active Cabs</p>
                            <p className="text-2xl font-black text-green-600">{stats.active_cabs}</p>
                        </div>
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                            <p className="text-gray-500 text-xs font-bold uppercase mb-1">Total Platform Revenue</p>
                            <p className="text-2xl font-black text-indigo-600">₹{new Intl.NumberFormat().format(stats.revenue)}</p>
                        </div>
                    </div>

                    <div className="bg-white p-6 shadow-xl sm:rounded-2xl overflow-hidden border border-gray-100">
                        <h3 className="text-lg font-black text-gray-900 mb-6 flex items-center">
                            <span className="bg-gray-100 p-1.5 rounded-lg mr-2">📋</span>
                            Recent System Activity
                        </h3>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200 text-sm">
                                <thead>
                                    <tr className="bg-gray-50/50">
                                        <th className="px-6 py-4 text-left font-black text-gray-400 uppercase tracking-widest text-[10px]">User</th>
                                        <th className="px-6 py-4 text-left font-black text-gray-400 uppercase tracking-widest text-[10px]">Type</th>
                                        <th className="px-6 py-4 text-left font-black text-gray-400 uppercase tracking-widest text-[10px]">Fare</th>
                                        <th className="px-6 py-4 text-left font-black text-gray-400 uppercase tracking-widest text-[10px]">Status</th>
                                        <th className="px-6 py-4 text-left font-black text-gray-400 uppercase tracking-widest text-[10px]">Date</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-100 font-medium">
                                    {recent_bookings.map(b => (
                                        <tr key={b.id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="px-6 py-4 text-gray-900">{b.user.name}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${b.type === 'cab' ? 'bg-blue-100 text-blue-700' : 'bg-indigo-100 text-indigo-700'}`}>
                                                    {b.type}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 font-black">₹{b.total_fare}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${b.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
                                                    {b.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-gray-500 text-xs font-bold">{new Date(b.created_at).toLocaleDateString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
