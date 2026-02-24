import React, { useState, useEffect } from 'react';
import { User, MessageCircle, Phone, Navigation, Star, MapPin, X } from 'lucide-react';

interface RiderInfo {
    id: string;
    name: string;
    profileImage?: string;
    rating: number;
    phone?: string;
}

interface LocationInfo {
    lat: number;
    lng: number;
    name: string;
    address: string;
    distanceFromDriver?: string;
}

interface VehicleInfo {
    model?: string;
    number?: string;
    color?: string;
    image?: string;
}

interface DriverGoingToPickupProps {
    ride: {
        rider: RiderInfo;
        pickup: LocationInfo;
        dropoff: LocationInfo;
        fare: number;
        distance: number;
        vehicle: VehicleInfo;
    };
    onArrived: () => void;
    onCall: () => void;
    onMessage: () => void;
    onCancel: () => void;
}

export const DriverGoingToPickup: React.FC<DriverGoingToPickupProps> = ({
    ride,
    onArrived,
    onCall,
    onMessage,
    onCancel
}) => {
    const [riderImgError, setRiderImgError] = useState(false);
    const eta = "6 mins";

    const resolveUrl = (url?: string) => {
        if (!url) return null;
        if (url.startsWith('http')) return url;
        if (url.startsWith('/')) return url;
        return `/uploads/${url}`;
    };

    const riderImageSrc = resolveUrl(ride.rider?.profileImage);

    useEffect(() => { setRiderImgError(false); }, [riderImageSrc]);

    return (
        <div className="flex flex-col h-full w-full bg-white font-sans overflow-hidden">

            {/* 1. Header (Reference: "GOING TO PICKUP" row) */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100 bg-white shrink-0">
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 shrink-0 shadow-[0_0_0_2px_rgba(16,185,129,0.2)]"></div>
                    <p className="text-[13px] text-emerald-600 font-medium tracking-wide">Going to pickup</p>
                </div>
                <p className="text-[13px] text-slate-500 font-normal">ETA {eta}</p>
            </div>

            {/* 2. Content - Fixed height, no scroll, flex distribution */}
            <div className="flex-1 flex flex-col justify-between px-5 py-3 overflow-hidden">

                {/* Rider Info + Vehicle */}
                <div className="flex flex-col gap-3 shrink-0">
                    <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 rounded-full bg-slate-100 border border-slate-100 overflow-hidden shrink-0 flex items-center justify-center text-slate-400">
                            {riderImageSrc && !riderImgError ? (
                                <img
                                    src={riderImageSrc}
                                    alt={ride.rider.name}
                                    className="w-full h-full object-cover"
                                    onError={() => setRiderImgError(true)}
                                />
                            ) : (
                                <User size={20} strokeWidth={2} />
                            )}
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                                <h2 className="text-[15px] font-medium text-slate-900 leading-tight mb-0.5">{ride.rider.name}</h2>
                                {ride.pickup.distanceFromDriver && (
                                    <p className="text-[11px] text-emerald-600 font-medium bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                                        {ride.pickup.distanceFromDriver} away
                                    </p>
                                )}
                            </div>
                            <div className="flex items-center gap-1">
                                <Star size={11} className="text-amber-500 fill-amber-500" />
                                <span className="text-[12px] text-amber-500 font-medium">{(ride.rider.rating || 5.0).toFixed(1)}</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-slate-50 rounded-lg px-3 py-2.5 flex items-center gap-3 border border-slate-100/50 shrink-0">
                        {/* Vehicle Image */}
                        <div className="w-10 h-10 rounded-full bg-white border border-slate-200 overflow-hidden flex items-center justify-center shrink-0 shadow-sm">
                            {ride.vehicle?.image ? (
                                <img src={resolveUrl(ride.vehicle.image) || ''} alt="Vehicle" className="w-full h-full object-cover" />
                            ) : (
                                <Navigation size={20} className="text-slate-300 rotate-45" />
                            )}
                        </div>

                        <div className="flex-1 flex items-center justify-between min-w-0">
                            <div className="flex flex-col gap-0.5 min-w-0">
                                <span className="text-[10px] text-slate-400 font-normal tracking-wider uppercase">Vehicle</span>
                                <div className="flex items-center gap-2 text-[13px] text-slate-900 font-medium truncate">
                                    <span className="capitalize">{ride.vehicle?.model || 'Standard'}</span>
                                    <span className="text-slate-300">|</span>
                                    <span className="uppercase text-slate-600 text-[12px]">{ride.vehicle?.number || 'TS00XX0000'}</span>
                                </div>
                            </div>
                            <div className="flex flex-col items-end gap-0.5 shrink-0">
                                <div className="w-3 h-3 rounded-full border border-white shadow-sm" style={{ backgroundColor: (ride.vehicle?.color || 'Silver').toLowerCase() }}></div>
                                <span className="text-[10px] text-slate-400 font-normal capitalize">{ride.vehicle?.color || 'Silver'}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Route Section */}
                <div className="flex flex-col gap-2 relative py-1 shrink-0 justify-center flex-1">
                    <div className="flex item-start gap-3 relative z-10">
                        <div className="w-3.5 h-3.5 rounded-full bg-white border-[3px] border-emerald-500 shrink-0 mt-0.5 shadow-sm"></div>
                        <div className="flex-1 min-w-0">
                            <p className="text-[10px] text-slate-400 font-normal mb-0.5">Pickup</p>
                            <p className="text-[13px] text-slate-900 font-medium leading-tight truncate">
                                {ride.pickup.name || ride.pickup.address}
                            </p>
                        </div>
                    </div>

                    <div className="flex item-start gap-3 relative z-10">
                        <div className="w-3.5 h-3.5 rounded-full bg-white border-[3px] border-red-500 shrink-0 mt-0.5 shadow-sm"></div>
                        <div className="flex-1 min-w-0">
                            <p className="text-[10px] text-slate-400 font-normal mb-0.5">Dropoff</p>
                            <p className="text-[13px] text-slate-900 font-medium leading-tight truncate">
                                {ride.dropoff.name || ride.dropoff.address}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Stats */}
                <div className="flex items-center justify-between pt-1 border-t border-slate-50 shrink-0">
                    <div>
                        <p className="text-[10px] text-slate-400 font-normal">Distance</p>
                        <p className="text-[13px] text-slate-900 font-medium">{ride.distance} km</p>
                    </div>
                    <div className="text-right">
                        <p className="text-[10px] text-slate-400 font-normal">Fare</p>
                        <p className="text-[13px] text-slate-900 font-medium">₹{ride.fare}</p>
                    </div>
                </div>
            </div>

            {/* 3. Footer Actions */}
            <div className="p-4 border-t border-slate-100 bg-white shrink-0">
                <div className="flex items-center gap-2">
                    <button
                        onClick={onCall}
                        className="w-12 h-11 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-colors"
                    >
                        <Phone size={18} />
                    </button>

                    <button
                        onClick={onMessage}
                        className="w-12 h-11 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-colors"
                    >
                        <MessageCircle size={18} />
                    </button>

                    <button
                        onClick={onCancel}
                        className="w-12 h-11 rounded-xl border border-red-200 bg-red-50 flex items-center justify-center text-red-600 hover:bg-red-100 transition-colors"
                    >
                        <X size={18} />
                    </button>

                    <button
                        onClick={onArrived}
                        className="flex-1 h-11 rounded-xl bg-[#005F4E] text-white font-medium text-[13px] hover:bg-[#004d3e] transition-colors shadow-sm"
                    >
                        Arrived
                    </button>
                </div>
            </div>

        </div>
    );
};
