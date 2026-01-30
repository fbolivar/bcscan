import { create } from 'zustand';

export interface FirewallAlert {
    id: string;
    timestamp: string;
    level: 'CRITICAL' | 'WARNING' | 'INFO';
    provider: string;
    sourceIp: string;
    destinationIp: string;
    action: 'BLOCKED' | 'DETECTED' | 'ISOLATED';
    description: string;
}

interface AlertStore {
    alerts: FirewallAlert[];
    addAlert: (alert: FirewallAlert) => void;
    clearAlerts: () => void;
}

export const useAlertStore = create<AlertStore>((set) => ({
    alerts: [],
    addAlert: (alert) => set((state) => ({
        alerts: [alert, ...state.alerts].slice(0, 5) // Keep last 5 alerts
    })),
    clearAlerts: () => set({ alerts: [] }),
}));
