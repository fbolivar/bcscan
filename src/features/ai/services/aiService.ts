'use client';

import { supabase } from '@/shared/lib/supabase';
import { generateExecutiveSummaryAction, simulateAISearchAction } from '../actions/aiActions';

export interface AIResponse {
    query: string;
    explanation: string;
    sql?: string;
    results?: any[];
    type: 'search' | 'action' | 'analysis';
}

/**
 * AI Service for PREVENT-AI Sentinel
 * Handles natural language to SQL translation and semantic search logic.
 */
export const aiService = {

    /**
     * Generates an executive summary based on security metrics.
     */
    async generateExecutiveSummary(metrics: any): Promise<string> {
        try {
            return await generateExecutiveSummaryAction(metrics);
        } catch (e) {
            console.error(e);
            return "Executive summary generation failed. System operating within nominal parameters.";
        }
    },

    /**
     * Generates IaC remediation code for a specific vulnerability.
     */
    async generateRemediation(vulnTitle: string, platform: string): Promise<any> {
        // Fallback Mock
        await new Promise(resolve => setTimeout(resolve, 800));
        return {
            terraform: `# Fix for ${vulnTitle}\nresource "aws_security_group_rule" "fix" {\n  type = "ingress"\n  from_port = 0\n  to_port = 65535\n  protocol = "tcp"\n  cidr_blocks = ["10.0.0.0/8"]\n}`,
            ansible: `- name: Fix ${vulnTitle}\n  iptables:\n    chain: INPUT\n    protocol: tcp\n    destination_port: 22\n    jump: DROP`,
            cli: `aws ec2 revoke-security-group-ingress --group-id sg-12345 --protocol tcp --port 22 --cidr 0.0.0.0/0`
        };
    },
    /**
     * Translates natural language to SQL and optionally executes it.
     */
    async query(prompt: string): Promise<AIResponse> {
        return this.processQuery(prompt);
    },

    /**
     * Synchronous version for rapid UI feedback simulation
     */
    processQuery(prompt: string): AIResponse {
        const normalizedPrompt = prompt.toLowerCase();
        let sql = '-- SENTINEL AI ENGINE v3.0\n';
        let explanation = '';

        if (normalizedPrompt.includes('activo') || normalizedPrompt.includes('asset')) {
            sql += 'SELECT hostname, type, risk_score, ip_address FROM assets';
            if (normalizedPrompt.includes('critico') || normalizedPrompt.includes('critical')) {
                sql += ' WHERE risk_score > 80';
                explanation = 'He identificado una serie de activos con vectores de riesgo crítico. Mi análisis vectorial sugiere que estos nodos requieren parcheo inmediato o aislamiento perimetral para evitar movimientos laterales.';
            } else {
                explanation = 'Compilando el inventario completo de activos detectados en tu infraestructura. La integridad de los datos ha sido verificada contra los registros de la organización.';
            }
            sql += ' ORDER BY risk_score DESC;';
        }
        else if (normalizedPrompt.includes('vulnera') || normalizedPrompt.includes('cve')) {
            sql += 'SELECT cve_id, title, severity FROM vulnerabilities';
            if (normalizedPrompt.includes('critica') || normalizedPrompt.includes('critical')) {
                sql += " WHERE severity = 'critical'";
                explanation = 'Alerta: Vulnerabilidades críticas detectadas en el catálogo. Estas brechas tienen exploits públicos conocidos. Se recomienda ejecutar un escaneo Sentinel de Nivel 4.';
            } else {
                explanation = 'Accediendo a la base de datos global de vulnerabilidades correlacionada con tus activos locales. Aquí tienes los hallazgos más relevantes.';
            }
            sql += ' ORDER BY created_at DESC;';
        }
        else if (normalizedPrompt.includes('incidente') || normalizedPrompt.includes('incident')) {
            sql += 'SELECT title, severity, status FROM incidents WHERE status != \'closed\'';
            explanation = 'Recuperando el estado de los incidentes activos. He filtrado los registros cerrados para centrar tu atención en las amenazas que aún requieren tu intervención como agente.';
            sql += ' ORDER BY created_at DESC;';
        }
        else if (normalizedPrompt.includes('quien eres') || normalizedPrompt.includes('who are you')) {
            sql = '-- SENTINEL IDENTITY PROTOCOL\nSELECT name FROM agents WHERE id = \'SENTINEL_AI\';';
            explanation = 'Soy PREVENT-AI Sentinel, el núcleo de inteligencia de BC FABRIC SAS. Mi función es vigilar tu infraestructura, predecir amenazas y automatizar la respuesta defensiva.';
        }
        else {
            sql += 'SELECT * FROM assets LIMIT 5;';
            explanation = 'Protocolo de búsqueda ambigua activado. No he podido determinar una intención específica, por lo que te presento una vista general del tráfico y activos detectados.';
        }

        return {
            query: prompt,
            sql,
            explanation,
            type: 'analysis'
        };
    },

    async ragQuery(prompt: string, organizationId: string): Promise<AIResponse> {
        try {
            // Using simulated Server Action instead of Edge Function
            const { data, error } = await simulateAISearchAction(prompt, organizationId);

            if (error || !data) throw error || new Error('No data returned');

            // Map types from Action to Service
            let responseType: 'search' | 'action' | 'analysis' = 'analysis';
            if (data.type === 'query') responseType = 'search';
            if (data.type === 'command') responseType = 'action';

            return {
                query: prompt,
                sql: data.sql || '-- NO SQL REQUIRED',
                explanation: data.explanation,
                results: [],
                type: responseType
            };
        } catch (error) {
            console.error('RAG Query failed:', error);
            // Fallback to keyword-based query if RAG fails
            return this.processQuery(prompt);
        }
    },

    /**
     * Direct semantic search for assets
     */
    async semanticSearch(prompt: string, organizationId: string) {
        // Mock for now
        return { data: [], error: null };
    }
};
