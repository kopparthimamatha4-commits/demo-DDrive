import React, { useState, useEffect } from 'react';
import { User, Car } from 'lucide-react';

interface RiderInfo {
    id: string;
    name: string;
    profileImage?: string;
    rating: number;
    totalTrips: number;
    phone?: string;
}

interface VehicleInfo {
    type: string;
    model?: string;
    number?: string;
    image?: string;
    transmission?: string;
}

interface LocationInfo {
    lat: number;
    lng: number;
    name: string;
    address: string;
}

interface IncomingRequestPanelProps {
    onAccept: () => void;
    onDecline: () => void;
    ride: {
        tripId: string;
        rider: RiderInfo;
        vehicle: VehicleInfo;
        vehicleType?: string;
        pickup: LocationInfo & { distanceFromDriver?: string };
        dropoff: LocationInfo;
        fare: number;
        distance: number;
        duration: number;
        paymentMethod: string;
        rideType?: string;
        notes?: string;
        createdAt: string;
    };
}

export const IncomingRequestPanel: React.FC<IncomingRequestPanelProps> = ({
    onAccept,
    onDecline,
    ride
}) => {
    const [timeLeft, setTimeLeft] = useState(45);
    const [vehicleImgError, setVehicleImgError] = useState(false);
    const [riderImgError, setRiderImgError] = useState(false);

    useEffect(() => {
        if (timeLeft <= 0) {
            onDecline();
            return;
        }
        const timer = setInterval(() => {
            setTimeLeft((prev) => prev - 1);
        }, 1000);
        return () => clearInterval(timer);
    }, [timeLeft, onDecline]);

    const progressPercentage = (timeLeft / 45) * 100;

    // Resolve image URLs — support http, absolute paths, and relative uploads
    const resolveUrl = (url?: string) => {
        if (!url) return null;
        if (url.startsWith('http')) return url;
        if (url.startsWith('/')) return url;
        return `/uploads/${url}`;
    };

    const vehicleImageSrc = resolveUrl(ride.vehicle?.image);
    const riderImageSrc = resolveUrl(ride.rider?.profileImage);

    // Reset error state whenever the image URL changes (e.g. new ride comes in)
    useEffect(() => { setVehicleImgError(false); }, [vehicleImageSrc]);
    useEffect(() => { setRiderImgError(false); }, [riderImageSrc]);

    const showVehicleImage = vehicleImageSrc && !vehicleImgError;
    const showRiderImage = riderImageSrc && !riderImgError;

    return (
        <div className="flex flex-col h-full w-full bg-white">
            {/* Progress Bar */}
            <div className="h-0.5 w-full bg-slate-100">
                <div
                    className={`h-full transition-all duration-1000 ease-linear ${timeLeft < 10 ? 'bg-red-500' : 'bg-emerald-500'}`}
                    style={{ width: `${progressPercentage}%` }}
                />
            </div>

            {/* Content */}
            <div className="flex-1 flex flex-col px-4 py-3 overflow-y-auto gap-3">

                {/* Header label + timer */}
                <div className="flex items-center justify-between">
                    <p className="text-[11px] text-slate-400 font-normal">New ride request</p>
                    <span className="text-[11px] text-slate-400 tabular-nums">{timeLeft}s</span>
                </div>

                {/* Rider row */}
                <div className="flex items-center gap-2.5">
                    {/* Avatar */}
                    <div className="w-9 h-9 rounded-full bg-slate-100 overflow-hidden flex-shrink-0 border border-slate-100">
                        {showRiderImage ? (
                            <img
                                src={riderImageSrc!}
                                alt={ride.rider.name}
                                className="w-full h-full object-cover"
                                onError={() => setRiderImgError(true)}
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center">
                                <User size={16} className="text-slate-400" />
                            </div>
                        )}
                    </div>

                    {/* Name + meta */}
                    <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-medium text-slate-800 truncate capitalize leading-tight">
                            {ride.rider?.name || 'Rider'}
                        </p>
                        <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="text-[11px] text-amber-500 font-medium">★ {(ride.rider?.rating || 5.0).toFixed(1)}</span>
                            <span className="text-[10px] text-slate-300">•</span>
                            <span className="text-[11px] text-slate-400">{ride.rider?.totalTrips || 0} trips</span>
                        </div>
                    </div>

                    {/* Fare */}
                    <div className="text-right flex-shrink-0">
                        <p className="text-[16px] font-medium text-slate-900 leading-tight">₹{ride.fare || 0}</p>
                        <p className="text-[10px] text-slate-400 font-normal">Estimated</p>
                    </div>
                </div>

                {/* Divider */}
                <div className="h-px bg-slate-100" />

                {/* Vehicle row */}
                <div className="flex items-center gap-2.5">
                    {/* Vehicle image */}
                    <div className="w-20 h-12 flex-shrink-0 flex items-center justify-center overflow-hidden rounded bg-slate-50">
                        {showVehicleImage ? (
                            <img
                                src={vehicleImageSrc!}
                                alt={ride.vehicle?.model || 'Vehicle'}
                                className="w-full h-full object-contain"
                                onError={() => setVehicleImgError(true)}
                            />
                        ) : (
                            // Styled fallback — shows vehicle type abbreviation
                            <div className="w-full h-full bg-slate-100 flex flex-col items-center justify-center gap-0.5">
                                <Car size={18} strokeWidth={1.5} className="text-slate-400" />
                                <span className="text-[8px] font-semibold text-slate-400 uppercase tracking-wider">
                                    {(ride.vehicle?.type || ride.vehicle?.model || 'car').slice(0, 5)}
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Vehicle info */}
                    <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-medium text-slate-900 leading-tight capitalize">
                            {ride.vehicle?.model || ride.vehicle?.type || 'Standard'}
                        </p>
                        <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="text-[11px] text-slate-400 capitalize">{ride.vehicle?.type || 'Sedan'}</span>
                            {ride.vehicle?.transmission && (
                                <>
                                    <span className="text-[10px] text-slate-300">•</span>
                                    <span className="text-[11px] text-slate-400">{ride.vehicle.transmission}</span>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                {/* Divider */}
                <div className="h-px bg-slate-100" />

                {/* Trip stats row */}
                <div className="grid grid-cols-3 gap-2">
                    <div>
                        <p className="text-[10px] text-slate-400 font-normal mb-0.5">Distance</p>
                        <p className="text-[13px] text-slate-900 font-medium">{ride.distance || 0} km</p>
                    </div>
                    <div>
                        <p className="text-[10px] text-slate-400 font-normal mb-0.5">Duration</p>
                        <p className="text-[13px] text-slate-900 font-medium">{ride.duration || 0} min</p>
                    </div>
                    <div>
                        <p className="text-[10px] text-slate-400 font-normal mb-0.5">Payment</p>
                        <p className="text-[13px] text-slate-900 font-medium capitalize">{ride.paymentMethod || 'cash'}</p>
                    </div>
                </div>

                {/* Divider */}
                <div className="h-px bg-slate-100" />

                {/* Route */}
                <div className="flex flex-col gap-3">
                    {/* Pickup */}
                    <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 mt-1 w-2.5 h-2.5 rounded-full" style={{ backgroundColor: '#4285F4' }} />
                        <div className="flex-1 min-w-0">
                            <p className="text-[10px] text-slate-400 font-normal leading-none mb-0.5">Pickup</p>
                            <p className="text-[13px] text-slate-900 font-medium leading-tight">
                                {ride.pickup?.name || ride.pickup?.address}
                            </p>
                        </div>
                    </div>

                    {/* Dropoff */}
                    <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 mt-1 w-2.5 h-2.5 rounded-full" style={{ backgroundColor: '#EA4335' }} />
                        <div className="flex-1 min-w-0">
                            <p className="text-[10px] text-slate-400 font-normal leading-none mb-0.5">Dropoff</p>
                            <p className="text-[13px] text-slate-900 font-medium leading-tight">
                                {ride.dropoff?.name || ride.dropoff?.address}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Notes (if any) */}
                {ride.notes && (
                    <div className="bg-amber-50 rounded-lg px-3 py-2">
                        <p className="text-[10px] text-amber-600 font-medium mb-0.5">Rider note</p>
                        <p className="text-[12px] text-amber-800 font-normal leading-snug">{ride.notes}</p>
                    </div>
                )}

                {/* Actions — pushed to bottom */}
                <div className="mt-auto pt-1">
                    <div className="grid grid-cols-2 gap-2.5">
                        <button
                            onClick={onDecline}
                            className="h-9 rounded-lg bg-slate-100 text-slate-600 text-[13px] font-medium border border-slate-200/60 hover:bg-slate-200 transition-colors"
                        >
                            Reject
                        </button>
                        <button
                            onClick={onAccept}
                            className="h-9 rounded-lg bg-[#005F4E] text-white text-[13px] font-medium hover:bg-[#004d3e] transition-colors"
                        >
                            Accept
                        </button>
                    </div>
                </div>

            </div>
        </div>
    );
};
