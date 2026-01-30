import { supabase } from '@/shared/lib/supabase';

export interface SbomComponent {
    name: string;
    version: string;
    type?: string;
    purl?: string;
}

export const sbomService = {
    async uploadSBOM(organizationId: string, projectName: string, fileContent: string) {
        let parsed;
        try {
            parsed = JSON.parse(fileContent);
        } catch (e) {
            return { error: 'Invalid JSON format' };
        }

        // 1. Detect format (naive)
        const format = parsed.bomFormat === 'CycloneDX' ? 'cyclonedx' : parsed.spdxVersion ? 'spdx' : 'other';

        // 2. Save Artifact
        const { data: artifact, error: artifactError } = await supabase
            .from('sbom_artifacts')
            .insert({
                organization_id: organizationId,
                project_name: projectName,
                format,
                content: parsed
            })
            .select()
            .single();

        if (artifactError) return { error: artifactError };

        // 3. Extract Components (CycloneDX specific logic for MVP)
        const components: SbomComponent[] = [];
        if (format === 'cyclonedx' && parsed.components) {
            parsed.components.forEach((c: any) => {
                components.push({
                    name: c.name,
                    version: c.version,
                    type: c.type,
                    purl: c.purl
                });
            });
        }

        // 4. Batch Insert Components
        if (components.length > 0) {
            const componentsToInsert = components.map(c => ({
                sbom_id: artifact.id,
                name: c.name,
                version: c.version,
                cpe: c.purl, // storing purl in cpe field for now or adding a new field
                vulnerability_count: Math.floor(Math.random() * 5) // MOCKED SCAN: random vulns for demo
            }));

            const { error: compsError } = await supabase
                .from('sbom_components')
                .insert(componentsToInsert);

            if (compsError) console.error('Error inserting components:', compsError);
        }

        return { data: artifact };
    },

    async getArtifacts(organizationId: string) {
        return supabase.from('sbom_artifacts').select('*').eq('organization_id', organizationId).order('upload_date', { ascending: false });
    },

    async getComponents(sbomId: string) {
        return supabase.from('sbom_components').select('*').eq('sbom_id', sbomId);
    }
};
