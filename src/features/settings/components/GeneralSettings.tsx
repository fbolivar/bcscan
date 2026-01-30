'use client';

import React, { useState } from 'react';
import { GlassCard } from '@/shared/components/cyberpunk/GlassCard';
import { Globe, Bell, Smartphone, Moon } from 'lucide-react';

export function GeneralSettings() {
    const [settings, setSettings] = useState({
        notifications: true,
        darkMode: true,
        autoScan: false,
        publicDashboard: false
    });

    const toggle = (key: keyof typeof settings) => {
        setSettings(prev => ({ ...prev, [key]: !prev[key] }));
    };

    return (
        <GlassCard title="SYSTEM PREFERENCES" glowColor="blue">
            <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-slate-900/30 border border-white/5 rounded-lg">
                    <div className="flex items-center gap-3">
                        <Bell className="w-5 h-5 text-slate-400" />
                        <div>
                            <div className="text-sm font-bold text-white">Push Notifications</div>
                            <div className="text-[10px] text-slate-500">Receive alerts in browser</div>
                        </div>
                    </div>
                    <Toggle checked={settings.notifications} onChange={() => toggle('notifications')} />
                </div>

                <div className="flex items-center justify-between p-3 bg-slate-900/30 border border-white/5 rounded-lg">
                    <div className="flex items-center gap-3">
                        <Moon className="w-5 h-5 text-slate-400" />
                        <div>
                            <div className="text-sm font-bold text-white">Cyberpunk Mode</div>
                            <div className="text-[10px] text-slate-500">Always dark theme</div>
                        </div>
                    </div>
                    <Toggle checked={settings.darkMode} onChange={() => toggle('darkMode')} />
                </div>

                <div className="flex items-center justify-between p-3 bg-slate-900/30 border border-white/5 rounded-lg">
                    <div className="flex items-center gap-3">
                        <Globe className="w-5 h-5 text-slate-400" />
                        <div>
                            <div className="text-sm font-bold text-white">Public Status Page</div>
                            <div className="text-[10px] text-slate-500">Make uptime publicly visible</div>
                        </div>
                    </div>
                    <Toggle checked={settings.publicDashboard} onChange={() => toggle('publicDashboard')} />
                </div>
            </div>
        </GlassCard>
    );
}

function Toggle({ checked, onChange }: { checked: boolean, onChange: () => void }) {
    return (
        <button
            onClick={onChange}
            className={`w-10 h-5 rounded-full relative transition-colors ${checked ? 'bg-cyan-600' : 'bg-slate-700'}`}
        >
            <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${checked ? 'left-6' : 'left-1'}`} />
        </button>
    );
}
