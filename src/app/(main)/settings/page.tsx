'use client';

import React from 'react';
import Link from 'next/link';
import { OrganizationSettings } from '@/features/settings/components/OrganizationSettings';
import { TeamSettings } from '@/features/settings/components/TeamSettings';
import { GeneralSettings } from '@/features/settings/components/GeneralSettings';
import { Webhook, ChevronRight } from 'lucide-react';

export default function SettingsPage() {
    return (
        <div className="p-8 space-y-8 pb-20">
            <header>
                <h1 className="text-3xl font-bold tracking-tighter text-white">SYSTEM CONTROL</h1>
                <p className="text-xs font-mono text-slate-500 uppercase">Organization / Team / Preferences</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Column 1: Core Org Info */}
                <div className="space-y-6">
                    <OrganizationSettings />

                    {/* Link to Integrations */}
                    <Link href="/settings/integrations" className="block group">
                        <div className="p-6 rounded-xl border border-white/10 bg-gradient-to-r from-slate-900 to-slate-900/50 hover:border-cyan-500/30 transition-all flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="p-3 rounded-lg bg-cyan-500/10 text-cyan-400">
                                    <Webhook className="w-6 h-6" />
                                </div>
                                <div>
                                    <div className="text-lg font-bold text-white group-hover:text-cyan-400 transition-colors">Integrations Hub</div>
                                    <div className="text-xs text-slate-500 mt-1">Configure Webhooks, Slack, WhatsApp & Google Chat</div>
                                </div>
                            </div>
                            <ChevronRight className="w-5 h-5 text-slate-600 group-hover:text-cyan-400 transition-colors" />
                        </div>
                    </Link>

                    <GeneralSettings />
                </div>

                {/* Column 2: Team */}
                <div className="space-y-6">
                    <TeamSettings />
                </div>
            </div>
        </div>
    );
}
