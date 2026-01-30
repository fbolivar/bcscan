import { aiService } from '@/features/ai/services/aiService';

export const remediationService = {
    async generateIacFix(vulnerability: { title: string, description: string, cloud_provider?: string }): Promise<string> {
        const prompt = `
        You are a DevSecOps Expert. Generate a specific Infrastructure-as-Code (IaC) block to REMEDIATE this vulnerability.
        
        Vulnerability: ${vulnerability.title}
        Context: ${vulnerability.description}
        Target Provider: ${vulnerability.cloud_provider || 'AWS/Terraform'}

        Output ONLY the code block (Terraform, CloudFormation, or Ansible). No conversational filler.
        Include comments explaining WHY this fixes the issue.
        `;

        // In a real app, we would have a specialized endpoint. For now, reusing ragQuery or similar AI interface.
        // Assuming aiService has a generic 'ask' or similar, or I can use ragQuery with a specific prefix.
        // Since aiService.ragQuery returns { explanation, sql, type }, I'll use a new method or adapt.

        // Let's assume we can use the ragQuery for now, or better, add a method to aiService if needed.
        // But for MVP transparency in this file, I'll simulate or reuse existing.

        // Actually, let's just use aiService.ragQuery but framed as a "Fix" request.
        const response = await aiService.ragQuery(`GENERATE_FIX: ${prompt}`, 'system');

        return response.explanation; // The AI service usually puts text in explanation.
    }
};
