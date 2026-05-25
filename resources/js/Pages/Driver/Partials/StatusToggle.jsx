import React from 'react';

export default function StatusToggle({ status, onToggle, label = "Vehicle Status" }) {
    const isOnline = status === 'available' || status === 'active' || status === 'busy' || status === 'started';
    const isActuallyAvailable = status === 'available' || status === 'active';

    return (
        <div className="bg-white p-4 rounded-3xl shadow-sm border border-gray-100 flex items-center justify-between">
            <div className="flex items-center space-x-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl shadow-inner ${
                    isActuallyAvailable ? 'bg-green-100 text-green-600' : 
                    (status === 'busy' || status === 'started') ? 'bg-amber-100 text-amber-600' : 'bg-gray-100 text-gray-400'
                }`}>
                    {isActuallyAvailable ? '🟢' : (status === 'busy' || status === 'started') ? '🚗' : '⚪'}
                </div>
                <div>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">{label}</p>
                    <p className={`text-sm font-black uppercase tracking-tighter ${
                        isActuallyAvailable ? 'text-green-600' : 
                        (status === 'busy' || status === 'started') ? 'text-amber-600' : 'text-gray-400'
                    }`}>
                        {status.replace('_', ' ')}
                    </p>
                </div>
            </div>

            <button
                onClick={onToggle}
                className={`px-6 py-3 rounded-2xl font-black text-xs transition-all transform active:scale-95 ${
                    isOnline 
                        ? 'bg-red-50 text-red-600 hover:bg-red-100' 
                        : 'bg-green-600 text-white shadow-lg shadow-green-100 hover:bg-green-700'
                }`}
            >
                {isOnline ? 'GO OFFLINE' : 'GO ONLINE'}
            </button>
        </div>
    );
}
