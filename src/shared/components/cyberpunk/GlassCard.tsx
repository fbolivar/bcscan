import React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface GlassCardProps {
    children: React.ReactNode;
    className?: string;
    glowColor?: 'cyan' | 'magenta' | 'lime' | 'amber';
    title?: string;
    noPadding?: boolean;
    onClose?: () => void;
    onClick?: () => void;
}

export function GlassCard({ children, className, glowColor = 'cyan', title, noPadding = false, onClose, onClick }: GlassCardProps) {
    const glowStyles = {
        cyan: 'shadow-[0_0_15px_rgba(6,182,212,0.15)] border-cyan-500/20',
        magenta: 'shadow-[0_0_15px_rgba(217,70,239,0.15)] border-magenta-500/20',
        lime: 'shadow-[0_0_15px_rgba(132,204,22,0.15)] border-lime-500/20',
        amber: 'shadow-[0_0_15px_rgba(245,158,11,0.15)] border-amber-500/20',
    };

    return (
        <div
            onClick={onClick}
            className={cn(
                "relative group overflow-hidden rounded-xl border bg-slate-950/40 backdrop-blur-md transition-all duration-300",
                glowStyles[glowColor],
                className,
                onClick && "cursor-pointer"
            )}>
            {/* Scanline Effect Overlay */}
            <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.02),rgba(0,255,0,0.01),rgba(0,0,255,0.02))] z-0 bg-[length:100%_2px,3px_100%]" />

            {/* Top Banner Accent */}
            <div className={cn(
                "h-1 w-full bg-gradient-to-r",
                glowColor === 'cyan' && "from-cyan-500/50 to-transparent",
                glowColor === 'magenta' && "from-magenta-500/50 to-transparent",
                glowColor === 'lime' && "from-lime-500/50 to-transparent",
                glowColor === 'amber' && "from-amber-500/50 to-transparent",
            )} />

            <div className={cn("relative z-10", !noPadding && "p-4")}>
                {title && (
                    <div className={cn("flex items-center justify-between", !noPadding ? "mb-4" : "p-4 mb-0")}>
                        <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-slate-400">
                            {title}
                        </h3>
                        <div className="flex items-center gap-3">
                            <div className={cn(
                                "h-1.5 w-1.5 rounded-full animate-pulse",
                                glowColor === 'cyan' && "bg-cyan-500",
                                glowColor === 'magenta' && "bg-magenta-500",
                                glowColor === 'lime' && "bg-lime-500",
                                glowColor === 'amber' && "bg-amber-500",
                            )} />
                            {onClose && (
                                <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                                </button>
                            )}
                        </div>
                    </div>
                )}
                {children}
            </div>

            {/* Grid Pattern Background */}
            <div className="absolute inset-0 -z-1 opacity-[0.03] bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
        </div>
    );
}
