'use client';

import React from 'react';
import {
    ShieldAlert,
    Activity,
    Server,
    Terminal,
    Globe,
    Cpu,
    AlertTriangle,
    Zap,
    TrendingDown,
    TrendingUp,
    Search,
    ShieldCheck,
    FileDown,
    Loader2
} from 'lucide-react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area,
    BarChart,
    Bar
} from 'recharts';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';
import { GlassCard } from '@/shared/components/cyberpunk/GlassCard';
import { ThreatIntelFeed } from './ThreatIntelFeed';
import { ComplianceStatus } from './ComplianceStatus';
import { aiService, AIResponse } from '@/features/ai/services/aiService';
import { scannerService } from '@/features/security/services/scannerService';
import { reportService } from '@/features/security/services/reportService';
import { AITerminal } from '@/features/ai/components/AITerminal';
import { useAuthStore } from '@/features/auth/store/authStore';
import { SecurityReport } from '@/features/security/components/SecurityReport';
import { assetService } from '@/features/assets/services/assetService';
import { incidentService } from '@/features/security/services/incidentService';
import { supabase } from '@/shared/lib/supabase';
import { RiskAreaChart } from './RiskAreaChart';
import { SeverityDonut } from './SeverityDonut';
import { TopAssetsList } from './TopAssetsList';
import { dashboardService } from '../services/dashboardService';
import { DashboardStats } from '../types';

const mockRiskData = [
    { time: '00:00', score: 45, events: 12 },
    { time: '04:00', score: 38, events: 8 },
    { time: '08:00', score: 55, events: 45 },
    { time: '12:00', score: 82, events: 110 },
    { time: '16:00', score: 65, events: 60 },
    { time: '20:00', score: 42, events: 15 },
    { time: '23:59', score: 35, events: 5 },
];

