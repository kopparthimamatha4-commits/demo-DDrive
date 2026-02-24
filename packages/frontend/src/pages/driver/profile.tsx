
import React, { useState, useEffect } from 'react';
import { DriverLayout } from '@/components/driver/layout/DriverLayout';
import {
    User, Mail, Phone, Star, TrendingUp,
    CreditCard, FileText, MapPin, Clock, Crown,
    CheckCircle, XCircle, Edit2, Camera, Eye, Home, Calendar, X, Check,
    Smartphone, Download, Upload, Shield, AlertTriangle, Zap
} from 'lucide-react';
import { api } from '@/services/api';

import { useAuth } from '@/context/AuthContext';

// --- Interfaces ---
interface DriverProfile {
    id: string;
    name: string;
    email: string;
    phone: string;
    alternatePhone: string;
    profileImage: string;
    address: {
        street: string;
        city: string;
        state: string;
        pincode: string;
        country: string;
    };
    emergencyContact: {
        name: string;
        relationship: string;
        phone: string;
    };
    membershipType: 'standard' | 'gold' | 'premium';
    rating: number;
    totalTrips: number;
    joinedDate: string;
    documents: {
        drivingLicense: { status: string; expiryDate: string };
        pcc: { status: string; expiryDate: string };
    };
    earnings: {
        today: number;
        week: number;
        month: number;
        total: number;
    };
    statistics: {
        acceptanceRate: number;
        completionRate: number;
        cancellationRate: number;
        onlineHours: number;
        averageRating: number;
    };
    membership: {
        type: string;
        commission: number;
        benefits: string[];
        validUntil?: string;
    };
    bankDetails: {
        accountHolderName: string;
        accountNumber: string;
        ifscCode: string;
        bankName: string;
        branch: string;
    };
}

