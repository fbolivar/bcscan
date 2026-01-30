'use client';

import React, { useEffect, useRef } from 'react';
import { useAlertStore, FirewallAlert } from '../store/alertStore';
import { ShieldAlert, AlertTriangle, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Random data generators
const PROVIDERS = ['FORTINET', 'PALO_ALTO', 'CISCO_ASA', 'CHECKPOINT', 'SOPHOS'];
const ACTIONS: FirewallAlert['action'][] = ['BLOCKED', 'DETECTED', 'ISOLATED'];
const LEVELS: FirewallAlert['level'][] = ['CRITICAL', 'WARNING', 'INFO'];

const ATTACK_DESCRIPTIONS = [
    'SQL Injection attempt on /api/auth',
    'Port scan from external network',
    'Brute force SSH detected',
    'Suspicious outbound C2 traffic',
    'Malware signature detected',
    'DDoS attack mitigation active',
    'Unauthorized API access attempt',
    'Privilege escalation attempt',
    'Data exfiltration detected',
    'Reverse shell connection blocked',
];

function generateRandomIP(): string {
    return `${Math.floor(Math.random() * 223) + 1}.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}`;
}

function generateRandomAlert(): FirewallAlert {
    const now = new Date();
    return {
        id: `alert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        timestamp: now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        level: LEVELS[Math.floor(Math.random() * LEVELS.length)],
        provider: PROVIDERS[Math.floor(Math.random() * PROVIDERS.length)],
        sourceIp: generateRandomIP(),
        destinationIp: `10.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}`,
        action: ACTIONS[Math.floor(Math.random() * ACTIONS.length)],
        description: ATTACK_DESCRIPTIONS[Math.floor(Math.random() * ATTACK_DESCRIPTIONS.length)],
    };
}

export function FirewallAlertStream() {
    const { alerts, addAlert } = useAlertStore();
    const initialized = useRef(false);

    useEffect(() => {
        // Initialize with 5 alerts only once
        if (!initialized.current && alerts.length === 0) {
            initialized.current = true;
            for (let i = 0; i < 5; i++) {
                setTimeout(() => addAlert(generateRandomAlert()), i * 200);
            }
        }

        // Random interval for new alerts (between 5-15 seconds)
        const scheduleNextAlert = () => {
            const delay = Math.random() * 10000 + 5000; // 5-15 seconds
            return setTimeout(() => {
                addAlert(generateRandomAlert());
                scheduleNextAlert();
            }, delay);
        };

        const timeoutId = scheduleNextAlert();
        return () => clearTimeout(timeoutId);
    }, [addAlert, alerts.length]);

    return (
        <div className="flex flex-col h-full bg-transparent overflow-hidden">
            <div className="bg-white/5 border-b border-white/10 p-2 flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                    <Activity className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                    <span className="text-[9px] font-mono font-black text-white tracking-widest uppercase">
                        Real-Time Monitor
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-[8px] font-mono text-green-400 uppercase">LIVE</span>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto pr-1 space-y-2 custom-scrollbar">
                <AnimatePresence initial={false} mode="popLayout">
                    {alerts.map((alert) => (
                        <motion.div
                            key={alert.id}
                            initial={{ opacity: 0, x: -20, height: 0 }}
                            animate={{ opacity: 1, x: 0, height: 'auto' }}
                            exit={{ opacity: 0, x: 20, height: 0 }}
                            transition={{ duration: 0.3, ease: 'easeOut' }}
                            className="group"
                        >
                            <AlertItem alert={alert} />
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );
}

function AlertItem({ alert }: { alert: FirewallAlert }) {
    const levelColors: Record<FirewallAlert['level'], string> = {
        CRITICAL: 'text-rose-500 border-rose-500/30 bg-rose-500/5',
        WARNING: 'text-amber-500 border-amber-500/30 bg-amber-500/5',
        INFO: 'text-cyan-500 border-cyan-500/30 bg-cyan-500/5',
    };

    return (
        <div className={`p-2.5 border rounded relative overflow-hidden group transition-all duration-300 ${levelColors[alert.level]}`}>
            <div className="flex items-start gap-3 relative z-10">
                <div className="mt-0.5">
                    {alert.level === 'CRITICAL' ? (
                        <ShieldAlert className="w-3.5 h-3.5 animate-pulse" />
                    ) : (
                        <AlertTriangle className="w-3.5 h-3.5" />
                    )}
                </div>

                <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                        <span className="text-[9px] font-mono font-black uppercase tracking-tighter truncate">
                            {alert.provider} | {alert.action}
                        </span>
                        <span className="text-[8px] font-mono opacity-50 whitespace-nowrap">{alert.timestamp}</span>
                    </div>

                    <p className="text-[11px] font-bold leading-tight mt-0.5 text-white/90 truncate">
                        {alert.description}
                    </p>

                    <div className="flex items-center gap-2 mt-1 font-mono text-[9px] font-black">
                        <span className="bg-black/40 px-1 rounded text-white border border-white/5">SRC: {alert.sourceIp}</span>
                        <span className="bg-black/40 px-1 rounded text-white border border-white/5">DST: {alert.destinationIp}</span>
                    </div>
                </div>
            </div>
            {/* Tactical Corners */}
            <div className="absolute top-0 right-0 w-1 h-1 border-t border-r border-current opacity-30" />
            <div className="absolute bottom-0 left-0 w-1 h-1 border-b border-l border-current opacity-30" />
        </div>
    );
}
