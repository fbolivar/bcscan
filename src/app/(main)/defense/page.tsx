'use client';

import React from 'react';
import { HoneypotManager } from '@/features/defense/components/HoneypotManager';

export default function DefensePage() {
    return (
        <div className="p-8 space-y-8">
            <header>
                <h1 className="text-3xl font-bold tracking-tighter text-white">ACTIVE DEFENSE GRID</h1>
                <p className="text-xs font-mono text-slate-500 uppercase">Deception Technology / Honeypots / Canary Tokens</p>
            </header>
            <HoneypotManager />
        </div>
    );
}
