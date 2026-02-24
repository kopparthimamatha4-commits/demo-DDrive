import React, { useState, useEffect } from 'react';
import { DriverLayout } from '@/components/driver/layout/DriverLayout';
import { Phone, MapPin, Navigation, CheckCircle, User, MessageSquare, Shield, Clock } from 'lucide-react';

type TripStep = 'enroute' | 'arrived' | 'started' | 'ended';

export default function DriverTripPage() {
    const [tripStep, setTripStep] = useState<TripStep>('enroute');
    const [isSlideComplete, setIsSlideComplete] = useState(false);

    // Reset slide state when step changes
    useEffect(() => {
        setIsSlideComplete(false);
    }, [tripStep]);

    const handleAction = () => {
        switch (tripStep) {
            case 'enroute':
                setTripStep('arrived');
                break;
            case 'arrived':
                setTripStep('started');
                break;
            case 'started':
                setTripStep('ended');
                break;
            default:
                break;
        }
    };

    const getStatusInfo = () => {
        switch (tripStep) {
            case 'enroute':
                return {
                    label: 'En Route to Pickup',
                    sub: '2.5 km • 8 min',
                    color: 'text-emerald-600 dark:text-emerald-400',
                    bg: 'bg-emerald-50 dark:bg-emerald-900/20',
                    dot: 'bg-emerald-500',
                    border: 'border-emerald-100 dark:border-emerald-900/50'
                };
            case 'arrived':
                return {
                    label: 'Arrived at Pickup',
                    sub: 'Waiting for rider',
                    color: 'text-emerald-600 dark:text-emerald-400',
                    bg: 'bg-emerald-50 dark:bg-emerald-900/20',
                    dot: 'bg-emerald-500',
                    border: 'border-emerald-100 dark:border-emerald-900/50'
                };
            case 'started':
                return {
                    label: 'Trip in Progress',
                    sub: 'Heading to drop-off',
                    color: 'text-emerald-600 dark:text-emerald-400',
                    bg: 'bg-emerald-50 dark:bg-emerald-900/20',
                    dot: 'bg-emerald-500 animate-pulse',
                    border: 'border-emerald-100 dark:border-emerald-900/50'
                };
            case 'ended':
                return {
                    label: 'Trip Completed',
                    sub: 'Success',
                    color: 'text-slate-600',
                    bg: 'bg-slate-100 dark:bg-slate-800',
                    dot: 'bg-slate-500',
                    border: 'border-slate-200 dark:border-slate-700'
                };
        }
    };

    const status = getStatusInfo();

    return (
        <div className="min-h-screen bg-slate-50/50 dark:bg-black p-6 pb-32">
            <div className="max-w-md mx-auto w-full flex flex-col gap-6 animate-in slide-in-from-bottom-4 duration-500">

                {/* Header Status */}
                <div className="flex items-center justify-between pointer-events-none">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Current Trip</h1>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Order #TR-8832</p>
                    </div>
                    <div className={`px-4 py-2 rounded-2xl flex flex-col items-end ${status.bg} border ${status.border} shadow-sm`}>
                        <div className="flex items-center gap-2">
                            <span className={`h-2 w-2 rounded-full ${status.dot}`}></span>
                            <span className={`text-xs font-bold uppercase tracking-wider ${status.color}`}>{status.label}</span>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">{status.sub}</span>
                    </div>
                </div>

                {/* Rider Card */}
                <div className="bg-white dark:bg-slate-900 rounded-[32px] p-6 shadow-xl shadow-slate-200/50 dark:shadow-black/50 border border-slate-100 dark:border-slate-800 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 dark:bg-emerald-500/10 rounded-bl-[100px] -z-0 transition-transform group-hover:scale-110 duration-700"></div>

                    <div className="relative z-10 flex items-center gap-5">
                        <div className="relative">
                            <div className="h-16 w-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 dark:text-slate-500 shadow-inner">
                                <User className="w-8 h-8" />
                            </div>
                            <div className="absolute -bottom-1 -right-1 h-6 w-6 bg-emerald-500 rounded-full border-[3px] border-white dark:border-slate-900 flex items-center justify-center">
                                <span className="text-[10px] font-bold text-white">4.9</span>
                            </div>
                        </div>

                        <div className="flex-1 min-w-0">
                            <h2 className="text-xl font-bold text-slate-900 dark:text-white truncate">Alex Johnson</h2>
                            <div className="flex items-center gap-2 mt-1">
                                <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[10px] font-bold uppercase text-slate-500 tracking-wider">
                                    Cash Trip
                                </span>
                                <span className="text-slate-300 dark:text-slate-700">•</span>
                                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">+1 (555) 012-3456</span>
                            </div>
                        </div>

                        <div className="flex gap-2">
                            <button
                                onClick={() => window.open('tel:+15550123456')}
                                className="h-12 w-12 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-sm"
                            >
                                <Phone className="w-5 h-5" />
                            </button>
                            <button
                                onClick={() => window.open('sms:+15550123456')}
                                className="h-12 w-12 rounded-2xl bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-sm"
                            >
                                <MessageSquare className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Route Card */}
                <div className="bg-white dark:bg-slate-900 rounded-[32px] p-2 shadow-xl shadow-slate-200/50 dark:shadow-black/50 border border-slate-100 dark:border-slate-800">
                    {/* Map Preview Area */}
                    <div className="h-48 bg-slate-100 dark:bg-slate-800 rounded-[24px] relative overflow-hidden group cursor-pointer">
                        <div className="absolute inset-0 opacity-10 dark:opacity-20 bg-[radial-gradient(#94a3b8_1px,transparent_1px)] [background-size:16px_16px]"></div>

                        <div className="absolute inset-0 flex items-center justify-center gap-2 text-slate-400 dark:text-slate-500 transform group-hover:scale-105 transition-transform duration-500">
                            <MapPin className="w-6 h-6" />
                            <span className="text-sm font-bold uppercase tracking-widest">Route Preview</span>
                        </div>

                        {/* Floating Stats */}
                        <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
                            <div className="bg-white/90 dark:bg-black/90 px-4 py-3 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
                                <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                                    <Clock className="w-3 h-3" /> Est. Time
                                </div>
                                <div className="text-lg font-bold text-slate-900 dark:text-white">15 min</div>
                            </div>
                        </div>
                    </div>

                    {/* Locations */}
                    <div className="p-6">
                        <div className="relative pl-8 space-y-8">
                            {/* Pickup */}
                            <div className="relative">
                                <div className="absolute left-[-32px] top-1 h-full w-0.5 bg-slate-100 dark:bg-slate-800"></div>
                                <div className="absolute left-[-36px] top-0.5 h-3 w-3 rounded-full border-2 border-emerald-500 bg-white dark:bg-slate-900 ring-4 ring-white dark:ring-slate-900"></div>

                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 block">Pickup Point</label>
                                <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">Hitech City, Mindspace</h3>
                                <p className="text-xs text-slate-500 mt-1 truncate">Building 12A, Main Entrance</p>
                            </div>

                            {/* Dropoff */}
                            <div className="relative">
                                <div className="absolute left-[-36px] top-0.5 h-3 w-3 rounded-full bg-slate-200 dark:bg-slate-700 ring-4 ring-white dark:ring-slate-900"></div>

                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 block">Drop off</label>
                                <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">Jubilee Hills, Road No. 36</h3>
                                <p className="text-xs text-slate-500 mt-1 truncate">Near Metro Station</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Action Button */}
                <div className="fixed bottom-6 left-6 right-6 max-w-md mx-auto md:relative md:bottom-0 md:left-0 md:right-0 md:p-0 z-20">
                    {tripStep === 'ended' ? (
                        <div className="w-full bg-white dark:bg-slate-900 rounded-[24px] p-6 text-center shadow-xl border border-slate-100 dark:border-slate-800">
                            <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-4">
                                <CheckCircle className="w-8 h-8" />
                            </div>
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Trip Completed!</h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Rate your passenger to close this trip.</p>
                            <button
                                onClick={() => window.location.reload()}
                                className="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-bold text-sm uppercase tracking-widest shadow-lg hover:transform hover:scale-[1.02] transition-all"
                            >
                                Back to Home
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={handleAction}
                            className={`w-full group relative overflow-hidden rounded-[24px] p-1 transition-all active:scale-[0.98] shadow-xl shadow-emerald-500/20
                                    ${tripStep === 'enroute' ? 'bg-gradient-to-r from-emerald-600 to-emerald-500' :
                                    tripStep === 'arrived' ? 'bg-gradient-to-r from-emerald-600 to-emerald-500' :
                                        'bg-gradient-to-r from-red-500 to-red-600'}`}
                        >
                            <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.2)_50%,transparent_75%)] from-transparent to-transparent bg-[length:250%_250%] animate-[shimmer_2s_linear_infinite]" />

                            <div className="relative h-16 flex items-center justify-center gap-3">
                                <span className="text-white font-bold text-sm uppercase tracking-widest drop-shadow-sm">
                                    {tripStep === 'enroute' ? 'Slide to Arrived' :
                                        tripStep === 'arrived' ? 'Slide to Start Trip' :
                                            'Slide to End Trip'}
                                </span>
                                <div className="bg-white/20 p-2 rounded-full">
                                    <Navigation className="w-5 h-5 text-white fill-current" />
                                </div>
                            </div>
                        </button>
                    )}
                </div>

                {/* Safety Tools */}
                {tripStep !== 'ended' && (
                    <div className="flex justify-center pb-6 md:pb-0">
                        <button
                            onClick={() => alert('Safety Toolkit Activated\n• Emergency Call\n• Share Ride Details\n• Report Issue')}
                            className="flex items-center gap-2 px-6 py-3 bg-white dark:bg-slate-900 rounded-full shadow-lg shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-red-500 transition-colors"
                        >
                            <Shield className="w-4 h-4" />
                            <span className="text-xs font-bold uppercase tracking-wider">Safety Tools</span>
                        </button>
                    </div>
                )}

            </div>
        </div>
    );
}

DriverTripPage.getLayout = function getLayout(page: React.ReactElement) {
    return <DriverLayout>{page}</DriverLayout>;
};
