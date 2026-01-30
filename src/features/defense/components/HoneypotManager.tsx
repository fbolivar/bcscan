'use client';

import React, { useState } from 'react';
import { GlassCard } from '@/shared/components/cyberpunk/GlassCard';
import { supabase } from '@/shared/lib/supabase';
import { ShieldAlert, Download, Copy, RefreshCw, Smartphone, Monitor } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '@/features/auth/store/authStore';

interface Honeypot {
    id: string;
    name: string;
    type: 'file' | 'token' | 'service';
    location: string;
    status: 'active' | 'compromised' | 'inactive';
    triggered_count: number;
    last_triggered_at: string | null;
    token_hash?: string; // Added token_hash to interface
}

export function HoneypotManager() {
    const [honeypots, setHoneypots] = useState<Honeypot[]>([]);
    const [loading, setLoading] = useState(true);
    const { organizationId } = useAuthStore(); // Added organizationId from auth store

    React.useEffect(() => {
        fetchHoneypots();
    }, [organizationId]); // Added organizationId to dependency array

    const fetchHoneypots = async () => {
        if (!organizationId) return; // Added check for organizationId
        const { data } = await supabase.from('honeypots').select('*').eq('organization_id', organizationId).order('created_at', { ascending: false }); // Added organization_id filter
        if (data) setHoneypots(data as any);
        setLoading(false);
    };

    const createHoneypot = async (type: 'file' | 'token') => {
        if (!organizationId) return; // Added check for organizationId

        const name = type === 'file' ? 'Confidential-Salaries-2025.xlsx' : 'AWS-Admin-Key';
        const location = type === 'file' ? 'File Server (Public)' : 'CI/CD Pipeline';

        const { error } = await supabase.from('honeypots').insert({
            organization_id: organizationId, // Added organization_id
            name,
            type,
            location,
            token_hash: crypto.randomUUID(), // Simplified for demo
            status: 'active'
        });

        if (!error) fetchHoneypots();
    };

    const simulateTrigger = async (token: string) => {
        const { data, error } = await supabase.rpc('trigger_honeypot', {
            token_val: token,
            source_ip: '192.168.1.105'
        });
        if (!error) {
            fetchHoneypots();
            alert('🚨 HONEYPOT TRIGGERED! Incident report created.');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <ShieldAlert className="w-6 h-6 text-orange-400" />
                        Deception Technology
                    </h2>
                    <p className="text-slate-400 text-sm">Deploy honeypots and canary tokens to detect intruders.</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => createHoneypot('file')}
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-400 rounded-lg text-sm font-medium transition-colors border border-cyan-500/20 flex items-center gap-2"
                    >
                        <Download className="w-4 h-4" />
                        New Fake File
                    </button>
                    <button
                        onClick={() => createHoneypot('token')}
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-purple-400 rounded-lg text-sm font-medium transition-colors border border-purple-500/20 flex items-center gap-2"
                    >
                        <Copy className="w-4 h-4" />
                        New Canary Token
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence>
                    {honeypots.map((hp) => (
                        <motion.div
                            key={hp.id}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                        >
                            <GlassCard className={hp.status === 'compromised' ? 'border-red-500/50 bg-red-500/5' : ''}>
                                <div className="flex justify-between items-start mb-4">
                                    <div className="p-2 rounded-lg bg-white/5">
                                        {hp.type === 'file' ? <Download className="w-5 h-5 text-blue-400" /> : <Smartphone className="w-5 h-5 text-purple-400" />}
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => simulateTrigger(hp.token_hash as unknown as string)}
                                            className="px-2 py-1 rounded border border-red-500/30 text-[10px] text-red-400 hover:bg-red-500/10"
                                            title="Simulate Attack"
                                        >
                                            TEST
                                        </button>
                                        <span className={`px-2 py-1 rounded text-xs font-bold ${hp.status === 'compromised' ? 'bg-red-500/20 text-red-400 animate-pulse' :
                                            hp.status === 'active' ? 'bg-green-500/20 text-green-400' : 'bg-slate-500/20 text-slate-400'
                                            }`}>
                                            {hp.status.toUpperCase()}
                                        </span>
                                    </div>
                                </div>

                                <h3 className="text-white font-medium truncate" title={hp.name}>{hp.name}</h3>
                                <p className="text-slate-400 text-xs mt-1 mb-4">{hp.location}</p>

                                <div className="space-y-2 text-sm bg-black/20 p-2 rounded">
                                    <div className="flex justify-between text-slate-500 text-[10px]">
                                        <span>TOKEN</span>
                                        <span className="font-mono text-slate-300 truncate w-24">{(hp as any).token_hash?.substring(0, 8)}...</span>
                                    </div>
                                    <div className="flex justify-between text-slate-500">
                                        <span>Triggers</span>
                                        <span className={hp.triggered_count > 0 ? "text-red-400 font-bold" : "text-white"}>{hp.triggered_count}</span>
                                    </div>
                                    {hp.last_triggered_at && (
                                        <div className="flex justify-between text-slate-500 text-xs">
                                            <span>Last Event</span>
                                            <span className="text-red-300">{new Date(hp.last_triggered_at).toLocaleString()}</span>
                                        </div>
                                    )}
                                </div>
                            </GlassCard>
                        </motion.div>
                    ))}
                </AnimatePresence>

                {honeypots.length === 0 && !loading && (
                    <div className="col-span-full py-12 text-center text-slate-500">
                        <Monitor className="w-12 h-12 mx-auto mb-3 opacity-20" />
                        <p>No active deception assets deployed.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
