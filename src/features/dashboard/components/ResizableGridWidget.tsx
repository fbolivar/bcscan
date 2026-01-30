'use client';

import React from 'react';
import { GridWidget, GridWidgetType, useGridWidgetStore } from '../store/gridWidgetStore';
import { GlassCard } from '@/shared/components/cyberpunk/GlassCard';
import { Minus, Plus, Maximize2, Minimize2 } from 'lucide-react';
import { clsx } from 'clsx';

interface Props {
    widget: GridWidget;
    title: string;
    noPadding?: boolean;
    children: React.ReactNode;
}

export function ResizableGridWidget({ widget, title, noPadding, children }: Props) {
    const { isEditMode, updateWidgetSize } = useGridWidgetStore();

    const handleIncreaseWidth = () => {
        if (widget.colSpan < 12) {
            updateWidgetSize(widget.id, widget.colSpan + 1, widget.rowSpan);
        }
    };

    const handleDecreaseWidth = () => {
        if (widget.colSpan > 2) {
            updateWidgetSize(widget.id, widget.colSpan - 1, widget.rowSpan);
        }
    };

    const handleIncreaseHeight = () => {
        if (widget.rowSpan < 3) {
            updateWidgetSize(widget.id, widget.colSpan, widget.rowSpan + 1);
        }
    };

    const handleDecreaseHeight = () => {
        if (widget.rowSpan > 1) {
            updateWidgetSize(widget.id, widget.colSpan, widget.rowSpan - 1);
        }
    };

    // Calculate height multiplier
    const heightMultiplier = widget.rowSpan === 1 ? 1 : widget.rowSpan === 2 ? 1.8 : 2.5;
    const calculatedMinHeight = widget.minHeight * heightMultiplier;

    return (
        <div
            className={clsx(
                "relative transition-all duration-300",
                isEditMode && "ring-2 ring-cyan-500/30 ring-inset rounded-lg"
            )}
            style={{
                gridColumn: `span ${widget.colSpan} / span ${widget.colSpan}`,
                gridRow: widget.rowSpan > 1 ? `span ${widget.rowSpan} / span ${widget.rowSpan}` : 'auto',
            }}
        >
            <GlassCard title={title} noPadding={noPadding}>
                <div style={{ minHeight: calculatedMinHeight }}>
                    {children}
                </div>
            </GlassCard>

            {/* Edit Mode Controls */}
            {isEditMode && (
                <div className="absolute -top-2 -right-2 z-30 flex gap-1">
                    {/* Width controls */}
                    <div className="flex items-center gap-0.5 bg-slate-900 border border-cyan-500/50 rounded-lg px-1 py-0.5">
                        <button
                            onClick={handleDecreaseWidth}
                            disabled={widget.colSpan <= 2}
                            className="p-0.5 hover:bg-cyan-500/20 rounded disabled:opacity-30 text-cyan-400"
                            title="Reducir ancho"
                        >
                            <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-[8px] font-mono text-cyan-400 px-1">{widget.colSpan}</span>
                        <button
                            onClick={handleIncreaseWidth}
                            disabled={widget.colSpan >= 12}
                            className="p-0.5 hover:bg-cyan-500/20 rounded disabled:opacity-30 text-cyan-400"
                            title="Aumentar ancho"
                        >
                            <Plus className="w-3 h-3" />
                        </button>
                    </div>

                    {/* Height controls */}
                    <div className="flex items-center gap-0.5 bg-slate-900 border border-magenta-500/50 rounded-lg px-1 py-0.5">
                        <button
                            onClick={handleDecreaseHeight}
                            disabled={widget.rowSpan <= 1}
                            className="p-0.5 hover:bg-magenta-500/20 rounded disabled:opacity-30 text-magenta-400"
                            title="Reducir altura"
                        >
                            <Minimize2 className="w-3 h-3" />
                        </button>
                        <span className="text-[8px] font-mono text-magenta-400 px-1">{widget.rowSpan}x</span>
                        <button
                            onClick={handleIncreaseHeight}
                            disabled={widget.rowSpan >= 3}
                            className="p-0.5 hover:bg-magenta-500/20 rounded disabled:opacity-30 text-magenta-400"
                            title="Aumentar altura"
                        >
                            <Maximize2 className="w-3 h-3" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
