'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Shield, Cpu, HardDrive, Smartphone, Globe, Loader2, Radar, Terminal, CheckCircle2, AlertCircle } from 'lucide-react';
import { GlassCard } from '@/shared/components/cyberpunk/GlassCard';
import { assetService, Asset } from '../services/assetService';
import { supabase } from '@/shared/lib/supabase';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    organizationId: string;
}

export function AssetModal({ isOpen, onClose, onSuccess, organizationId }: Props) {
    const [loading, setLoading] = useState(false);
    const [isScanning, setIsScanning] = useState(false);
    const [target, setTarget] = useState('');
    const [logs, setLogs] = useState<string[]>([]);
    const [scanResult, setScanResult] = useState<any>(null);

    // Reset state when modal opens
    useEffect(() => {
        if (isOpen) {
            setTarget('');
            setLogs([]);
            setScanResult(null);
            setLoading(false);
            setIsScanning(false);
        }
    }, [isOpen]);

    const addLog = (msg: string) => {
        setLogs(prev => [...prev, `[SENTINEL-CORE] ${msg}`]);
    };

    const startScan = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (!target) return;

        setIsScanning(true);
        setLogs([]);
        addLog(`Iniciando sonda táctica hacia: ${target}...`);

        try {
            // Step 1: Probe the target
            addLog("Ejecutando reconocimiento de red (Port Scanning)...");
            const { data: probeData, error: probeError } = await supabase.functions.invoke('sentinel-probe', {
                body: { target }
            });

            if (probeError) throw probeError;

            // Simulate log stream
            if (probeData.logs) {
                for (const log of probeData.logs) {
                    await new Promise(r => setTimeout(r, 200));
                    setLogs(prev => [...prev, `[PROBE] ${log}`]);
                }
            }

            addLog("Extrayendo huella digital del nodo...");
            await new Promise(r => setTimeout(r, 800));

            addLog(`Detección completa: ${probeData.os_version} | ${probeData.type}`);

            // Step 2: Register the asset automatically
            addLog("Registrando activo en base de datos Sentinel...");
            const { error: dbError } = await assetService.createAsset({
                hostname: probeData.hostname,
                ip_address: target,
                type: probeData.type,
                mac_address: probeData.mac_address,
                os_version: probeData.os_version,
                organization_id: organizationId,
                risk_score: probeData.risk_score,
                last_seen: new Date().toISOString(),
                metadata_jsonb: probeData.metadata
            });

            if (dbError) throw dbError;

            setScanResult('success');
            addLog("TRANSACCIÓN COMPLETADA CON ÉXITO.");

            // Close after a brief success view
            setTimeout(() => {
                onSuccess();
                onClose();
            }, 1500);

        } catch (err: any) {
            console.error('Scan/Register failed:', err);
            setScanResult('error');
            addLog(`CRITICAL ERROR: ${err.message || 'Falla en la sonda'}`);
        } finally {
            setIsScanning(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={!isScanning ? onClose : undefined}
                        className="absolute inset-0 bg-black/90 backdrop-blur-md"
                    />

                    <motion.div
                        initial={{ scale: 0.9, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0, y: 20 }}
                        className="relative w-full max-w-2xl z-10"
                    >
                        <GlassCard glowColor={scanResult === 'error' ? 'magenta' : 'cyan'} title="SENTINEL ACTIVE RECON">
                            {!isScanning && !scanResult && (
                                <button
                                    onClick={onClose}
                                    className="absolute top-4 right-4 text-slate-500 hover:text-cyan-400 transition-colors"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            )}

                            <div className="space-y-6 mt-4">
                                {!isScanning && !scanResult ? (
                                    <form onSubmit={startScan} className="space-y-6">
                                        <div className="text-center space-y-2">
                                            <Radar className="w-12 h-12 text-cyan-500 mx-auto animate-pulse" />
                                            <h2 className="text-xl font-bold tracking-widest text-cyan-400">MODO ESCANEO AUTOMÁTICO</h2>
                                            <p className="text-[10px] text-slate-500 font-mono uppercase">Sentinel detectará el OS, MAC y servicios automáticamente</p>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block text-center">IP DESTINO / HOSTNAME</label>
                                            <input
                                                required
                                                autoFocus
                                                value={target}
                                                onChange={e => setTarget(e.target.value)}
                                                className="w-full bg-black/50 border-2 border-slate-800 rounded-xl px-6 py-4 text-xl text-center text-cyan-400 focus:border-cyan-500/50 outline-none transition-all font-mono placeholder:text-slate-800"
                                                placeholder="0.0.0.0"
                                            />
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={!target}
                                            className="w-full bg-cyan-600 hover:bg-cyan-500 text-black py-4 rounded-xl font-black text-sm tracking-[0.3em] uppercase flex items-center justify-center gap-3 transition-all active:scale-95 disabled:opacity-30 shadow-[0_0_20px_rgba(6,182,212,0.3)]"
                                        >
                                            <Radar className="w-5 h-5" />
                                            LANZAR SONDA TÁCTICA
                                        </button>
                                    </form>
                                ) : (
                                    <div className="space-y-4">
                                        {/* Scanner Visualizer */}
                                        <div className="relative h-24 bg-black/50 rounded-lg overflow-hidden border border-slate-800 flex items-center justify-center">
                                            <div className="absolute inset-0 opacity-20 bg-[linear-gradient(to_right,#0891b2_1px,transparent_1px),linear-gradient(to_bottom,#0891b2_1px,transparent_1px)] bg-[size:10px_10px]" />

                                            {isScanning ? (
                                                <div className="relative flex items-center gap-8">
                                                    <motion.div
                                                        animate={{ rotate: 360 }}
                                                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                                                        className="p-4 border-2 border-dashed border-cyan-500/50 rounded-full"
                                                    >
                                                        <Radar className="w-8 h-8 text-cyan-500" />
                                                    </motion.div>
                                                    <div className="space-y-1">
                                                        <div className="flex gap-1">
                                                            {[1, 2, 3, 4, 5].map(i => (
                                                                <motion.div
                                                                    key={i}
                                                                    animate={{ scaleY: [1, 2, 1], opacity: [0.5, 1, 0.5] }}
                                                                    transition={{ duration: 1, repeat: Infinity, delay: i * 0.1 }}
                                                                    className="w-1 h-4 bg-cyan-500 rounded-full"
                                                                />
                                                            ))}
                                                        </div>
                                                        <p className="text-[10px] font-mono text-cyan-500 animate-pulse uppercase tracking-[0.2em]">Sonda Activa...</p>
                                                    </div>
                                                </div>
                                            ) : scanResult === 'success' ? (
                                                <motion.div
                                                    initial={{ scale: 0.8, opacity: 0 }}
                                                    animate={{ scale: 1, opacity: 1 }}
                                                    className="flex flex-col items-center gap-2"
                                                >
                                                    <CheckCircle2 className="w-10 h-10 text-lime-500" />
                                                    <span className="text-xs font-bold text-lime-500 tracking-[0.3em]">ACTIVO REGISTRADO</span>
                                                </motion.div>
                                            ) : (
                                                <div className="flex flex-col items-center gap-2">
                                                    <AlertCircle className="w-10 h-10 text-magenta-500" />
                                                    <span className="text-xs font-bold text-magenta-500 tracking-[0.3em]">FALLA EN EL ESCANEO</span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Terminal Logs */}
                                        <div className="bg-black border border-slate-800 rounded-lg p-4 h-64 overflow-y-auto font-mono text-[10px] space-y-1 custom-scrollbar">
                                            <div className="flex items-center gap-2 text-slate-500 border-b border-slate-800 pb-2 mb-2">
                                                <Terminal className="w-3 h-3" />
                                                <span className="uppercase tracking-widest">Sentinel Terminal Output</span>
                                            </div>
                                            {logs.map((log, i) => (
                                                <div key={i} className={log.includes('ERROR') ? 'text-magenta-500' : log.includes('SUCCESS') ? 'text-lime-500' : 'text-slate-400'}>
                                                    {log}
                                                </div>
                                            ))}
                                            <div className="h-4" />
                                        </div>

                                        {scanResult === 'error' && (
                                            <button
                                                onClick={onClose}
                                                className="w-full border border-magenta-500/50 text-magenta-500 py-3 rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-magenta-500/10 transition-all"
                                            >
                                                Cerrar y Reintentar
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        </GlassCard>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
