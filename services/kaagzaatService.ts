
import { jsPDF } from 'jspdf';
import { Property } from '../types';
import { TAGLINE } from '../constants';

interface KaagzaatOptions {
  property: Property;
  userName: string;
  userPhone: string;
  userArea?: string;
  routeSteps?: string[];
}

export const generateKaagzaat = async ({ property, userName, userPhone, userArea, routeSteps }: KaagzaatOptions) => {
  try {
    const doc = new jsPDF();
    const width = doc.internal.pageSize.getWidth();
    const height = doc.internal.pageSize.getHeight();

    const Colors = {
        slate950: [2, 6, 23],
        slate900: [15, 23, 42],
        slate800: [30, 41, 59],
        violet600: [124, 58, 237],
        violet400: [167, 139, 250],
        emerald500: [16, 185, 129],
        orange300: [253, 186, 116], 
        lime400: [163, 230, 53],
        white: [255, 255, 255],
        textGray: [148, 163, 184],
    };

    const drawPageStructure = (title: string, pageNo: number) => {
        doc.setFillColor(Colors.slate950[0], Colors.slate950[1], Colors.slate950[2]);
        doc.rect(0, 0, width, height, 'F');
        
        doc.setFillColor(Colors.slate900[0], Colors.slate900[1], Colors.slate900[2]);
        doc.rect(0, 0, width, 25, 'F');
        doc.setDrawColor(Colors.violet600[0], Colors.violet600[1], Colors.violet600[2]);
        doc.setLineWidth(0.5);
        doc.line(0, 25, width, 25);

        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.setTextColor(Colors.white[0], Colors.white[1], Colors.white[2]);
        doc.text("PROPERTYFIE", 15, 14);
        doc.setFontSize(7);
        doc.setTextColor(Colors.orange300[0], Colors.orange300[1], Colors.orange300[2]);
        doc.text("VERIFIED REAL ESTATE", 15, 18);
        
        doc.setFontSize(10);
        doc.setTextColor(Colors.white[0], Colors.white[1], Colors.white[2]);
        doc.text(title.toUpperCase(), width - 15, 15, { align: 'right' });

        doc.setFontSize(8);
        doc.setTextColor(Colors.textGray[0], Colors.textGray[1], Colors.textGray[2]);
        doc.text(`PROPERTYFIE PROPERTY REPORT • ${TAGLINE.toUpperCase()}`, 15, height - 10);
        doc.text(`PAGE ${pageNo}`, width - 25, height - 10);
    };

    drawPageStructure("Project Report", 1);
    
    doc.setFillColor(Colors.violet600[0], Colors.violet600[1], Colors.violet600[2]);
    doc.rect(15, 45, 3, 40, 'F');
    
    doc.setFontSize(32);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(Colors.white[0], Colors.white[1], Colors.white[2]);
    const splitTitle = doc.splitTextToSize(property.title.toUpperCase(), width - 50);
    doc.text(splitTitle, 25, 65);

    doc.setFontSize(12);
    doc.setTextColor(Colors.violet400[0], Colors.violet400[1], Colors.violet400[2]);
    doc.text(property.address.toUpperCase(), 25, 95);

    const blockY = 160;
    doc.setFillColor(Colors.slate900[0], Colors.slate900[1], Colors.slate900[2]);
    doc.roundedRect(15, blockY, width - 30, 60, 4, 4, 'F');

    doc.setFontSize(10);
    doc.setTextColor(Colors.violet400[0], Colors.violet400[1], Colors.violet400[2]);
    doc.text("REPORT PREPARED FOR", 25, blockY + 15);
    
    doc.setFontSize(22);
    doc.setTextColor(Colors.white[0], Colors.white[1], Colors.white[2]);
    doc.text(userName.toUpperCase(), 25, blockY + 30);
    
    doc.setFontSize(10);
    doc.setTextColor(Colors.textGray[0], Colors.textGray[1], Colors.textGray[2]);
    doc.text(`CONTACT: +91 ${userPhone}`, 25, blockY + 45);

    doc.addPage();
    drawPageStructure("Property Details", 2);

    doc.setFontSize(18);
    doc.setTextColor(Colors.white[0], Colors.white[1], Colors.white[2]);
    doc.text("PROJECT SUMMARY", 15, 45);

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(Colors.textGray[0], Colors.textGray[1], Colors.textGray[2]);
    const descLines = doc.splitTextToSize(property.description, width - 30);
    doc.text(descLines, 15, 55);

    const gridY = 95;
    const specs = [
        { label: "DEVELOPER", val: property.developer || "Verified Builder" },
        { label: "RERA ID", val: property.reraId || "Verification in progress" },
        { label: "POSSESSION", val: property.completionYear || "Contact for details" },
        { label: "FLOORS", val: property.totalFloors ? `${property.totalFloors} Floors` : "High-rise" },
        { label: "CONFIG", val: `${property.beds} BHK` },
        { label: "AREA", val: `${property.sqft} Sq.Ft` }
    ];

    specs.forEach((s, i) => {
        const x = 15 + (i % 2) * 95;
        const y = gridY + Math.floor(i / 2) * 20;
        doc.setFillColor(Colors.slate900[0], Colors.slate900[1], Colors.slate900[2]);
        doc.roundedRect(x, y, 90, 16, 2, 2, 'F');
        
        doc.setFontSize(7);
        doc.setTextColor(Colors.textGray[0], Colors.textGray[1], Colors.textGray[2]);
        doc.text(s.label, x + 5, y + 6);
        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(Colors.white[0], Colors.white[1], Colors.white[2]);
        doc.text(String(s.val), x + 5, y + 12);
    });

    const priceY = 175;
    doc.setFontSize(18);
    doc.setTextColor(Colors.white[0], Colors.white[1], Colors.white[2]);
    doc.text("PRICING GUIDE", 15, priceY);

    const basePriceLakhs = property.price / 100000;
    
    const rows = [
        ['CONFIGURATION', 'ESTIMATED PRICE*'],
        [`${property.beds} BHK Home`, `Rs. ${Math.round(basePriceLakhs)} Lakhs+`],
        [`Luxury Option`, `Rs. ${Math.round(basePriceLakhs * 1.2)} Lakhs+`]
    ];

    rows.forEach((row, i) => {
        const y = priceY + 20 + (i * 12);
        if (i === 0) {
            doc.setFillColor(Colors.violet600[0], Colors.violet600[1], Colors.violet600[2]);
            doc.rect(15, y - 8, width - 30, 11, 'F');
            doc.setTextColor(Colors.white[0], Colors.white[1], Colors.white[2]);
        } else {
            doc.setTextColor(Colors.textGray[0], Colors.textGray[1], Colors.textGray[2]);
            if (i % 2 === 0) {
                doc.setFillColor(Colors.slate900[0], Colors.slate900[1], Colors.slate900[2]);
                doc.rect(15, y - 8, width - 30, 11, 'F');
            }
        }
        doc.setFontSize(10);
        doc.setFont("helvetica", i === 0 ? "bold" : "normal");
        doc.text(row[0], 20, y);
        doc.text(row[1], 100, y);
    });

    doc.save(`Propertyfie_Report_${property.title.replace(/\s+/g, '_')}.pdf`);
  } catch (error) {
    console.error("Failed to generate PDF:", error);
    alert("Sorry, we could not generate the brochure right now. Please try again later.");
  }
};
