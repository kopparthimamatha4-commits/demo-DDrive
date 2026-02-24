
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { DriverLayout } from '@/components/driver/layout/DriverLayout';
import {
    ArrowLeft, MapPin, Calendar, Clock, Star, User, Phone,
    Download, Printer, FileText, CheckCircle2, ChevronLeft
} from 'lucide-react';
import { api } from '@/services/api';
import { motion } from 'framer-motion';

interface InvoiceDetail {
    id: string;
    date: string;
    invoiceNumber: string;
    pickup: string;
    dropoff: string;
    distance: string;
    duration: string;
    paymentStatus: 'PAID' | 'PENDING';
    paymentMethod: string;
    breakdown: {
        distanceCharge: number;
        timeCharge: number;
        serviceFee: number;
        subtotal: number;
        tax: number;
        total: number;
    };
}

export default function InvoicePage() {
    const router = useRouter();
    const { id } = router.query;
    const [invoice, setInvoice] = useState<InvoiceDetail | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (id) {
            fetchInvoiceDetail(id as string);
        }
    }, [id]);

    const fetchInvoiceDetail = async (tripId: string) => {
        try {
            // Placeholder for real API call
            // const data = await api.get(`/invoices/${tripId}`);
            setInvoice(getDummyInvoice(tripId));
        } catch (error) {
            console.error('Failed to fetch invoice:', error);
            setInvoice(getDummyInvoice(tripId));
        } finally {
            setLoading(false);
        }
    };

    const getDummyInvoice = (tripId: string): InvoiceDetail => ({
        id: tripId,
        date: '29 January 2026',
        invoiceNumber: 'INV-95240600',
        pickup: 'Hitech City, Hyderabad',
        dropoff: 'Jubilee Hills, Hyderabad',
        distance: '8.5 km',
        duration: '25 min',
        paymentStatus: 'PAID',
        paymentMethod: 'Via Cash',
        breakdown: {
            distanceCharge: 170.00,
            timeCharge: 44.00,
            serviceFee: 21.00,
            subtotal: 285.00,
            tax: 14.25,
            total: 299.25
        }
    });

    if (loading) {
        return (
            <div className="h-full flex items-center justify-center bg-white dark:bg-slate-950">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-emerald-100 dark:border-emerald-900/30 border-t-[#005f4e] rounded-full animate-spin mx-auto mb-6"></div>
                    <p className="text-slate-600 dark:text-slate-400 font-bold uppercase tracking-widest text-xs">Generating Invoice...</p>
                </div>
            </div>
        );
    }

    if (!invoice) return null;

    return (
        <div className="h-full overflow-y-auto bg-[#f8fafb] dark:bg-slate-950">
            {/* Action Bar */}
            <div className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 border-b border-slate-100 dark:border-slate-800 p-6">
                <div className="max-w-4xl mx-auto flex items-center justify-between">
                    <button
                        onClick={() => router.push('/driver/trips')}
                        className="flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all group"
                    >
                        <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                        <span className="font-bold text-sm tracking-tight">Back</span>
                    </button>

                    <div className="flex items-center gap-4">
                        <button className="h-11 px-6 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold text-xs flex items-center gap-2 hover:bg-slate-50 transition-all">
                            <Printer size={16} /> Print
                        </button>
                        <button className="h-11 px-6 rounded-xl bg-[#005f4e] hover:bg-[#004d3f] text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-emerald-900/10 active:scale-95 transition-all">
                            <Download size={16} /> Download PDF
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-4xl mx-auto p-8 pb-20">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white dark:bg-slate-900 rounded-[32px] shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-800 overflow-hidden"
                >
                    {/* Invoice Top Banner */}
                    <div className="h-3 bg-[#005f4e]"></div>

                    <div className="p-12">
                        {/* Header Section */}
                        <div className="flex flex-col md:flex-row justify-between items-start gap-12 mb-16">
                            <div className="flex items-start gap-6">
                                <div className="w-16 h-16 rounded-2xl bg-[#e6f4f1] flex items-center justify-center text-[#005f4e]">
                                    <FileText size={32} />
                                </div>
                                <div className="space-y-2">
                                    <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight uppercase">Invoice</h1>
                                    <div className="text-slate-400 text-sm font-bold">
                                        <p>Ride-hailing Service Inc.</p>
                                        <p>VAT: 123-456-789</p>
                                    </div>
                                </div>
                            </div>
                            <div className="text-left md:text-right space-y-4">
                                <div>
                                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">Invoice Number</p>
                                    <p className="text-lg font-black text-slate-800 dark:text-white">{invoice.invoiceNumber}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">Date</p>
                                    <p className="text-lg font-black text-slate-800 dark:text-white">{invoice.date}</p>
                                </div>
                            </div>
                        </div>

                        {/* Trip & Payment Info */}
                        <div className="grid md:grid-cols-2 gap-16 mb-20">
                            <div className="space-y-8">
                                <h3 className="text-[10px] font-black text-slate-300 uppercase tracking-widest border-b border-slate-50 dark:border-slate-800 pb-4">Trip Details</h3>
                                <div className="space-y-8 relative pl-6">
                                    <div className="absolute left-[7px] top-2 bottom-2 w-[2px] bg-slate-50 dark:bg-slate-800"></div>
                                    <div className="relative">
                                        <div className="absolute -left-[23px] top-1.5 w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,0.1)]"></div>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Pickup</p>
                                        <p className="text-base font-bold text-slate-800 dark:text-white">{invoice.pickup}</p>
                                    </div>
                                    <div className="relative">
                                        <div className="absolute -left-[23px] top-1.5 w-2 h-2 rounded-full bg-slate-400"></div>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Drop-off</p>
                                        <p className="text-base font-bold text-slate-800 dark:text-white">{invoice.dropoff}</p>
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-8">
                                <h3 className="text-[10px] font-black text-slate-300 uppercase tracking-widest border-b border-slate-50 dark:border-slate-800 pb-4">Payment Status</h3>
                                <div className="space-y-2">
                                    <div className="flex items-center gap-3 text-emerald-500">
                                        <CheckCircle2 size={24} fill="currentColor" className="text-emerald-50" />
                                        <span className="text-2xl font-black tracking-tight">{invoice.paymentStatus}</span>
                                    </div>
                                    <p className="text-sm font-bold text-slate-400">{invoice.paymentMethod}</p>
                                </div>
                            </div>
                        </div>

                        {/* Financial Breakdown */}
                        <div className="space-y-8 mb-16">
                            <div className="grid grid-cols-1 gap-6">
                                <div className="flex justify-between items-center py-4 border-b border-slate-50 dark:border-slate-800">
                                    <span className="text-sm font-bold text-slate-600 dark:text-slate-400">Distance Charge ({invoice.distance})</span>
                                    <span className="font-bold text-slate-800 dark:text-white">₹{invoice.breakdown.distanceCharge.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between items-center py-4 border-b border-slate-50 dark:border-slate-800">
                                    <span className="text-sm font-bold text-slate-600 dark:text-slate-400">Time Charge ({invoice.duration})</span>
                                    <span className="font-bold text-slate-800 dark:text-white">₹{invoice.breakdown.timeCharge.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between items-center py-4 border-b border-slate-50 dark:border-slate-800">
                                    <span className="text-sm font-bold text-slate-600 dark:text-slate-400">Service Fee</span>
                                    <span className="font-bold text-slate-800 dark:text-white">₹{invoice.breakdown.serviceFee.toFixed(2)}</span>
                                </div>
                            </div>

                            <div className="space-y-4 pt-10">
                                <div className="flex justify-between items-center text-sm">
                                    <span className="font-bold text-slate-400 uppercase">Subtotal</span>
                                    <span className="font-bold text-slate-800 dark:text-white tracking-tighter">₹{invoice.breakdown.subtotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between items-center text-sm">
                                    <span className="font-bold text-slate-400 uppercase">Tax (5%)</span>
                                    <span className="font-bold text-slate-800 dark:text-white tracking-tighter">₹{invoice.breakdown.tax.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between items-center pt-8 border-t-2 border-slate-50 dark:border-slate-800">
                                    <span className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">Total Amount</span>
                                    <span className="text-3xl font-black text-[#005f4e] dark:text-emerald-400">₹{invoice.breakdown.total.toFixed(2)}</span>
                                </div>
                            </div>
                        </div>

                        {/* Footer Notification */}
                        <div className="text-center pt-20 space-y-4">
                            <p className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-wider leading-relaxed">Thank you for riding with us!</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[1px]">For any questions regarding this invoice, please contact support@example.com</p>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}

InvoicePage.getLayout = function getLayout(page: React.ReactElement) {
    return <DriverLayout>{page}</DriverLayout>;
};
