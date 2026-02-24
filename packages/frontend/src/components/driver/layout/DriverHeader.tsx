
import React, { useState, useRef, useEffect } from 'react';
import { Menu, PanelLeftClose, Bell, User, Moon, Sun, Trash2, X, Shield, ChevronRight, MapPin, MapPinOff, RotateCw } from 'lucide-react';
import { ThemeToggleIcon } from '@/components/ui/ThemeToggleIcon';
import { AnimatedName } from '@/components/common/AnimatedName';

import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useLocation } from '@/context/LocationContext';
import { useRouter } from 'next/router';
import { api } from '@/services/api';

interface DriverHeaderProps {
    onMenuClick: () => void;
    onProfileClick?: () => void;
    sidebarOpen?: boolean;
}

export const DriverHeader: React.FC<DriverHeaderProps> = ({ onMenuClick, onProfileClick, sidebarOpen }) => {
    const router = useRouter();
    const { user, profile } = useAuth();


    const { theme, setTheme } = useTheme();
    const { locationEnabled, setLocationEnabled, retryLocationUpdate, locationName } = useLocation();

    // Notification State
    const [showNotifications, setShowNotifications] = useState(false);
    const notificationRef = useRef<HTMLDivElement>(null);
    const [notifications, setNotifications] = useState([
        { id: 1, title: 'Welcome to D-Drive', message: 'Complete your profile to start accepting rides.', time: 'Just now', read: false }
    ]);
    const [selectedNotification, setSelectedNotification] = useState<{ id: number, title: string, message: string, time: string, read: boolean } | null>(null);

    // Click outside handler for notifications
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
                setShowNotifications(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const toggleTheme = () => {
        setTheme(theme === 'dark' ? 'light' : 'dark');
    };

    const markAsRead = (id: number) => {
        setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
    };

    const deleteNotification = (id: number) => {
        setNotifications(notifications.filter(n => n.id !== id));
    };

    const clearAllNotifications = () => {
        setNotifications([]);
    };

    const unreadCount = notifications.filter(n => !n.read).length;

    const handleProfileClick = () => {
        // If a handler is provided, use it, otherwise navigate to profile
        if (onProfileClick) {
            onProfileClick();
        } else {
            router.push('/driver/profile');
        }
    };

    return (
        <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 border-b border-slate-100 dark:border-slate-800 transition-colors duration-300">
            <div className="w-full px-6 h-16 flex items-center justify-between">
                {/* Left: Greeting & Name */}
                <div className="flex items-center gap-4">
                    {/* Mobile Menu Toggle */}
                    <button
                        onClick={onMenuClick}
                        className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                        <Menu size={20} />
                    </button>

                    <div className="hidden md:flex flex-col items-start gap-2.5">
                        {/* Animated Name Badge */}
                        <div
                            className="flex flex-col items-start gap-1 cursor-pointer"
                            onClick={() => router.push('/driver/dashboard')}
                        >
                            <AnimatedName name={profile?.name || user?.name || "Driver"} color="#005f4e" />

                            {/* Location - Single line, small */}
                            <div className="flex items-center gap-1 text-[10px] font-medium text-slate-500 dark:text-slate-400 leading-none pl-0.5">
                                <MapPin size={10} className="text-slate-400" />
                                <span className="truncate max-w-[120px]">{locationName}</span>
                            </div>
                        </div>
                    </div>
                </div>


                {/* Right: Actions & Profile */}
                <div className="flex items-center gap-3">
                    {/* Location Controls */}
                    <div className="flex items-center gap-1 border-r border-slate-200 dark:border-slate-800 pr-3 mr-1">
                        <button
                            onClick={() => setLocationEnabled(!locationEnabled)}
                            className={`w-9 h-9 flex items-center justify-center transition-colors rounded-full hover:bg-slate-50 dark:hover:bg-slate-800 ${locationEnabled ? 'text-[#005f4e]' : 'text-slate-400'}`}
                            title={locationEnabled ? "Disable Location" : "Enable Location"}
                        >
                            {locationEnabled ? <MapPin size={18} /> : <MapPinOff size={18} />}
                        </button>
                        <button
                            onClick={retryLocationUpdate}
                            className="w-9 h-9 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors rounded-full"
                            title="Update Location"
                        >
                            <RotateCw size={16} />
                        </button>
                    </div>

                    {/* Theme Toggle */}
                    <button
                        onClick={toggleTheme}
                        className="w-9 h-9 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors rounded-full"
                    >
                        <ThemeToggleIcon isDark={theme === 'dark'} size={20} />
                    </button>

                    {/* Notification Bell & Popup */}
                    <div className="relative" ref={notificationRef}>
                        <button
                            onClick={() => setShowNotifications(!showNotifications)}
                            className="w-9 h-9 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors relative rounded-full"
                        >
                            <Bell size={18} strokeWidth={2.2} />
                            {unreadCount > 0 && (
                                <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border border-white dark:border-slate-900"></span>
                            )}
                        </button>

                        {/* Notification Popup */}
                        {showNotifications && (
                            <div className="absolute top-12 right-0 w-80 sm:w-96 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-100 dark:border-slate-800 overflow-hidden animate-in fade-in slide-in-from-top-2 z-50">
                                <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900">
                                    <h3 className="font-bold text-slate-900 dark:text-white">Notifications</h3>
                                    {notifications.length > 0 && (
                                        <button onClick={clearAllNotifications} className="text-xs text-slate-500 hover:text-red-500">Clear All</button>
                                    )}
                                </div>
                                <div className="max-h-[300px] overflow-y-auto">
                                    {notifications.length === 0 ? (
                                        <div className="p-8 text-center text-slate-400">No new notifications</div>
                                    ) : (
                                        notifications.map((notif) => (
                                            <div key={notif.id} className="p-4 border-b border-slate-50 dark:border-slate-800 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer" onClick={() => markAsRead(notif.id)}>
                                                <div className="flex justify-between items-start mb-1">
                                                    <h4 className={`text-sm ${notif.read ? 'text-slate-500 font-medium' : 'text-slate-900 dark:text-white font-semibold'}`}>{notif.title}</h4>
                                                    <span className="text-[10px] text-slate-400">{notif.time}</span>
                                                </div>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">{notif.message}</p>
                                            </div>
                                        ))
                                    )}
                                </div>
                                <div className="p-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900">
                                    <button
                                        onClick={() => {
                                            setShowNotifications(false);
                                            router.push('/driver/notifications');
                                        }}
                                        className="w-full py-2 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg transition-colors flex items-center justify-center gap-2"
                                    >
                                        View More Notifications <ChevronRight size={12} />
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Profile Section - Updated to handle click */}
                    <button
                        onClick={handleProfileClick}
                        className="w-10 h-10 ring-2 ring-slate-100 dark:ring-slate-800 bg-slate-100 dark:bg-slate-800 flex items-center justify-center overflow-hidden hover:opacity-80 transition-all rounded-full shadow-inner"
                        title="View Profile"
                    >
                        {(profile?.profileImage || user?.profileImage) ? (
                            <img src={profile?.profileImage || user?.profileImage} alt="Profile" className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#005f4e] to-[#008f7e] text-white">
                                <User size={20} strokeWidth={2.5} />
                            </div>
                        )}
                    </button>
                </div>
            </div >
        </header >
    );
};
