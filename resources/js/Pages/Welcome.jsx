import { Link, Head } from '@inertiajs/react';

export default function Welcome({ auth }) {
    return (
        <div className="bg-white text-gray-900 selection:bg-indigo-500 selection:text-white min-h-screen font-sans">
            <Head title="Welcome to TransConnect" />
            
            {/* Navigation */}
            <nav className="fixed w-full z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-20 items-center">
                        <div className="flex items-center space-x-2">
                            <div className="bg-indigo-600 p-2 rounded-lg">
                                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                            </div>
                            <span className="text-2xl font-black tracking-tighter text-indigo-900">TransConnect</span>
                        </div>
                        <div className="flex items-center space-x-4">
                            {auth.user ? (
                                <Link href={route('dashboard')} className="text-sm font-bold text-indigo-600 hover:text-indigo-800 transition">Go to Dashboard</Link>
                            ) : (
                                <>
                                    <Link href={route('login')} className="text-sm font-bold text-gray-600 hover:text-gray-900 transition">Log in</Link>
                                    <Link href={route('register')} className="bg-indigo-600 text-white px-6 py-2.5 rounded-full text-sm font-bold hover:bg-indigo-700 transition shadow-lg shadow-indigo-200">Get Started</Link>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <main>
                <div className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                        <div className="text-center">
                            <h1 className="text-5xl lg:text-7xl font-black text-indigo-950 tracking-tight mb-8">
                                Connect Villages to Cities <br />
                                <span className="text-indigo-600">Seamlessly.</span>
                            </h1>
                            <p className="max-w-2xl mx-auto text-xl text-gray-600 mb-10 leading-relaxed">
                                The unified booking platform for direct buses, on-demand cabs, and intelligent hybrid routes. Bridging the gap in rural-urban transportation.
                            </p>
                        </div>

                        {/* CTA Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
                            {/* Passenger CTA */}
                            <div className="group bg-white p-8 rounded-3xl border border-gray-100 shadow-xl hover:shadow-2xl hover:-translate-y-2 transition-all duration-300">
                                <div className="bg-indigo-100 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-indigo-600 transition-colors">
                                    <svg className="w-8 h-8 text-indigo-600 group-hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                                </div>
                                <h3 className="text-2xl font-bold text-gray-900 mb-3">Passenger</h3>
                                <p className="text-gray-500 mb-6">Book bus tickets, request nearby cabs, or find smart hybrid routes for your journey.</p>
                                <Link href={route('register')} className="inline-flex items-center text-indigo-600 font-bold hover:underline">
                                    Register to Book
                                    <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
                                </Link>
                            </div>

                            {/* Cab Driver CTA */}
                            <div className="group bg-white p-8 rounded-3xl border border-gray-100 shadow-xl hover:shadow-2xl hover:-translate-y-2 transition-all duration-300">
                                <div className="bg-green-100 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-green-600 transition-colors">
                                    <svg className="w-8 h-8 text-green-600 group-hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>
                                </div>
                                <h3 className="text-2xl font-bold text-gray-900 mb-3">Cab Driver</h3>
                                <p className="text-gray-500 mb-6">Join our network, receive ride requests in real-time, and earn more by serving remote routes.</p>
                                <Link href={route('register')} className="inline-flex items-center text-green-600 font-bold hover:underline">
                                    Become a Driver
                                    <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
                                </Link>
                            </div>

                            {/* Bus Driver CTA */}
                            <div className="group bg-white p-8 rounded-3xl border border-gray-100 shadow-xl hover:shadow-2xl hover:-translate-y-2 transition-all duration-300">
                                <div className="bg-orange-100 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-orange-600 transition-colors">
                                    <svg className="w-8 h-8 text-orange-600 group-hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path></svg>
                                </div>
                                <h3 className="text-2xl font-bold text-gray-900 mb-3">Bus Driver</h3>
                                <p className="text-gray-500 mb-6">Manage your vehicle, set your availability, and reach more passengers with our connectivity engine.</p>
                                <Link href={route('register')} className="inline-flex items-center text-orange-600 font-bold hover:underline">
                                    Become a Bus Driver
                                    <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Hybrid Route Feature Section */}
                <div className="bg-indigo-900 py-24">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex flex-col lg:flex-row items-center justify-between gap-12">
                            <div className="lg:w-1/2">
                                <span className="text-indigo-400 font-bold uppercase tracking-widest text-sm">Smart Connectivity</span>
                                <h2 className="text-4xl lg:text-5xl font-black text-white mt-4 mb-6 leading-tight">
                                    No Direct Route? <br />
                                    No Problem.
                                </h2>
                                <p className="text-indigo-200 text-lg mb-8 leading-relaxed">
                                    Our intelligent engine combines cabs and buses to create a seamless journey. We'll find you a cab from your village to the nearest bus stop and book your bus ticket to the city in one go.
                                </p>
                                <div className="space-y-4">
                                    <div className="flex items-start space-x-3">
                                        <div className="bg-indigo-500/20 p-1 rounded-full"><svg className="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg></div>
                                        <span className="text-white font-medium">Automatic cab matching to nearest hub</span>
                                    </div>
                                    <div className="flex items-start space-x-3">
                                        <div className="bg-indigo-500/20 p-1 rounded-full"><svg className="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg></div>
                                        <span className="text-white font-medium">Real-time availability monitoring</span>
                                    </div>
                                    <div className="flex items-start space-x-3">
                                        <div className="bg-indigo-500/20 p-1 rounded-full"><svg className="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg></div>
                                        <span className="text-white font-medium">Single payment for combined journeys</span>
                                    </div>
                                </div>
                            </div>
                            <div className="lg:w-1/2 w-full">
                                <div className="bg-white/10 backdrop-blur-sm p-8 rounded-3xl border border-white/10 relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-4 opacity-10">
                                        <svg className="w-64 h-64" fill="currentColor" viewBox="0 0 24 24"><path d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                                    </div>
                                    <div className="relative z-10">
                                        <div className="flex justify-between items-center mb-8">
                                            <span className="bg-orange-500 text-white text-xs px-3 py-1 rounded-full font-bold uppercase">Example Route</span>
                                            <span className="text-indigo-300 font-medium">Today</span>
                                        </div>
                                        <div className="space-y-6">
                                            <div className="flex items-center space-x-4">
                                                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-indigo-900 font-bold">Cab</div>
                                                <div>
                                                    <p className="text-white font-bold">Village A ➔ Bus Stop B</p>
                                                    <p className="text-indigo-300 text-sm">₹250 • Available Now</p>
                                                </div>
                                            </div>
                                            <div className="ml-5 border-l-2 border-dashed border-indigo-500 h-10"></div>
                                            <div className="flex items-center space-x-4">
                                                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-indigo-900 font-bold">Bus</div>
                                                <div>
                                                    <p className="text-white font-bold">Bus Stop B ➔ City C</p>
                                                    <p className="text-indigo-300 text-sm">₹500 • Dept: 10:30 AM</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="bg-gray-50 py-12 border-t border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <div className="flex justify-center items-center space-x-2 mb-4">
                        <div className="bg-indigo-600 p-1 rounded-md">
                            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                        </div>
                        <span className="text-xl font-black text-indigo-900 tracking-tight">TransConnect</span>
                    </div>
                    <p className="text-gray-500 text-sm">© 2026 TransConnect System. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
}
