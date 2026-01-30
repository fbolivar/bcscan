import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export const reportService = {
    async generateExecutiveReport(elementId: string, filename: string = 'SENTINEL-SECURITY-REPORT.pdf') {
        const element = document.getElementById(elementId);
        if (!element) throw new Error('Report element not found');

        // High resolution capture
        const canvas = await html2canvas(element, {
            scale: 2,
            backgroundColor: '#000000',
            useCORS: true,
            logging: false
        });

        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF({
            orientation: 'portrait',
            unit: 'px',
            format: [canvas.width / 2, canvas.height / 2]
        });

        const imgProps = pdf.getImageProperties(imgData);
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);

        // Add digital signature / timestamp overlay
        pdf.setFontSize(8);
        pdf.setTextColor(150, 150, 150);
        pdf.text(`REPORT_ID: ${crypto.randomUUID().slice(0, 13)} | GENERATED_ON: ${new Date().toLocaleString()}`, 20, pdfHeight - 10);

        pdf.save(filename);
        return true;
    }
};
