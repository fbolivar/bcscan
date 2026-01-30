'use client';

import React, { useEffect, useState } from 'react';
import { useAuthStore } from '@/features/auth/store/authStore';
import { complianceService } from '@/features/compliance/services/complianceService';
import { ComplianceStatus } from '@/features/compliance/types';
import { ComplianceFrameworkCard } from '@/features/compliance/components/ComplianceFrameworkCard';
import { GlassCard } from '@/shared/components/cyberpunk/GlassCard';
import { FileText, ShieldCheck, Download, Loader2, CheckCircle } from 'lucide-react';
import { clsx } from 'clsx';

export default function CompliancePage() {
    const { organizationId } = useAuthStore();
    const [report, setReport] = useState<ComplianceStatus[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedFramework, setSelectedFramework] = useState<string | null>(null);
    const [showAllControls, setShowAllControls] = useState(false);

    useEffect(() => {
        if (!organizationId) return;
        const fetchCompliance = async () => {
            try {
                const data = await complianceService.getComplianceReport(organizationId);
                setReport(data);
            } catch (e) {
                console.error("Compliance Fetch Error:", e);
            } finally {
                setLoading(false);
            }
        };
        fetchCompliance();
    }, [organizationId]);

    const handleExport = () => {
        const dataStr = JSON.stringify(report, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `sentinel_compliance_report_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const filteredDetails = report
        .filter(r => selectedFramework ? r.framework_id === selectedFramework : true)
        .flatMap(r => r.details.map(d => ({ ...d, framework_id: r.framework_id })))
        .filter(d => showAllControls || d.status === 'fail');

    return (
        <div className="min-h-screen bg-black text-slate-100 p-6 space-y-8 relative">
            <div className="fixed inset-0 bg-[radial-gradient(circle_at_0%_0%,rgba(16,185,129,0.05)_0%,rgba(0,0,0,1)_70%)] -z-10" />

            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tighter text-lime-400">COMPLIANCE ENGINE</h1>
                    <p className="text-xs font-mono text-slate-500 uppercase">Automated Cross-Walking & Audit Readiness</p>
                </div>
                <button
                    onClick={handleExport}
                    className="bg-lime-900/20 border border-lime-500/30 text-lime-400 px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-lime-900/40 transition-all active:scale-95"
                >
                    <Download className="w-4 h-4" />
                    EXPORT AUDIT REPORT
                </button>
            </header>

            {loading ? (
                <div className="flex h-64 items-center justify-center">
                    <Loader2 className="w-8 h-8 text-lime-500 animate-spin" />
                </div>
            ) : (
                <div className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {report.map(status => (
                            <div key={status.framework_id} className={clsx("transition-all duration-300", selectedFramework && selectedFramework !== status.framework_id && "opacity-40 grayscale")}>
                                <ComplianceFrameworkCard
                                    status={status}
                                    onClick={() => setSelectedFramework(selectedFramework === status.framework_id ? null : status.framework_id)}
                                />
                            </div>
                        ))}

                        {report.length === 0 && (
                            <div className="col-span-full">
                                <GlassCard>
                                    <div className="text-center py-12 text-slate-500">
                                        <ShieldCheck className="w-12 h-12 mx-auto mb-4 opacity-50" />
                                        No compliance data available. Ensure vulnerabilities are scanned first.
                                    </div>
                                </GlassCard>
                            </div>
                        )}
                    </div>

                    <GlassCard title={selectedFramework ? `DETAILED CONTROLS: ${selectedFramework.toUpperCase()}` : "REGULATORY MAPPING MATRIX"}>
                        <div className="flex justify-end mb-4">
                            <label className="flex items-center gap-2 text-xs font-mono text-slate-400 cursor-pointer select-none">
                                <input
                                    type="checkbox"
                                    checked={showAllControls}
                                    onChange={(e) => setShowAllControls(e.target.checked)}
                                    className="rounded border-slate-700 bg-slate-900 text-lime-500 focus:ring-lime-500/50 accent-lime-500"
                                />
                                SHOW ALL CONTROLS (INCLUDING PASSING)
                            </label>
                        </div>

                        <div className="overflow-x-auto max-h-[500px] overflow-y-auto custom-scrollbar">
                            <table className="w-full text-left text-sm text-slate-400">
                                <thead className="text-xs uppercase font-mono text-lime-500 border-b border-white/10 sticky top-0 bg-black/90 backdrop-blur z-10">
                                    <tr>
                                        <th className="px-4 py-2">Framework Control</th>
                                        <th className="px-4 py-2">Mapped Vulnerabilities</th>
                                        <th className="px-4 py-2 text-right">Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredDetails.length > 0 ? filteredDetails.map((d, i) => (
                                        <tr key={`${d.framework_id}-${d.control_code}-${i}`} className="border-b border-white/5 hover:bg-white/5">
                                            <td className="px-4 py-3 align-top w-1/3">
                                                <div className="font-bold text-white flex items-center gap-2">
                                                    {d.control_code}
                                                    {d.status === 'pass' && <CheckCircle className="w-3 h-3 text-lime-500" />}
                                                </div>
                                                <div className="text-xs opacity-70">{d.framework_id}</div>
                                            </td>
                                            <td className="px-4 py-3 align-top">
                                                {d.associated_vulnerabilities.length > 0 ? (
                                                    <div className="space-y-1">
                                                        {d.associated_vulnerabilities.map(v => (
                                                            <div key={v.id} className="flex items-center gap-2 text-xs">
                                                                <span className={clsx(
                                                                    "w-2 h-2 rounded-full shrink-0",
                                                                    v.severity === 'critical' ? "bg-magenta-500" : "bg-red-500"
                                                                )} />
                                                                <span className="truncate max-w-md">{v.title}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <span className="text-xs italic opacity-30">No vulnerabilities triggered this control</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-right font-mono font-bold align-top">
                                                {d.status === 'fail' ? (
                                                    <span className="text-magenta-500 bg-magenta-500/10 px-2 py-1 rounded text-[10px]">NON-COMPLIANT</span>
                                                ) : (
                                                    <span className="text-lime-500 bg-lime-500/10 px-2 py-1 rounded text-[10px]">COMPLIANT</span>
                                                )}
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan={3} className="px-4 py-12 text-center text-slate-500">
                                                No controls match the current filter.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </GlassCard>
                </div>
            )}
        </div>
    );
}
