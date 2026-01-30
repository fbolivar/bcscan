'use client';

import React, { useState } from 'react';
import { GlassCard } from '@/shared/components/cyberpunk/GlassCard';
import { sbomService } from '@/features/supply-chain/services/sbomService';
import { useAuthStore } from '@/features/auth/store/authStore';
import { FileJson, Upload, Package, AlertOctagon, CheckCircle } from 'lucide-react';

export default function SupplyChainPage() {
    const { organizationId } = useAuthStore();
    const [jsonInput, setJsonInput] = useState('');
    const [analyzing, setAnalyzing] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [history, setHistory] = useState<any[]>([]);

    React.useEffect(() => {
        if (organizationId) fetchHistory();
    }, [organizationId]);

    const fetchHistory = async () => {
        if (!organizationId) return;
        const { data } = await sbomService.getArtifacts(organizationId);
        if (data) setHistory(data);
    };

    const handleUpload = async () => {
        if (!organizationId) return;
        setAnalyzing(true);
        // Using "Manual Input" as project name for MVP
        const { data, error } = await sbomService.uploadSBOM(organizationId, "Manual Upload " + new Date().toLocaleDateString(), jsonInput);

        if (data) {
            // Fetch components immediately for display
            const { data: comps } = await sbomService.getComponents(data.id);
            setResult({ artifact: data, components: comps });
            fetchHistory();
        }
        setAnalyzing(false);
    };

    const loadArtifact = async (artifact: any) => {
        const { data: comps } = await sbomService.getComponents(artifact.id);
        setResult({ artifact, components: comps });
    };

    const loadSample = () => {
        const sample = {
            bomFormat: "CycloneDX",
            specVersion: "1.4",
            components: [
                { name: "log4j-core", version: "2.14.0", type: "library", purl: "pkg:maven/org.apache.logging.log4j/log4j-core@2.14.0" },
                { name: "spring-web", version: "5.3.10", type: "library", purl: "pkg:maven/org.springframework/spring-web@5.3.10" },
                { name: "lodash", version: "4.17.15", type: "library", purl: "pkg:npm/lodash@4.17.15" }
            ]
        };
        setJsonInput(JSON.stringify(sample, null, 2));
    };

    return (
        <div className="p-8 space-y-8">
            <header>
                <h1 className="text-3xl font-bold tracking-tighter text-white">SOFTWARE SUPPLY CHAIN</h1>
                <p className="text-xs font-mono text-slate-500 uppercase">SBOM Ingestion / Dependency Analysis / Library Vetting</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 space-y-6">
                    <GlassCard title="INGEST SBOM (JSON)" glowColor="cyan">
                        <textarea
                            className="w-full h-40 bg-slate-950 border border-white/10 rounded-lg p-3 text-[10px] font-mono text-slate-300 focus:border-cyan-500/50 outline-none resize-none"
                            placeholder={`Paste CycloneDX or SPDX JSON here...`}
                            value={jsonInput}
                            onChange={(e) => setJsonInput(e.target.value)}
                        />
                        <div className="flex gap-2 mt-4">
                            <button
                                onClick={handleUpload}
                                disabled={analyzing || !jsonInput}
                                className="flex-1 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-lg text-xs transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                            >
                                {analyzing ? (
                                    <span className="animate-pulse">ANALYZING...</span>
                                ) : (
                                    <>
                                        <Upload className="w-4 h-4" />
                                        ANALYZE
                                    </>
                                )}
                            </button>
                            <button
                                onClick={loadSample}
                                className="px-3 py-2 border border-slate-700 hover:bg-slate-800 rounded-lg text-slate-400 text-xs font-mono"
                                title="Load Sample Data"
                            >
                                SAMPLE
                            </button>
                        </div>
                    </GlassCard>

                    <GlassCard title="RECENT SCANS">
                        <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar pr-2">
                            {history.length === 0 && <p className="text-xs text-slate-500 text-center py-4">No analysis history</p>}
                            {history.map((h) => (
                                <button
                                    key={h.id}
                                    onClick={() => loadArtifact(h)}
                                    className="w-full text-left p-3 rounded border border-white/5 bg-slate-900/30 hover:bg-white/5 hover:border-cyan-500/30 transition-all group"
                                >
                                    <div className="flex items-center justify-between mb-1">
                                        <div className="text-xs font-bold text-slate-300 group-hover:text-cyan-400 truncate w-32">{h.project_name}</div>
                                        <div className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-500 uppercase">{h.format}</div>
                                    </div>
                                    <div className="text-[10px] text-slate-600 font-mono">{new Date(h.upload_date).toLocaleString()}</div>
                                </button>
                            ))}
                        </div>
                    </GlassCard>
                </div>

                <div className="lg:col-span-2">
                    {result ? (
                        <GlassCard title={`ANALYSIS REPORT: ${result.artifact.project_name}`} glowColor="magenta">
                            <div className="space-y-4">
                                <div className="grid grid-cols-3 gap-4 mb-4">
                                    <div className="p-3 bg-white/5 rounded-lg border border-white/5 text-center">
                                        <div className="text-xl font-bold text-white">{result.components?.length || 0}</div>
                                        <div className="text-[9px] text-slate-400 uppercase">Total Libraries</div>
                                    </div>
                                    <div className="p-3 bg-red-500/10 rounded-lg border border-red-500/20 text-center">
                                        <div className="text-xl font-bold text-red-500">
                                            {result.components?.reduce((acc: number, curr: any) => acc + (curr.vulnerability_count || 0), 0)}
                                        </div>
                                        <div className="text-[9px] text-red-400 uppercase">Vulnerabilities</div>
                                    </div>
                                    <div className="p-3 bg-green-500/10 rounded-lg border border-green-500/20 text-center">
                                        <div className="text-xl font-bold text-green-500">
                                            {result.artifact.format === 'cyclonedx' ? 'CycloneDX' : 'SPDX'}
                                        </div>
                                        <div className="text-[9px] text-green-400 uppercase">Standard</div>
                                    </div>
                                </div>

                                <div className="max-h-[500px] overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                                    {result.components?.map((comp: any) => (
                                        <div key={comp.id} className="flex items-center justify-between p-3 bg-slate-900/50 rounded border border-white/5">
                                            <div className="flex items-center gap-3">
                                                <Package className="w-4 h-4 text-cyan-500" />
                                                <div>
                                                    <div className="text-sm font-bold text-slate-200">{comp.name}</div>
                                                    <div className="text-[10px] text-slate-500 font-mono">{comp.version}</div>
                                                </div>
                                            </div>
                                            {comp.vulnerability_count > 0 ? (
                                                <div className="flex items-center gap-2 px-2 py-1 bg-red-500/10 rounded border border-red-500/20 text-red-400 text-xs font-bold">
                                                    <AlertOctagon className="w-3 h-3" />
                                                    {comp.vulnerability_count} VULNS
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-2 px-2 py-1 bg-green-500/10 rounded border border-green-500/20 text-green-400 text-xs font-bold">
                                                    <CheckCircle className="w-3 h-3" />
                                                    SAFE
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </GlassCard>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center p-12 border-2 border-dashed border-slate-800 rounded-xl">
                            <FileJson className="w-16 h-16 text-slate-700 mb-4" />
                            <p className="text-slate-500 text-sm">Upload an SBOM to visualize supply chain risks.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
