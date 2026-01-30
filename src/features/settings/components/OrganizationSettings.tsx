'use client';

import React, { useState } from 'react';
import { GlassCard } from '@/shared/components/cyberpunk/GlassCard';
import { Building2, Save, CreditCard } from 'lucide-react';

export function OrganizationSettings() {
    const [orgName, setOrgName] = useState('BC FABRIC SAS'); // Mock for MVP
    const [saving, setSaving] = useState(false);

    const handleSave = () => {
        setSaving(true);
        setTimeout(() => setSaving(false), 1000);
    };

    return (
        <GlassCard title="ORGANIZATION PROFILE" glowColor="cyan">
            <div className="space-y-6">
                <div className="space-y-2">
                    <label className="text-[10px] uppercase font-bold text-slate-500">Organization Name</label>
                    <input
                        type="text"
                        value={orgName}
                        onChange={(e) => setOrgName(e.target.value)}
                        className="w-full bg-slate-900 border border-white/10 rounded px-3 py-2 text-white text-sm focus:border-cyan-500/50 outline-none"
                    />
                </div>

                <div className="p-4 bg-slate-900/50 rounded-lg border border-white/5 space-y-3">
                    <div className="flex items-center gap-3 mb-2">
                        <CreditCard className="w-5 h-5 text-magenta-400" />
                        <h3 className="text-sm font-bold text-white">Current Plan: ENTERPRISE</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-xs">
                        <div className="p-2 bg-slate-950 rounded border border-white/5">
                            <div className="text-slate-500 mb-1">Assets Monitor</div>
                            <div className="text-cyan-400 font-bold">124 / 500</div>
                        </div>
                        <div className="p-2 bg-slate-950 rounded border border-white/5">
                            <div className="text-slate-500 mb-1">Team Members</div>
                            <div className="text-cyan-400 font-bold">8 / 20</div>
                        </div>
                    </div>
                </div>

                <button
                    onClick={handleSave}
                    className="w-full py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-lg text-xs transition-all flex items-center justify-center gap-2"
                >
                    {saving ? 'SAVING...' : <><Save className="w-4 h-4" /> SAVE CHANGES</>}
                </button>
            </div>
        </GlassCard>
    );
}
