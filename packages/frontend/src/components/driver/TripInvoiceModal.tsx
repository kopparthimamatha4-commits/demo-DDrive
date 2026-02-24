
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, X, Download, FileText, Share2 } from 'lucide-react';

interface TripInvoiceModalProps {
    isOpen: boolean;
    onClose: () => void;
    tripId: string;
    onDownload: () => void;
}

export const TripInvoiceModal: React.FC<TripInvoiceModalProps> = ({
    isOpen,
    onClose,
    tripId,
    onDownload
}) => {
    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-slate-900/40"
                    />

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="relative bg-white dark:bg-slate-900 rounded-[32px] shadow-2xl border border-slate-100 dark:border-slate-800 p-8 w-full max-w-sm mx-auto overflow-hidden text-center"
                    >
                        {/* Background Decoration */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>

                        {/* Success Icon */}
                        <div className="w-20 h-20 rounded-full bg-[#e6f4f1] flex items-center justify-center mx-auto mb-6 relative">
                            <CheckCircle2 size={42} className="text-[#005f4e]" strokeWidth={2.5} />
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ delay: 0.2, type: 'spring' }}
                                className="absolute -right-1 -bottom-1 w-8 h-8 rounded-full bg-white dark:bg-slate-800 shadow-sm border border-slate-50 flex items-center justify-center"
                            >
                                <span className="text-[10px] font-black text-[#005f4e]">PDF</span>
                            </motion.div>
                        </div>

                        <h2 className="text-2xl font-black text-slate-800 dark:text-white mb-2 tracking-tight">Invoice Ready!</h2>
                        <p className="text-sm font-bold text-slate-400 mb-8 leading-relaxed px-4">
                            Your receipt for <span className="text-slate-600 dark:text-slate-200">{tripId}</span> has been generated and is ready for download.
                        </p>

                        {/* Invoice Preview Card */}
                        <div className="bg-[#f8fafb] dark:bg-slate-800/50 rounded-2xl p-4 mb-8 border border-slate-50 dark:border-slate-700/50 flex items-center gap-4 text-left">
                            <div className="w-12 h-14 bg-white dark:bg-slate-700 rounded-lg shadow-sm border border-slate-100 flex items-center justify-center text-slate-400">
                                <FileText size={20} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Filename</p>
                                <p className="text-xs font-bold text-slate-800 dark:text-white truncate max-w-[180px]">invoice_{tripId.toLowerCase()}.pdf</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3">
                            <button
                                onClick={onDownload}
                                className="h-14 w-full rounded-2xl bg-[#005f4e] hover:bg-[#004d3f] text-white font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3 shadow-lg shadow-emerald-900/20 transition-all active:scale-95"
                            >
                                <Download size={18} strokeWidth={2.5} /> Download PDF
                            </button>
                            <button
                                onClick={onClose}
                                className="h-14 w-full rounded-2xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 font-black text-sm uppercase tracking-widest transition-all"
                            >
                                Close
                            </button>
                        </div>

                        {/* Share Links */}
                        <button className="mt-6 flex items-center gap-2 text-[10px] font-black text-slate-300 hover:text-[#005f4e] uppercase tracking-widest mx-auto transition-colors">
                            <Share2 size={12} /> Share Receipt
                        </button>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
