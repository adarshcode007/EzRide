import { Link } from '@inertiajs/react';

export default function Footer() {
    const currentYear = new Date().getFullYear();
    
    return (
        <footer className="bg-white border-t border-gray-100 pt-12 pb-8 mt-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
                    {/* Brand Section */}
                    <div className="col-span-1 md:col-span-1">
                        <div className="flex items-center space-x-2 mb-4">
                            <div className="bg-indigo-600 p-1.5 rounded-lg">
                                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                            </div>
                            <span className="text-xl font-black tracking-tighter text-indigo-900 uppercase">EzRide</span>
                        </div>
                        <p className="text-gray-400 text-xs font-medium leading-relaxed">
                            Connecting rural and urban landscapes through smart, real-time transportation solutions.
                        </p>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h4 className="text-[10px] font-black text-gray-900 uppercase tracking-widest mb-4">Company</h4>
                        <ul className="space-y-2">
                            <li><Link href="#" className="text-gray-400 hover:text-indigo-600 text-xs font-bold transition-colors">About Us</Link></li>
                            <li><Link href="#" className="text-gray-400 hover:text-indigo-600 text-xs font-bold transition-colors">Careers</Link></li>
                            <li><Link href="#" className="text-gray-400 hover:text-indigo-600 text-xs font-bold transition-colors">Blog</Link></li>
                        </ul>
                    </div>

                    {/* Support */}
                    <div>
                        <h4 className="text-[10px] font-black text-gray-900 uppercase tracking-widest mb-4">Support</h4>
                        <ul className="space-y-2">
                            <li><Link href="#" className="text-gray-400 hover:text-indigo-600 text-xs font-bold transition-colors">Contact Us</Link></li>
                            <li><Link href="#" className="text-gray-400 hover:text-indigo-600 text-xs font-bold transition-colors">Help Center</Link></li>
                            <li><Link href="#" className="text-gray-400 hover:text-indigo-600 text-xs font-bold transition-colors">Safety</Link></li>
                        </ul>
                    </div>

                    {/* Legal */}
                    <div>
                        <h4 className="text-[10px] font-black text-gray-900 uppercase tracking-widest mb-4">Legal</h4>
                        <ul className="space-y-2">
                            <li><Link href="#" className="text-gray-400 hover:text-indigo-600 text-xs font-bold transition-colors">Privacy Policy</Link></li>
                            <li><Link href="#" className="text-gray-400 hover:text-indigo-600 text-xs font-bold transition-colors">Terms of Service</Link></li>
                            <li><Link href="#" className="text-gray-400 hover:text-indigo-600 text-xs font-bold transition-colors">Cookie Policy</Link></li>
                        </ul>
                    </div>
                </div>

                <div className="pt-8 border-t border-gray-50 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                        © {currentYear} EzRide System. All rights reserved.
                    </p>
                    <div className="flex space-x-4">
                        <a href="#" className="text-gray-300 hover:text-indigo-600 transition-colors">
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-1.012-2.178-1.64-3.598-1.64-2.722 0-4.929 2.207-4.929 4.929 0 .386.044.762.129 1.122-4.096-.205-7.728-2.168-10.161-5.151-.424.63-.667 1.378-.667 2.185 0 1.71.869 3.22 2.19 4.103-.807-.026-1.566-.247-2.229-.616v.062c0 2.387 1.698 4.378 3.951 4.83-.414.113-.85.173-1.3.173-.317 0-.626-.03-.927-.087.627 1.956 2.444 3.379 4.603 3.419-1.689 1.325-3.818 2.115-6.133 2.115-.398 0-.79-.023-1.175-.068 2.179 1.397 4.768 2.212 7.548 2.212 9.058 0 13.999-7.505 13.999-13.999 0-.213-.005-.426-.014-.637 1.042-.751 1.947-1.688 2.658-2.754z"/></svg>
                        </a>
                        <a href="#" className="text-gray-300 hover:text-indigo-600 transition-colors">
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 1.366.058 2.1.286 2.595.484.654.254 1.12.557 1.61.1.488.49.791.956 1.046 1.61.198.495.426 1.229.484 2.595.058 1.266.07 1.646.07 4.85s-.012 3.584-.07 4.85c-.058 1.366-.286 2.1-.484 2.595-.254.654-.557 1.12-1.046 1.61-.49.488-.956.791-1.61 1.046-.495.198-1.229.426-2.595.484-1.266.058-1.646.07-4.85.07s-3.584-.012-4.85-.07c-1.366-.058-2.1-.286-2.595-.484-.654-.254-1.12-.557-1.61-1.046-.488-.49-.791-.956-1.046-1.61-.198-.495-.426-1.229-.484-2.595-.058-1.266-.07-1.646-.07-4.85s.012-3.584.07-4.85c.058-1.366.286-2.1.484-2.595.254-.654.557-1.12 1.046-1.61.49-.488.956-.791 1.61-1.046.495-.198 1.229-.426 2.595-.484 1.266-.058 1.646-.07 4.85-.07zm0-2.163c-3.259 0-3.66.014-4.947.072-1.352.06-2.274.274-3.082.587-.833.324-1.541.758-2.245 1.467-.704.704-1.138 1.412-1.467 2.245-.313.808-.527 1.73-.587 3.082-.058 1.287-.072 1.688-.072 4.947s.014 3.66.072 4.947c.06 1.352.274 2.274.587 3.082.324.833.758 1.541 1.467 2.245.704.704 1.412 1.138 2.245 1.467.808.313 1.73.527 3.082.587 1.287.058 1.688.072 4.947.072s3.66-.014 4.947-.072c1.352-.06 2.274-.274 3.082-.587.833-.324 1.541-.758 2.245-1.467.704-.704 1.138-1.412 1.467-2.245.313-.808.527-1.73.587-3.082.058-1.287.072-1.688.072-4.947s-.014-3.66-.072-4.947c-.06-1.352-.274-2.274-.587-3.082-.324-.833-.758-1.541-1.467-2.245-.704-.704-1.412-1.138-2.245-1.467-.808-.313-1.73-.527-3.082-.587-1.287-.058-1.688-.072-4.947-.072zM12 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.791-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.209-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