export default function CommandCenter() {
    const [searchQuery, setSearchQuery] = React.useState('');
    const [stats, setStats] = React.useState<DashboardStats | null>(null);
    const [isScanning, setIsScanning] = React.useState(false);
    const [aiOutput, setAiOutput] = React.useState<AIResponse | null>(null);
    const [scanResult, setScanResult] = React.useState<any>(null);
    const [isGenerating, setIsGenerating] = React.useState(false);
    const [reportData, setReportData] = React.useState<{ assets: any[], metrics: any, aiSummary?: string } | null>(null);

    const { organizationId } = useAuthStore();
    const [scoreData, setScoreData] = React.useState<{ score: number, created_at: string } | null>(null);

    // Fetch PREVENT Score & Dashboard Stats
    React.useEffect(() => {
        if (!organizationId) return;
        const fetchScore = async () => {
            const { data } = await supabase
                .from('prevent_scores')
                .select('score, created_at')
                .eq('organization_id', organizationId)
                .order('created_at', { ascending: false })
                .limit(1)
                .maybeSingle();
            if (data) setScoreData(data);
        };
        fetchScore();
        dashboardService.getStats().then(setStats).catch(console.error);
    }, [organizationId]);

    const handleSmokeTest = async () => {
        if (!organizationId) return;
        try {
            const { data: asset } = await supabase.from('assets').select('id').limit(1).maybeSingle();
            if (!asset) {
                alert('No assets found. Create an asset to run smoke test.');
                return;
            }
            const { error } = await supabase.from('scan_jobs').insert({
                organization_id: organizationId,
                asset_id: asset.id,
                scanner: 'smoke_test',
                status: 'pending'
            });
            if (error) throw error;
            setIsScanning(true);
            setTimeout(() => setIsScanning(false), 2000); // Visual feedback
        } catch (error) {
            console.error('Smoke Test Failed:', error);
            alert('Failed to trigger Smoke Test');
        }
    };

    const handleGenerateReport = async () => {
        if (!organizationId) return;
        setIsGenerating(true);

        try {
            const { data: assets } = await assetService.getAssets(organizationId);
            const { data: incidents } = await incidentService.getIncidents(organizationId);

            const metrics = {
                riskScore: scoreData?.score || 0,
                assetCount: assets?.length || 0,
                openIncidents: incidents?.filter(i => i.status !== 'closed').length || 0,
                compliancePercent: 94
            };

            const aiSummary = await aiService.generateExecutiveSummary(metrics);

            setReportData({
                assets: assets || [],
                metrics,
                aiSummary
            });

            setTimeout(async () => {
                await reportService.generateExecutiveReport('executive-report', `SENTINEL-REPORT-${new Date().getTime()}.pdf`);
                setIsGenerating(false);
                setReportData(null);
            }, 100);

        } catch (error) {
            console.error('Failed to generate report:', error);
            setIsGenerating(false);
        }
    };

    const handleAISearch = async (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && searchQuery.trim()) {
            if (!organizationId) return;
            setIsScanning(true);
            setAiOutput(null);
            setScanResult(null);

            try {
                const response = await aiService.ragQuery(searchQuery, organizationId);
                setAiOutput(response);
            } catch (error) {
                console.error('AI Search failed:', error);
            } finally {
                setIsScanning(false);
            }
        }
    };

    const handleStartScan = async () => {
        if (!organizationId) {
            console.error('No organization context found.');
            return;
        }
        setIsScanning(true);
        setAiOutput(null);
        setScanResult(null);

        try {
            const data = await scannerService.runScan(organizationId);
            setScanResult(data);
        } catch (error) {
            console.error('Scan failed:', error instanceof Error ? error.message : error);
        } finally {
            setIsScanning(false);
        }
    };

    return (
        <div className="min-h-screen bg-black text-slate-100 p-6 font-sans overflow-x-hidden" id="dashboard-report-area">
            {/* Background Ambience */}
            <div className="fixed inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(16,24,39,1)_0%,rgba(0,0,0,1)_100%)] -z-20" />
            <div className={clsx(
                "fixed top-0 left-0 w-full h-[1px] z-50 transition-all duration-300",
                isScanning ? "bg-magenta-500 shadow-[0_0_20px_#d946ef] animate-bounce" : "bg-cyan-500/20 shadow-[0_0_20px_rgba(6,182,212,0.3)] animate-pulse"
            )} />

            {/* Header Info Bar */}
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600">
                        PREVENT-AI <span className="font-light text-slate-400">SENTINEL</span>
                    </h1>
                    <p className="text-xs font-mono text-cyan-500/70 uppercase">Command System v3.0 // Active_Sentinel_01 {isScanning && "// SCANNING..."}</p>
                </div>

                <div className="flex gap-4 w-full md:w-auto">
                    <div className="relative flex-1 md:flex-none">
                        <Search className={clsx(
                            "absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors",
                            isScanning ? "text-magenta-500" : "text-slate-500"
                        )} />
                        <input
                            type="text"
                            placeholder="ESCANEAR RED / PREGUNTAR IA..."
                            className={clsx(
                                "bg-slate-900/50 border rounded-lg pl-10 pr-4 py-2 text-sm w-full md:w-80 focus:outline-none transition-all font-mono",
                                isScanning ? "border-magenta-500/50 ring-1 ring-magenta-500/20" : "border-slate-800 focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20"
                            )}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={handleAISearch}
                            disabled={isScanning || !organizationId}
                        />
                    </div>
                    <button
                        onClick={handleSmokeTest}
                        disabled={isScanning || !organizationId}
                        className="bg-purple-600/10 border border-purple-500/30 px-4 py-2 rounded-lg text-purple-400 text-sm font-mono hover:bg-purple-500/20 transition-all flex items-center gap-2 disabled:opacity-50"
                    >
                        <Activity className={clsx("w-4 h-4", isScanning && "animate-pulse")} />
                        SMOKE TEST
                    </button>
                    <button
                        onClick={handleStartScan}
                        disabled={isScanning || !organizationId}
                        className="bg-cyan-600/10 border border-cyan-500/30 px-4 py-2 rounded-lg text-cyan-400 text-sm font-mono hover:bg-cyan-500/20 transition-all flex items-center gap-2 disabled:opacity-50"
                    >
                        <Zap className={clsx("w-4 h-4", isScanning && "animate-spin text-magenta-500")} />
                        {isScanning ? 'DIAGNOSTICANDO...' : !organizationId ? 'INICIALIZANDO...' : 'EJECUTAR ESCANEO'}
                    </button>
                    <button
                        onClick={handleGenerateReport}
                        disabled={isGenerating || !organizationId}
                        className="bg-white/5 border border-white/10 px-4 py-2 rounded-lg text-slate-400 text-sm font-mono hover:bg-white/10 transition-all flex items-center gap-2 disabled:opacity-50"
                    >
                        {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileDown className="w-4 h-4" />}
                        {isGenerating ? 'GENERANDO...' : 'REPORTE'}
                    </button>
                </div>
            </header>

            {/* Scan Result Panel */}
            {scanResult && (
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="mb-8"
                >
                    <div className="bg-lime-500/5 border border-lime-500/20 rounded-xl p-6 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4">
                            <Zap className="w-12 h-12 text-lime-500 opacity-10" />
                        </div>
                        <div className="flex flex-col md:flex-row items-center gap-6">
                            <div className="bg-lime-500/20 p-4 rounded-full">
                                <ShieldCheck className="w-8 h-8 text-lime-500" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold font-mono text-lime-400">AMENAZA NEUTRALIZADA / NUEVO ACTIVO CATALOGADO</h3>
                                <p className="text-sm text-slate-400 max-w-2xl mt-1">
                                    Se ha detectado e identificado un nuevo nodo en el perímetro:
                                    <span className="text-slate-100 font-bold ml-1">{scanResult.name}</span>.
                                    Integridad verificada y protocolos RLS aplicados automáticamente.
                                </p>
                                <div className="flex gap-4 mt-4">
                                    <div className="text-[10px] font-mono p-2 bg-black/40 border border-white/5 rounded">IP: {scanResult.ip_address}</div>
                                    <div className="text-[10px] font-mono p-2 bg-black/40 border border-white/5 rounded">TYPE: {scanResult.type}</div>
                                    <div className="text-[10px] font-mono p-2 bg-black/40 border border-white/5 rounded">RISK: {scanResult.risk_score}%</div>
                                </div>
                            </div>
                            <button
                                onClick={() => setScanResult(null)}
                                className="ml-auto text-[10px] font-mono text-slate-500 hover:text-white uppercase"
                            >
                                Descargar Log
                            </button>
                        </div>
                    </div>
                </motion.div>
            )}

            {/* AI Insight Terminal */}
            {aiOutput && (
                <div className="mb-8">
                    <AITerminal
                        title={`SENTINEL AI_INSIGHT: ${aiOutput.query.toUpperCase()}`}
                        content={aiOutput.explanation}
                        sql={aiOutput.sql}
                        type={aiOutput.type}
                    />
                </div>
            )}

            {/* Main Grid Layout */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">

                {/* Metric Cards */}
                <div className="md:col-span-1 space-y-6">
                    {/* Updated Score Card */}
                    <GlassCard title="PREVENT SCORE (GAMIFICATION)" glowColor={scoreData ? (scoreData.score > 800 ? "cyan" : "magenta") : undefined}>
                        <div className="py-2">
                            <div className="flex items-end gap-2 mb-2">
                                <span className={clsx(
                                    "text-5xl font-bold tracking-tighter",
                                    scoreData?.score && scoreData.score > 800 ? "text-cyan-400" : "text-magenta-500"
                                )}>
                                    {scoreData ? scoreData.score : '---'}
                                </span>
                                <span className="text-sm font-mono text-slate-500 pb-1">/1000</span>
                                {scoreData && scoreData.score > 800 ?
                                    <TrendingUp className="text-cyan-400 w-5 h-5 mb-1" /> :
                                    <TrendingDown className="text-magenta-500 w-5 h-5 mb-1" />
                                }
                            </div>
                            <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: scoreData ? `${(scoreData.score / 1000) * 100}%` : 0 }}
                                    className={clsx(
                                        "h-full shadow-[0_0_10px]",
                                        scoreData?.score && scoreData.score > 800 ? "bg-cyan-400 shadow-cyan-400" : "bg-magenta-500 shadow-magenta-500"
                                    )}
                                />
                            </div>
                            <p className="text-[10px] text-slate-500 font-mono mt-4 uppercase">
                                {scoreData ? `Actualizado: ${new Date(scoreData.created_at).toLocaleDateString()}` : 'Calculando score...'}
                            </p>
                        </div>
                    </GlassCard>

                    <GlassCard title="SEVERIDAD DE VULNERABILIDADES">
                        <div className="h-48 w-full relative">
                            <SeverityDonut counts={stats?.severity_counts || {}} />
                        </div>
                    </GlassCard>

                    <ComplianceStatus />
                </div>

                {/* Main Visualizer */}
                <div className="md:col-span-2">
                    <GlassCard title="TENDENCIA DE RIESGO (30 DÍAS)" glowColor="cyan">
                        <div className="h-[300px] w-full mt-4 relative">
                            <RiskAreaChart data={stats?.risk_trend || []} />
                        </div>
                    </GlassCard>
                </div>

                {/* Side Panels */}
                <div className="md:col-span-1 space-y-6">
                    <GlassCard title="TOP ACTIVOS VULNERABLES (CRÍTICO)">
                        <TopAssetsList assets={stats?.top_assets || []} />
                    </GlassCard>
                    <ThreatIntelFeed />
                </div>

            </div>
            {/* Hidden Report Template for Capture */}
            <div className="fixed -left-[2000px] top-0 pointer-events-none" aria-hidden="true">
                {reportData && (
                    <SecurityReport
                        organizationName="BC FABRIC SAS_AGENT_NODE"
                        metrics={reportData.metrics}
                        assets={reportData.assets}
                        aiSummary={reportData.aiSummary}
                    />
                )}
            </div>
        </div>
    );
}
