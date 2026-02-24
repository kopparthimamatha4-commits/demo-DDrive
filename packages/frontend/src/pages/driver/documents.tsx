import React, { useState, useRef } from 'react';
import { DriverLayout } from '@/components/driver/layout/DriverLayout';
import {
    FileText, CheckCircle, AlertTriangle, XCircle, ChevronRight,
    Upload, Clock, Calendar, Shield, Info, Activity, Building, FileCheck,
    Plus, Trash2, Download, Camera, Filter, Search, ChevronDown, Flag
} from 'lucide-react';

import { api } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { NextPageWithLayout } from '../_app';

// --- Definition & Mock Data ---
interface VerificationEvent {
    id: string;
    title: string;
    date: string;
    status: 'success' | 'pending' | 'warning';
    description: string;
}

interface Document {
    id: string;
    name: string;
    status: 'Valid' | 'Expiring Soon' | 'Expired' | 'Pending';
    expiryDate: string;
    description: string;
    issuingAuthority: string;
    docNumber: string;
    verificationHistory: VerificationEvent[];
}

const DOCUMENTS_DATA_INITIAL: Document[] = [
    {
        id: '1',
        name: 'Driving License',
        status: 'Valid',
        expiryDate: '2028-10-15',
        description: 'Commercial Driving License',
        issuingAuthority: 'RTO Hyderabad',
        docNumber: 'TS09 20180012345',
        verificationHistory: [{ id: 'v1', title: 'Verified', date: '2023-10-15', status: 'success', description: 'Database check passed.' }]
    },
    {
        id: '2',
        name: 'Vehicle Registration',
        status: 'Valid',
        expiryDate: '2026-03-20',
        description: 'Sedan • TS 09 EA 4567',
        issuingAuthority: 'Transport Dept',
        docNumber: 'TS09 EA 4567',
        verificationHistory: [{ id: 'v1', title: 'Verified', date: '2021-03-21', status: 'success', description: 'Ownership confirmed.' }]
    },
    {
        id: '3',
        name: 'Vehicle Insurance',
        status: 'Expiring Soon',
        expiryDate: '2024-01-15',
        description: 'Comprehensive Policy',
        issuingAuthority: 'HDFC ERGO',
        docNumber: 'POL-99887766',
        verificationHistory: [{ id: 'v1', title: 'Expires Soon', date: '2023-12-15', status: 'warning', description: 'Renew within 30 days.' }]
    },
    {
        id: '6',
        name: 'Pollution Certificate',
        status: 'Expired',
        expiryDate: '2023-11-01',
        description: 'Emission Test Report',
        issuingAuthority: 'Pollution Control Board',
        docNumber: 'PUC-2023-HYD-009',
        verificationHistory: [{ id: 'v1', title: 'Expired', date: '2023-11-02', status: 'warning', description: 'Document invalid.' }]
    }
];

