import React, { useState, useEffect } from 'react';
import { DriverLayout } from '@/components/driver/layout/DriverLayout';
import {
    MapPin, Clock, DollarSign, Star, Calendar, Navigation, ChevronRight,
    Filter, Search, Download, Share2
} from 'lucide-react';
import { MapContainer } from '@/components/map/MapContainer';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/services/api';

interface Trip {
    id: string;
    from: string;
    fromAddress: string;
    fromCoords: { lat: number; lng: number };
    to: string;
    toAddress: string;
    toCoords: { lat: number; lng: number };
    date: string;
    time: string;
    amount: string;
    distance: string;
    duration: string;
    status: 'completed' | 'cancelled' | 'scheduled';
    rider: string;
    riderRating: number;
    vehicleType: string;
    paymentMethod: string;
}

export default function DriverHistory() {
    const router = useRouter();
    const { user } = useAuth();
    const [filter, setFilter] = useState<'all' | 'completed' | 'cancelled' | 'scheduled'>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [trips, setTrips] = useState<Trip[]>([]);
    const [loading, setLoading] = useState(true);

    const fallbackTrips: Trip[] = [
        {
            id: 'T-9842',
            from: 'Indira Gandhi International Airport',
            fromAddress: 'IGI Airport, New Delhi, Delhi',
            fromCoords: { lat: 28.5562, lng: 77.1000 },
            to: 'Connaught Place',
            toAddress: 'Connaught Place, New Delhi, Delhi',
            toCoords: { lat: 28.6304, lng: 77.2177 },
            date: 'Feb 10, 2026',
            time: '10:30 AM',
            amount: '₹450',
            distance: '15.2 km',
            duration: '35 min',
            status: 'completed',
            rider: 'Vikram Malhotra',
            riderRating: 4.8,
            vehicleType: 'Sedan',
            paymentMethod: 'UPI'
        },
        {
            id: 'T-9841',
            from: 'DLF Cyber Hub',
            fromAddress: 'DLF Cyber City, Phase 2, Gurgaon, Haryana',
            fromCoords: { lat: 28.4951, lng: 77.0878 },
            to: 'South Extension',
            toAddress: 'South Extension, New Delhi, Delhi',
            toCoords: { lat: 28.5684, lng: 77.2215 },
            date: 'Feb 09, 2026',
            time: '02:45 PM',
            amount: '₹620',
            distance: '22.5 km',
            duration: '48 min',
            status: 'completed',
            rider: 'Ananya Sharma',
            riderRating: 5.0,
            vehicleType: 'SUV',
            paymentMethod: 'Card'
        },
        {
            id: 'T-9840',
            from: 'Chandni Chowk',
            fromAddress: 'Chandni Chowk, Old Delhi, Delhi',
            fromCoords: { lat: 28.6505, lng: 77.2303 },
            to: 'Lajpat Nagar',
            toAddress: 'Lajpat Nagar, New Delhi, Delhi',
            toCoords: { lat: 28.5677, lng: 77.2433 },
            date: 'Feb 08, 2026',
            time: '09:15 AM',
            amount: '₹280',
            distance: '8.4 km',
            duration: '25 min',
            status: 'cancelled',
            rider: 'Rajesh Kumar',
            riderRating: 4.5,
            vehicleType: 'Mini',
            paymentMethod: 'Cash'
        }
    ];

    useEffect(() => {
        const fetchTrips = async () => {
            if (!user) return;
            try {
                const res = await api.get(`/drivers/trips/history/${user.id}`);
                if (res.success && res.data) {
                    const formattedTrips = res.data.map((t: any) => ({
                        id: t.id,
                        from: t.pickup.split(',')[0],
                        fromAddress: t.pickup,
                        fromCoords: t.pickupCoords || { lat: 28.6139, lng: 77.2090 },
                        to: t.dropoff.split(',')[0],
                        toAddress: t.dropoff,
                        toCoords: t.dropoffCoords || { lat: 28.7041, lng: 77.1025 },
                        date: new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
                        time: t.time,
                        amount: `₹${t.fare}`,
                        distance: t.distance,
                        duration: t.duration,
                        status: t.status,
                        rider: t.riderName,
                        riderRating: t.riderRating || 5.0,
                        vehicleType: t.category,
                        paymentMethod: t.paymentMethod
                    }));
                    setTrips(formattedTrips);
                } else {
                    setTrips(fallbackTrips);
                }
            } catch (err) {
                console.error("Failed to fetch history", err);
                setTrips(fallbackTrips);
            } finally {
                setLoading(false);
            }
        };
        fetchTrips();
    }, [user]);

    const filteredTrips = trips.filter(trip => {
        const matchesFilter = filter === 'all' || trip.status === filter;
        const matchesSearch = searchQuery === '' ||
            trip.from.toLowerCase().includes(searchQuery.toLowerCase()) ||
            trip.to.toLowerCase().includes(searchQuery.toLowerCase()) ||
            trip.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
            trip.rider.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    const stats = {
        total: trips.length,
        completed: trips.filter(r => r.status === 'completed').length,
        cancelled: trips.filter(r => r.status === 'cancelled').length,
        scheduled: trips.filter(r => r.status === 'scheduled').length
    };

    const handleTripClick = (tripId: string) => {
        router.push(`/driver/trips/${tripId}`);
    };

    if (loading) {
        return (
            <div className="h-full flex items-center justify-center bg-slate-50 dark:bg-slate-950">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-900"></div>
            </div>
        );
    }

    return (
        <div className="h-full overflow-y-auto bg-slate-50 dark:bg-slate-950">
            {/* Header */}
            <div className="relative p-5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                <div className="relative z-10">
                    <h1 className="text-xl font-bold text-slate-900 dark:text-white">Trip History</h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        View and manage all your completed and cancelled trips
                    </p>
                </div>

                {/* Polished Premium Wave Blob */}
                <div className="absolute top-0 right-0 h-full w-1/2 pointer-events-none overflow-hidden">
                    <svg viewBox="0 0 500 200" preserveAspectRatio="none" className="w-full h-full absolute top-0 right-0 text-emerald-100/50 dark:text-emerald-900/20 fill-current">
                        <defs>
                            <linearGradient id="header-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" style={{ stopColor: 'rgb(209 250 229)' }} />
                                <stop offset="100%" style={{ stopColor: 'rgb(236 253 245)' }} />
                            </linearGradient>
                        </defs>
                        <path d="M500 0H0C20 60 120 180 280 140C400 110 460 200 500 200V0Z" fill="url(#header-gradient)" />
                    </svg>
                </div>
            </div>

            <div className="max-w-7xl mx-auto p-5">
                {/* Single Encompassing Card */}
                <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">

                    {/* Stats Section */}
                    <div className="p-6 border-b border-slate-100 dark:border-slate-800">
                        <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Performance Statistics</h2>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                                <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Total Trips</p>
                                <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.total}</p>
                            </div>
                            <div className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-200 dark:border-emerald-800">
                                <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-1">Completed</p>
                                <p className="text-2xl font-bold text-emerald-900 dark:text-emerald-400">{stats.completed}</p>
                            </div>
                            <div className="p-4 rounded-lg bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800">
                                <p className="text-xs font-semibold text-red-600 dark:text-red-400 mb-1">Cancelled</p>
                                <p className="text-2xl font-bold text-red-900 dark:text-red-400">{stats.cancelled}</p>
                            </div>
                            <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800">
                                <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mb-1">Scheduled</p>
                                <p className="text-2xl font-bold text-blue-900 dark:text-blue-400">{stats.scheduled}</p>
                            </div>
                        </div>
                    </div>

                    {/* Search & Filter Section */}
                    <div className="p-6 border-b border-slate-100 dark:border-slate-800">
                        <div className="flex flex-col md:flex-row gap-3">
                            {/* Search */}
                            <div className="flex-1 relative">
                                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search by location, trip ID, or rider name..."
                                    className="w-full pl-10 pr-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-900 dark:focus:ring-emerald-800"
                                />
                            </div>

                            {/* Filter Tabs */}
                            <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 hide-scrollbar">
                                {(['all', 'completed', 'cancelled', 'scheduled'] as const).map((f) => (
                                    <button
                                        key={f}
                                        onClick={() => setFilter(f)}
                                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${filter === f
                                            ? 'bg-emerald-900 dark:bg-emerald-800 text-white'
                                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                                            }`}
                                    >
                                        {f.charAt(0).toUpperCase() + f.slice(1)}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Trips List */}
                <div className="mt-6">
                    {filteredTrips.length === 0 ? (
                        <div className="text-center py-12">
                            <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4">
                                <Navigation size={32} className="text-slate-400" />
                            </div>
                            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-1">No trips found</h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                {searchQuery ? 'Try a different search term' : 'No trips match your filter'}
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {filteredTrips.map((trip) => (
                                <div
                                    key={trip.id}
                                    onClick={() => handleTripClick(trip.id)}
                                    className="p-4 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-emerald-50/50 dark:hover:bg-emerald-900/10 hover:border-emerald-200 dark:hover:border-emerald-800 transition-all cursor-pointer group flex flex-col md:flex-row gap-6"
                                >
                                    {/* Content Area */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between mb-4">
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                                                    {trip.id}
                                                </span>
                                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${trip.status === 'completed'
                                                    ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                                                    : trip.status === 'cancelled'
                                                        ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800'
                                                        : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800'
                                                    }`}>
                                                    {trip.status}
                                                </span>
                                            </div>
                                            <div className="text-right flex flex-col items-end shrink-0">
                                                <div className="flex items-start gap-0.5">
                                                    <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 mt-1">₹</span>
                                                    <span className="text-xl font-bold text-slate-700 dark:text-slate-200 tabular-nums tracking-tighter leading-none">
                                                        {trip.amount.replace('₹', '')}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2 mt-1.5 px-2 py-1 bg-slate-50 dark:bg-slate-800/50 rounded-md border border-slate-100 dark:border-slate-800">
                                                    <p className="text-[9px] font-bold text-slate-500 dark:text-slate-400 tabular-nums">{trip.time}</p>
                                                    <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-600"></span>
                                                    <p className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider">{trip.date}</p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Route */}
                                        <div className="flex items-start gap-4 mb-5">
                                            <div className="flex flex-col items-center pt-1 shrink-0">
                                                <div className="w-2.5 h-2.5 rounded-full border-2 border-emerald-500 bg-white"></div>
                                                <div className="w-0.5 h-10 border-l-2 border-dashed border-slate-200 dark:border-slate-700 my-1"></div>
                                                <MapPin size={14} className="text-red-500" />
                                            </div>
                                            <div className="flex-1 space-y-4">
                                                <div>
                                                    <p className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                                                        {trip.from}
                                                    </p>
                                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate max-w-xs">
                                                        {trip.fromAddress}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                                                        {trip.to}
                                                    </p>
                                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate max-w-xs">
                                                        {trip.toAddress}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Footer */}
                                        <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800/50">
                                            <div className="flex items-center gap-4 text-[10px] font-bold text-slate-500 dark:text-slate-500 uppercase tracking-widest">
                                                <span className="flex items-center gap-1.5">
                                                    <Navigation size={14} className="text-slate-400" />
                                                    {trip.distance}
                                                </span>
                                                <span className="flex items-center gap-1.5">
                                                    <Clock size={14} className="text-slate-400" />
                                                    {trip.duration}
                                                </span>
                                                {trip.status === 'completed' && (
                                                    <span className="flex items-center gap-1.5">
                                                        <Star size={14} className="text-amber-500 fill-amber-500" />
                                                        {trip.riderRating}
                                                    </span>
                                                )}
                                            </div>
                                            <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                                                View Details
                                                <ChevronRight size={14} />
                                            </span>
                                        </div>
                                    </div>

                                    {/* Map Area */}
                                    <div className="w-full md:w-[320px] h-36 md:h-auto rounded-xl overflow-hidden border border-slate-100 dark:border-slate-800 shadow-inner group-hover:border-emerald-200 dark:group-hover:border-emerald-900 transition-colors relative shrink-0">
                                        <div className="absolute inset-0 pointer-events-none z-10 bg-gradient-to-t from-slate-900/10 to-transparent"></div>
                                        <MapContainer
                                            pickup={{ ...trip.fromCoords, name: trip.from }}
                                            dropoff={{ ...trip.toCoords, name: trip.to }}
                                            routeStatus="history"
                                            className="h-full w-full"
                                            theme="driver"
                                        />
                                        {/* Overlay with subtle label */}
                                        <div className="absolute top-2 right-2 z-10 px-1.5 py-0.5 bg-white/95 dark:bg-slate-900/95 rounded-md text-[8px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-tight shadow-sm border border-slate-100 dark:border-slate-800">
                                            {trip.from} → {trip.to}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

DriverHistory.getLayout = function getLayout(page: React.ReactElement) {
    return <DriverLayout>{page}</DriverLayout>;
};
