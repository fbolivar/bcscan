import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Asset } from '@/features/assets/services/assetService';
import { Incident } from '@/features/security/services/incidentService';

export const pdfService = {
    generateSecurityReport(assets: Asset[], incidents: Incident[], organizationName: string) {
        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.width;

        // --- HEADER ---
        doc.setFillColor(15, 23, 42); // slate-900
        doc.rect(0, 0, pageWidth, 40, 'F');

        doc.setTextColor(6, 182, 212); // cyan-500
        doc.setFontSize(22);
        doc.setFont('helvetica', 'bold');
        doc.text('BCSCAN SENTINEL', 14, 20);

        doc.setTextColor(148, 163, 184); // slate-400
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`SECURITY EXECUTIVE REPORT // ${organizationName.toUpperCase()}`, 14, 30);
        doc.text(`GENERATED: ${new Date().toLocaleString()}`, pageWidth - 14, 30, { align: 'right' });

        // --- SUMMARY STATS ---
        let yPos = 50;

        const avgRisk = assets.length > 0
            ? Math.round(assets.reduce((acc, curr) => acc + curr.risk_score, 0) / assets.length)
            : 0;

        const openIncidents = incidents.filter(i => i.status === 'open' || i.status === 'in_progress').length;
        const criticalAssets = assets.filter(a => a.risk_score > 70).length;

        // Draw Stats Boxes
        this.drawStatBox(doc, 14, yPos, 'GLOBAL RISK SCORE', `${avgRisk}/100`, avgRisk > 70 ? [239, 68, 68] : [34, 197, 94]);
        this.drawStatBox(doc, 80, yPos, 'ACTIVE THREATS', openIncidents.toString(), openIncidents > 0 ? [239, 68, 68] : [148, 163, 184]);
        this.drawStatBox(doc, 146, yPos, 'CRITICAL ASSETS', criticalAssets.toString(), criticalAssets > 0 ? [245, 158, 11] : [148, 163, 184]);

        yPos += 35;

        // --- ACTIVE INCIDENTS TABLE ---
        doc.setTextColor(15, 23, 42);
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('ACTIVE SECURITY INCIDENTS', 14, yPos);

        yPos += 5;

        const incidentRows = incidents
            .filter(i => i.status !== 'resolved' && i.status !== 'closed')
            .map(inc => [
                inc.title,
                inc.severity.toUpperCase(),
                inc.status.toUpperCase(),
                new Date(inc.created_at).toLocaleDateString(),
                inc.remediation_status.toUpperCase()
            ]);

        autoTable(doc, {
            startY: yPos,
            head: [['TITLE', 'SEVERITY', 'STATUS', 'DETECTED', 'REMEDIATION']],
            body: incidentRows,
            headStyles: { fillColor: [15, 23, 42], textColor: [6, 182, 212], fontStyle: 'bold' },
            styles: { fontSize: 8, cellPadding: 3 },
            alternateRowStyles: { fillColor: [241, 245, 249] },
        });

        // --- CRITICAL ASSETS TABLE ---
        // @ts-ignore
        yPos = doc.lastAutoTable.finalY + 20;

        doc.text('CRITICAL ASSETS INVENTORY', 14, yPos);
        yPos += 5;

        const assetRows = assets
            .filter(a => a.risk_score > 50)
            .sort((a, b) => b.risk_score - a.risk_score)
            .slice(0, 10) // Top 10
            .map(asset => [
                asset.hostname,
                asset.ip_address,
                asset.type.toUpperCase(),
                asset.risk_score.toString(),
                asset.os_version || 'N/A'
            ]);

        autoTable(doc, {
            startY: yPos,
            head: [['HOSTNAME', 'IP ADDRESS', 'TYPE', 'RISK', 'OS']],
            body: assetRows,
            headStyles: { fillColor: [15, 23, 42], textColor: [236, 72, 153], fontStyle: 'bold' }, // Magenta for assets
            styles: { fontSize: 8, cellPadding: 3 },
        });

        // --- FOOTER ---
        const pageCount = doc.getNumberOfPages();
        for (let i = 1; i <= pageCount; i++) {
            doc.setPage(i);
            doc.setFontSize(8);
            doc.setTextColor(150);
            doc.text(`CONFIDENTIAL - BCSCAN SENTINEL SYSTEM - Page ${i} of ${pageCount}`, pageWidth / 2, doc.internal.pageSize.height - 10, { align: 'center' });
        }

        doc.save(`BCSCAN_SECURITY_REPORT_${new Date().toISOString().split('T')[0]}.pdf`);
    },

    drawStatBox(doc: jsPDF, x: number, y: number, label: string, value: string, color: number[]) {
        doc.setDrawColor(203, 213, 225);
        doc.setFillColor(255, 255, 255);
        doc.roundedRect(x, y, 60, 25, 2, 2, 'FD');

        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184); // slate-400
        doc.text(label, x + 5, y + 8);

        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(color[0], color[1], color[2]);
        doc.text(value, x + 5, y + 20);
    }
};
