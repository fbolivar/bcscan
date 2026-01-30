import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type WidgetType = 'score' | 'severity' | 'vulnerable_assets' | 'risk_trend' | 'compliance' | 'threats' | 'alerts' | 'intel';

export interface WidgetInstance {
    id: string;
    type: WidgetType;
    x: number;
    y: number;
    w: number;
    h: number;
}

interface WidgetStore {
    widgets: WidgetInstance[];
    isEditMode: boolean;
    setEditMode: (mode: boolean) => void;
    updateWidgetPosition: (id: string, x: number, y: number) => void;
    updateWidgetSize: (id: string, width: number, height: number) => void;
    addWidget: (type: WidgetType, x?: number, y?: number) => void;
    removeWidget: (id: string) => void;
    resetLayout: () => void;
}

const SNAP_GRID = 10; // Finer precision for pro layout

const DEFAULT_WIDGETS: WidgetInstance[] = [
    // Row 1: Core Metrics (full width ~850px total)
    { id: 'w-score', type: 'score', x: 0, y: 0, w: 420, h: 220 },
    { id: 'w-risk_trend', type: 'risk_trend', x: 440, y: 0, w: 500, h: 340 },

    // Row 2: Security Data  
    { id: 'w-severity', type: 'severity', x: 0, y: 240, w: 420, h: 400 },
    { id: 'w-vulnerable_assets', type: 'vulnerable_assets', x: 440, y: 360, w: 240, h: 340 },
    { id: 'w-alerts', type: 'alerts', x: 700, y: 360, w: 240, h: 340 },

    // Row 3: Bottom widgets (below severity)
    { id: 'w-compliance', type: 'compliance', x: 0, y: 660, w: 420, h: 240 },
    { id: 'w-intel', type: 'intel', x: 440, y: 720, w: 500, h: 220 },
];

export const useWidgetStore = create<WidgetStore>()(
    persist(
        (set) => ({
            widgets: DEFAULT_WIDGETS,
            isEditMode: false,
            setEditMode: (mode) => set({ isEditMode: mode }),
            updateWidgetPosition: (id, x, y) => set((state) => ({
                widgets: state.widgets.map(widget => widget.id === id ? {
                    ...widget,
                    x: Math.round(x / SNAP_GRID) * SNAP_GRID,
                    y: Math.round(y / SNAP_GRID) * SNAP_GRID
                } : widget)
            })),
            updateWidgetSize: (id, width, height) => set((state) => ({
                widgets: state.widgets.map(widget => widget.id === id ? {
                    ...widget,
                    w: Math.round(width / SNAP_GRID) * SNAP_GRID,
                    h: Math.round(height / SNAP_GRID) * SNAP_GRID
                } : widget)
            })),
            addWidget: (type, x = 100, y = 100) => set((state) => ({
                widgets: [...state.widgets, {
                    id: `w-${type}-${Date.now()}`,
                    type,
                    x,
                    y,
                    w: 300,
                    h: 200
                }]
            })),
            removeWidget: (id) => set((state) => ({
                widgets: state.widgets.filter(widget => widget.id !== id)
            })),
            resetLayout: () => set({ widgets: DEFAULT_WIDGETS }),
        }),
        {
            name: 'sentinel-dashboard-free-layout-v7',
        }
    )
);
