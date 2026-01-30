'use server';

import { createClient } from '@/lib/supabase/server';

export interface AISearchResult {
    explanation: string;
    sql?: string;
    type: 'insight' | 'query' | 'command';
    query: string;
}

export async function simulateAISearchAction(query: string, organizationId: string): Promise<{ data?: AISearchResult, error?: string }> {
    // 1. Simulate AI Processing Delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    const keywords = query.toLowerCase();

    // 2. Simple Rule-Based Response (Mocking the RAG behavior)
    if (keywords.includes('vulnerable') || keywords.includes('riesgo')) {
        return {
            data: {
                query,
                type: 'insight',
                explanation: 'He analizado tus activos. La mayor concentración de riesgo se encuentra en los servidores Linux desactualizados (Ubuntu 18.04). Se recomienda parchear CVE-2023-3456 prioritariamente.',
                sql: `SELECT * FROM assets WHERE risk_score > 70 AND os_family = 'Linux';`
            }
        };
    }

    if (keywords.includes('cuantos') || keywords.includes('total')) {
        return {
            data: {
                query,
                type: 'query',
                explanation: 'Aquí tienes el recuento total de activos registrados en la organización.',
                sql: `SELECT COUNT(*) FROM assets WHERE organization_id = '${organizationId}';`
            }
        };
    }

    // Default Fallback
    return {
        data: {
            query,
            type: 'insight',
            explanation: `Entendido. Estoy monitoreando "${query}" en los logs de tráfico. No se detectan anomalías inmediatas, pero mantendré la vigilancia sobre este vector.`,
        }
    };
}

export async function generateExecutiveSummaryAction(metrics: any): Promise<string> {
    await new Promise(resolve => setTimeout(resolve, 1000));

    const riskLevel = metrics.riskScore > 700 ? 'BAJO' : metrics.riskScore > 400 ? 'MEDIO' : 'CRÍTICO';

    return `
        RESUMEN EJECUTIVO:
        El nivel de riesgo actual de la organización es ${riskLevel} (Score: ${metrics.riskScore}/1000).
        
        Se han detectado ${metrics.openIncidents} incidentes activos que requieren atención inmediata.
        La superficie de ataque consta de ${metrics.assetCount} activos, con un nivel de cumplimiento del ${metrics.compliancePercent}%.
        
        RECOMENDACIÓN:
        Priorizar la remediación de los activos críticos listados en este reporte y aislar los hosts comprometidos.
    `.trim();
}
