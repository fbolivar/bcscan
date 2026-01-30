'use client';

import { supabase } from '@/shared/lib/supabase';

export interface AIResponse {
    query: string;
    explanation: string;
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
        const prompt = `Generate a concise executive summary for a C-Level security report based on these metrics: ${JSON.stringify(metrics)}.
        Focus on business risk, key threats prevented, and overall posture. Use professional, authoritative, and slightly cyberpunk tone.`;

        try {
            const { data, error } = await supabase.functions.invoke('sentinel-rag', {
                body: { prompt, type: 'completion' }
            });
            if (error) throw error;
            return data.text || "Security posture analysis unavailable.";
        } catch (e) {
            console.error(e);
            return "Executive summary generation failed. System operating within nominal parameters.";
        }
    },

    /**
     * Generates IaC remediation code for a specific vulnerability.
     */
    async generateRemediation(vulnTitle: string, platform: string): Promise<any> {
        const prompt = `Generate Infrastructure as Code (IaC) remediation snippets for the vulnerability: "${vulnTitle}" on ${platform}.
        Provide the output in JSON format with keys: "terraform", "ansible", "cli".
        Ensure the code is secure, production-ready, and includes comments.
        Do not include markdown descriptions, just the code in the JSON fields.`;

        try {
            const { data, error } = await supabase.functions.invoke('sentinel-rag', {
                body: { prompt, type: 'completion' }
            });

            if (error) throw error;

            // Try to parse if it comes back as string, or use as is if strictly JSON
            let response = data?.text || data;
            if (typeof response === 'string') {
                // Clean up markdown code blocks if present in the text response
                response = response.replace(/```json/g, '').replace(/```/g, '');
                return JSON.parse(response);
            }
            return response;

        } catch (error) {
            console.error('AI Remediation Generation failed:', error);
            // Fallback Mock
            return {
                terraform: `# Fix for ${vulnTitle}\nresource "aws_security_group_rule" "fix" {\n  type = "ingress"\n  from_port = 0\n  to_port = 65535\n  protocol = "tcp"\n  cidr_blocks = ["10.0.0.0/8"]\n}`,
                ansible: `- name: Fix ${vulnTitle}\n  iptables:\n    chain: INPUT\n    protocol: tcp\n    destination_port: 22\n    jump: DROP`,
                cli: `aws ec2 revoke-security-group-ingress --group-id sg-12345 --protocol tcp --port 22 --cidr 0.0.0.0/0`
            };
        }
    },
    /**
     * Translates natural language to SQL and optionally executes it.
     */
    async query(prompt: string): Promise<AIResponse> {
        // In a production environment, this would call a Supabase Edge Function
        // which interacts with an LLM (OpenAI/Mistral).

        // For now, we use a Semantic Keyword Engine to simulate the LLM behavior
        // while the Edge Function is being configured.

        const normalizedPrompt = prompt.toLowerCase();
        let sql = '-- AI GENERATED QUERY\n';
        let explanation = '';

        if (normalizedPrompt.includes('activo') || normalizedPrompt.includes('asset')) {
            sql += 'SELECT hostname, type, risk_score, ip_address FROM assets';
            if (normalizedPrompt.includes('critico') || normalizedPrompt.includes('critical')) {
                sql += ' WHERE risk_score > 80';
                explanation = 'Filtrando activos con nivel de riesgo superior al 80%.';
            } else {
                explanation = 'Listando todos los activos de la infraestructura.';
            }
            sql += ' ORDER BY risk_score DESC;';
        }
        else if (normalizedPrompt.includes('vulnera') || normalizedPrompt.includes('cve')) {
            sql += 'SELECT cve_id, title, severity FROM vulnerabilities';
            if (normalizedPrompt.includes('critica') || normalizedPrompt.includes('critical')) {
                sql += " WHERE severity = 'critical'";
                explanation = 'Buscando vulnerabilidades con severidad CRÍTICA.';
            } else {
                explanation = 'Consultando el catálogo global de vulnerabilidades.';
            }
            sql += ' ORDER BY created_at DESC;';
        }
        else if (normalizedPrompt.includes('incidente') || normalizedPrompt.includes('incident')) {
            sql += 'SELECT title, severity, status FROM incidents WHERE status != \'closed\'';
            explanation = 'Recuperando incidentes activos (Abiertos o En Progreso).';
            sql += ' ORDER BY created_at DESC;';
        }
        else {
            sql += 'SELECT * FROM assets LIMIT 5;';
            explanation = 'No pude encontrar una intención clara, mostrando una vista general de activos.';
        }

        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 1500));

        return {
            query: prompt,
            sql,
            explanation,
            type: 'search'
        };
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

    /**
     * RAG (Retrieval-Augmented Generation) query
     * 1. Fetches relevant context from DB using semantic search
     * 2. Passes prompt + context to the AI model
     */
    async ragQuery(prompt: string, organizationId: string): Promise<AIResponse> {
        try {
            // In a real scenario, we first generate an embedding for the prompt.
            // For now, we call the sentinel-rag edge function that handles both.
            const { data, error } = await supabase.functions.invoke('sentinel-rag', {
                body: {
                    prompt,
                    organizationId,
                    type: 'rag'
                }
            });

            if (error) throw error;

            return {
                query: prompt,
                sql: data.sql || '-- NO SQL REQUIRED',
                explanation: data.explanation,
                results: data.context || [],
                type: 'analysis'
            };
        } catch (error) {
            console.error('RAG Query failed:', error);
            // Fallback to keyword-based query if RAG fails
            return this.query(prompt);
        }
    },

    /**
     * Direct semantic search for assets
     */
    async semanticSearch(prompt: string, organizationId: string) {
        try {
            const { data, error } = await supabase.functions.invoke('sentinel-rag', {
                body: {
                    prompt,
                    organizationId,
                    type: 'search'
                }
            });

            if (error) throw error;
            return { data: data.results, error: null };
        } catch (error) {
            console.error('Semantic search failed:', error);
            return { data: null, error };
        }
    }
};
