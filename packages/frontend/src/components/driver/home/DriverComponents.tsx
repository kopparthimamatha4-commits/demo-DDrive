import React from 'react';
import { FaPowerOff, FaMapMarkerAlt, FaStar, FaExchangeAlt, FaUser, FaPhone, FaTimes, FaLocationArrow } from 'react-icons/fa';

// Helper to calculate distance
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return (R * c).toFixed(1);
};

/**
 * DriverOnlineIdle
 * Initial Screen: Waiting for requests
 */
export const DriverOnlineIdle = ({ onGoOffline }: { onGoOffline: () => void }) => {
    return (
        <div className="flex flex-col h-full bg-slate-50/50 dark:bg-slate-900/50 animate-in fade-in duration-500">
            {/* Top Bar - Minimal */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-0 z-10">
                <div className="flex items-center gap-2">
                    <span className="relative flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                    </span>
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-300 tracking-wider">ONLINE</span>
                </div>
                <button
                    onClick={onGoOffline}
                    className="w-8 h-8 flex items-center justify-center rounded-full bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/30 text-red-500 transition-colors"
                >
                    <FaPowerOff size={12} />
                </button>
            </div>

            {/* Center Content - Radar Animation */}
            <div className="flex-1 flex flex-col items-center justify-center -mt-10">
                <div className="relative w-32 h-32 flex items-center justify-center mb-6">
                    <div className="absolute inset-0 bg-emerald-500/5 rounded-full animate-ping duration-[3000ms]"></div>
                    <div className="absolute inset-8 bg-emerald-500/10 rounded-full animate-ping duration-[3000ms] delay-500"></div>

                    <div className="relative z-10 flex items-center justify-center">
                        <svg className="w-6 h-6 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                    </div>
                </div>

                <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 tracking-wide">Finding requests...</h3>
                <p className="text-[10px] text-slate-400 mt-1">Stay in high demand areas</p>
            </div>
        </div>
    );
}

/**
 * DriverIncomingRequest
 * Quick decision screen - Refined Minimal
 */
export const DriverIncomingRequest = ({ request, onAccept, onReject, currentLocation }: any) => {
    const [timeLeft, setTimeLeft] = React.useState(20);
    const totalTime = 20;

    const distanceToPickup = (currentLocation && request?.pickup?.lat && request?.pickup?.lng)
        ? calculateDistance(currentLocation.lat, currentLocation.lng, request.pickup.lat, request.pickup.lng) + ' km'
        : (request?.pickup?.distance || 'Nearby');

    const totalRideDistance = request?.distance || '0 km';

    React.useEffect(() => {
        if (timeLeft <= 0) {
            onReject();
            return;
        }
        const timer = setInterval(() => {
            setTimeLeft((prev) => prev - 1);
        }, 1000);
        return () => clearInterval(timer);
    }, [timeLeft, onReject]);

    const radius = 14;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (timeLeft / totalTime) * circumference;

    // Determine Vehicle Image based on type
    const getVehicleImage = (type: string) => {
        const t = (type || '').toLowerCase();
        if (t.includes('premium')) return "https://cdn-icons-png.flaticon.com/512/55/55240.png"; // Premium/Luxury Car
        return "https://cdn-icons-png.flaticon.com/512/55/55283.png"; // Standard Sedan
    };

    const riderData = request?.rider || request?.passenger || {};
    const riderName = riderData.name || "Rider";
    const avatarUrl = riderData.profileImage || riderData.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(riderName)}&background=random&color=fff&size=128`;

    return (
        <div className="flex flex-col h-full bg-white dark:bg-slate-950 font-sans border-r border-slate-100 dark:border-slate-800 animate-in fade-in duration-500 overflow-hidden relative shadow-none">

            {/* 🔵 Header (Height 48px) - Compact & Normal Case */}
            <div className="h-[48px] px-4 flex items-center justify-between border-b border-slate-50 dark:border-slate-900/40">
                <div className="flex items-center gap-2">
                    <span className="text-[13px] font-semibold text-slate-500 dark:text-slate-400">
                        Incoming request
                    </span>
                    {request?.isScheduled && (
                        <div className="px-1.5 py-0.5 bg-emerald-50 dark:bg-emerald-900/20 rounded text-[10px] font-medium text-emerald-600">
                            Scheduled
                        </div>
                    )}
                </div>

                {/* Minimal Timer */}
                <div className="relative flex items-center justify-center w-8 h-8">
                    <svg className="w-full h-full transform -rotate-90">
                        <circle cx="16" cy="16" r={radius} stroke="currentColor" strokeWidth="1" fill="transparent" className="text-slate-50 dark:text-slate-900" />
                        <circle
                            cx="16" cy="16" r={radius}
                            stroke="currentColor" strokeWidth="1.2" fill="transparent"
                            strokeDasharray={circumference}
                            strokeDashoffset={offset}
                            strokeLinecap="round"
                            className="text-emerald-500 transition-all duration-1000 ease-linear"
                        />
                    </svg>
                    <span className="absolute text-[10px] font-semibold tabular-nums text-slate-600 dark:text-slate-400">
                        {timeLeft}s
                    </span>
                </div>
            </div>

            {/* 🔴 Main Area (Compact Spacing) */}
            <div className="flex-1 px-4 py-4 flex flex-col">

                {/* Rider Info Row */}
                <div className="flex items-center justify-between mb-5">
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <img
                                src={avatarUrl}
                                className="w-12 h-12 rounded-full object-cover border border-slate-100 dark:border-slate-800 shadow-sm"
                                alt={riderName}
                            />
                            {request?.passenger?.isVerified && (
                                <div className="absolute -bottom-1 -right-1 bg-blue-500 text-white text-[8px] p-0.5 rounded-full border border-white">
                                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-2 h-2"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" /></svg>
                                </div>
                            )}
                        </div>
                        <div className="flex flex-col">
                            <h3 className="text-[15px] font-bold text-slate-900 dark:text-white leading-tight">
                                {riderName}
                            </h3>
                            <div className="flex items-center gap-1.5 mt-1">
                                <span className="flex items-center gap-1 bg-slate-50 dark:bg-slate-800 px-1.5 py-0.5 rounded text-[10px] font-medium text-slate-600 dark:text-slate-300">
                                    <FaStar className="text-amber-400 text-[9px]" /> {request?.passenger?.rating || '5.0'}
                                </span>
                                <span className="text-[10px] text-slate-400">• {request?.passenger?.tripsCount || 'New'} trips</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col items-end">
                        <span className="text-[20px] font-bold text-slate-900 dark:text-white tabular-nums leading-none">
                            ₹{request?.fare}
                        </span>
                        <span className="text-[10px] text-slate-400 mt-1">{request?.paymentMethod || 'Cash'}</span>
                    </div>
                </div>

                {/* Requested Vehicle Section */}
                <div className="flex items-center gap-3 p-3 mb-5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800">
                    <div className="w-10 h-10 flex items-center justify-center bg-white dark:bg-slate-800 rounded-full shadow-sm p-1">
                        <img
                            src={getVehicleImage(request?.vehicleType)}
                            className="w-full h-full object-contain"
                            alt="Vehicle"
                        />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wide">Requested Type</span>
                        <span className="text-[13px] font-bold text-slate-800 dark:text-slate-200 capitalize">
                            {request?.vehicleType || 'Standard Ride'}
                        </span>
                    </div>
                </div>

                {/* Route Section (Tight Rhythm) */}
                <div className="relative pl-5 mb-2">
                    <div className="absolute left-[9px] top-[10px] bottom-[10px] w-0 border-l-[1.5px] border-dotted border-slate-200 dark:border-slate-800"></div>

                    {/* Pickup */}
                    <div className="relative mb-5">
                        <div className="absolute left-[-15px] top-[6px] w-2 h-2 rounded-full border border-emerald-500 bg-white dark:bg-slate-950 flex items-center justify-center z-10">
                            <div className="w-0.5 h-0.5 bg-emerald-500 rounded-full"></div>
                        </div>
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-[10px] font-medium text-slate-400 mb-0.5">Pickup ({distanceToPickup} away)</p>
                                <p className="text-[13px] font-medium text-slate-700 dark:text-slate-200 line-clamp-2 leading-snug">
                                    {request?.pickup?.address}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Dropoff */}
                    <div className="relative">
                        <div className="absolute left-[-15px] top-[6px] w-2 h-2 rounded-full border border-red-500 bg-white dark:bg-slate-950 flex items-center justify-center z-10">
                            <div className="w-0.5 h-0.5 bg-red-500 rounded-full"></div>
                        </div>
                        <div>
                            <p className="text-[10px] font-medium text-slate-400 mb-0.5">Dropoff ({totalRideDistance})</p>
                            <p className="text-[13px] font-medium text-slate-700 dark:text-slate-200 line-clamp-2 leading-snug">
                                {request?.dropoff?.address}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* CTA Buttons Row - Equal & Minimal */}
            <div className="p-4 flex items-center gap-3 border-t border-slate-50 dark:border-slate-900/40 bg-white dark:bg-slate-950 mt-auto shadow-[0_-4px_10px_rgba(0,0,0,0.02)]">
                <button
                    onClick={onReject}
                    className="flex-1 h-[44px] rounded-xl border border-slate-200 dark:border-slate-800 text-[13px] font-semibold text-slate-600 dark:text-slate-400 bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800 transition-colors"
                >
                    Reject
                </button>
                <button
                    onClick={onAccept}
                    className="flex-1 h-[44px] rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[13px] font-bold hover:bg-slate-800 dark:hover:bg-slate-100 shadow-lg shadow-slate-900/20 active:scale-[0.98] transition-all"
                >
                    Accept
                </button>
            </div>
        </div>
    );
};

/**
 * DriverActiveTrip
 * Unified Panel for Active Trip (Pickup -> Dropoff)
 * Minimalist, Flat, Overlay-based interactions.
 */
export const DriverActiveTrip = ({
    ride,
    status, // 'pickup_nav' | 'arrived_pickup' | 'otp_verification' | 'in_progress'
    onNavigate,
    onCall,
    onMessage,
    onCancel,
    onArrive,
    onStartRide,
    onCompleteRide,
    onHelp,
    currentLocation
}: any) => {
    const [overlay, setOverlay] = React.useState<'call' | 'chat' | 'cancel' | 'otp' | null>(null);
    const [chatInput, setChatInput] = React.useState('');
    const [enteredOtp, setEnteredOtp] = React.useState('');
    const [cancelReason, setCancelReason] = React.useState('');

    const isToPickup = status === 'pickup_nav';
    const isArrived = status === 'arrived_pickup' || status === 'otp_waiting' || status === 'otp_verification';
    const isInProgress = status === 'in_progress';

    // Derived State
    const actionLabel = isToPickup ? 'Confirm Arrival' : (isArrived ? 'Start Ride' : 'End Ride');
    const handleMainAction = () => {
        if (isToPickup) onArrive();
        else if (isArrived) setOverlay('otp'); // Open OTP overlay to start
        else if (isInProgress) onCompleteRide();
    };

    // Debugging
    console.log('DriverActiveTrip Rendering:', { ride, status, isToPickup, isArrived, isInProgress });

    if (!ride) {
        console.error('DriverActiveTrip: ride prop is missing!');
        return <div className="p-4 text-red-500">Error: Ride data missing</div>;
    }

    const distToPickup = (isToPickup && currentLocation && ride?.pickup?.lat && ride?.pickup?.lng)
        ? calculateDistance(currentLocation.lat, currentLocation.lng, ride.pickup.lat, ride.pickup.lng) + ' km'
        : ride?.pickup?.distance;

    const distToDropoff = (isInProgress && currentLocation && ride?.dropoff?.lat && ride?.dropoff?.lng)
        ? calculateDistance(currentLocation.lat, currentLocation.lng, ride.dropoff.lat, ride.dropoff.lng) + ' km'
        : ride?.distance;

    return (
        <div className="flex flex-col h-full bg-white dark:bg-slate-950 font-sans relative overflow-hidden">

            {/* 🔵 Header: Rider Profile */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-50 dark:border-slate-800/60">
                <div className="flex items-center gap-3">
                    <img
                        src={(ride?.rider || ride?.passenger)?.profileImage || (ride?.rider || ride?.passenger)?.image || "/rider-app-assets/user-avatar.png"}
                        className="w-10 h-10 rounded-full object-cover shadow-sm bg-slate-100"
                        alt="Rider"
                    />
                    <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                            {(ride?.rider || ride?.passenger)?.name || 'Rider'}
                        </h3>
                        <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500">
                            <span className="flex items-center gap-1 font-medium"><FaStar className="text-amber-400 text-[10px]" /> {(ride?.rider || ride?.passenger)?.rating || '5.0'}</span>
                            <span className="text-slate-300">•</span>
                            <span>{(ride?.rider || ride?.passenger)?.totalTrips || (ride?.rider || ride?.passenger)?.tripsCount || 'New'} trips</span>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={onNavigate} className="w-8 h-8 flex items-center justify-center rounded-full bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-900/20 dark:hover:bg-emerald-900/30 text-emerald-600 transition-colors" title="Navigate">
                        <FaLocationArrow size={12} />
                    </button>
                    <button onClick={() => setOverlay('call')} className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-500 transition-colors">
                        <FaUser size={12} />
                    </button>
                    <button onClick={() => setOverlay('chat')} className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-500 transition-colors">
                        <FaExchangeAlt size={12} />
                    </button>
                </div>
            </div>

            {/* 🔹 Scrollable Content: Trip Details */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">

                {/* Status Badge */}
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></div>
                    <span className="text-[10px] font-bold">
                        {isToPickup ? 'Heading to pickup' : (isArrived ? 'Waiting for rider' : 'Heading to dropoff')}
                    </span>
                </div>

                {/* Route Info */}
                <div className="relative pl-4 space-y-6">
                    <div className="absolute left-[5px] top-2 bottom-2 w-0.5 bg-slate-100 dark:bg-slate-800"></div>

                    {/* Pickup */}
                    <div className="relative">
                        <div className="absolute left-[-16px] top-1 w-2.5 h-2.5 rounded-full bg-white dark:bg-slate-950 border-[2.5px] border-emerald-500 z-10"></div>
                        <div>
                            <span className="text-[10px] font-bold text-slate-400 block mb-0.5">Pickup</span>
                            <p className="text-xs font-medium text-slate-700 dark:text-slate-200 leading-snug">
                                {ride?.pickup?.address}
                            </p>
                            {isToPickup && distToPickup && <span className="text-[10px] text-emerald-600 font-bold mt-1 block">{distToPickup} away</span>}
                        </div>
                    </div>

                    {/* Dropoff */}
                    <div className="relative">
                        <div className="absolute left-[-16px] top-1 w-2.5 h-2.5 rounded-sm bg-white dark:bg-slate-950 border-[2.5px] border-red-500 z-10"></div>
                        <div>
                            <span className="text-[10px] font-bold text-slate-400 block mb-0.5">Dropoff</span>
                            <p className="text-xs font-medium text-slate-700 dark:text-slate-200 leading-snug">
                                {ride?.dropoff?.address}
                            </p>
                            {isInProgress && distToDropoff && <span className="text-[10px] text-red-600 font-bold mt-1 block">{distToDropoff} away</span>}
                        </div>
                    </div>
                </div>

                {/* Booking Details Card */}
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-4">
                    <div>
                        <span className="text-[9px] font-bold text-slate-400 block mb-1">Service</span>
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{ride?.vehicleType || 'Standard'}</span>
                    </div>
                    <div>
                        <span className="text-[9px] font-bold text-slate-400 block mb-1">Fare</span>
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-200">₹{ride?.fare}</span>
                    </div>
                    <div>
                        <span className="text-[9px] font-bold text-slate-400 block mb-1">Payment</span>
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{ride?.paymentMethod || 'Cash'}</span>
                    </div>
                    {ride?.notes && (
                        <div className="col-span-2 pt-2 mt-2 border-t border-slate-200 dark:border-slate-700">
                            <span className="text-[9px] font-bold text-slate-400 block mb-1">Note from Rider</span>
                            <span className="text-xs font-medium text-slate-600 dark:text-slate-400 italic">&quot;{ride.notes}&quot;</span>
                        </div>
                    )}
                </div>
            </div>

            {/* 🔴 Bottom Actions */}
            <div className="p-4 border-t border-slate-50 dark:border-slate-800/60 bg-white dark:bg-slate-950 z-20">
                <button
                    onClick={handleMainAction}
                    className={`w-full py-3.5 rounded-xl text-xs font-bold text-white shadow-lg transition-all active:scale-[0.98] ${isToPickup ? 'bg-emerald-600 shadow-emerald-500/20' :
                        isArrived ? 'bg-blue-600 shadow-blue-500/20' :
                            'bg-red-600 shadow-red-500/20'
                        }`}
                >
                    {actionLabel}
                </button>

                <div className="flex items-center justify-center gap-6 mt-4">
                    <button onClick={() => setOverlay('cancel')} className="text-[10px] font-bold text-slate-400 hover:text-red-500 transition-colors">Cancel Ride</button>
                    <div className="w-1 h-1 rounded-full bg-slate-200 dark:bg-slate-800"></div>
                    <button onClick={onHelp} className="text-[10px] font-bold text-slate-400 hover:text-amber-500 transition-colors">Help</button>
                </div>
            </div>

            {/* --- OVERLAYS --- */}

            {/* ☎️ Call Overlay */}
            {overlay === 'call' && (
                <div className="absolute inset-0 z-50 flex items-center justify-center p-6 bg-white/80 dark:bg-slate-950/80 animate-in fade-in">
                    <div className="w-full bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 p-6 flex flex-col items-center">
                        <div className="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-600 flex items-center justify-center mb-4">
                            <FaPhone size={20} />
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">Call {ride?.passenger?.name}?</h3>
                        <p className="text-xs text-blue-600 font-bold mb-6">{ride?.passenger?.phone || '+91 99887 76655'}</p>
                        <div className="grid grid-cols-2 gap-3 w-full">
                            <button onClick={() => setOverlay(null)} className="py-2.5 rounded-lg border border-slate-200 text-[10px] font-bold text-slate-500">Back</button>
                            <button onClick={() => { onCall(); setOverlay(null); }} className="py-2.5 rounded-lg bg-blue-600 text-white text-[10px] font-bold">Call Now</button>
                        </div>
                    </div>
                </div>
            )}

            {/* 💬 Chat Overlay */}
            {overlay === 'chat' && (
                <div className="absolute inset-x-0 bottom-0 top-20 z-50 bg-white dark:bg-slate-900 rounded-t-2xl shadow-[0_-10px_40px_rgba(0,0,0,0.1)] border-t border-slate-100 dark:border-slate-800 flex flex-col animate-in slide-in-from-bottom">
                    <div className="flex items-center justify-between p-4 border-b border-slate-50 dark:border-slate-800">
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Chat with Rider</span>
                        </div>
                        <button onClick={() => setOverlay(null)} className="p-1 text-slate-400 hover:text-slate-600"><FaTimes size={16} /></button>
                    </div>
                    <div className="flex-1 p-4 bg-slate-50 dark:bg-slate-950/50">
                        {/* Messages would map here */}
                        <div className="flex justify-start mb-3">
                            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl rounded-tl-none text-xs text-slate-600 dark:text-slate-300 max-w-[80%]">
                                I&apos;m waiting at the main gate.
                            </div>
                        </div>
                    </div>
                    <div className="p-3 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex gap-2">
                        <input
                            value={chatInput}
                            onChange={e => setChatInput(e.target.value)}
                            placeholder="Type a message..."
                            className="flex-1 h-9 rounded-full bg-slate-50 dark:bg-slate-800 px-4 text-xs outline-none"
                        />
                        <button onClick={() => { onMessage(chatInput); setChatInput(''); }} className="h-9 w-9 rounded-full bg-blue-600 text-white flex items-center justify-center">
                            <FaExchangeAlt size={12} />
                        </button>
                    </div>
                </div>
            )}

            {/* 🔢 OTP Overlay */}
            {overlay === 'otp' && (
                <div className="absolute inset-0 z-50 flex flex-col justify-end bg-black/20 animate-in fade-in">
                    <div className="bg-white dark:bg-slate-900 rounded-t-2xl p-6 animate-in slide-in-from-bottom">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Enter Start OTP</h3>
                            <button onClick={() => setOverlay(null)}><FaTimes size={16} className="text-slate-400" /></button>
                        </div>
                        <div className="flex justify-center gap-3 mb-6">
                            {[0, 1, 2, 3].map(i => (
                                <div key={i} className="w-12 h-14 rounded-lg border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-xl font-bold text-slate-700 dark:text-white">
                                    {enteredOtp[i] || ''}
                                </div>
                            ))}
                        </div>
                        <input
                            autoFocus
                            className="absolute opacity-0 inset-0 h-1/2"
                            maxLength={4}
                            value={enteredOtp}
                            onChange={e => {
                                setEnteredOtp(e.target.value);
                                if (e.target.value.length === 4) {
                                    onStartRide(e.target.value);
                                    setOverlay(null);
                                }
                            }}
                        />
                        <p className="text-center text-[10px] text-slate-400 font-medium">Ask rider for the code shown on their screen</p>
                    </div>
                </div>
            )}

            {/* ❌ Cancel Overlay */}
            {overlay === 'cancel' && (
                <div className="absolute inset-x-0 bottom-0 z-50 bg-white dark:bg-slate-900 rounded-t-2xl shadow-2xl p-6 border-t border-slate-100 dark:border-slate-800 animate-in slide-in-from-bottom">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Cancel Trip?</h3>
                    <div className="space-y-2 mb-6">
                        {['Rider not here', 'Wrong location', 'Personal emergency'].map(r => (
                            <button key={r} onClick={() => setCancelReason(r)} className={`w-full text-left p-3 rounded-lg border text-xs font-medium transition-all ${cancelReason === r ? 'border-red-500 bg-red-50 text-red-600' : 'border-slate-100 text-slate-600'}`}>
                                {r}
                            </button>
                        ))}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <button onClick={() => setOverlay(null)} className="py-3 rounded-xl bg-slate-50 text-slate-500 text-xs font-bold">Back</button>
                        <button onClick={() => { onCancel(cancelReason); setOverlay(null); }} className="py-3 rounded-xl bg-red-600 text-white text-xs font-bold shadow-lg shadow-red-500/20">Confirm Cancel</button>
                    </div>
                </div>
            )}

        </div>
    );
};

/**
 * DriverPickupNavigation
 * @deprecated Use DriverActiveTrip instead
 */
export const DriverPickupNavigation = ({ ride, onNavigate, onCall, onMessage, onCancel, onArrive }: any) => {
    return null; // Logic moved to DriverActiveTrip
}

/**
 * DriverOTPVerification
 * @deprecated Use DriverActiveTrip instead
 */
export const DriverOTPVerification = ({ onVerify, onCancel }: any) => {
    // We will still need this for the PIN input overlay if desired, 
    // but the user's flow says "Show [Start Ride]" then "Show [Complete Ride]".
    // If [Start Ride] requires OTP, we might want a separate modal or inline input.
    // For now I'll keep it as a fallback but move the primary buttons.
    return null;
}

/**
 * DriverRideInProgress
 * Step 6: Ride in Progress
 */
export const DriverRideInProgress = ({ ride, onComplete, onCall, onHelp }: any) => {
    return (
        <div className="flex flex-col h-full bg-white dark:bg-slate-900">
            {/* Header */}
            <div className="px-5 py-6 flex flex-col items-center border-b border-transparent">
                <div className="flex items-center gap-2 mb-1">
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">Ride in Progress</span>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 px-8 flex flex-col pt-10">
                <div className="flex flex-col items-center text-center">
                    <img
                        src={ride?.passenger?.image || "https://randomuser.me/api/portraits/men/32.jpg"}
                        className="w-16 h-16 rounded-full object-cover grayscale opacity-90 mb-4 shadow-sm"
                        alt="Passenger"
                    />
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{ride?.passenger?.name || "Rider"}</h2>

                    <div className="flex items-center justify-center gap-2 bg-slate-50 dark:bg-slate-800 px-4 py-2 rounded-full max-w-full">
                        <div className="w-2 h-2 rounded-full bg-red-400 shrink-0"></div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 font-medium truncate">{ride?.dropoff?.address || "Destination"}</p>
                    </div>

                    <button
                        onClick={onComplete}
                        className="mt-12 opacity-50 text-[10px] uppercase font-bold text-slate-400 hover:text-emerald-500 border border-slate-200 px-3 py-1 rounded-full"
                    >
                        [Dev: End Ride]
                    </button>
                </div>
            </div>

            {/* Actions */}
            <div className="p-6 bg-white dark:bg-slate-900">
                <div className="grid grid-cols-2 gap-4">
                    <button onClick={onCall} className="h-12 flex flex-col items-center justify-center gap-1 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors group">
                        <FaUser className="text-slate-400 group-hover:text-slate-600" size={14} />
                        <span className="text-[10px] font-bold text-slate-400 group-hover:text-slate-600 uppercase">Call</span>
                    </button>
                    <button onClick={onHelp} className="h-12 flex flex-col items-center justify-center gap-1 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors group">
                        <span className="text-lg font-bold text-slate-400 group-hover:text-slate-600">?</span>
                        <span className="text-[10px] font-bold text-slate-400 group-hover:text-slate-600 uppercase">Help</span>
                    </button>
                </div>
            </div>
        </div>
    );
}

/**
 * DriverArrivedDestination
 * Step 7: Arrived at Destination
 */
export const DriverArrivedDestination = ({ ride, onProceedToPayment }: any) => {
    return (
        <div className="flex flex-col h-full bg-white dark:bg-slate-900">
            <div className="flex-1 flex flex-col items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center mb-6">
                    <FaMapMarkerAlt className="text-emerald-500 text-2xl" />
                </div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-1">Arrived at Destination</h2>
                <p className="text-xs text-slate-500 font-medium mb-8">Collect payment from rider</p>

                <div className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">₹{ride?.fare || "0"}</div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">{ride?.paymentType || "CASH"}</p>

                <button
                    onClick={onProceedToPayment}
                    className="mt-12 px-6 py-2 bg-emerald-600 text-white rounded-lg text-sm font-bold shadow-lg shadow-emerald-500/30 hover:bg-emerald-700 transition-colors"
                >
                    Request Payment
                </button>
            </div>
        </div>
    );
}

/**
 * DriverPaymentConfirmation
 * Step 8: Confirm Payment
 */
export const DriverPaymentConfirmation = ({ ride, onConfirm }: any) => {
    const [method, setMethod] = React.useState('cash');

    return (
        <div className="flex flex-col h-full bg-white dark:bg-slate-900">
            <div className="px-5 py-6 flex flex-col items-center border-b border-transparent">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Confirm Payment</h3>
            </div>

            <div className="flex-1 px-6 flex flex-col pt-4">
                <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-6 text-center mb-6">
                    <div className="text-3xl font-extrabold text-slate-900 dark:text-white">₹{ride?.fare || "0"}</div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Total Amount</p>
                </div>

                <div className="space-y-3">
                    <button
                        onClick={() => setMethod('cash')}
                        className={`w-full p-4 rounded-xl border-2 flex items-center justify-between transition-all ${method === 'cash' ? 'border-emerald-500 bg-emerald-50/50' : 'border-slate-100 bg-white'}`}
                    >
                        <span className="text-sm font-bold text-slate-700">Cash</span>
                        {method === 'cash' && <div className="w-3 h-3 rounded-full bg-emerald-500"></div>}
                    </button>
                    <button
                        onClick={() => setMethod('upi')}
                        className={`w-full p-4 rounded-xl border-2 flex items-center justify-between transition-all ${method === 'upi' ? 'border-emerald-500 bg-emerald-50/50' : 'border-slate-100 bg-white'}`}
                    >
                        <span className="text-sm font-bold text-slate-700">UPI</span>
                        {method === 'upi' && <div className="w-3 h-3 rounded-full bg-emerald-500"></div>}
                    </button>
                </div>
            </div>

            <div className="p-6">
                <button
                    onClick={onConfirm}
                    className="w-full h-12 bg-emerald-600 text-white rounded-xl font-bold text-sm tracking-wide hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-500/20"
                >
                    Confirm Payment
                </button>
            </div>
        </div>
    );
}

/**
 * DriverRideCompleted
 * Step 9: Ride Completed
 */
export const DriverRideCompleted = ({ onGoOnline, ride }: any) => {
    return (
        <div className="flex flex-col h-full bg-white dark:bg-slate-900">
            <div className="flex-1 flex flex-col items-center justify-center">
                <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mb-6 animate-bounce">
                    <FaStar className="text-emerald-500 text-3xl" />
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Ride Completed!</h2>
                <p className="text-sm text-slate-500">You earned ₹{ride?.fare || "0"}</p>
            </div>

            <div className="p-6">
                <button
                    onClick={onGoOnline}
                    className="w-full h-12 bg-slate-900 text-white dark:bg-white dark:text-slate-900 rounded-xl font-bold text-sm tracking-wide transition-colors"
                >
                    Go Online
                </button>
            </div>
        </div>
    );
}
