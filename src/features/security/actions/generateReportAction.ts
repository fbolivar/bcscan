'use server';

import { createClient } from '@/lib/supabase/server';
import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';
import fs from 'fs';

const execPromise = promisify(exec);

export async function generateExecutiveReportAction(organizationId: string) {
    const supabase = await createClient();

    // 1. Auth Check
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Unauthorized' };

    try {
        const timestamp = new Date().getTime();
        const outputFilename = `report_${organizationId.slice(0, 8)}_${timestamp}.pdf`;
        const relativeOutputPath = `/outputs/reports/${outputFilename}`;
        const absoluteOutputPath = path.join(process.cwd(), 'outputs', 'reports', outputFilename);

        // Ensure directory exists
        const dir = path.dirname(absoluteOutputPath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }

        // 2. Command to run the Python script
        // We use the absolute path to reporter.py
        const scriptPath = path.join(process.cwd(), 'services', 'reporting', 'reporter.py');

        console.log(`[*] Triggering Python Report Generation for Org: ${organizationId}`);

        // On Windows, we might need to use 'python' or 'python3' or the path to a venv
        // We'll try 'python' as it's common in Windows envs.
        const command = `python "${scriptPath}" --org_id "${organizationId}" --output "${absoluteOutputPath}"`;

        // Note: For this to work, python must be in the PATH and deps installed
        const { stdout, stderr } = await execPromise(command, {
            cwd: path.join(process.cwd(), 'services', 'reporting')
        });

        if (stderr && !stderr.includes('Fontconfig')) { // WeasyPrint often logs Fontconfig warnings to stderr
            console.error('Python Error:', stderr);
        }

        console.log('Python Output:', stdout);

        // 3. Return the path of the generated PDF (for accessibility via a static route or direct download)
        // Since Next.js public folder is usually for static assets, we might need to serve this file
        // For simplicity in this demo, we'll return the relative path
        return { success: true, downloadUrl: relativeOutputPath, filename: outputFilename };

    } catch (error: any) {
        console.error('Report Generation Error:', error);
        return { error: `Failed to generate report: ${error.message}` };
    }
}
