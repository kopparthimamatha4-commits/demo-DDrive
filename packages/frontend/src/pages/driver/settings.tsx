import React, { useState } from 'react';
import { DriverLayout } from '@/components/driver/layout/DriverLayout';
import { useTheme } from '@/context/ThemeContext';
import { useLanguage } from '@/context/LanguageContext';
import {
    Settings as SettingsIcon, User, Bell, Lock, Globe, Moon, Sun, Volume2,
    MapPin, CreditCard, Shield, HelpCircle, LogOut, ChevronRight, Check,
    X, Eye, EyeOff, Smartphone, Mail, Phone, Save, AlertCircle
} from 'lucide-react';

interface NotificationSettings {
    tripRequests: boolean;
    earnings: boolean;
    promotions: boolean;
    updates: boolean;
    sound: boolean;
    vibration: boolean;
}

interface PrivacySettings {
    shareLocation: boolean;
    shareProfile: boolean;
    analytics: boolean;
}

export default function DriverSettings() {
    // Theme state
    const { theme, setTheme } = useTheme();

    // Notification settings
    const [notifications, setNotifications] = useState<NotificationSettings>({
        tripRequests: true,
        earnings: true,
        promotions: false,
        updates: true,
        sound: true,
        vibration: true
    });

    // Privacy settings
    const [privacy, setPrivacy] = useState<PrivacySettings>({
        shareLocation: true,
        shareProfile: false,
        analytics: true
    });

    // Global Language
    const { language, setLanguage, t } = useLanguage();

    // Modal states
    const [showNotificationModal, setShowNotificationModal] = useState(false);
    const [showPrivacyModal, setShowPrivacyModal] = useState(false);
    const [showLanguageModal, setShowLanguageModal] = useState(false);
    const [showThemeModal, setShowThemeModal] = useState(false);
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [showDeleteAccountModal, setShowDeleteAccountModal] = useState(false);
    const [showLogoutModal, setShowLogoutModal] = useState(false);

    // Password change state
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [passwordChanged, setPasswordChanged] = useState(false);

    const languages = [
        { code: 'en', name: 'English', native: 'English' },
        { code: 'hi', name: 'Hindi', native: 'हिन्दी' },
        { code: 'te', name: 'Telugu', native: 'తెలుగు' },
        { code: 'ta', name: 'Tamil', native: 'தமிழ்' },
        { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ' }
    ];

    const handleNotificationToggle = (key: keyof NotificationSettings) => {
        setNotifications({ ...notifications, [key]: !notifications[key] });
    };

    const handlePrivacyToggle = (key: keyof PrivacySettings) => {
        setPrivacy({ ...privacy, [key]: !privacy[key] });
    };

    const handlePasswordChange = () => {
        if (newPassword !== confirmPassword) {
            alert('Passwords do not match!');
            return;
        }
        setPasswordChanged(true);
        setTimeout(() => {
            setPasswordChanged(false);
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
            setShowPasswordModal(false);
        }, 2000);
    };

    const handleLogout = () => {
        // Implement logout logic
        window.location.href = '/';
    };

    const handleDeleteAccount = () => {
        // Implement account deletion logic
        alert('Account deletion requested. You will receive a confirmation email.');
        setShowDeleteAccountModal(false);
    };

    return (
        <>
            <div className="h-full overflow-y-auto bg-slate-50 dark:bg-slate-950">
                {/* Header */}
                <div className="p-5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                    <h1 className="text-xl font-bold text-slate-900 dark:text-white">{t('settings.title')}</h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {t('settings.subtitle')}
                    </p>
                </div>

                <div className="max-w-7xl mx-auto p-5">
                    {/* Single Encompassing Card */}
                    <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 relative overflow-hidden">
                        {/* Blobs */}
                        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
                        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl -ml-16 -mb-16 pointer-events-none"></div>

                        {/* Account Section */}
                        <div className="p-6 border-b border-slate-100 dark:border-slate-800 relative z-10">
                            <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Account</h2>
                            <div className="space-y-2">
                                <button
                                    onClick={() => window.location.href = '/driver/profile'}
                                    className="w-full p-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left group bg-opacity-50 dark:bg-opacity-50"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                                                <User size={18} className="text-blue-600 dark:text-blue-400" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-semibold text-slate-900 dark:text-white">Profile Settings</p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">Update your personal information</p>
                                            </div>
                                        </div>
                                        <ChevronRight size={18} className="text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300" />
                                    </div>
                                </button>

                                <button
                                    onClick={() => setShowPasswordModal(true)}
                                    className="w-full p-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left group bg-opacity-50 dark:bg-opacity-50"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                                                <Lock size={18} className="text-purple-600 dark:text-purple-400" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-semibold text-slate-900 dark:text-white">Change Password</p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">Update your account password</p>
                                            </div>
                                        </div>
                                        <ChevronRight size={18} className="text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300" />
                                    </div>
                                </button>
                            </div>
                        </div>

                        {/* Preferences Section */}
                        <div className="p-6 border-b border-slate-100 dark:border-slate-800 relative z-10">
                            <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">{t('settings.preferences')}</h2>
                            <div className="space-y-2">
                                <button
                                    onClick={() => setShowNotificationModal(true)}
                                    className="w-full p-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left group bg-opacity-50 dark:bg-opacity-50"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                                                <Bell size={18} className="text-emerald-600 dark:text-emerald-400" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-semibold text-slate-900 dark:text-white">{t('settings.notifications')}</p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">{t('settings.notifications_desc')}</p>
                                            </div>
                                        </div>
                                        <ChevronRight size={18} className="text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300" />
                                    </div>
                                </button>

                                <button
                                    onClick={() => setShowThemeModal(true)}
                                    className="w-full p-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left group bg-opacity-50 dark:bg-opacity-50"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center">
                                                {theme === 'dark' ? (
                                                    <Moon size={18} className="text-yellow-600 dark:text-yellow-400" />
                                                ) : (
                                                    <Sun size={18} className="text-yellow-600 dark:text-yellow-400" />
                                                )}
                                            </div>
                                            <div>
                                                <p className="text-sm font-semibold text-slate-900 dark:text-white">{t('settings.appearance')}</p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">{t('settings.appearance_desc')}</p>
                                            </div>
                                        </div>
                                        <ChevronRight size={18} className="text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300" />
                                    </div>
                                </button>

                                <button
                                    onClick={() => setShowLanguageModal(true)}
                                    className="w-full p-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left group bg-opacity-50 dark:bg-opacity-50"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center">
                                                <Globe size={18} className="text-indigo-600 dark:text-indigo-400" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-semibold text-slate-900 dark:text-white">{t('settings.language')}</p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                                    {languages.find(l => l.code === language)?.native}
                                                </p>
                                            </div>
                                        </div>
                                        <ChevronRight size={18} className="text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300" />
                                    </div>
                                </button>
                            </div>
                        </div>

                        {/* Privacy & Security Section */}
                        <div className="p-6 border-b border-slate-100 dark:border-slate-800 relative z-10">
                            <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Privacy & Security</h2>
                            <div className="space-y-2">
                                <button
                                    onClick={() => setShowPrivacyModal(true)}
                                    className="w-full p-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left group bg-opacity-50 dark:bg-opacity-50"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                                                <Shield size={18} className="text-red-600 dark:text-red-400" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-semibold text-slate-900 dark:text-white">Privacy Settings</p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">Control your data and privacy</p>
                                            </div>
                                        </div>
                                        <ChevronRight size={18} className="text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300" />
                                    </div>
                                </button>
                            </div>
                        </div>

                        {/* Support Section */}
                        <div className="p-6 border-b border-slate-100 dark:border-slate-800 relative z-10">
                            <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Support</h2>
                            <div className="space-y-2">
                                <button
                                    onClick={() => window.location.href = '/driver/help'}
                                    className="w-full p-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left group bg-opacity-50 dark:bg-opacity-50"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-cyan-100 dark:bg-cyan-900/30 flex items-center justify-center">
                                                <HelpCircle size={18} className="text-cyan-600 dark:text-cyan-400" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-semibold text-slate-900 dark:text-white">Help & Support</p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">Get help and contact support</p>
                                            </div>
                                        </div>
                                        <ChevronRight size={18} className="text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300" />
                                    </div>
                                </button>
                            </div>
                        </div>

                        {/* Danger Zone Section */}
                        <div className="p-6 relative z-10">
                            <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Danger Zone</h2>
                            <div className="space-y-2">
                                <button
                                    onClick={() => setShowLogoutModal(true)}
                                    className="w-full p-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-red-50 dark:hover:bg-red-900/10 hover:border-red-200 dark:hover:border-red-800 transition-colors text-left group bg-opacity-50 dark:bg-opacity-50"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
                                                <LogOut size={18} className="text-orange-600 dark:text-orange-400" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-semibold text-slate-900 dark:text-white">Logout</p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">Sign out of your account</p>
                                            </div>
                                        </div>
                                        <ChevronRight size={18} className="text-slate-400 group-hover:text-orange-600 dark:group-hover:text-orange-400" />
                                    </div>
                                </button>

                                <button
                                    onClick={() => setShowDeleteAccountModal(true)}
                                    className="w-full p-4 rounded-lg border border-red-200 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors text-left group bg-opacity-50 dark:bg-opacity-50"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                                                <AlertCircle size={18} className="text-red-600 dark:text-red-400" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-semibold text-red-600 dark:text-red-400">Delete Account</p>
                                                <p className="text-xs text-red-500 dark:text-red-400">Permanently delete your account</p>
                                            </div>
                                        </div>
                                        <ChevronRight size={18} className="text-red-400 group-hover:text-red-600 dark:group-hover:text-red-300" />
                                    </div>
                                </button>
                            </div>
                        </div>

                        {/* App Version */}
                        <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 relative z-10">
                            <div className="text-center text-xs text-slate-500 dark:text-slate-400">
                                D-Drive Driver App v2.1.0
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Notification Settings Modal */}
            {showNotificationModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 w-full max-w-md relative overflow-hidden">
                        {/* Blob in Modal */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>

                        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between relative z-10">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Notification Settings</h3>
                            <button onClick={() => setShowNotificationModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-6 space-y-4 relative z-10">
                            {Object.entries(notifications).map(([key, value]) => (
                                <div key={key} className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-semibold text-slate-900 dark:text-white capitalize">
                                            {key.replace(/([A-Z])/g, ' $1').trim()}
                                        </p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            {key === 'tripRequests' && 'Get notified about new ride requests'}
                                            {key === 'earnings' && 'Updates about your earnings and payouts'}
                                            {key === 'promotions' && 'Special offers and promotions'}
                                            {key === 'updates' && 'App updates and new features'}
                                            {key === 'sound' && 'Play sound for notifications'}
                                            {key === 'vibration' && 'Vibrate for notifications'}
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => handleNotificationToggle(key as keyof NotificationSettings)}
                                        className={`w-12 h-6 rounded-full transition-colors ${value ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
                                            }`}
                                    >
                                        <div className={`w-5 h-5 rounded-full bg-white transition-transform ${value ? 'translate-x-6' : 'translate-x-0.5'
                                            }`}></div>
                                    </button>
                                </div>
                            ))}
                        </div>
                        <div className="p-6 border-t border-slate-100 dark:border-slate-800 relative z-10">
                            <button
                                onClick={() => setShowNotificationModal(false)}
                                className="w-full px-4 py-2 rounded-lg bg-emerald-800 dark:bg-emerald-700 hover:bg-emerald-900 dark:hover:bg-emerald-800 text-white text-sm font-medium transition-colors"
                            >
                                Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Privacy Settings Modal */}
            {showPrivacyModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 w-full max-w-md relative overflow-hidden">
                        {/* Blob in Modal */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>

                        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between relative z-10">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Privacy Settings</h3>
                            <button onClick={() => setShowPrivacyModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-6 space-y-4 relative z-10">
                            {Object.entries(privacy).map(([key, value]) => (
                                <div key={key} className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-semibold text-slate-900 dark:text-white capitalize">
                                            {key.replace(/([A-Z])/g, ' $1').trim()}
                                        </p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            {key === 'shareLocation' && 'Share your location with riders'}
                                            {key === 'shareProfile' && 'Make your profile visible to others'}
                                            {key === 'analytics' && 'Help improve app with usage data'}
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => handlePrivacyToggle(key as keyof PrivacySettings)}
                                        className={`w-12 h-6 rounded-full transition-colors ${value ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
                                            }`}
                                    >
                                        <div className={`w-5 h-5 rounded-full bg-white transition-transform ${value ? 'translate-x-6' : 'translate-x-0.5'
                                            }`}></div>
                                    </button>
                                </div>
                            ))}
                        </div>
                        <div className="p-6 border-t border-slate-100 dark:border-slate-800 relative z-10">
                            <button
                                onClick={() => setShowPrivacyModal(false)}
                                className="w-full px-4 py-2 rounded-lg bg-emerald-800 dark:bg-emerald-700 hover:bg-emerald-900 dark:hover:bg-emerald-800 text-white text-sm font-medium transition-colors"
                            >
                                Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Language Modal */}
            {showLanguageModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 w-full max-w-md relative overflow-hidden">
                        {/* Blob in Modal */}
                        <div className="absolute top-0 left-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl -ml-10 -mt-10 pointer-events-none"></div>

                        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between relative z-10">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Select Language</h3>
                            <button onClick={() => setShowLanguageModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-6 space-y-2 relative z-10">
                            {languages.map((lang) => (
                                <button
                                    key={lang.code}
                                    onClick={() => {
                                        setLanguage(lang.code as any);
                                        setShowLanguageModal(false);
                                    }}
                                    className={`w-full p-4 rounded-lg border transition-colors text-left ${language === lang.code
                                        ? 'border-emerald-600 dark:border-emerald-500 bg-emerald-50 dark:bg-emerald-900/10'
                                        : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                                        }`}
                                >
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-semibold text-slate-900 dark:text-white">{lang.native}</p>
                                            <p className="text-xs text-slate-500 dark:text-slate-400">{lang.name}</p>
                                        </div>
                                        {language === lang.code && (
                                            <Check size={18} className="text-emerald-600 dark:text-emerald-400" />
                                        )}
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Theme Modal */}
            {showThemeModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 w-full max-w-md relative overflow-hidden">
                        {/* Blob in Modal */}
                        <div className="absolute bottom-0 right-0 w-32 h-32 bg-yellow-500/10 rounded-full blur-3xl -mr-10 -mb-10 pointer-events-none"></div>

                        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between relative z-10">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Appearance</h3>
                            <button onClick={() => setShowThemeModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-6 space-y-2 relative z-10">
                            {[
                                { value: 'light', label: 'Light', icon: Sun },
                                { value: 'dark', label: 'Dark', icon: Moon },
                                { value: 'system', label: 'System', icon: Smartphone }
                            ].map((option) => {
                                const Icon = option.icon;
                                return (
                                    <button
                                        key={option.value}
                                        onClick={() => {
                                            setTheme(option.value as any);
                                            setShowThemeModal(false);
                                        }}
                                        className={`w-full p-4 rounded-lg border transition-colors text-left ${theme === option.value
                                            ? 'border-emerald-600 dark:border-emerald-500 bg-emerald-50 dark:bg-emerald-900/10'
                                            : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                                            }`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <Icon size={18} className="text-slate-600 dark:text-slate-400" />
                                                <p className="text-sm font-semibold text-slate-900 dark:text-white">{option.label}</p>
                                            </div>
                                            {theme === option.value && (
                                                <Check size={18} className="text-emerald-600 dark:text-emerald-400" />
                                            )}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            {/* Change Password Modal */}
            {showPasswordModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 w-full max-w-md relative overflow-hidden">
                        {/* Blob in Modal */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>

                        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between relative z-10">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Change Password</h3>
                            <button onClick={() => setShowPasswordModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-6 relative z-10">
                            {passwordChanged ? (
                                <div className="text-center py-8">
                                    <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-4">
                                        <Check size={32} className="text-emerald-600 dark:text-emerald-400" />
                                    </div>
                                    <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Password Changed!</h4>
                                    <p className="text-sm text-slate-600 dark:text-slate-400">
                                        Your password has been updated successfully
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">Current Password</label>
                                        <div className="relative">
                                            <input
                                                type={showCurrentPassword ? 'text' : 'password'}
                                                value={currentPassword}
                                                onChange={(e) => setCurrentPassword(e.target.value)}
                                                className="w-full px-3 py-2 pr-10 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-700"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                            >
                                                {showCurrentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                            </button>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">New Password</label>
                                        <div className="relative">
                                            <input
                                                type={showNewPassword ? 'text' : 'password'}
                                                value={newPassword}
                                                onChange={(e) => setNewPassword(e.target.value)}
                                                className="w-full px-3 py-2 pr-10 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-700"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowNewPassword(!showNewPassword)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                            >
                                                {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                            </button>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">Confirm New Password</label>
                                        <div className="relative">
                                            <input
                                                type={showConfirmPassword ? 'text' : 'password'}
                                                value={confirmPassword}
                                                onChange={(e) => setConfirmPassword(e.target.value)}
                                                className="w-full px-3 py-2 pr-10 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-700"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                            >
                                                {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                            </button>
                                        </div>
                                    </div>
                                    <div className="flex gap-3 pt-2">
                                        <button
                                            onClick={handlePasswordChange}
                                            disabled={!currentPassword || !newPassword || !confirmPassword}
                                            className="flex-1 px-4 py-2 rounded-lg bg-emerald-800 dark:bg-emerald-700 hover:bg-emerald-900 dark:hover:bg-emerald-800 text-white text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            Change Password
                                        </button>
                                        <button
                                            onClick={() => setShowPasswordModal(false)}
                                            className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-sm font-medium transition-colors"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Logout Confirmation Modal */}
            {showLogoutModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 w-full max-w-md relative overflow-hidden">
                        {/* Blob in Modal */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>

                        <div className="p-6 border-b border-slate-100 dark:border-slate-800 relative z-10">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Confirm Logout</h3>
                        </div>
                        <div className="p-6 relative z-10">
                            <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
                                Are you sure you want to logout? You'll need to sign in again to access your account.
                            </p>
                            <div className="flex gap-3">
                                <button
                                    onClick={handleLogout}
                                    className="flex-1 px-4 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium transition-colors"
                                >
                                    Logout
                                </button>
                                <button
                                    onClick={() => setShowLogoutModal(false)}
                                    className="flex-1 px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-sm font-medium transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Account Confirmation Modal */}
            {showDeleteAccountModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-lg border border-red-200 dark:border-red-800 w-full max-w-md relative overflow-hidden">
                        {/* Blob in Modal */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>

                        <div className="p-6 border-b border-red-100 dark:border-red-900 relative z-10">
                            <h3 className="text-lg font-bold text-red-600 dark:text-red-400">Delete Account</h3>
                        </div>
                        <div className="p-6 relative z-10">
                            <div className="mb-6">
                                <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mx-auto mb-4">
                                    <AlertCircle size={32} className="text-red-600 dark:text-red-400" />
                                </div>
                                <p className="text-sm text-slate-600 dark:text-slate-400 text-center">
                                    This action cannot be undone. All your data, including trip history, earnings, and documents will be permanently deleted.
                                </p>
                            </div>
                            <div className="flex gap-3">
                                <button
                                    onClick={handleDeleteAccount}
                                    className="flex-1 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium transition-colors"
                                >
                                    Delete Account
                                </button>
                                <button
                                    onClick={() => setShowDeleteAccountModal(false)}
                                    className="flex-1 px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-sm font-medium transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

DriverSettings.getLayout = function getLayout(page: React.ReactElement) {
    return <DriverLayout>{page}</DriverLayout>;
};
