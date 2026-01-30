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
    Loader2,
    Settings,
    Plus,
    Lock,
    Unlock,
    RefreshCw
} from 'lucide-react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';
import { GlassCard } from '@/shared/components/cyberpunk/GlassCard';
import { useAuthStore } from '@/features/auth/store/authStore';
import { useGridWidgetStore, GridWidgetType } from '../store/gridWidgetStore';
import { ResizableGridWidget } from './ResizableGridWidget';
import { aiService, AIResponse } from '@/features/ai/services/aiService';
import { scannerService } from '@/features/security/services/scannerService';
import { reportService } from '@/features/security/services/reportService';
import { AITerminal } from '@/features/ai/components/AITerminal';
import { SecurityReport } from '@/features/security/components/SecurityReport';
import { assetService } from '@/features/assets/services/assetService';
import { incidentService } from '@/features/security/services/incidentService';
import { dashboardService } from '../services/dashboardService';
import { DashboardStats } from '../types';
import { supabase } from '@/shared/lib/supabase';

// Components
import { RiskAreaChart } from './RiskAreaChart';
import { SeverityDonut } from './SeverityDonut';
import { TopAssetsList } from './TopAssetsList';
import { ThreatIntelFeed } from './ThreatIntelFeed';
import { ComplianceStatus } from './ComplianceStatus';
import { FirewallAlertStream } from './FirewallAlertStream';
import { AddWidgetModal } from './AddWidgetModal';

