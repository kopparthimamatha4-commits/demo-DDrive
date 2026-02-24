
import React, { useState } from 'react';
import { ChevronRight, Crown, Navigation, Clock, Target, Star, MapPin, IndianRupee, Zap, BarChart2, Activity, TrendingUp, Layers } from 'lucide-react';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, RadialBarChart, RadialBar, BarChart, Bar, Cell, PieChart, Pie, LineChart, Line } from 'recharts';

// Dynamic import for the Map component
const RouteMap = dynamic(() => import('@/components/common/RouteMap'), {
    ssr: false,
    loading: () => <div className="w-full h-full bg-slate-100 dark:bg-slate-800 animate-pulse rounded-xl" />
});

// --- Types ---
interface DriverOverviewSectionProps {
    earnings: { today: number; week: number };
    trips: number;
    hours: number;
    rating: number;
    busyArea?: string;
    recentRides?: any[];
    acceptanceRate?: number;
    completionRate?: number;
    chartData?: {
        earnings: any[];
        trips: any[];
    };
}


// --- Data ---
const EARNINGS_DATA = {
    today: [
        { time: '6am', amount: 0 }, { time: '9am', amount: 0 }, { time: '12pm', amount: 0 },
        { time: '3pm', amount: 0 }, { time: '6pm', amount: 0 }, { time: '9pm', amount: 0 }
    ],
    yesterday: [
        { time: '6am', amount: 0 }, { time: '9am', amount: 0 }, { time: '12pm', amount: 0 },
        { time: '3pm', amount: 0 }, { time: '6pm', amount: 0 }, { time: '9pm', amount: 0 }
    ],
    week: [
        { time: 'Mon', amount: 0 }, { time: 'Tue', amount: 0 }, { time: 'Wed', amount: 0 },
        { time: 'Thu', amount: 0 }, { time: 'Fri', amount: 0 }, { time: 'Sat', amount: 0 }, { time: 'Sun', amount: 0 }
    ],
    month: [
        { time: 'W1', amount: 0 }, { time: 'W2', amount: 0 }, { time: 'W3', amount: 0 }, { time: 'W4', amount: 0 }
    ]
};

const TRIPS_DATA = [
    { day: 'M', trips: 12 }, { day: 'T', trips: 18 }, { day: 'W', trips: 10 },
    { day: 'T', trips: 15 }, { day: 'F', trips: 22 }, { day: 'S', trips: 28 }, { day: 'S', trips: 14 }
];

const HOURS_DATA = [
    { name: 'Online', value: 6, fill: '#3b82f6' },
    { name: 'Offline', value: 18, fill: '#e2e8f0' }
];

// --- Components ---

