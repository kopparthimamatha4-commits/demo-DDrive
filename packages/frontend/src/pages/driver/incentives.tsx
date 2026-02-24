import React, { useState } from 'react';
import { DriverLayout } from '@/components/driver/layout/DriverLayout';
import { Gift, Zap, ChevronRight, CheckCircle, Clock } from 'lucide-react';

const ACTIVE_QUESTS = [
    {
        id: 1,
        title: "Morning Rush Hero",
        description: "Complete 10 rides between 8 AM - 12 PM",
        progress: 6,
        total: 10,
        reward: 500,
        expiresIn: "3h 45m"
    },
    {
        id: 2,
        title: "Weekend Warrior",
        description: "Complete 30 rides this weekend",
        progress: 12,
        total: 30,
        reward: 1200,
        expiresIn: "1d 5h"
    }
];

const COMPLETED_QUESTS = [
    { id: 101, title: "Onboarding Bonus", date: "Dec 12", reward: 200 },
    { id: 102, title: "5 Star Streak", date: "Dec 15", reward: 150 },
];

export default function DriverIncentives() {

    return (
        <>
            <div className="h-full overflow-y-auto bg-slate-50 dark:bg-slate-950">
                <div className="max-w-4xl mx-auto p-4 lg:p-8 space-y-8">

                    {/* Header */}
                    <div className="relative overflow-hidden bg-gradient-to-br from-indigo-600 to-purple-700 rounded-3xl p-8 text-white shadow-xl">
                        <div className="absolute top-0 right-0 p-8 opacity-10">
                            <Gift size={180} />
                        </div>
                        <div className="relative z-10">
                            <h1 className="text-3xl font-black tracking-tight mb-2">Incentives & Quests</h1>
                            <p className="text-indigo-100 font-medium max-w-md">Complete quests and drive during peak hours to unlock exclusive cash bonuses.</p>
                            <div className="flex gap-4 mt-6">
                                <div className="bg-white/10 rounded-xl p-4 min-w-[120px]">
                                    <p className="text-xs font-bold uppercase tracking-wider opacity-70">Earned This Week</p>
                                    <p className="text-2xl font-black mt-1">₹850</p>
                                </div>
                                <div className="bg-white/10 rounded-xl p-4 min-w-[120px]">
                                    <p className="text-xs font-bold uppercase tracking-wider opacity-70">Active Quests</p>
                                    <p className="text-2xl font-black mt-1">2</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Active Quests */}
                    <div>
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                            <Zap className="text-yellow-500 fill-current" size={20} /> Active Quests
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {ACTIVE_QUESTS.map(quest => {
                                const percent = (quest.progress / quest.total) * 100;
                                return (
                                    <div key={quest.id} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
                                        {/* Decorative Blobs */}
                                        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none group-hover:bg-emerald-500/20 transition-colors"></div>
                                        <div className="absolute bottom-0 left-0 -mb-8 -ml-8 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none group-hover:bg-indigo-500/20 transition-colors"></div>

                                        <div className="flex justify-between items-start mb-4 relative z-10">
                                            <div>
                                                <h3 className="font-bold text-slate-900 dark:text-white text-lg">{quest.title}</h3>
                                                <p className="text-xs text-slate-500 mt-1">{quest.description}</p>
                                            </div>
                                            <div className="bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400 px-3 py-1 rounded-lg font-black text-sm">
                                                ₹{quest.reward}
                                            </div>
                                        </div>

                                        {/* Progress Bar */}
                                        <div className="relative z-10">
                                            <div className="flex justify-between text-xs font-bold text-slate-500 mb-2">
                                                <span>{quest.progress} / {quest.total} Rides</span>
                                                <span className="text-orange-500 flex items-center gap-1"><Clock size={10} /> Ends in {quest.expiresIn}</span>
                                            </div>
                                            <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full transition-all duration-1000"
                                                    style={{ width: `${percent}%` }}
                                                ></div>
                                            </div>
                                        </div>

                                        {/* Decorative BG */}
                                        <div className="absolute bottom-0 right-0 opacity-5 transform translate-y-1/2 translate-x-1/4">
                                            <Gift size={100} className="text-slate-900 dark:text-white" />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Completed History */}
                    <div className="pt-4">
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Completed Bonuses</h2>
                        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 overflow-hidden relative">
                            {/* Decorative Blobs */}
                            <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>
                            <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-40 h-40 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
                            <div className="relative z-10">
                                {COMPLETED_QUESTS.map(item => (
                                    <div key={item.id} className="p-4 border-b border-slate-100 dark:border-slate-800 last:border-0 flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                                                <CheckCircle size={18} className="text-emerald-500" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-slate-900 dark:text-white">{item.title}</p>
                                                <p className="text-xs text-slate-500">{item.date}</p>
                                            </div>
                                        </div>
                                        <span className="font-bold text-emerald-600 text-sm">+ ₹{item.reward}</span>
                                    </div>
                                ))}
                            </div>
                            <button className="w-full p-4 text-xs font-bold text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors uppercase tracking-wider relative z-10 bg-opacity-50">
                                View All History
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

DriverIncentives.getLayout = function getLayout(page: React.ReactElement) {
    return <DriverLayout>{page}</DriverLayout>;
};