// --- Main Component ---
export default function DriverProfile() {
    const { user } = useAuth(); // Get auth user for fallbacks
    const [profile, setProfile] = useState<DriverProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [imagePreview, setImagePreview] = useState<string>('');

    // Modal States
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isBankModalOpen, setIsBankModalOpen] = useState(false);
    const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);

    useEffect(() => {
        fetchProfile();
    }, [user]);

    const fetchProfile = async () => {
        try {
            // Using the standardized /api/driver/profile endpoint which provides real calculated data
            const res = await api.get('/driver/profile');
            const data = res.success ? res.data : null;


            if (data) {
                // Documents Object Handling (Fix for "docs.find is not a function")
                const docs = data.documents || {};
                const pcc = docs.pcc || docs.backgroundCheck;
                const license = docs.drivingLicense;

                setProfile({
                    ...data,
                    name: data.name || user?.name || "Driver", // Ensure we use the name from the API response or auth
                    email: data.email || user?.email || "",
                    phone: data.phone || user?.phone || "",
                    // Fix Address
                    address: data.address || {
                        street: '',
                        city: data.city || 'Hyderabad',
                        state: 'Telangana',
                        pincode: '',
                        country: 'India'
                    },
                    // Documents
                    documents: {
                        drivingLicense: license ? { status: license.status, expiryDate: license.expiryDate ? new Date(license.expiryDate).toLocaleDateString() : 'N/A' } : { status: 'Missing', expiryDate: '' },
                        pcc: pcc ? { status: pcc.status, expiryDate: pcc.expiryDate || pcc.validUntil ? new Date(pcc.expiryDate || pcc.validUntil).toLocaleDateString() : 'N/A' } : { status: 'Missing', expiryDate: '' }
                    },
                    // Defaults for missing backend fields
                    earnings: data.earnings || { today: 0, week: 0, month: 0, total: 0 },
                    statistics: {
                        acceptanceRate: data.statistics?.acceptanceRate || 100, // Default to 100 for new
                        completionRate: data.statistics?.completionRate || 100,
                        cancellationRate: data.statistics?.cancellationRate || 0,
                        onlineHours: data.statistics?.onlineHours || 0,
                        averageRating: data.rating || 5
                    },
                    membership: {
                        type: data.membershipType || 'standard',
                        commission: 10,
                        benefits: []
                    },
                    // Empty defaults if missing
                    emergencyContact: data.emergencyContact || { name: '', relationship: '', phone: '' },
                    bankDetails: data.bankDetails || { bankName: '', accountHolderName: '', accountNumber: '', ifscCode: '', branch: '' }
                });

                if (data.profileImage) {
                    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4001/api';
                    const BASE_URL = API_URL.replace(/\/api\/?$/, '');
                    if (data.profileImage.startsWith('http')) {
                        setImagePreview(data.profileImage);
                    } else {
                        setImagePreview(`${BASE_URL}${data.profileImage}`);
                    }
                }
            } else {
                throw new Error("No data returned");
            }
        } catch (err: any) {
            console.error('Failed to fetch profile, using fallbacks:', err);
            (window as any)._lastError = err?.message || "Unknown error";
            // Fallback for new users or API errors to prevent "Page Unavailable"
            setProfile({
                id: (user as any)?.id || "",
                name: (user as any)?.name || "Driver",
                email: (user as any)?.email || "",
                phone: (user as any)?.phone || "",
                alternatePhone: "",
                profileImage: "",
                address: { street: "", city: "Hyderabad", state: "Telangana", pincode: "", country: "India" },
                emergencyContact: { name: "", relationship: "", phone: "" },
                membershipType: 'standard',
                rating: 5.0,
                totalTrips: 0,
                joinedDate: new Date().toISOString(),
                documents: {
                    drivingLicense: { status: "pending", expiryDate: "" },
                    pcc: { status: "pending", expiryDate: "" }
                },
                earnings: { today: 0, week: 0, month: 0, total: 0 },
                statistics: {
                    acceptanceRate: 100,
                    completionRate: 100,
                    cancellationRate: 0,
                    onlineHours: 0,
                    averageRating: 5.0
                },
                membership: {
                    type: "Standard",
                    commission: 15,
                    benefits: ["Basic Support"]
                },
                bankDetails: {
                    accountHolderName: "",
                    accountNumber: "",
                    ifscCode: "",
                    bankName: "",
                    branch: ""
                }
            });
        }
        finally {
            setLoading(false);
        }
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
                // In real app, upload via API here
            };
            reader.readAsDataURL(file);
        }
    };

    if (loading) {
        return (
            <div className="h-full flex items-center justify-center bg-slate-50 dark:bg-slate-950">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-sm font-medium text-slate-500">Loading Profile...</p>
                </div>
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="h-full flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6">
                <div className="text-center max-w-sm">
                    <AlertTriangle size={48} className="mx-auto text-amber-500 mb-4" />
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Profile Unavailable</h3>
                    <p className="text-slate-500 text-sm mb-6">We couldn't load your profile information. Please check your connection or try again later.</p>
                    <button onClick={fetchProfile} className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold">Retry</button>
                </div>
            </div>
        );
    }

    const membershipColor = profile.membershipType === 'premium' ? 'purple'
        : profile.membershipType === 'gold' ? 'yellow'
            : 'slate';

    return (
        <div className="h-full overflow-y-auto bg-slate-50 dark:bg-slate-950">
            {/* 1. Header (Sticky) */}
            <div className="px-5 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-0 z-20">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-black text-slate-900 dark:text-white leading-tight">Profile</h1>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0">
                            Manage your personal info & preferences
                        </p>
                    </div>
                    <button
                        onClick={() => setIsEditModalOpen(true)}
                        className="flex items-center gap-2 px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg text-[10px] font-bold text-slate-700 dark:text-slate-300 transition-colors uppercase tracking-wider"
                    >
                        <Edit2 size={12} />
                        <span>Edit</span>
                    </button>
                </div>
            </div>

            <div className="max-w-7xl mx-auto p-5 space-y-5">

                {/* 2. Profile Summary Card */}
                <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-6 relative overflow-hidden">
                    {/* Background Pattern */}
                    <div className={`absolute top-0 right-0 w-64 h-64 bg-${membershipColor}-500/10 rounded-full blur-3xl -mr-16 -mt-16`}></div>
                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-500/5 rounded-full blur-3xl -ml-16 -mb-16 pointer-events-none"></div>

                    <div className="relative z-10 flex flex-col md:flex-row gap-6 items-center md:items-start text-center md:text-left">

                        {/* Avatar */}
                        <div className="relative group shrink-0">
                            <div className="w-28 h-28 rounded-full border-4 border-slate-100 dark:border-slate-800 shadow-lg overflow-hidden bg-slate-50 dark:bg-slate-800 flex items-center justify-center">
                                {imagePreview ? (
                                    <img src={imagePreview} alt={profile.name} className="w-full h-full object-cover" />
                                ) : (
                                    <User size={44} strokeWidth={2.2} className="text-slate-700 dark:text-slate-200" />
                                )}
                            </div>
                            <label className="absolute bottom-0 right-0 p-1.5 bg-slate-900 text-white rounded-full cursor-pointer hover:bg-slate-700 transition-colors shadow-sm">
                                <Camera size={14} />
                                <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                            </label>
                        </div>

                        {/* Info */}
                        <div className="flex-1">
                            <div className="flex flex-col md:flex-row items-center md:items-start md:justify-between">
                                <div>
                                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{profile.name}</h2>
                                    <div className="flex flex-wrap gap-2 justify-center md:justify-start mt-2">
                                        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-xs font-bold uppercase">
                                            <Star size={12} fill="currentColor" /> {profile.rating} Rating
                                        </div>
                                        <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded bg-${membershipColor}-100 dark:bg-${membershipColor}-900/30 text-${membershipColor}-700 dark:text-${membershipColor}-400 text-xs font-bold uppercase`}>
                                            <Crown size={12} /> {profile.membershipType} Member
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={() => setIsUpgradeModalOpen(true)}
                                    className="mt-4 md:mt-0 px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-lg text-xs font-bold shadow-md hover:transform hover:scale-105 transition-all"
                                >
                                    Upgrade Plan
                                </button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                                <StatsItem label="Total Trips" value={profile.totalTrips} icon={MapPin} />
                                <StatsItem label="Today's Earn" value={`₹${profile.earnings.today}`} icon={TrendingUp} />
                                <StatsItem label="Online Hours" value={`${profile.statistics.onlineHours}h`} icon={Clock} />
                                <StatsItem label="Joined" value={new Date(profile.joinedDate).toLocaleDateString()} icon={Calendar} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* 3. Detail Sections Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

                    {/* Contact Information */}
                    <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-6 relative overflow-hidden">
                        {/* Blob */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>

                        <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-4 border-b border-slate-100 dark:border-slate-800 pb-2 relative z-10">
                            Contact Details
                        </h3>
                        <div className="space-y-4 relative z-10">
                            <InfoRow icon={Mail} label="Email" value={profile.email} />
                            <InfoRow icon={Phone} label="Phone" value={profile.phone} />
                            <InfoRow icon={Smartphone} label="Alt Phone" value={profile.alternatePhone || 'N/A'} />
                            <InfoRow icon={Home} label="Address" value={`${profile.address.street}, ${profile.address.city}, ${profile.address.state}`} />
                        </div>
                    </div>

                    {/* Bank & Emergency */}
                    <div className="space-y-5">
                        {/* Bank Details */}
                        <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-6 relative overflow-hidden">
                            {/* Blob */}
                            <div className="absolute bottom-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-3xl -mr-10 -mb-10 pointer-events-none"></div>

                            <div className="flex items-center justify-between mb-4 border-b border-slate-100 dark:border-slate-800 pb-2 relative z-10">
                                <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                                    Bank Information
                                </h3>
                                <button onClick={() => setIsBankModalOpen(true)} className="text-emerald-600 dark:text-emerald-400 text-xs font-bold hover:underline">View All</button>
                            </div>

                            <div className="flex items-center gap-4 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg border border-slate-100 dark:border-slate-800 relative z-10">
                                <div className="w-10 h-10 bg-white dark:bg-slate-800 rounded flex items-center justify-center border border-slate-200 dark:border-slate-700 text-slate-400">
                                    <CreditCard size={20} />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-bold text-slate-900 dark:text-white">{profile.bankDetails.bankName}</p>
                                    <p className="text-xs text-slate-500 font-mono">**** {(profile.bankDetails.accountNumber || '').slice(-4)}</p>
                                </div>
                                <span className="px-2 py-0.5 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold uppercase rounded">Primary</span>
                            </div>
                        </div>

                        {/* Emergency Contact */}
                        <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-6 relative overflow-hidden">
                            {/* Blob */}
                            <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>

                            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-4 border-b border-slate-100 dark:border-slate-800 pb-2 relative z-10">
                                Emergency Contact
                            </h3>
                            <div className="flex items-center gap-3 relative z-10">
                                <div className="p-2 bg-red-50 dark:bg-red-900/10 rounded-full text-red-500">
                                    <Shield size={16} />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-slate-900 dark:text-white">{profile.emergencyContact.name}</p>
                                    <p className="text-xs text-slate-500">{profile.emergencyContact.relationship} • {profile.emergencyContact.phone}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>

                {/* 4. Documents Overview */}
                <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-6 relative overflow-hidden">
                    {/* Blob */}
                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-500/5 rounded-full blur-3xl -ml-16 -mb-16 pointer-events-none"></div>

                    <div className="flex items-center justify-between mb-4 border-b border-slate-100 dark:border-slate-800 pb-2 relative z-10">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                            Verified Documents
                        </h3>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 relative z-10">
                        <DocItem label="Driving License" doc={profile.documents.drivingLicense} />
                        <DocItem label="Police Verification" doc={profile.documents.pcc} />
                    </div>
                </div>

            </div>

            {/* Edit Profile Modal */}
            {isEditModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 animate-in fade-in p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-lg relative overflow-hidden flex flex-col max-h-[90vh]">
                        {/* Decorative Blobs */}
                        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
                        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -ml-20 -mb-20 pointer-events-none"></div>

                        {/* Header */}
                        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center relative z-10 bg-white/50 dark:bg-slate-900/50">
                            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Edit Profile</h3>
                            <button
                                onClick={() => setIsEditModalOpen(false)}
                                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
                            >
                                <X size={20} className="text-slate-500" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="p-6 overflow-y-auto relative z-10 space-y-6">
                            <div className="space-y-4">
                                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Personal Information</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Full Name</label>
                                        <input
                                            type="text"
                                            defaultValue={profile.name}
                                            className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Phone</label>
                                        <input
                                            type="text"
                                            defaultValue={profile.phone}
                                            className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Email Address</label>
                                    <input
                                        type="email"
                                        defaultValue={profile.email}
                                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                                    />
                                </div>
                            </div>

                            <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Address</h4>
                                <div className="space-y-1">
                                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Street Address</label>
                                    <input
                                        type="text"
                                        defaultValue={profile.address.street}
                                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">City</label>
                                        <input
                                            type="text"
                                            defaultValue={profile.address.city}
                                            className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Pincode</label>
                                        <input
                                            type="text"
                                            defaultValue={profile.address.pincode}
                                            className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 relative z-10 flex gap-3">
                            <button
                                onClick={() => setIsEditModalOpen(false)}
                                className="flex-1 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-sm font-bold hover:bg-slate-50 dark:hover:bg-slate-700 transition-all font-bold uppercase tracking-wider"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => {
                                    // Mock save
                                    setIsEditModalOpen(false);
                                }}
                                className="flex-1 py-3 bg-emerald-600 text-white rounded-xl text-sm font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-500/20 font-bold uppercase tracking-wider"
                            >
                                Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Upgrade Modal */}
            {isUpgradeModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 animate-in fade-in p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-lg relative overflow-hidden">
                        {/* Blob in Modal */}
                        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>

                        <div className="p-8 text-center relative z-10">
                            <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/30 rounded-2xl flex items-center justify-center mx-auto mb-6">
                                <Crown size={32} className="text-purple-600 dark:text-purple-400" />
                            </div>
                            <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2">Upgrade Membership</h3>
                            <p className="text-slate-500 dark:text-slate-400 text-sm mb-8 leading-relaxed max-w-xs mx-auto">
                                Unlock lower commissions, priority support, and exclusive rewards with our premium plans.
                            </p>

                            <div className="grid gap-4 mb-8">
                                <div className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${profile.membershipType === 'gold' ? 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/10' : 'border-slate-100 dark:border-slate-800 hover:border-yellow-200'}`}>
                                    <div className="flex justify-between items-center">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg text-yellow-600 dark:text-yellow-400">
                                                <Crown size={16} />
                                            </div>
                                            <div className="text-left">
                                                <h4 className="font-bold text-slate-900 dark:text-white text-sm">Gold Partner</h4>
                                                <p className="text-xs text-slate-500">12% Commission • Monthly Bonus</p>
                                            </div>
                                        </div>
                                        <span className="text-sm font-bold text-slate-900 dark:text-white">₹499/mo</span>
                                    </div>
                                </div>
                                <div className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${profile.membershipType === 'premium' ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/10' : 'border-slate-100 dark:border-slate-800 hover:border-purple-200'}`}>
                                    <div className="flex justify-between items-center">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg text-purple-600 dark:text-purple-400">
                                                <Zap size={16} />
                                            </div>
                                            <div className="text-left">
                                                <h4 className="font-bold text-slate-900 dark:text-white text-sm">Platinum Elite</h4>
                                                <p className="text-xs text-slate-500">8% Commission • Priority Rides</p>
                                            </div>
                                        </div>
                                        <span className="text-sm font-bold text-slate-900 dark:text-white">₹999/mo</span>
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={() => setIsUpgradeModalOpen(false)}
                                className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl text-sm font-bold hover:shadow-lg hover:shadow-purple-500/25 transition-all uppercase tracking-wider"
                            >
                                Upgrade Now
                            </button>
                            <button
                                onClick={() => setIsUpgradeModalOpen(false)}
                                className="mt-4 text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 uppercase tracking-wider"
                            >
                                Maybe Later
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Bank Details Modal */}
            {isBankModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 animate-in fade-in p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-lg relative overflow-hidden flex flex-col max-h-[90vh]">
                        {/* Blobs */}
                        <div className="absolute top-0 left-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -ml-20 -mt-20 pointer-events-none"></div>

                        {/* Header */}
                        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center relative z-10 bg-white/50 dark:bg-slate-900/50">
                            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Bank Account Details</h3>
                            <button
                                onClick={() => setIsBankModalOpen(false)}
                                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
                            >
                                <X size={20} className="text-slate-500" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="p-6 overflow-y-auto relative z-10 space-y-6">
                            <div className="bg-emerald-50 dark:bg-emerald-900/20 p-4 rounded-xl border border-emerald-100 dark:border-emerald-900/50 flex items-start gap-3">
                                <Shield size={18} className="text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                                <p className="text-xs text-emerald-800 dark:text-emerald-200 leading-relaxed">
                                    Your bank details are secure. We only use this account to deposit your weekly earnings and incentives.
                                </p>
                            </div>

                            <div className="space-y-4">
                                <div className="space-y-1">
                                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Account Holder Name</label>
                                    <input
                                        type="text"
                                        defaultValue={profile.bankDetails.accountHolderName}
                                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                                        readOnly
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Account Number</label>
                                    <input
                                        type="text"
                                        defaultValue={profile.bankDetails.accountNumber}
                                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                                        readOnly
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Bank Name</label>
                                        <input
                                            type="text"
                                            defaultValue={profile.bankDetails.bankName}
                                            className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                                            readOnly
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">IFSC Code</label>
                                        <input
                                            type="text"
                                            defaultValue={profile.bankDetails.ifscCode}
                                            className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                                            readOnly
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 relative z-10">
                            <button
                                onClick={() => setIsBankModalOpen(false)}
                                className="w-full py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl text-sm font-bold hover:shadow-lg transition-all uppercase tracking-wider"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}

