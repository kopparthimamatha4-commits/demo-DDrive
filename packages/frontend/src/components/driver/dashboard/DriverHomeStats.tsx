
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { IndianRupee, MapPin, Clock, TrendingUp, Star, Target, Zap, Navigation, Award, Crown } from 'lucide-react';
import { api } from '@/services/api';

interface DriverHomeStatsProps {
    earnings: { today: number; week: number; month: number };
    trips: { today: number; week: number; total: number };
    rating: number;
    onlineHours: number;
    isOnline: boolean;
    driverName?: string;
    onToggleOnline: (e: React.ChangeEvent<HTMLInputElement>) => void;
    minified?: boolean;
}

export const DriverHomeStats: React.FC<DriverHomeStatsProps> = ({
    earnings, trips, rating, onlineHours, isOnline, driverName = "Partner", onToggleOnline, minified = false
}) => {
    const router = useRouter();
    const [topPlaces, setTopPlaces] = useState<any[]>([]);
    const [membershipType, setMembershipType] = useState<'standard' | 'gold' | 'premium'>('standard');


    // Fetch top places
    useEffect(() => {
        if (minified) return; // Skip fetching heavy data if minified

        const fetchData = async () => {
            try {
                const placesRes = await api.get('/driver/dashboard/DRV-001/top-places');
                if (placesRes.success) {
                    setTopPlaces(placesRes.data);
                }
            } catch (err) {
                console.error('Failed to fetch top places:', err);
            }

            try {
                const profileRes = await api.get('/driver/profile/DRV-001');
                if (profileRes.success) {
                    setMembershipType(profileRes.data.membershipType);
                }
            } catch (err) {
                console.error('Failed to fetch profile:', err);
            }
        };

        fetchData();
    }, [minified]);

    const handleViewEarningsDetails = () => {
        router.push('/driver/earnings');
    };

    const handleViewAllPlaces = () => {
        alert('View all top places feature - Coming soon!');
    };

    const handleUpgradeClick = () => {
        router.push('/driver/profile');
    };

    const getDemandColor = (demand: string) => {
        switch (demand) {
            case 'High': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400';
            case 'Medium': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400';
            default: return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400';
        }
    };

    if (minified) {
        return (
            <div className="h-full bg-slate-50 dark:bg-slate-900 overflow-y-auto">
                {/* Compact Header */}
                <div className="p-4 border-b border-slate-100 dark:border-slate-800">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">Overview</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Your daily summary</p>
                </div>

                {/* Compact Stats Grid */}
                <div className="p-4 grid grid-cols-2 gap-3">
                    <div className="p-3 bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-100 dark:border-slate-700">
                        <div className="flex items-center gap-2 mb-1">
                            <IndianRupee size={16} className="text-emerald-600" />
                            <span className="text-xs text-slate-500">Earnings</span>
                        </div>
                        <p className="text-lg font-bold text-slate-900 dark:text-white">₹{earnings.today}</p>
                    </div>

                    <div className="p-3 bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-100 dark:border-slate-700">
                        <div className="flex items-center gap-2 mb-1">
                            <Target size={16} className="text-blue-600" />
                            <span className="text-xs text-slate-500">Trips</span>
                        </div>
                        <p className="text-lg font-bold text-slate-900 dark:text-white">{trips.today}</p>
                    </div>

                    <div className="p-3 bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-100 dark:border-slate-700">
                        <div className="flex items-center gap-2 mb-1">
                            <Clock size={16} className="text-purple-600" />
                            <span className="text-xs text-slate-500">Hours</span>
                        </div>
                        <p className="text-lg font-bold text-slate-900 dark:text-white">{onlineHours}h</p>
                    </div>

                    <div className="p-3 bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-100 dark:border-slate-700">
                        <div className="flex items-center gap-2 mb-1">
                            <Star size={16} className="text-yellow-500" />
                            <span className="text-xs text-slate-500">Rating</span>
                        </div>
                        <p className="text-lg font-bold text-slate-900 dark:text-white">{rating}</p>
                    </div>
                </div>

                {/* Tips Section Simplification */}
                <div className="px-4 pb-4">
                    <div className="p-4 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/10 dark:to-teal-900/10 rounded-xl border border-emerald-100 dark:border-emerald-900/20">
                        <div className="flex items-start gap-3">
                            <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center shrink-0">
                                <Zap size={16} className="text-emerald-600 dark:text-emerald-400" />
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-1">Busy Area Nearby</h4>
                                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                                    Hitech City is experiencing high demand. Head there to get more rides!
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="h-full overflow-y-auto bg-slate-50 dark:bg-slate-950">
            {/* Header */}
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-black dark:text-white">
                            {driverName.split(' ')[0]}
                        </h1>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                            {isOnline ? "You're online and ready for rides" : "You're offline"}
                        </p>
                    </div>

                    {/* Online/Offline Toggle */}
                    <label className="relative inline-block cursor-pointer">
                        <input
                            type="checkbox"
                            checked={isOnline}
                            onChange={onToggleOnline}
                            className="appearance-none h-7 w-12 bg-slate-200 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-full relative cursor-pointer transition-all duration-300
                            before:content-[''] before:block before:h-5 before:w-5 before:absolute before:top-1/2 before:-translate-y-1/2 before:rounded-full
                            before:bg-slate-500 before:transition-all before:duration-300 before:ease-in-out
                            before:left-[0.15rem]
                            checked:bg-emerald-100 dark:checked:bg-emerald-900/30 checked:border-emerald-700
                            checked:before:bg-emerald-800 dark:checked:before:bg-emerald-700 checked:before:left-[calc(100%-1.25rem-0.15rem)]"
                            title={isOnline ? 'Go Offline' : 'Go Online'}
                        />
                    </label>
                </div>
            </div>

            <div className="max-w-7xl mx-auto p-5">
                {/* Membership Section */}
                <div className="mb-5 relative overflow-hidden bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-5">
                    {/* Decorative Background Blob - Greenish Tint */}
                    <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>

                    {/* Glassmorphism Circular Background */}
                    <div className={`absolute -right-20 -top-20 w-64 h-64 rounded-full blur-3xl opacity-20 bg-gradient-to-br ${membershipType === 'gold' ? 'from-yellow-400 to-yellow-600' :
                        membershipType === 'premium' ? 'from-purple-500 to-purple-700' :
                            'from-slate-400 to-slate-600'
                        }`}></div>

                    <div className="relative z-10 flex items-center justify-between">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <Crown size={16} className="text-slate-600 dark:text-slate-400" />
                                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Membership Plan</h3>
                                <span className={`px-2 py-0.5 rounded text-xs font-semibold ${membershipType === 'gold' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                                    membershipType === 'premium' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' :
                                        'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                                    }`}>
                                    {membershipType.toUpperCase()}
                                </span>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                {membershipType === 'premium' ? '10% commission' : membershipType === 'gold' ? '12% commission' : '18% commission'} •
                                {membershipType === 'premium' ? ' Premium benefits' : membershipType === 'gold' ? ' Gold benefits' : ' Basic features'}
                            </p>
                        </div>
                        {membershipType !== 'premium' && (
                            <button
                                onClick={handleUpgradeClick}
                                className={`px-4 py-2 rounded-lg text-white font-medium text-sm transition-all shadow-sm ${membershipType === 'gold'
                                    ? 'bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700'
                                    : 'bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700'
                                    }`}
                            >
                                Upgrade to {membershipType === 'gold' ? 'Premium' : 'Gold'}
                            </button>
                        )}
                    </div>
                </div>

                {/* Single Encompassing Card */}
                <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-6 relative overflow-hidden">
                    {/* Decorative Background Blobs */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl -ml-16 -mb-16 pointer-events-none"></div>

                    {/* Today's Earnings Section */}
                    <div className="mb-6 pb-6 border-b border-slate-100 dark:border-slate-800 relative z-10">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Today's Earnings</h2>
                            <button
                                onClick={handleViewEarningsDetails}
                                className="px-3 py-1.5 rounded-lg bg-emerald-800 dark:bg-emerald-700 hover:bg-emerald-900 dark:hover:bg-emerald-800 text-white text-xs flex items-center gap-1 transition-colors"
                            >
                                <IndianRupee size={14} />
                                View Details
                            </button>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
                                <IndianRupee size={24} strokeWidth={2} />
                            </div>
                            <div className="flex-1">
                                <p className="text-3xl font-bold text-slate-900 dark:text-white">₹{earnings.today}</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{trips.today} trips completed</p>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4 mt-4">
                            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg bg-opacity-50 dark:bg-opacity-50">
                                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">This Week</p>
                                <p className="text-lg font-bold text-slate-900 dark:text-white">₹{earnings.week}</p>
                            </div>
                            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg bg-opacity-50 dark:bg-opacity-50">
                                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">This Month</p>
                                <p className="text-lg font-bold text-slate-900 dark:text-white">₹{earnings.month}</p>
                            </div>
                        </div>
                    </div>

                    {/* Performance Stats Section */}
                    <div className="mb-6 pb-6 border-b border-slate-100 dark:border-slate-800 relative z-10">
                        <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Performance Stats</h2>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <StatCard
                                icon={MapPin}
                                label="Trips Today"
                                value={trips.today}
                                color="emerald"
                            />
                            <StatCard
                                icon={Star}
                                label="Rating"
                                value={rating}
                                color="yellow"
                            />
                            <StatCard
                                icon={Clock}
                                label="Online Hours"
                                value={`${onlineHours}h`}
                                color="blue"
                            />
                            <StatCard
                                icon={Target}
                                label="Total Trips"
                                value={trips.total}
                                color="purple"
                            />
                        </div>
                    </div>

                    {/* Top Places Section */}
                    <div className="mb-6 pb-6 border-b border-slate-100 dark:border-slate-800 relative z-10">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Top Places (This Week)</h2>
                            <button
                                onClick={handleViewAllPlaces}
                                className="px-3 py-1.5 rounded-lg bg-emerald-800 dark:bg-emerald-700 hover:bg-emerald-900 dark:hover:bg-emerald-800 text-white text-xs flex items-center gap-1 transition-colors"
                            >
                                <MapPin size={14} />
                                View All
                            </button>
                        </div>
                        <div className="space-y-3">
                            {topPlaces.map((place, index) => (
                                <div key={index} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-lg bg-opacity-50 dark:bg-opacity-50">
                                    <div className="flex items-center gap-3 flex-1">
                                        <div className="w-8 h-8 rounded bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 flex items-center justify-center flex-shrink-0">
                                            <Navigation size={14} />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-slate-900 dark:text-white">{place.name}</p>
                                            <p className="text-xs text-slate-500 dark:text-slate-400">{place.trips} trips • ₹{place.earnings}</p>
                                        </div>
                                    </div>
                                    <span className={`px-2 py-1 rounded text-xs ${getDemandColor(place.demand)}`}>
                                        {place.demand}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Weekly Performance Section */}
                    <div className="mb-6 pb-6 border-b border-slate-100 dark:border-slate-800 relative z-10">
                        <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Weekly Performance</h2>
                        <div className="space-y-3">
                            <PerformanceBar label="Acceptance Rate" value={94} color="emerald" />
                            <PerformanceBar label="Completion Rate" value={98} color="blue" />
                            <PerformanceBar label="Customer Rating" value={96} color="yellow" />
                        </div>
                    </div>

                    {/* Tips & Insights Section */}
                    <div className="relative z-10">
                        <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Maximize Your Earnings</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <TipCard
                                icon={Clock}
                                title="Peak Hours"
                                description="8-10 AM, 6-9 PM"
                            />
                            <TipCard
                                icon={MapPin}
                                title="Hot Zones"
                                description="Hitech City, Gachibowli"
                            />
                            <TipCard
                                icon={Award}
                                title="Rating Goal"
                                description="Maintain 4.8+ rating"
                            />
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

// Stat Card Component
const StatCard: React.FC<{
    icon: any;
    label: string;
    value: string | number;
    color: 'emerald' | 'blue' | 'purple' | 'yellow';
}> = ({ icon: Icon, label, value, color }) => {
    const colorClasses = {
        emerald: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400',
        blue: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
        purple: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400',
        yellow: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400',
    };

    return (
        <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg ${colorClasses[color]} flex items-center justify-center`}>
                <Icon size={18} />
            </div>
            <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{value}</p>
            </div>
        </div>
    );
};

// Performance Bar Component
const PerformanceBar: React.FC<{
    label: string;
    value: number;
    color: 'emerald' | 'blue' | 'yellow';
}> = ({ label, value, color }) => {
    const colorClasses = {
        emerald: 'bg-emerald-600',
        blue: 'bg-blue-600',
        yellow: 'bg-yellow-600',
    };

    return (
        <div>
            <div className="flex justify-between mb-1.5">
                <span className="text-xs text-slate-600 dark:text-slate-400">{label}</span>
                <span className="text-sm font-bold text-slate-900 dark:text-white">{value}%</span>
            </div>
            <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <div
                    className={`h-full ${colorClasses[color]} rounded-full transition-all duration-500`}
                    style={{ width: `${value}%` }}
                ></div>
            </div>
        </div>
    );
};

// TipCard Component
const TipCard: React.FC<{
    icon: any;
    title: string;
    description: string;
}> = ({ icon: Icon, title, description }) => (
    <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg bg-opacity-50 dark:bg-opacity-50">
        <div className="flex items-start gap-2 mb-2">
            <div className="w-6 h-6 rounded bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 flex items-center justify-center flex-shrink-0">
                <Icon size={12} />
            </div>
            <p className="text-xs font-semibold text-slate-900 dark:text-white">{title}</p>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400 ml-8">{description}</p>
    </div>
);
