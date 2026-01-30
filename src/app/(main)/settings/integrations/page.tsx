'use client';

import React from 'react';
import { IntegrationsPanel } from '@/features/integrations/components/IntegrationsPanel';

export default function IntegrationsPage() {
    return (
        <div className="p-8 space-y-8">
            <header>
                <h1 className="text-3xl font-bold tracking-tighter text-white">INTEGRATIONS HUB</h1>
                <p className="text-xs font-mono text-slate-500 uppercase">Connect ChatOps, Ticketing, and Notification Channels</p>
            </header>
            <IntegrationsPanel />
        </div>
    );
}