// Sub-Components
const StatsItem = ({ label, value, icon: Icon }: any) => (
    <div className="flex items-center gap-3">
        <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded text-slate-400">
            <Icon size={16} />
        </div>
        <div>
            <p className="text-[10px] uppercase font-bold text-slate-400">{label}</p>
            <p className="text-sm font-bold text-slate-900 dark:text-white">{value}</p>
        </div>
    </div>
);

const InfoRow = ({ label, value, icon: Icon }: any) => (
    <div className="flex items-start gap-3">
        <Icon size={16} className="text-slate-400 mt-0.5 shrink-0" />
        <div className="min-w-0 flex-1">
            <p className="text-xs text-slate-500 mb-0.5">{label}</p>
            <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{value}</p>
        </div>
    </div>
);

const DocItem = ({ label, doc }: any) => (
    <div className="p-3 border border-slate-200 dark:border-slate-800 rounded bg-slate-50 dark:bg-slate-800/50 bg-opacity-50 dark:bg-opacity-50">
        <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{label}</span>
            <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${doc?.status === 'verified' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                }`}>
                {doc?.status || 'Missing'}
            </span>
        </div>
        <p className="text-[10px] text-slate-400">Exp: {doc?.expiryDate || 'N/A'}</p>
    </div>
);


DriverProfile.getLayout = function getLayout(page: React.ReactElement) {
    return <DriverLayout disableScroll={true}>{page}</DriverLayout>;
};
