'use client';

import React from 'react';
import { useWidgetStore } from '../store/widgetStore';
import { X, Plus, ShieldCheck, Activity, BarChart3, ListTree, Database } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
    isOpen: boolean;
    onClose: () => void;
}

const AVAILABLE_WIDGETS = [
    { type: 'score', name: 'Security Score', icon: ShieldCheck, description: 'Global security posture index' },
    { type: 'risk_trend', name: 'Risk Trend', icon: Activity, description: '30-day chronological risk analysis' },
    { type: 'severity', name: 'Vulnerability Mix', icon: BarChart3, description: 'Assets categorized by severity level' },
    { type: 'alerts', name: 'Network Alerts', icon: ShieldCheck, description: 'Real-time firewall intrusion stream' },
    { type: 'vulnerable_assets', name: 'Top Assets', icon: ListTree, description: 'Most critical targets list' },
    { type: 'intel', name: 'Threat Intel', icon: Database, description: 'Global IOC and indicator database' },
];

export function AddWidgetModal({ isOpen, onClose }: Props) {
    const { addWidget } = useWidgetStore();

    const handleAdd = (type: any) => {
        addWidget(type);
        onClose();
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
                    />

                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="relative w-full max-w-2xl bg-[#0f172a] border border-slate-800 shadow-2xl rounded"
                    >
                        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-black/40">
                            <h2 className="text-sm font-mono font-bold text-white uppercase tracking-widest">
                                WIDGET_LIBRARY_DEPLOYMENT
                            </h2>
                            <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-6 grid grid-cols-2 gap-4">
                            {AVAILABLE_WIDGETS.map((w) => (
                                <button
                                    key={w.type}
                                    onClick={() => handleAdd(w.type)}
                                    className="flex items-start gap-4 p-4 rounded bg-slate-900 border border-slate-800 hover:border-rose-500/50 hover:bg-slate-800 transition-all text-left group"
                                >
                                    <div className="p-3 rounded bg-slate-950 border border-slate-700 group-hover:border-rose-500/30">
                                        <w.icon className="w-5 h-5 text-rose-400" />
                                    </div>
                                    <div>
                                        <div className="text-[11px] font-mono font-bold text-white uppercase mb-1">
                                            {w.name}
                                        </div>
                                        <div className="text-[10px] text-slate-500 font-medium">
                                            {w.description}
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
