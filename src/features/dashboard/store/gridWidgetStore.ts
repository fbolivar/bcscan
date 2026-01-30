import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type GridWidgetType = 'score' | 'severity' | 'vulnerable_assets' | 'risk_trend' | 'compliance' | 'alerts' | 'intel';

export interface GridWidget {
    id: GridWidgetType;
    colSpan: number; // 1-12 for grid columns
    rowSpan: number; // 1-3 for row height multiplier
    minHeight: number; // Minimum height in pixels
    order: number; // Order in the grid
}

interface GridWidgetStore {
    widgets: GridWidget[];
    isEditMode: boolean;
    setEditMode: (mode: boolean) => void;
    updateWidgetSize: (id: GridWidgetType, colSpan: number, rowSpan: number) => void;
    resetLayout: () => void;
}

const DEFAULT_WIDGETS: GridWidget[] = [
    { id: 'score', colSpan: 4, rowSpan: 1, minHeight: 160, order: 1 },
    { id: 'risk_trend', colSpan: 8, rowSpan: 1, minHeight: 260, order: 2 },
    { id: 'severity', colSpan: 4, rowSpan: 2, minHeight: 300, order: 3 },
    { id: 'vulnerable_assets', colSpan: 4, rowSpan: 1, minHeight: 280, order: 4 },
    { id: 'alerts', colSpan: 4, rowSpan: 1, minHeight: 280, order: 5 },
    { id: 'compliance', colSpan: 4, rowSpan: 1, minHeight: 180, order: 6 },
    { id: 'intel', colSpan: 8, rowSpan: 1, minHeight: 200, order: 7 },
];

export const useGridWidgetStore = create<GridWidgetStore>()(
    persist(
        (set) => ({
            widgets: DEFAULT_WIDGETS,
            isEditMode: false,
            setEditMode: (mode) => set({ isEditMode: mode }),
            updateWidgetSize: (id, colSpan, rowSpan) => set((state) => ({
                widgets: state.widgets.map(widget =>
                    widget.id === id
                        ? { ...widget, colSpan: Math.max(2, Math.min(12, colSpan)), rowSpan: Math.max(1, Math.min(3, rowSpan)) }
                        : widget
                )
            })),
            resetLayout: () => set({ widgets: DEFAULT_WIDGETS }),
        }),
        {
            name: 'sentinel-grid-layout-v1',
        }
    )
);