const ChartTab = ({ active, label, onClick }: { active: boolean, label: string, onClick: () => void }) => (
    <button
        onClick={onClick}
        className={`px-3 py-1 rounded-full text-[10px] font-medium transition-all ${active
            ? 'bg-emerald-600 text-white shadow-sm'
            : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
    >
        {label}
    </button>
);

// 1. Acceptance Rate (Premium Ring)
const AcceptanceVisual = ({ value }: { value: number }) => {
    const data = [{ name: 'val', value: value, fill: '#10b981' }]; // Emerald 500
    // Subtle pulse if value > 90
    const isHigh = value > 90;

    return (
        <div className="flex flex-col items-center justify-center p-2 relative group h-full w-full overflow-hidden">
            {/* Header */}
            <div className="absolute top-2 left-3 flex items-center gap-1.5 opacity-60 group-hover:opacity-100 transition-opacity z-10">
                <Target size={10} className="text-emerald-500" />
                <span className="text-[10px] font-medium text-slate-500">Acceptance</span>
            </div>

            {/* Content */}
            <div className="relative mt-2 flex items-center justify-center">
                {/* Background Ring */}
                <div className="w-16 h-16 rounded-full border-4 border-slate-100 dark:border-slate-800"></div>

                {/* Progress SVG */}
                <svg className="absolute w-16 h-16 transform -rotate-90 drop-shadow-sm">
                    <circle
                        cx="32"
                        cy="32"
                        r="28"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="transparent"
                        className="text-emerald-500 transition-all duration-700 ease-out"
                        strokeDasharray={175.9}
                        strokeDashoffset={175.9 - (175.9 * value) / 100}
                        strokeLinecap="round"
                    />
                </svg>

                {/* Micro-animation Dot */}
                <div
                    className="absolute inset-0 animate-[spin_3s_linear_infinite] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                    style={{ animationDuration: '4s' }}
                >
                    <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full shadow-md absolute top-0.5 left-1/2 -translate-x-1/2"></div>
                </div>

                {/* Value Center */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <span className="text-sm font-bold text-slate-800 dark:text-white tracking-tight">{value}%</span>
                </div>
            </div>

            {/* Hover Tooltip (Simulated via group-hover for simplicity) */}
            <div className="absolute bottom-1 opacity-0 group-hover:opacity-100 transition-opacity text-[9px] font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full shadow-sm">
                Accepted: 49/50
            </div>
        </div>
    );
};

// 2. Rating (Semi-Arc Gauge + Glow)
const RatingVisual = ({ value }: { value: number }) => {
    // 5 is max. Convert to percentage for the semi-circle (180 deg)
    // Value 5 -> 100% of 180 deg.
    const percentage = (value / 5) * 100;

    return (
        <div className="flex flex-col items-center justify-center p-2 relative group h-full w-full">
            <div className="absolute top-2 left-3 flex items-center gap-1.5 opacity-60 group-hover:opacity-100 transition-opacity z-10">
                <Star size={10} className="text-amber-500" />
                <span className="text-[10px] font-medium text-slate-500">Rating</span>
            </div>

            <div className="relative mt-4 w-24 h-12 overflow-hidden flex justify-center items-end pb-1">
                {/* Gauge Background */}
                <div className="absolute w-20 h-20 rounded-full border-[6px] border-slate-100 dark:border-slate-800 top-0 box-border"></div>

                {/* Gauge Fill */}
                <div className="absolute w-20 h-20 rounded-full border-[6px] border-amber-400 border-l-transparent border-b-transparent border-r-transparent top-0 box-border transition-transform duration-700 ease-out origin-center"
                    style={{ transform: `rotate(${-135 + (percentage * 1.8)}deg)` }} // Simplified logic for demo visuals
                ></div>

                {/* Better pure CSS Gauge approach for exact control */}
                <svg className="absolute top-0 w-20 h-20 overflow-visible">
                    <circle cx="40" cy="40" r="34" fill="none" stroke="#e2e8f0" strokeWidth="6" strokeDasharray="106 106" strokeDashoffset="0" strokeLinecap="round" transform="rotate(180 40 40)" className="opacity-30" />
                    <circle
                        cx="40"
                        cy="40"
                        r="34"
                        fill="none"
                        stroke="#f59e0b" // Amber 500
                        strokeWidth="6"
                        strokeDasharray={`${(percentage / 100) * 106} 200`} // Approx arc length
                        strokeDashoffset="0"
                        strokeLinecap="round"
                        transform="rotate(180 40 40)"
                        className="transition-all duration-700 ease-out group-hover:drop-shadow-[0_0_6px_rgba(245,158,11,0.5)]"
                    />
                </svg>

                {/* Value */}
                <div className="absolute bottom-0 text-center z-10 flex flex-col items-center">
                    <span className="text-lg font-bold text-slate-800 dark:text-white leading-none group-hover:scale-110 transition-transform">{value}</span>
                </div>
            </div>
            {/* Star Icon floating */}
            <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-all duration-500 text-amber-400 drop-shadow-md transform group-hover:rotate-12">
                <Crown size={12} />
            </div>
        </div>
    );
};

// 3. Trips (Interactive Micro Bar Chart)
const TripsVisual = ({ value }: { value: number }) => {
    // Fake daily data
    const daily = [6, 12, 8, 14, 10, value, 4];
    const max = Math.max(...daily, 20);

    return (
        <div className="flex flex-col items-center justify-center p-2 relative group h-full w-full">
            <div className="absolute top-2 left-3 flex items-center gap-1.5 opacity-60 group-hover:opacity-100 transition-opacity z-10">
                <Navigation size={10} className="text-blue-500" />
                <span className="text-[10px] font-medium text-slate-500">Trips</span>
            </div>

            {/* Chart Container - Added explicit height and z-index */}
            <div className="flex items-end gap-1.5 h-12 mt-6 w-full justify-center px-4 relative z-0">
                {daily.map((v, i) => {
                    const isToday = i === 5;
                    // Ensure minimal visibility for small values
                    const heightPct = Math.max((v / max) * 100, 10);
                    return (
                        <div key={i} className="relative flex flex-col justify-end items-center group/bar is-active w-[10%] h-full">
                            {/* Bar */}
                            <div
                                className={`w-full rounded-t-[2px] transition-all duration-300 ease-out group-hover/bar:bg-blue-600 ${isToday
                                    ? 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.4)]'
                                    : 'bg-slate-300 dark:bg-slate-600 hover:bg-slate-400 dark:hover:bg-slate-500'
                                    }`}
                                style={{ height: `${heightPct}%` }}
                            ></div>

                            {/* Hover Value Tooltip */}
                            <div className="absolute -top-6 opacity-0 group-hover/bar:opacity-100 transition-opacity text-[9px] font-bold text-slate-700 bg-white dark:bg-slate-800 dark:text-white px-1.5 py-0.5 rounded shadow-sm z-50 pointer-events-none transform -translate-y-1 whitespace-nowrap border border-slate-100 dark:border-slate-700">
                                {v} trips
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="absolute top-2 right-2 text-xs font-bold text-blue-600 group-hover:scale-110 transition-transform">
                {value}
            </div>
        </div>
    );
};

// 4. Hours (Radial Time Dial)
const HoursVisual = ({ value }: { value: number }) => {
    // 12h clock face representation
    // value (e.g. 6) / 12 * 360
    const degrees = (value / 12) * 360;

    return (
        <div className="flex flex-col items-center justify-center p-2 relative group h-full w-full overflow-hidden">
            <div className="absolute top-2 left-3 flex items-center gap-1.5 opacity-60 group-hover:opacity-100 transition-opacity z-10">
                <Clock size={10} className="text-purple-500" />
                <span className="text-[10px] font-medium text-slate-500">Hours</span>
            </div>

            <div className="relative mt-2 w-16 h-16 flex items-center justify-center">
                {/* Ticks Background */}
                <div className="absolute inset-0 rounded-full border-2 border-slate-100 dark:border-slate-800"></div>
                {/* Dial Ticks (Pseudo) */}
                {[0, 90, 180, 270].map((d) => (
                    <div key={d} className="absolute w-full h-[1px] bg-slate-200 dark:bg-slate-700/50" style={{ transform: `rotate(${d}deg)` }}></div>
                ))}

                {/* Active Arc (SVG) */}
                <svg className="absolute w-16 h-16 transform -rotate-90">
                    <circle
                        cx="32"
                        cy="32"
                        r="28"
                        stroke="url(#purpleGradient)"
                        strokeWidth="3"
                        fill="none"
                        strokeDasharray={175.9}
                        strokeDashoffset={175.9 - (175.9 * degrees) / 360}
                        strokeLinecap="round"
                        className="transition-all duration-1000 ease-linear"
                    />
                    <defs>
                        <linearGradient id="purpleGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#a855f7" />
                            <stop offset="100%" stopColor="#3b82f6" />
                        </linearGradient>
                    </defs>
                </svg>

                {/* Center Time */}
                <div className="z-10 text-center group-hover:scale-105 transition-transform">
                    <span className="text-sm font-bold text-slate-800 dark:text-white block">{value}h</span>
                    <span className="text-[8px] text-slate-400 font-medium -mt-1 block opacity-0 group-hover:opacity-100 transition-opacity">12m</span>
                </div>
            </div>
        </div>
    );
};

// Chart Selector Button Component
const ChartTypeBtn = ({ active, icon: Icon, onClick }: { active: boolean, icon: any, onClick: () => void }) => (
    <button
        onClick={onClick}
        className={`p-2 rounded-lg transition-all duration-300 ${active
            ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
            : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50'
            }`}
    >
        <Icon size={16} strokeWidth={active ? 2.5 : 2} />
    </button>
);

export const DriverOverviewSection: React.FC<DriverOverviewSectionProps> = ({
    earnings, trips, hours, rating, busyArea = "Hitech City", recentRides = [], chartData,
    acceptanceRate = 98, completionRate = 95
}) => {
    const router = useRouter();

    // State
    const [earningsPeriod, setEarningsPeriod] = useState<'today' | 'yesterday' | 'week' | 'month'>('today');
    const [chartType, setChartType] = useState<'area' | 'bar' | 'line' | 'cumulative'>('area');

    const [selectedRide, setSelectedRide] = useState<any>(recentRides[0] || null);

    const earningsData = chartData?.earnings || EARNINGS_DATA[earningsPeriod];
    const tripsHistoryData = chartData?.trips || TRIPS_DATA;


    // Chart Data Preparation
    const currentData = earningsData; // Use earningsData here
    // Simple cumulative logic for demo
    const cumulativeData = currentData.reduce((acc: any[], curr, i) => {
        const prev = i > 0 ? acc[i - 1].amount : 0;
        acc.push({ ...curr, amount: prev + curr.amount });
        return acc;
    }, []);

    const processedChartData = chartType === 'cumulative' ? (cumulativeData as any[]) : (currentData as any[]);


    return (
        <div className="mt-4 flex flex-col gap-6 w-full max-w-full overflow-hidden">

            {/* --- EARNINGS SECTION (Redesigned) --- */}
            <div className="relative w-full">
                {/* Decorative Blob */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 dark:bg-emerald-400/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>

                <div className="relative z-10 flex flex-col lg:flex-row gap-6 items-stretch min-h-[180px]">

                    {/* LEFT COLUMN: Selector + Text + Controls (50-60%) */}
                    <div className="flex-1 flex gap-4">
                        {/* Vertical Icon Selector (Left Edge) */}
                        <div className="flex flex-col gap-1 py-1 border-r border-slate-100 dark:border-slate-800 pr-2">
                            <ChartTypeBtn active={chartType === 'area'} icon={Layers} onClick={() => setChartType('area')} />
                            <ChartTypeBtn active={chartType === 'bar'} icon={BarChart2} onClick={() => setChartType('bar')} />
                            <ChartTypeBtn active={chartType === 'line'} icon={Activity} onClick={() => setChartType('line')} />
                            <ChartTypeBtn active={chartType === 'cumulative'} icon={TrendingUp} onClick={() => setChartType('cumulative')} />
                        </div>

                        {/* Content Area */}
                        <div className="flex flex-col justify-between py-1">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <h3 className="text-sm font-semibold text-slate-800 dark:text-white">Earnings</h3>
                                    <button
                                        onClick={() => router.push('/driver/earnings')}
                                        className="text-[10px] text-slate-400 hover:text-emerald-500 transition-colors flex items-center font-medium"
                                    >
                                        History <ChevronRight size={10} />
                                    </button>
                                </div>
                                <div className="mt-1 flex flex-col">
                                    <div className="flex items-baseline gap-3">
                                        <h1 className="text-4xl lg:text-5xl font-medium text-slate-900 dark:text-white tracking-tight">
                                            ₹{earningsPeriod === 'week' ? earnings.week : earnings.today}
                                        </h1>
                                    </div>
                                    <div className="mt-2 inline-flex items-center gap-1.5 self-start px-2 py-1 rounded-full bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-900/20">
                                        <TrendingUp size={10} className="text-emerald-500" />
                                        <span className="text-[10px] font-medium text-emerald-700 dark:text-emerald-400">+12% vs last {earningsPeriod}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Time Tabs */}
                            <div className="mt-4 flex gap-1">
                                {['today', 'week', 'month'].map((p) => (
                                    <button
                                        key={p}
                                        onClick={() => setEarningsPeriod(p as any)}
                                        className={`px-3 py-1 rounded-md text-[10px] font-medium transition-all ${earningsPeriod === p
                                            ? 'text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800'
                                            : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                                            }`}
                                    >
                                        {p}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: Chart Area (40-50%) */}
                    <div className="flex-[1.2] min-h-[160px] relative w-full overflow-hidden min-w-[200px]">
                        <div className="absolute inset-0" style={{ width: '100%', height: '100%', minWidth: 0, minHeight: 0 }}>
                            <ResponsiveContainer width="100%" height="100%">
                                {chartType === 'bar' ? (
                                    <BarChart data={processedChartData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>

                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.3} />
                                        <XAxis dataKey="time" hide />
                                        <YAxis hide />
                                        <RechartsTooltip
                                            cursor={{ fill: 'transparent' }}
                                            content={({ active, payload }) => {
                                                if (active && payload && payload.length) {
                                                    return (
                                                        <div className="bg-slate-900 text-white text-[10px] py-1 px-2 rounded font-medium shadow-xl">
                                                            ₹{payload[0].value}
                                                        </div>
                                                    );
                                                }
                                                return null;
                                            }}
                                        />
                                        <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                                            {processedChartData.map((_: any, i: number) => (
                                                <Cell key={i} fill={i === processedChartData.length - 1 ? '#10b981' : '#cbd5e1'} />
                                            ))}
                                        </Bar>

                                    </BarChart>
                                ) : chartType === 'line' || chartType === 'cumulative' ? (
                                    <LineChart data={processedChartData} margin={{ top: 10, right: 5, left: -20, bottom: 0 }}>

                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.3} />
                                        <XAxis dataKey="time" hide />
                                        <YAxis hide />
                                        <RechartsTooltip
                                            contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '4px', fontSize: '10px', color: '#fff', padding: '4px 8px' }}
                                            itemStyle={{ padding: 0 }}
                                            labelStyle={{ display: 'none' }}
                                        />
                                        <Line
                                            type="monotone"
                                            dataKey="amount"
                                            stroke="#10b981"
                                            strokeWidth={3}
                                            dot={{ r: 0, strokeWidth: 0, fill: '#10b981' }}
                                            activeDot={{ r: 6, stroke: '#fff', strokeWidth: 2, fill: '#10b981' }}
                                        />
                                    </LineChart>
                                ) : (
                                    // AREA CHART (Default)
                                    <AreaChart data={processedChartData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>

                                        <defs>
                                            <linearGradient id="colorEarnings" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.1} />
                                                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.3} />
                                        <XAxis dataKey="time" hide />
                                        <YAxis hide />
                                        <RechartsTooltip
                                            contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '4px', fontSize: '10px', color: '#fff', padding: '4px 8px' }}
                                            itemStyle={{ padding: 0 }}
                                            labelStyle={{ display: 'none' }}
                                        />
                                        <Area
                                            type="monotone"
                                            dataKey="amount"
                                            stroke="#10b981"
                                            strokeWidth={3}
                                            fillOpacity={1}
                                            fill="url(#colorEarnings)"
                                            activeDot={{ r: 6, stroke: '#fff', strokeWidth: 2, fill: '#10b981' }}
                                        />
                                    </AreaChart>
                                )}
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </div>

            {/* --- RECENT RIDES SECTION --- */}
            <div className="relative w-full pt-4 border-t border-slate-100 dark:border-slate-800">
                {/* Decorative Blob */}
                <div className="absolute top-20 right-0 w-48 h-48 bg-blue-500/5 dark:bg-blue-400/5 rounded-full blur-3xl -mr-10 pointer-events-none"></div>

                <div className="flex items-center justify-between mb-4 relative z-10">
                    <h3 className="text-sm font-semibold text-slate-800 dark:text-white">Recent Rides</h3>
                    <button
                        onClick={() => router.push('/driver/history')}
                        className="text-[10px] text-slate-400 hover:text-blue-500 transition-colors flex items-center font-medium"
                    >
                        All Rides <ChevronRight size={10} />
                    </button>
                </div>

                {(!recentRides || recentRides.length === 0) ? (
                    <div className="p-12 text-center border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-xl">
                        <p className="text-slate-400 text-sm font-medium">No recent rides yet</p>
                    </div>
                ) : (
                    <div className="flex flex-col lg:flex-row justify-between items-stretch relative z-10 pr-6">
                        {/* List (Left) - 45% */}
                        <div className="flex flex-col gap-2 w-full lg:w-[45%]">
                            {recentRides.map((ride) => (
                                <div
                                    key={ride.id}
                                    onClick={() => setSelectedRide(ride)}
                                    className={`
                                    flex items-center gap-4 p-3 rounded-xl cursor-pointer transition-all border
                                    ${selectedRide?.id === ride.id
                                            ? 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                                            : 'bg-transparent border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/50'
                                        }
                                `}
                                >
                                    <div className="flex flex-col items-center gap-1 min-w-[50px]">
                                        <span className="text-[10px] font-medium text-slate-400">{ride.time}</span>
                                        <span className="text-[10px] font-medium text-slate-300">#{ride.id}</span>
                                    </div>

                                    <div className="flex-1 flex flex-col gap-2 relative">
                                        {/* Line connecting dots */}
                                        <div className="absolute left-[3px] top-2 bottom-2 w-0.5 bg-slate-100 dark:bg-slate-800"></div>

                                        <div className="flex items-center gap-2 relative z-10">
                                            <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-sm border border-white dark:border-slate-900"></div>
                                            <span className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate">{ride.from}</span>
                                        </div>
                                        <div className="flex items-center gap-2 relative z-10">
                                            <div className="w-2 h-2 rounded-full bg-red-500 shadow-sm border border-white dark:border-slate-900"></div>
                                            <span className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate">{ride.to}</span>
                                        </div>
                                    </div>

                                    <div className="text-right">
                                        <span className="text-sm font-semibold text-slate-900 dark:text-white">₹{ride.fare}</span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Dynamic Map Preview (Right) - 28% with gap */}
                        <div className="w-full lg:w-[28%] bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden relative mr-4 md:mr-0 min-h-[160px]">
                            {selectedRide && (
                                <>
                                    <RouteMap
                                        pickup={selectedRide.pickup}
                                        dropoff={selectedRide.dropoff}
                                        stops={[]}
                                        driverLocation={{ lat: (selectedRide.pickup?.lat || 0) - 0.002, lng: (selectedRide.pickup?.lng || 0) - 0.002 }}
                                        minimal={true}
                                    />
                                    <div className="absolute top-2 right-2 flex flex-col items-end gap-1 z-[400] pointer-events-none">
                                        <span className="bg-white/90 dark:bg-black/80 px-1.5 py-0.5 rounded text-[8px] font-medium text-slate-600 dark:text-slate-400 border border-slate-100 dark:border-slate-700">
                                            {selectedRide.pickup?.name} → {selectedRide.dropoff?.name}
                                        </span>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* --- PERFORMANCE SECTION --- */}
            <div className="relative w-full pt-4 border-t border-slate-100 dark:border-slate-800">
                {/* Decorative Blob */}
                <div className="absolute top-10 right-0 w-64 h-64 bg-purple-500/5 dark:bg-purple-400/5 rounded-full blur-3xl -mr-16 pointer-events-none"></div>

                <div className="flex items-center justify-between mb-2 relative z-10 text-slate-800 dark:text-white">
                    <h3 className="text-sm font-semibold">Performance</h3>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 relative z-10">
                    <div className="bg-slate-50/50 dark:bg-slate-800/30 rounded-2xl h-[100px]">
                        <AcceptanceVisual value={acceptanceRate} />
                    </div>
                    <div className="bg-slate-50/50 dark:bg-slate-800/30 rounded-2xl h-[100px]">
                        <RatingVisual value={rating} />
                    </div>
                    <div className="bg-slate-50/50 dark:bg-slate-800/30 rounded-2xl h-[100px]">
                        <TripsVisual value={trips} />
                    </div>
                    <div className="bg-slate-50/50 dark:bg-slate-800/30 rounded-2xl h-[100px]">
                        <HoursVisual value={hours} />
                    </div>
                </div>
            </div>

        </div>
    );
};