export default function CommandCenter() {
    const [searchQuery, setSearchQuery] = React.useState('');
    const [stats, setStats] = React.useState<DashboardStats | null>(null);
    const [isScanning, setIsScanning] = React.useState(false);
    const [aiOutput, setAiOutput] = React.useState<AIResponse | null>(null);
    const [scanResult, setScanResult] = React.useState<any>(null);
    const [isGenerating, setIsGenerating] = React.useState(false);
    const [reportData, setReportData] = React.useState<{ assets: any[], metrics: any, aiSummary?: string } | null>(null);
    const [showAddWidget, setShowAddWidget] = React.useState(false);

    const { organizationId } = useAuthStore();
    const {
        widgets: gridWidgets,
        isEditMode,
        setEditMode,
        resetLayout
    } = useGridWidgetStore();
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

        // Fetch dashboard stats with error handling
        const fetchStats = async () => {
            try {
                const result = await dashboardService.getStats();
                console.log('[Dashboard] Stats fetched:', result);
                setStats(result);
            } catch (err) {
                console.error('[Dashboard] Error fetching stats:', err);
                // Fallback to empty stats
                setStats({
                    severity_counts: {},
                    risk_trend: [],
                    top_assets: []
                });
            }
        };
        fetchStats();
    }, [organizationId]);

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
            setReportData({ assets: assets || [], metrics, aiSummary });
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
        if (!organizationId) return;
        setIsScanning(true);
        setScanResult(null);
        try {
            const data = await scannerService.runScan(organizationId);
            setScanResult(data);
        } catch (error) {
            console.error('Scan failed:', error);
        } finally {
            setIsScanning(false);
        }
    };

    const renderWidgetContent = (type: GridWidgetType) => {
        switch (type) {
            case 'score':
                return (
                    <div className="py-2">
                        <div className="flex items-end gap-2 mb-2">
                            <span className={clsx(
                                "text-5xl font-bold tracking-tighter",
                                scoreData?.score && scoreData.score > 800 ? "text-cyan-400" : "text-magenta-500"
                            )}>
                                {scoreData ? scoreData.score : '---'}
                            </span>
                            <span className="text-sm font-mono text-slate-500 pb-1">/1000</span>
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
                    </div>
                );
            case 'severity':
                return <SeverityDonut counts={stats?.severity_counts || {}} />;
            case 'vulnerable_assets':
                return <TopAssetsList assets={stats?.top_assets || []} />;
            case 'risk_trend':
                return <RiskAreaChart data={stats?.risk_trend || []} />;
            case 'compliance':
                return <ComplianceStatus />;
            case 'alerts':
                return <FirewallAlertStream />;
            case 'intel':
                return <ThreatIntelFeed />;
            default:
                return <div className="text-slate-500">Widget content not available</div>;
        }
    };

    const getWidgetTitle = (type: GridWidgetType) => {
        switch (type) {
            case 'score': return 'PREVENT SCORE (GAMIFICATION)';
            case 'severity': return 'SEVERIDAD DE VULNERABILIDADES';
            case 'vulnerable_assets': return 'TOP ACTIVOS EN RIESGO';
            case 'risk_trend': return 'TENDENCIA DE RIESGO (30 DÍAS)';
            case 'compliance': return 'CUMPLIMIENTO NORMATIVO';
            case 'alerts': return 'STREAM PERIMETRAL (FW)';
            case 'intel': return 'INTELIGENCIA DE AMENAZAS';
            default: return 'WIDGET';
        }
    };

    return (
        <div className="min-h-screen bg-black text-slate-100 p-6 font-sans overflow-x-hidden relative" id="dashboard-report-area">
            {/* Background Grid Ambience */}
            <div className="fixed inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(16,24,39,1)_0%,rgba(0,0,0,1)_100%)] -z-20" />
            <div className="fixed inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:40px_40px] -z-10" />

            {/* Header Control Panel */}
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4 sticky top-0 z-30 bg-black/50 backdrop-blur-md p-4 rounded-xl border border-white/5">
                <div className="w-full md:w-auto">
                    <h1 className="text-lg md:text-xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600">
                        SENTINEL <span className="font-light text-slate-400">COMMAND_CENTER</span>
                    </h1>
                    <p className="text-[9px] md:text-[10px] font-mono text-cyan-500/70 uppercase tracking-widest">
                        State: {isScanning ? "Scanning..." : "Idle"} // {isEditMode ? "EDITOR_ACTIVE" : "OPERATIONAL"}
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    <div className="relative w-full md:w-48">
                        <input
                            type="text"
                            placeholder="IA COMMAND..."
                            className="bg-slate-900/50 border border-slate-800 rounded-lg pl-8 pr-4 py-1.5 text-xs w-full focus:border-cyan-500/50 outline-none font-mono"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={handleAISearch}
                        />
                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                    </div>

                    <div className="flex gap-2 w-full md:w-auto">
                        <button
                            onClick={() => setEditMode(!isEditMode)}
                            className={clsx(
                                "flex-1 md:flex-none px-3 py-1.5 rounded-lg text-[10px] font-mono border transition-all flex items-center justify-center gap-2",
                                isEditMode ? "bg-amber-500/20 border-amber-500 text-amber-500" : "bg-white/5 border-white/10 text-slate-400"
                            )}
                        >
                            {isEditMode ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                            {isEditMode ? 'GUARDAR' : 'EDITAR'}
                        </button>

                        {isEditMode && (
                            <>
                                <button
                                    onClick={() => setShowAddWidget(true)}
                                    className="bg-cyan-500/20 border border-cyan-500 text-cyan-400 px-3 py-1.5 rounded-lg text-[10px] font-mono flex items-center justify-center gap-2"
                                >
                                    <Plus className="w-3.5 h-3.5" /> AÑADIR
                                </button>
                                <button
                                    onClick={resetLayout}
                                    className="bg-rose-500/10 border border-rose-500/30 text-rose-500 px-3 py-1.5 rounded-lg text-[10px] font-mono flex items-center justify-center"
                                >
                                    <RefreshCw className="w-3.5 h-3.5" />
                                </button>
                            </>
                        )}
                    </div>

                    <div className="flex gap-2 w-full md:w-auto">
                        <button
                            onClick={handleStartScan}
                            disabled={isScanning}
                            className="flex-1 md:flex-none bg-cyan-500/10 border border-cyan-500/30 px-3 py-1.5 rounded-lg text-cyan-400 text-[10px] font-mono hover:bg-cyan-500/20 disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            {isScanning ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5" />}
                            ESCANEO
                        </button>

                        <button
                            onClick={handleGenerateReport}
                            className="flex-1 md:flex-none bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg text-slate-400 text-[10px] font-mono hover:bg-white/10 flex items-center justify-center gap-2"
                        >
                            <FileDown className="w-3.5 h-3.5" /> REPORTE
                        </button>
                    </div>
                </div>
            </header>

            {/* AI Output Terminal */}
            {aiOutput && (
                <div className="mb-8 max-w-4xl mx-auto">
                    <AITerminal
                        title={`SENTINEL AI_INSIGHT: ${aiOutput.query.toUpperCase()}`}
                        content={aiOutput.explanation}
                        sql={aiOutput.sql}
                        type={aiOutput.type}
                    />
                </div>
            )}

            {/* CSS Grid Widget Layout with Resizable Widgets */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 auto-rows-auto">
                {gridWidgets
                    .sort((a, b) => a.order - b.order)
                    .map((widget) => (
                        <ResizableGridWidget
                            key={widget.id}
                            widget={widget}
                            title={getWidgetTitle(widget.id)}
                            noPadding={['alerts', 'intel', 'vulnerable_assets'].includes(widget.id)}
                        >
                            {renderWidgetContent(widget.id)}
                        </ResizableGridWidget>
                    ))}
            </div>

            {/* Add Widget Modal */}
            <AddWidgetModal
                isOpen={showAddWidget}
                onClose={() => setShowAddWidget(false)}
            />

            {/* Hidden Report Template */}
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
