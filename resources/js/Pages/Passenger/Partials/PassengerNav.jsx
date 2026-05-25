import { Link } from '@inertiajs/react';

export default function PassengerNav({ activeTab }) {
    const tabs = [
        { name: 'Overview', href: route('dashboard'), icon: '🏠', id: 'overview' },
        { name: 'Book a Ride', href: route('passenger.search'), icon: '🔍', id: 'search' },
        { name: 'Live Tracking', href: route('passenger.active'), icon: '📍', id: 'active' },
        { name: 'Trip History', href: route('passenger.history'), icon: '📜', id: 'history' },
    ];

    return (
        <nav className="flex space-x-4 bg-white p-2 rounded-2xl shadow-sm border border-gray-100 mb-6 overflow-x-auto">
            {tabs.map((tab) => (
                <Link
                    key={tab.id}
                    href={tab.href}
                    className={`flex items-center px-4 py-2 rounded-xl text-sm font-black transition-all whitespace-nowrap ${
                        activeTab === tab.id
                            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100'
                            : 'text-gray-500 hover:bg-gray-50 hover:text-indigo-600'
                    }`}
                >
                    <span className="mr-2 text-base">{tab.icon}</span>
                    {tab.name}
                </Link>
            ))}
        </nav>
    );
}
