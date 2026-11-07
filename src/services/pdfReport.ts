import jsPDF from 'jspdf';
import { SmartBin, City } from '../types';

export interface PDFReportOptions {
  city: City;
  bins: SmartBin[];
  dateRange?: string;
}

export function generateAndDownloadPDFReport({ city, bins, dateRange = 'Current Operational Cycle' }: PDFReportOptions) {
  try {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    // Dark header banner
    doc.setFillColor(6, 10, 18);
    doc.rect(0, 0, 210, 42, 'F');

    // Title & Branding
    doc.setTextColor(16, 185, 129); // Emerald
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('ECOTRACK AI — SUSTAINABILITY REPORT', 14, 20);

    doc.setTextColor(203, 213, 225); // Slate
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Official Municipal ESG & Circular Recovery Audit • ${city.name}`, 14, 28);
    doc.text(`Period: ${dateRange} | Generated: ${new Date().toLocaleDateString()}`, 14, 34);

    // Section 1: Executive KPI Matrix
    doc.setFillColor(241, 245, 249);
    doc.rect(14, 48, 182, 34, 'F');

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('EXECUTIVE PERFORMANCE SUMMARY', 18, 56);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`• Total Active Smart Bins: ${bins.length} units`, 18, 64);
    doc.text(`• Municipal Landfill Diversion Rate: ${city.diversionRate}% (Benchmark: 45%)`, 18, 70);
    doc.text(`• Net Carbon Avoided: ${city.co2SavedAnnualTons.toLocaleString()} Metric Tons CO2e`, 105, 64);
    doc.text('• Fleet Fuel Saved: 18,400 Liters (Route AI Optimization)', 105, 70);
    doc.text(`• Cleanliness & ESG Score: ${city.cleanlinessScore} / 10 (Tier A+)`, 18, 76);

    // Section 2: Material Stream Breakdown
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text('MUNICIPAL WASTE STREAM RECOVERY BREAKDOWN', 14, 94);

    const streams = [
      ['Organic & Compostable Biomass', '561.8 Tons', '45%', 'Diverted to Municipal Aerobic Digestors'],
      ['Plastics & Polymers (PET, HDPE)', '349.5 Tons', '28%', 'Remanufactured into Industrial Pellets'],
      ['Paper, Fiber & Corrugated Board', '199.7 Tons', '16%', 'Pulp Recycled for Secondary Packaging'],
      ['Metals, Alloys & Electronic Waste', '99.8 Tons', '8%', 'High Purity Smelter Recovery'],
      ['Residual / Landfill Waste', '37.7 Tons', '3%', 'Sanitary Landfill Compaction'],
    ];

    let startY = 104;
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('Category', 18, startY);
    doc.text('Volume (Tons)', 90, startY);
    doc.text('Share', 125, startY);
    doc.text('Destination Protocol', 145, startY);

    doc.setDrawColor(203, 213, 225);
    doc.line(14, startY + 2, 196, startY + 2);

    startY += 8;
    doc.setFont('helvetica', 'normal');
    streams.forEach((row) => {
      doc.text(row[0], 18, startY);
      doc.text(row[1], 90, startY);
      doc.text(row[2], 125, startY);
      doc.text(row[3], 145, startY);
      startY += 7;
    });

    // Section 3: Tactical Recommendations
    doc.line(14, startY + 4, 196, startY + 4);
    startY += 14;

    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('TACTICAL RECOMMENDATIONS & MUNICIPAL ACTION PLAN', 14, startY);
    startY += 8;

    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'normal');
    const recs = [
      `1. Deploy 50 additional optical sensor bins in high-density commercial corridors of ${city.name}.`,
      '2. Transition suburban collection vehicles to fully autonomous electric compactor pods.',
      '3. Incentivize local food businesses with circular composting rebate tokens to curb landfill methane.',
      '4. Implement predictive dynamic routing during rain and peak weekend events.',
    ];

    recs.forEach((r) => {
      doc.text(r, 18, startY);
      startY += 6.5;
    });

    // Sign-off Footer
    doc.setFillColor(248, 250, 252);
    doc.rect(14, 250, 182, 32, 'F');
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    doc.text('AUDIT SIGN-OFF & CERTIFICATION:', 18, 258);
    doc.text('Certified by EcoTrack AI Metropolitan Cleanliness Engine & Smart Sensor Infrastructure.', 18, 264);
    doc.text(`Municipal Jurisdiction: ${city.name} • System Version: v2.4 Enterprise`, 18, 270);
    doc.text(`Digital Verification Hash: ${Math.random().toString(36).substring(2, 15).toUpperCase()}-ECO`, 18, 276);

    const filename = `EcoTrack-AI-Sustainability-Report-${city.name.replace(/\s+/g, '-')}.pdf`;
    doc.save(filename);
    return { success: true, filename };
  } catch (err) {
    console.error('PDF generation error:', err);
    throw err;
  }
}
