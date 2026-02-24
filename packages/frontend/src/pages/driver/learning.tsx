import React, { useState } from 'react';
import { DriverLayout } from '@/components/driver/layout/DriverLayout';
import { Button } from '@/components/ui/Button';
import { BookOpen, Shield, Star, Award, PlayCircle, ChevronRight } from 'lucide-react';

const GUIDES = [
    {
        id: 1,
        title: "How to get 5-Star Ratings",
        category: "Performance",
        duration: "5 min read",
        icon: Star,
        color: "text-yellow-500 bg-yellow-50"
    },
    {
        id: 2,
        title: "Community Safety Guidelines",
        category: "Safety",
        duration: "3 min read",
        icon: Shield,
        color: "text-blue-500 bg-blue-50"
    },
    {
        id: 3,
        title: "Maximizing Peak Hour Earnings",
        category: "Earnings",
        duration: "7 min read",
        icon: Award,
        color: "text-emerald-500 bg-emerald-50"
    }
];

export default function DriverLearning() {
    return (
        <>
            <div className="h-full overflow-y-auto bg-slate-50 dark:bg-slate-950">
                <div className="max-w-4xl mx-auto p-4 lg:p-8 space-y-8">

                    {/* Header */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Learning Hub</h1>
                            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mt-1">
                                Improve your skills and earnings with these guides.
                            </p>
                        </div>
                    </div>

                    {/* Featured Video Card */}
                    <div className="relative overflow-hidden rounded-3xl bg-slate-900 aspect-video md:aspect-[21/9] flex items-center justify-center group cursor-pointer shadow-xl">
                        <img
                            src="https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?q=80&w=2070&auto=format&fit=crop"
                            alt="Driving Guide"
                            className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700"
                        />
                        <div className="relative z-10 text-center text-white p-6">
                            <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-4 group-hover:bg-emerald-500 transition-colors">
                                <PlayCircle size={32} className="fill-white" />
                            </div>
                            <h2 className="text-2xl md:text-3xl font-black tracking-tight mb-2">Mastering the Morning Rush</h2>
                            <p className="text-sm md:text-base font-medium opacity-90">Learn the best routes and strategies for 8 AM - 10 AM.</p>
                        </div>
                    </div>

                    {/* Categories */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {['Safety', 'Earnings', 'App Basics', 'Vehicle Care'].map(cat => (
                            <div key={cat} className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 text-center hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer">
                                <p className="font-bold text-slate-700 dark:text-slate-300">{cat}</p>
                            </div>
                        ))}
                    </div>

                    {/* Guide List */}
                    <div>
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Recommended Guides</h2>
                        <div className="space-y-4">
                            {GUIDES.map(guide => (
                                <div key={guide.id} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex items-center justify-between group cursor-pointer hover:shadow-md transition-all">
                                    <div className="flex items-center gap-4">
                                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${guide.color} dark:bg-opacity-10 shrink-0`}>
                                            <guide.icon size={20} />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 transition-colors">{guide.title}</h3>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded font-bold uppercase text-slate-500">{guide.category}</span>
                                                <span className="text-xs text-slate-400 font-medium">• {guide.duration}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <ChevronRight size={18} className="text-slate-300 group-hover:translate-x-1 transition-transform" />
                                </div>
                            ))}
                        </div>
                    </div>

                </div>
            </div>
        </>
    );
}

DriverLearning.getLayout = function getLayout(page: React.ReactElement) {
    return <DriverLayout>{page}</DriverLayout>;
};
