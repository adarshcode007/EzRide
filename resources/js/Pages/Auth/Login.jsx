import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Login({ status, canResetPassword }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();

        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <GuestLayout>
            <Head title="Log in" />

            <div className="mb-8 text-center">
                <h2 className="text-3xl font-black text-indigo-950 tracking-tight">Welcome Back</h2>
                <p className="text-gray-500 font-medium mt-2">Sign in to your EzRide account</p>
            </div>

            {status && (
                <div className="mb-6 bg-green-50 border border-green-100 text-green-700 p-4 rounded-2xl text-sm font-bold text-center animate-fade-in">
                    {status}
                </div>
            )}

            <form onSubmit={submit} className="space-y-6">
                <div>
                    <InputLabel htmlFor="email" value="Email Address" className="text-gray-400 font-black uppercase text-[10px] tracking-widest mb-1 ml-1" />

                    <TextInput
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        className="mt-1 block w-full border-gray-100 bg-gray-50/50 rounded-2xl p-4 focus:ring-indigo-500 focus:border-indigo-500 font-bold transition-all shadow-sm"
                        autoComplete="username"
                        isFocused={true}
                        placeholder="your@email.com"
                        onChange={(e) => setData('email', e.target.value)}
                    />

                    <InputError message={errors.email} className="mt-2 ml-1" />
                </div>

                <div>
                    <div className="flex justify-between items-center mb-1 ml-1">
                        <InputLabel htmlFor="password" value="Password" className="text-gray-400 font-black uppercase text-[10px] tracking-widest" />
                        {canResetPassword && (
                            <Link
                                href={route('password.request')}
                                className="text-[10px] font-black text-indigo-600 uppercase tracking-widest hover:text-indigo-800 transition-colors"
                            >
                                Forgot?
                            </Link>
                        )}
                    </div>

                    <TextInput
                        id="password"
                        type="password"
                        name="password"
                        value={data.password}
                        className="mt-1 block w-full border-gray-100 bg-gray-50/50 rounded-2xl p-4 focus:ring-indigo-500 focus:border-indigo-500 font-bold transition-all shadow-sm"
                        autoComplete="current-password"
                        placeholder="••••••••"
                        onChange={(e) => setData('password', e.target.value)}
                    />

                    <InputError message={errors.password} className="mt-2 ml-1" />
                </div>

                <div className="flex items-center justify-between px-1">
                    <label className="flex items-center cursor-pointer group">
                        <Checkbox
                            name="remember"
                            className="rounded-lg border-gray-200 text-indigo-600 shadow-sm focus:ring-indigo-500 h-5 w-5 transition-all group-hover:border-indigo-300"
                            checked={data.remember}
                            onChange={(e) =>
                                setData('remember', e.target.checked)
                            }
                        />
                        <span className="ms-3 text-xs font-black text-gray-400 uppercase tracking-widest group-hover:text-gray-600 transition-colors">
                            Stay Signed In
                        </span>
                    </label>
                </div>

                <div className="pt-2">
                    <button 
                        type="submit"
                        disabled={processing}
                        className={`w-full bg-indigo-600 text-white py-5 rounded-[2rem] font-black text-lg hover:bg-indigo-700 shadow-2xl shadow-indigo-100 transition-all transform active:scale-[0.98] uppercase tracking-tighter flex items-center justify-center ${processing ? 'opacity-75 cursor-not-allowed' : ''}`}
                    >
                        {processing ? (
                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                        ) : (
                            'Sign In to EzRide'
                        )}
                    </button>
                </div>

                <div className="text-center pt-4">
                    <p className="text-gray-400 font-bold text-xs">
                        Don't have an account?{' '}
                        <Link href={route('register')} className="text-indigo-600 hover:text-indigo-800 transition-colors font-black">
                            Create Account
                        </Link>
                    </p>
                </div>
            </form>
        </GuestLayout>
    );
}
