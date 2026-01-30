'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Zap, AlertTriangle, Monitor, Database, Printer } from 'lucide-react';

interface Node {
    id: string;
    name: string;
    type: 'iot' | 'server' | 'endpoint';
    x: number;
    y: number;
}

interface Edge {
    source: string;
    target: string;
    risk: number;
    vulnName: string;
}

export function AttackPathGraph() {
    // Manual nodes for demonstration based on the user's request (IoT -> DB)
    const nodes: Node[] = [
        { id: '1', name: 'HP PRINTER (IOT)', type: 'iot', x: 100, y: 150 },
        { id: '2', name: 'MAIN GATEWAY', type: 'endpoint', x: 300, y: 150 },
        { id: '3', name: 'DB-PROD-01', type: 'server', x: 500, y: 150 },
    ];

    const edges: Edge[] = [
        { source: '1', target: '2', risk: 85, vulnName: 'Default Credentials' },
        { source: '2', target: '3', risk: 70, vulnName: 'Lateral Movement' },
    ];

    const getIcon = (type: string) => {
        switch (type) {
            case 'iot': return <Printer className="w-5 h-5" />;
            case 'server': return <Database className="w-5 h-5" />;
            default: return <Monitor className="w-5 h-5" />;
        }
    };

    return (
        <div className="relative w-full h-[300px] bg-slate-950/50 rounded-xl border border-slate-800 overflow-hidden">
            {/* Background Grid */}
            <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#0891b2_1px,transparent_1px),linear-gradient(to_bottom,#0891b2_1px,transparent_1px)] bg-[size:30px_30px]" />

            <svg className="absolute inset-0 w-full h-full pointer-events-none">
                {edges.map((edge, i) => {
                    const sourceNode = nodes.find(n => n.id === edge.source);
                    const targetNode = nodes.find(n => n.id === edge.target);
                    if (!sourceNode || !targetNode) return null;

                    return (
                        <g key={i}>
                            <motion.line
                                x1={sourceNode.x}
                                y1={sourceNode.y}
                                x2={targetNode.x}
                                y2={targetNode.y}
                                stroke="rgba(244, 63, 94, 0.4)"
                                strokeWidth="2"
                                strokeDasharray="5,5"
                                initial={{ pathLength: 0, opacity: 0 }}
                                animate={{
                                    pathLength: 1,
                                    opacity: 1,
                                    strokeDashoffset: [0, -20]
                                }}
                                transition={{
                                    duration: 2,
                                    repeat: Infinity,
                                    ease: "linear",
                                    pathLength: { duration: 1 }
                                }}
                            />
                            <circle cx={(sourceNode.x + targetNode.x) / 2} cy={(sourceNode.y + targetNode.y) / 2} r="3" fill="#f43f5e" />
                        </g>
                    );
                })}
            </svg>

            <div className="relative z-10 flex w-full h-full">
                {nodes.map((node) => (
                    <motion.div
                        key={node.id}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer"
                        style={{ left: node.x, top: node.y }}
                    >
                        <div className={`p-3 rounded-xl border-2 transition-all duration-300 ${node.type === 'iot' ? 'bg-amber-500/10 border-amber-500' :
                                node.type === 'server' ? 'bg-cyan-500/10 border-cyan-500' :
                                    'bg-slate-800 border-slate-600'
                            } group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(244,63,94,0.3)]`}>
                            <div className={node.type === 'iot' ? 'text-amber-500' : 'text-cyan-500'}>
                                {getIcon(node.type)}
                            </div>
                        </div>

                        <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 whitespace-nowrap">
                            <span className="text-[10px] font-mono font-bold text-slate-400 bg-black/80 px-2 py-0.5 rounded border border-slate-800">
                                {node.name}
                            </span>
                        </div>

                        {node.type === 'iot' && (
                            <motion.div
                                animate={{ opacity: [0, 1, 0] }}
                                transition={{ duration: 1, repeat: Infinity }}
                                className="absolute -top-1 -right-1"
                            >
                                <AlertTriangle className="w-4 h-4 text-rose-500" />
                            </motion.div>
                        )}
                    </motion.div>
                ))}
            </div>

            {/* Legend */}
            <div className="absolute bottom-4 left-4 flex gap-4 text-[9px] font-mono text-slate-500">
                <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-rose-500" /> VULNERABILITY PATH
                </div>
                <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-cyan-500" /> PROTECTED NODE
                </div>
            </div>

            <div className="absolute top-4 right-4 animate-pulse">
                <div className="flex items-center gap-2 bg-rose-500/10 border border-rose-500/30 px-3 py-1 rounded-full">
                    <Zap className="w-3 h-3 text-rose-500" />
                    <span className="text-[10px] font-black text-rose-500 tracking-tighter uppercase">Ruta de Ataque Detectada</span>
                </div>
            </div>
        </div>
    );
}