const DriverDocuments: NextPageWithLayout = () => {
    const { user } = useAuth();
    const [documents, setDocuments] = useState<Document[]>(DOCUMENTS_DATA_INITIAL);
    const [loading, setLoading] = useState(true);
    const [selectedDoc, setSelectedDoc] = useState<Document | null>(null);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
    const [filterStatus, setFilterStatus] = useState<string>('All');
    const fileInputRef = useRef<HTMLInputElement>(null);

    React.useEffect(() => {
        if (user?.id) {
            fetchDocuments();
        }
    }, [user]);

    const fetchDocuments = async () => {
        try {
            setLoading(true);
            const res = await api.get(`/driver-documents/${user?.id}`);
            if (res.success && res.data) {
                // Map JSON structure to Frontend Structure
                const mappedDocs: Document[] = Object.entries(res.data).map(([key, val]: [string, any], index) => {
                    const statusMap: Record<string, 'Valid' | 'Expiring Soon' | 'Expired' | 'Pending'> = {
                        'verified': 'Valid',
                        'pending': 'Pending',
                        'rejected': 'Expired',
                        'expired': 'Expired'
                    };

                    return {
                        id: (index + 1).toString(),
                        name: val.name || key.toUpperCase(),
                        status: statusMap[val.overallStatus] || 'Pending',
                        expiryDate: val.expiryDate || 'N/A',
                        description: val.authorizedVehicles || val.name,
                        issuingAuthority: 'Government Authority',
                        docNumber: val.licenseNumber || val.panNumber || 'N/A',
                        verificationHistory: [
                            {
                                id: `v-${index}`,
                                title: val.overallStatus === 'verified' ? 'Verified' : 'In Review',
                                date: new Date().toISOString().split('T')[0],
                                status: val.overallStatus === 'verified' ? 'success' : 'pending',
                                description: `Document status is ${val.overallStatus}`
                            }
                        ]
                    };
                });
                setDocuments(mappedDocs);
            }
        } catch (err) {
            console.error('Failed to fetch documents:', err);
        } finally {
            setLoading(false);
        }
    };

    // --- Helpers ---
    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'Valid': return { color: 'emerald', icon: CheckCircle, bg: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' };
            case 'Expiring Soon': return { color: 'amber', icon: Clock, bg: 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' };
            case 'Expired': return { color: 'red', icon: XCircle, bg: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' };
            case 'Pending': return { color: 'indigo', icon: Activity, bg: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400' };
            default: return { color: 'slate', icon: AlertTriangle, bg: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-400' };
        }
    };

    // --- Actions ---
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0] && selectedDoc) {
            alert(`Simulating update for ${selectedDoc.name}`);
            // Logic to update mock data state would go here
        }
    };

    if (loading) {
        return (
            <div className="h-full flex items-center justify-center bg-slate-50 dark:bg-slate-950">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-sm font-medium text-slate-500">Syncing Compliance Docs...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="h-full overflow-y-auto bg-slate-50 dark:bg-slate-950">
            {/* 1. Header (Sticky) */}
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-0 z-20">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Documents</h1>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                            {documents.length} Records • Compliance Status
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <div className="relative">
                            <button
                                onClick={() => setIsFilterDropdownOpen(!isFilterDropdownOpen)}
                                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${filterStatus !== 'All'
                                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                                    }`}
                            >
                                <Filter size={14} />
                                <span>{filterStatus === 'All' ? 'Filter' : filterStatus}</span>
                            </button>
                            {isFilterDropdownOpen && (
                                <div className="absolute top-full right-0 mt-2 w-40 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-xl overflow-hidden z-30">
                                    {['All', 'Valid', 'Expiring Soon', 'Expired'].map((status) => (
                                        <button
                                            key={status}
                                            onClick={() => {
                                                setFilterStatus(status);
                                                setIsFilterDropdownOpen(false);
                                            }}
                                            className={`w-full text-left px-4 py-2.5 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors ${filterStatus === status ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/10' : 'text-slate-700 dark:text-slate-300'
                                                }`}
                                        >
                                            {status}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                        <button
                            onClick={() => setIsAddModalOpen(true)}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors"
                        >
                            <Plus size={16} />
                            Add New
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto p-5 space-y-5">

                {/* 2. Compliance Status Card (Outside Main) */}
                <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-5 relative overflow-hidden">
                    {/* Decorative Background Blob - Greenish Tint */}
                    <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-500/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>

                    <div className="flex items-center justify-between relative z-10">
                        <div className="flex gap-4 items-center">
                            <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                                <Shield size={24} />
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Profile Recommended</h3>
                                <p className="text-xs text-slate-500 max-w-[250px] mt-0.5">Your profile is currently visible to riders. Keep documents up to date to avoid service interruption.</p>
                            </div>
                        </div>
                        <div className="text-right hidden sm:block">
                            <p className="text-2xl font-bold text-slate-900 dark:text-white">95%</p>
                            <p className="text-[10px] uppercase font-bold text-green-600">Compliance Score</p>
                        </div>
                    </div>
                </div>

                {/* 3. Main Encompassing Card */}
                <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-6 relative overflow-hidden">
                    {/* Decorative Background Blobs */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl -ml-16 -mb-16 pointer-events-none"></div>

                    {/* Section Header */}
                    <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100 dark:border-slate-800 relative z-10">
                        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Uploaded Documents</h2>
                        <div className="relative">
                            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search"
                                className="pl-9 pr-4 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 rounded-lg border-none focus:ring-1 focus:ring-emerald-500 w-40"
                            />
                        </div>
                    </div>

                    {/* Documents Grid/List */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative z-10">
                        {documents
                            .filter(doc => filterStatus === 'All' || doc.status === filterStatus)
                            .map((doc) => {
                                const style = getStatusStyle(doc.status);
                                const Icon = style.icon;

                                return (
                                    <div
                                        key={doc.id}
                                        onClick={() => setSelectedDoc(doc)}
                                        className="group p-4 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-100 dark:border-slate-700/50 hover:border-emerald-200 dark:hover:border-emerald-800 transition-all cursor-pointer flex items-center justify-between bg-opacity-50 dark:bg-opacity-50"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className={`w-10 h-10 rounded-lg ${style.bg} flex items-center justify-center`}>
                                                <Icon size={20} />
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 transition-colors">{doc.name}</h4>
                                                <p className="text-xs text-slate-500 font-medium mt-0.5">{doc.docNumber}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase ${style.bg}`}>{doc.status}</span>
                                            <p className="text-[10px] text-slate-400 mt-1">Exp: {doc.expiryDate}</p>
                                        </div>
                                    </div>
                                );
                            })}
                    </div>

                    {/* Pending Actions Section - "Missing Documents" Style */}
                    <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 relative z-10">
                        <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Required Actions</h2>
                        <div className="p-4 rounded-lg bg-orange-50 dark:bg-orange-900/10 border border-orange-100 dark:border-orange-900/20 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-orange-100 dark:bg-orange-900/30 text-orange-600 rounded-lg">
                                    <AlertTriangle size={16} />
                                </div>
                                <div className="text-sm">
                                    <span className="font-bold text-slate-900 dark:text-white block">Renew Pollution Certificate</span>
                                    <span className="text-slate-500 text-xs">Expired 2 months ago</span>
                                </div>
                            </div>
                            <button
                                onClick={() => {
                                    const doc = documents.find(d => d.name === 'Pollution Certificate');
                                    if (doc) setSelectedDoc(doc);
                                }}
                                className="px-3 py-1.5 bg-orange-600 text-white text-xs font-semibold rounded-lg hover:bg-orange-700 active:scale-95 transition-all"
                            >
                                Upload Now
                            </button>
                        </div>
                    </div>
                </div>

            </div>

            {/* --- Modals (Re-using logic, updated style) --- */}

            {/* Details Modal */}
            {selectedDoc && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 animate-in fade-in">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl p-6 shadow-xl border border-slate-200 dark:border-slate-800 relative overflow-hidden">
                        {/* Blob in Modal */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>

                        <div className="flex justify-between items-start mb-6 relative z-10">
                            <div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{selectedDoc.name}</h3>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className={`text-xs font-bold px-2 py-0.5 rounded ${getStatusStyle(selectedDoc.status).bg}`}>{selectedDoc.status}</span>
                                    <span className="text-xs text-slate-500">• {selectedDoc.issuingAuthority}</span>
                                </div>
                            </div>
                            <button onClick={() => setSelectedDoc(null)} className="p-2 hover:bg-slate-100 rounded-full text-slate-500 top-0">
                                <XCircle size={24} />
                            </button>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mb-6 relative z-10">
                            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                <p className="text-[10px] text-slate-500 uppercase font-bold">Document No</p>
                                <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{selectedDoc.docNumber}</p>
                            </div>
                            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                <p className="text-[10px] text-slate-500 uppercase font-bold">Expiry Date</p>
                                <p className="text-sm font-semibold text-slate-900 dark:text-white">{selectedDoc.expiryDate}</p>
                            </div>
                        </div>

                        <div className="mb-6 relative z-10">
                            <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase mb-3">Verification History</h4>
                            <div className="space-y-3 pl-2 border-l-2 border-slate-100 dark:border-slate-800">
                                {selectedDoc.verificationHistory.map((h, i) => (
                                    <div key={i} className="pl-4 relative">
                                        <div className={`absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 border-white dark:border-slate-900 ${h.status === 'success' ? 'bg-emerald-500' : 'bg-slate-400'
                                            }`}></div>
                                        <p className="text-xs font-bold text-slate-900 dark:text-white">{h.title}</p>
                                        <p className="text-[10px] text-slate-500">{h.date} • {h.description}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 relative z-10">
                            <button className="flex items-center justify-center gap-2 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 font-semibold text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">
                                <Download size={16} /> Download
                            </button>
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                className="flex items-center justify-center gap-2 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm"
                            >
                                <Upload size={16} /> Update
                            </button>
                        </div>
                        <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileChange} accept="image/*,.pdf" />
                    </div>
                </div>
            )}

            {/* Add Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 animate-in fade-in">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-2xl p-6 shadow-xl border border-slate-200 dark:border-slate-800 relative overflow-hidden">
                        {/* Blob in Modal */}
                        <div className="absolute top-0 left-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl -ml-10 -mt-10 pointer-events-none"></div>

                        <div className="flex justify-between items-center mb-6 relative z-10">
                            <h3 className="text-lg font-bold">Add Document</h3>
                            <button onClick={() => setIsAddModalOpen(false)} className="p-1 hover:bg-slate-100 rounded-full"><XCircle size={20} /></button>
                        </div>
                        <div className="space-y-4 relative z-10">
                            <div className="h-32 rounded-xl border-dashed border-2 border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex flex-col items-center justify-center cursor-pointer hover:border-emerald-500 transition-colors">
                                <Camera className="text-slate-400 mb-2" size={24} />
                                <span className="text-xs font-bold text-slate-500">Scan or Upload Image</span>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-900 dark:text-white">Document Type</label>
                                <select className="w-full mt-1 p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm">
                                    <option>Driving License</option>
                                    <option>Vehicle RC</option>
                                    <option>Insurance</option>
                                </select>
                            </div>
                            <button className="w-full py-3 bg-emerald-600 text-white rounded-lg font-bold text-sm">Submit for Verification</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

DriverDocuments.getLayout = function getLayout(page: React.ReactElement) {
    return <DriverLayout disableScroll={true}>{page}</DriverLayout>;
};

export default DriverDocuments;
