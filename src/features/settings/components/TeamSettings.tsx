'use client';

import React from 'react';
import { GlassCard } from '@/shared/components/cyberpunk/GlassCard';
import { UserPlus, Mail, Shield, Smartphone } from 'lucide-react';

const MOCK_USERS = [
    { id: 1, name: 'Fernando Bolivar', email: 'admin@bcfabric.com', role: 'Owner', status: 'Active' },
    { id: 2, name: 'Sentinel AI', email: 'ai@bcfabric.com', role: 'Bot', status: 'Active' },
    { id: 3, name: 'Dev Ops', email: 'dev@bcfabric.com', role: 'Admin', status: 'Pending' },
];

export function TeamSettings() {
    return (
        <GlassCard title="TEAM MANAGEMENT" glowColor="purple">
            <div className="space-y-4">
                <div className="flex justify-between items-center mb-4">
                    <p className="text-xs text-slate-500">Manage access and permissions.</p>
                    <button className="px-3 py-1.5 bg-purple-500/20 text-purple-400 border border-purple-500/30 rounded text-xs font-bold hover:bg-purple-500 hover:text-white transition-all flex items-center gap-2">
                        <UserPlus className="w-3 h-3" /> INVITE
                    </button>
                </div>

                <div className="space-y-2">
                    {MOCK_USERS.map((user) => (
                        <div key={user.id} className="flex items-center justify-between p-3 bg-slate-900/40 border border-white/5 rounded-lg group hover:border-purple-500/30 transition-all">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-700 to-slate-900 flex items-center justify-center text-xs font-bold text-white">
                                    {user.name.charAt(0)}
                                </div>
                                <div>
                                    <div className="text-sm font-bold text-white">{user.name}</div>
                                    <div className="text-[10px] text-slate-500 flex items-center gap-1">
                                        <Mail className="w-3 h-3" /> {user.email}
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${user.status === 'Active' ? 'bg-green-500/10 text-green-400' : 'bg-amber-500/10 text-amber-400'}`}>
                                    {user.status}
                                </span>
                                <span className="text-xs text-slate-400 font-mono flex items-center gap-1">
                                    <Shield className="w-3 h-3" /> {user.role}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </GlassCard>
    );
}
