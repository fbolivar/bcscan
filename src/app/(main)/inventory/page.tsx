'use client';

import React, { useState, useEffect } from 'react';
import { GlassCard } from '@/shared/components/cyberpunk/GlassCard';
import { AssetTable } from '@/features/assets/components/AssetTable';
import { Asset, assetService } from '@/features/assets/services/assetService';
import { useAuthStore } from '@/features/auth/store/authStore';
import { AssetModal } from '@/features/assets/components/AssetModal';
import { AssetDetailsModal } from '@/features/assets/components/AssetDetailsModal';
import { Search, Plus, Filter, Download, ShieldAlert, Loader2 } from 'lucide-react';

import { FairRiskCalculator } from '@/features/risk/components/FairRiskCalculator';
import { ScanManager } from '@/features/scanners/components/ScanManager';

export default function InventoryPage() {
    const [search, setSearch] = useState('');
    const [assets, setAssets] = useState<Asset[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [riskAsset, setRiskAsset] = useState<Asset | null>(null);
    const [scanAsset, setScanAsset] = useState<Asset | null>(null);
    const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
    const { organizationId } = useAuthStore();

    const fetchAssets = async () => {
        if (!organizationId) return;
        setLoading(true);
        const { data, error } = await assetService.getAssets(organizationId);
        if (!error && data) {
            setAssets(data);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchAssets();
    }, [organizationId]);

    const filteredAssets = assets.filter(a =>
        a.hostname?.toLowerCase().includes(search.toLowerCase()) ||
        a.ip_address?.toLowerCase().includes(search.toLowerCase()) ||
        a.type?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-black text-slate-100 p-6 space-y-8 relative">
            <div className="fixed inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(6,182,212,0.05)_0%,rgba(0,0,0,1)_70%)] -z-10" />

            {/* Read-Only Details Modal */}
            <AssetDetailsModal
                asset={selectedAsset}
                onClose={() => setSelectedAsset(null)}
            />

            {/* Risk Assessment Modal */}
            {riskAsset && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={() => setRiskAsset(null)}>
                    <div className="w-full max-w-lg" onClick={e => e.stopPropagation()}>
                        <GlassCard title={`RISK MODEL: ${riskAsset.hostname}`} onClose={() => setRiskAsset(null)}>
                            <FairRiskCalculator assetId={riskAsset.id} />
                        </GlassCard>
                    </div>
                </div>
            )}

            {/* Scan Manager Modal */}
            {scanAsset && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={() => setScanAsset(null)}>
                    <div className="w-full max-w-5xl" onClick={e => e.stopPropagation()}>
                        <GlassCard title={`ORCHESTRATOR: ${scanAsset.hostname}`} onClose={() => setScanAsset(null)}>
                            <ScanManager organizationId={organizationId || ''} assetId={scanAsset.id} />
                        </GlassCard>
                    </div>
                </div>
            )}

            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    {/* ... headers ... */}
                    <h1 className="text-3xl font-bold tracking-tighter text-cyan-400">INVENTARIO DE ACTIVOS</h1>
                    <p className="text-xs font-mono text-slate-500 uppercase">Gestión de infraestructura crítica y endpoints</p>
                </div>
                {/* ... buttons ... */}
                <div className="flex gap-2">
                    <button className="p-2 border border-slate-800 rounded-lg hover:bg-slate-900 transition-colors">
                        <Download className="w-5 h-5 text-slate-400" />
                    </button>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="bg-cyan-600 hover:bg-cyan-500 text-black px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-all"
                    >
                        <Plus className="w-4 h-4" />
                        REGISTRAR ACTIVO
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {/* ... filters ... */}
                <GlassCard className="md:col-span-4" title="FILTROS DE BÚSQUEDA INTELIGENTE">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                            <input
                                type="text"
                                placeholder="Filtrar por nombre, IP, SO..."
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-cyan-500/50 transition-all font-mono"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                        <div className="flex gap-2">
                            <button className="px-4 py-2 border border-slate-800 rounded-lg text-xs font-mono flex items-center gap-2 hover:bg-slate-900 transition-all">
                                <Filter className="w-3 h-3" /> CATEGORÍA
                            </button>
                            <button className="px-4 py-2 border border-slate-800 rounded-lg text-xs font-mono flex items-center gap-2 hover:bg-slate-900 transition-all">
                                <ShieldAlert className="w-3 h-3" /> NIVEL DE RIESGO
                            </button>
                        </div>
                    </div>
                </GlassCard>

                <div className="md:col-span-4">
                    <GlassCard>
                        {loading ? (
                            <div className="h-64 flex flex-col items-center justify-center gap-4">
                                <Loader2 className="w-8 h-8 text-cyan-500 animate-spin" />
                                <p className="text-xs font-mono text-slate-500 animate-pulse">CARGANDO ACTIVOS DESDE SENTINEL_DB...</p>
                            </div>
                        ) : (
                            <AssetTable
                                assets={filteredAssets}
                                onRiskAssessment={(asset) => setRiskAsset(asset)}
                                onScan={(asset) => setScanAsset(asset)}
                                onSelectAsset={(asset) => setSelectedAsset(asset)}
                            />
                        )}
                    </GlassCard>
                </div>
            </div>

            <AssetModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={fetchAssets}
                organizationId={organizationId || ''}
            />
        </div>
    );
}

