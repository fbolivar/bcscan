'use client';

import React, { useState, useEffect } from 'react';
import { GlassCard } from '@/shared/components/cyberpunk/GlassCard';
import { Play, Loader2, Shield, StopCircle } from 'lucide-react';
import { scanService } from '@/features/scanners/services/scanService';
import { ScanJob, ScannerType } from '@/features/scanners/types/rosetta';

interface ScanManagerProps {
    organizationId: string;
    assetId: string;
}

export function ScanManager({ organizationId, assetId }: ScanManagerProps) {
    const [jobs, setJobs] = useState<ScanJob[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        loadJobs();
        const interval = setInterval(loadJobs, 5000);
        return () => clearInterval(interval);
    }, [organizationId, assetId]);

    const loadJobs = async () => {
        const { data } = await scanService.getJobs(organizationId);
        if (data) {
            const assetJobs = data.filter((j: any) => j.asset_id === assetId);
            setJobs(assetJobs);
        }
    };

    const handleFullScan = async () => {
        setLoading(true);
        try {
            await scanService.startFullScan(organizationId, { id: assetId, type: 'auto-detect' });
            await loadJobs();
        } catch (e) {
            console.error(e);
            alert("Failed to start scan sequence");
        } finally {
            setLoading(false);
        }
    };

    const handleStopScan = async () => {
        const runningJobs = jobs.filter(j => j.status === 'running' || j.status === 'pending');
        if (runningJobs.length === 0) return;

        if (!confirm("Are you sure you want to ABORT the active scan sequence?")) return;

        setLoading(true);
        try {
            await Promise.all(runningJobs.map(job => scanService.stopScan(job.id)));
            await loadJobs();
        } catch (e) {
            console.error(e);
            alert("Failed to abort sequence. Check permissions.");
        } finally {
            setLoading(false);
        }
    };

    const isRunning = jobs.some(j => j.status === 'running' || j.status === 'pending');

    return (
        <div className="space-y-8">
            <div className="text-center space-y-4 py-8">
                <div className="inline-block p-4 rounded-full bg-cyan-500/10 border border-cyan-500/20 mb-4 animate-pulse">
                    <Shield className="w-16 h-16 text-cyan-400" />
                </div>
                <div>
                    <h3 className="text-2xl font-bold text-white tracking-widest">FULL SPECTRUM ANALYSIS</h3>
                </div>

                <div className="flex justify-center gap-4 pt-4">
                    {!isRunning ? (
                        <button
                            onClick={handleFullScan}
                            disabled={loading}
                            className="group relative px-8 py-4 bg-cyan-600 hover:bg-cyan-500 text-black font-black text-lg tracking-[0.2em] uppercase rounded-xl overflow-hidden transition-all active:scale-95 disabled:opacity-50 shadow-[0_0_30px_rgba(6,182,212,0.4)]"
                        >
                            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                            <div className="relative flex items-center gap-3">
                                {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Play className="w-6 h-6 fill-current" />}
                                {loading ? 'DEPLOYING SENSORS...' : 'INITIATE AUTO-SCAN'}
                            </div>
                        </button>
                    ) : (
                        <div className="flex flex-col items-center gap-4 w-full max-w-md">
                            {/* Progress Indicator */}
                            <div className="w-full space-y-2">
                                <div className="flex justify-between text-xs font-mono text-cyan-400">
                                    <span className="animate-pulse">ANALYZING TARGET VULNERABILITIES...</span>
                                    <span>{Math.round((jobs.filter(j => j.status === 'completed' || j.status === 'failed').length / (jobs.length || 1)) * 100)}%</span>
                                </div>
                                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-cyan-500 shadow-[0_0_10px_#06b6d4] transition-all duration-1000"
                                        style={{ width: `${(jobs.filter(j => j.status === 'completed' || j.status === 'failed').length / (jobs.length || 1)) * 100}%` }}
                                    />
                                </div>
                                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                                    <span>ENGINES ACTIVE: {jobs.filter(j => j.status === 'running').length}</span>
                                    <span>QUEUED: {jobs.filter(j => j.status === 'pending').length}</span>
                                </div>
                            </div>

                            <button
                                onClick={handleStopScan}
                                disabled={loading}
                                className="px-8 py-2 bg-red-600/10 border border-red-500/50 text-red-500 hover:bg-red-600 hover:text-white font-bold text-xs tracking-[0.2em] uppercase rounded-lg transition-all flex items-center gap-2 disabled:opacity-50"
                            >
                                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <StopCircle className="w-4 h-4" />}
                                {loading ? 'ABORTING...' : 'ABORT SEQ'}
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <GlassCard title="SCAN EXECUTION HISTORY">
                <div className="space-y-1">
                    {jobs.length === 0 && <div className="text-center text-slate-500 py-8 text-xs">No scans executed yet.</div>}
                    {jobs.map((job) => (
                        <div key={job.id} className="flex items-center justify-between p-3 bg-slate-950/30 rounded border border-white/5 text-xs">
                            <div className="flex items-center gap-3">
                                <div className={`w-2 h-2 rounded-full ${job.status === 'completed' ? 'bg-green-500 shadow-[0_0_5px_lime]' :
                                    job.status === 'running' ? 'bg-amber-500 animate-pulse' :
                                        job.status === 'pending' ? 'bg-cyan-500 animate-pulse' :
                                            job.status === 'failed' ? 'bg-red-500' : 'bg-slate-500'
                                    }`} />
                                <span className="font-bold text-white uppercase w-20">{job.scanner}</span>
                                <div className="flex flex-col">
                                    <span className="text-slate-300 font-bold">{job.id.slice(0, 8)}...</span>
                                    <span className="text-[10px] text-slate-600 font-mono">{new Date(job.created_at).toLocaleString()}</span>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <span className={`px-2 py-0.5 rounded font-mono font-bold ${job.status === 'completed' ? 'text-green-400 bg-green-500/10' :
                                    (job.status === 'running' || job.status === 'pending') ? 'text-amber-400 bg-amber-500/10' :
                                        'text-slate-400 bg-slate-800'
                                    }`}>
                                    {job.status}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </GlassCard>
        </div>
    );
}
