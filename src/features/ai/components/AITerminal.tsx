'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, Cpu, Activity, ShieldCheck, AlertCircle } from 'lucide-react';

interface Props {
    title: string;
    content: string;
    sql?: string;
    type: 'search' | 'action' | 'analysis';
}

export function AITerminal({ title, content, sql, type }: Props) {
    const [displayedText, setDisplayedText] = useState('');
    const [index, setIndex] = useState(0);

    useEffect(() => {
        if (index < content.length) {
            const timeout = setTimeout(() => {
                setDisplayedText(prev => prev + content[index]);
                setIndex(index + 1);
            }, 15);
            return () => clearTimeout(timeout);
        }
    }, [index, content]);

    return (
        <div className="bg-black/80 border border-cyan-500/30 rounded-xl overflow-hidden font-mono text-xs shadow-[0_0_30px_rgba(6,182,212,0.1)]">
            <div className="bg-cyan-950/20 border-b border-cyan-500/20 px-4 py-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Terminal className="w-3 h-3 text-cyan-400" />
                    <span className="text-cyan-400 font-bold uppercase tracking-wider">{title}</span>
                </div>
                <div className="flex gap-1">
                    <div className="w-2 h-2 rounded-full bg-slate-800" />
                    <div className="w-2 h-2 rounded-full bg-slate-800" />
                    <div className="w-2 h-2 rounded-full bg-cyan-500/50" />
                </div>
            </div>

            <div className="p-5 space-y-4 max-h-[400px] overflow-y-auto custom-scrollbar">
                <div className="flex gap-3">
                    <div className="w-1.5 h-4 bg-cyan-500/50 animate-pulse mt-1" />
                    <div className="flex-1 text-slate-300 leading-relaxed whitespace-pre-wrap">
                        {displayedText}
                        {index < content.length && <span className="animate-pulse">_</span>}
                    </div>
                </div>

                {index >= content.length && sql && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-4 p-4 bg-slate-900/50 border border-white/5 rounded-lg"
                    >
                        <div className="flex items-center gap-2 mb-2 text-slate-500">
                            <Cpu className="w-3 h-3" />
                            <span className="text-[10px] uppercase font-bold">SQL_ENGINE_OUTPUT</span>
                        </div>
                        <code className="text-cyan-500 block overflow-x-auto p-2 bg-black/40 rounded border border-white/5">
                            {sql}
                        </code>
                    </motion.div>
                )}

                {index >= content.length && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex items-center gap-4 mt-6 pt-4 border-t border-white/5"
                    >
                        <div className="flex items-center gap-2 text-lime-500">
                            <ShieldCheck className="w-4 h-4" />
                            <span className="text-[10px] uppercase font-bold">DATA_INTEGRITY_VERIFIED</span>
                        </div>
                        <div className="flex items-center gap-2 text-cyan-500 animate-pulse">
                            <Activity className="w-4 h-4" />
                            <span className="text-[10px] uppercase font-bold">MONITORING_ACTIVE</span>
                        </div>
                    </motion.div>
                )}
            </div>
        </div>
    );
}
