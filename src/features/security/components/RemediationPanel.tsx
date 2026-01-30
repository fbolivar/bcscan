import React, { useState } from 'react';
import { remediationService } from '@/features/compliance/services/remediationService';
import { Loader2, Copy, Check, Terminal, ExternalLink, Shield, GitBranch } from 'lucide-react';
import { clsx } from 'clsx';
import { motion } from 'framer-motion';

interface Props {
    vulnerability: any;
    onClose: () => void;
}

export function RemediationPanel({ vulnerability, onClose }: Props) {
    const [iacCode, setIacCode] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [copied, setCopied] = useState(false);
    const [applying, setApplying] = useState(false);
    const [applied, setApplied] = useState(false);

    const handleApplyToRepo = async () => {
        setApplying(true);
        // Simulate API call to create PR
        await new Promise(resolve => setTimeout(resolve, 2000));
        setApplying(false);
        setApplied(true);
    };

    const handleGenerate = async () => {
        setLoading(true);
        try {
            const code = await remediationService.generateIacFix({
                title: vulnerability.title,
                description: vulnerability.description,
                cloud_provider: vulnerability.cloud_provider
            });
            setIacCode(code);
        } catch (e) {
            console.error(e);
            setIacCode("# Error generating remediation code. Please consult manual docs.");
        } finally {
            setLoading(false);
        }
    };

    const handleCopy = () => {
        if (iacCode) {
            navigator.clipboard.writeText(iacCode);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-start gap-4 p-4 bg-slate-900/50 rounded-lg border border-white/5">
                <div className="p-2 bg-magenta-500/10 rounded border border-magenta-500/20 text-magenta-500">
                    <Shield className="w-6 h-6" />
                </div>
                <div>
                    <h4 className="font-bold text-slate-200 text-sm">Target Vulnerability</h4>
                    <p className="text-xs text-slate-400 mt-1">{vulnerability.title}</p>
                    <div className="flex gap-2 mt-2">
                        <span className="text-[10px] bg-slate-800 px-2 py-1 rounded text-slate-400 font-mono">ID: {vulnerability.cve_id || 'INTERNAL-MISCONFIG'}</span>
                    </div>
                </div>
            </div>

            {!iacCode && !loading && (
                <div className="text-center py-8">
                    <p className="text-slate-400 text-sm mb-6">
                        Sentinel AI can generate a Terrafrom/Ansible block to fix this misconfiguration.
                    </p>
                    <button
                        onClick={handleGenerate}
                        className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-lg transition-all flex items-center gap-2 mx-auto shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_30px_rgba(6,182,212,0.5)]"
                    >
                        <Terminal className="w-5 h-5" />
                        GENERATE IaC FIX
                    </button>
                    <p className="text-[10px] text-slate-500 mt-4 max-w-xs mx-auto">
                        DISCLAIMER: Always review AI-generated code before applying to production infrastructure.
                    </p>
                </div>
            )}

            {loading && (
                <div className="py-12 flex flex-col items-center justify-center gap-4">
                    <Loader2 className="w-10 h-10 text-cyan-500 animate-spin" />
                    <div className="text-cyan-400 font-mono text-sm animate-pulse">ANALYZING INFRASTRUCTURE CONTEXT...</div>
                    <div className="text-slate-500 text-xs font-mono">Writing Terraform Configuration...</div>
                </div>
            )}

            {iacCode && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="relative"
                >
                    <div className="absolute top-0 right-0 p-2 z-10">
                        <button
                            onClick={handleCopy}
                            className="p-2 bg-slate-800 hover:bg-slate-700 rounded text-slate-400 hover:text-white transition-colors border border-white/5"
                            title="Copy Code"
                        >
                            {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                        </button>
                    </div>

                    <div className="bg-[#0d1117] rounded-lg border border-white/10 overflow-hidden font-mono text-xs">
                        <div className="flex items-center justify-between px-4 py-2 border-b border-white/5 bg-white/5">
                            <span className="text-slate-400">remediation.tf</span>
                            <span className="text-[10px] text-slate-500 uppercase">HCL / Terraform</span>
                        </div>
                        <pre className="p-4 overflow-x-auto text-slate-300">
                            <code>{iacCode}</code>
                        </pre>
                    </div>

                    <div className="flex justify-end gap-3 mt-6">
                        <button onClick={onClose} className="px-4 py-2 text-slate-400 hover:text-white text-sm">
                            Close
                        </button>
                        <button
                            onClick={handleApplyToRepo}
                            disabled={applying || applied}
                            className={clsx(
                                "px-4 py-2 rounded font-bold text-sm flex items-center gap-2 transition-all",
                                applied
                                    ? "bg-green-600/20 text-green-400 border border-green-500/30"
                                    : "bg-green-600 hover:bg-green-500 text-white shadow-[0_0_15px_rgba(34,197,94,0.3)]",
                                applying && "opacity-70 cursor-wait"
                            )}
                        >
                            {applying && <Loader2 className="w-4 h-4 animate-spin" />}
                            {applied && <Check className="w-4 h-4" />}
                            {!applying && !applied && <GitBranch className="w-4 h-4" />}
                            {applying ? 'CREATING PR...' : applied ? 'PR CREATED ✓' : 'APPLY TO REPO'}
                        </button>
                    </div>
                </motion.div>
            )}
        </div>
    );
}
