import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Document } from '../types';

export const exportToPDF = (doc: Document) => {
  const pdf = new jsPDF();

  // Header
  pdf.setFontSize(20);
  pdf.text("AI Business Studio JL", 105, 20, { align: 'center' });

  pdf.setFontSize(12);
  pdf.text(doc.title, 105, 30, { align: 'center' });
  pdf.line(20, 35, 190, 35);

  // Content based on type
  if (doc.type === 'proposal') {
    pdf.setFontSize(14);
    pdf.text("Executive Summary", 20, 45);
    pdf.setFontSize(10);
    const splitSummary = pdf.splitTextToSize(doc.content.summary, 170);
    pdf.text(splitSummary, 20, 52);

    pdf.setFontSize(14);
    pdf.text("Scope of Work", 20, 80);
    autoTable(pdf, {
      startY: 85,
      head: [['Service']],
      body: doc.content.scope.map((s: string) => [s]),
    });

    const finalY = (pdf as any).lastAutoTable.finalY || 120;
    pdf.setFontSize(12);
    pdf.text(`Estimated Timeline: ${doc.content.estimatedTimeline}`, 20, finalY + 10);
    pdf.text(`Total Price: ${doc.content.price}`, 20, finalY + 17);
  }
  else if (doc.type === 'invoice') {
    pdf.setFontSize(14);
    pdf.text(`Invoice: ${doc.content.invoiceNumber}`, 20, 45);

    autoTable(pdf, {
      startY: 55,
      head: [['Description', 'Amount']],
      body: doc.content.items.map((i: any) => [i.description, `$${i.amount}`]),
    });

    const finalY = (pdf as any).lastAutoTable.finalY || 80;
    pdf.setFontSize(12);
    pdf.text(`Total: $${doc.content.total}`, 190, finalY + 10, { align: 'right' });
  }
  else if (doc.type === 'receipt') {
    pdf.setFontSize(14);
    pdf.text(`Receipt: ${doc.content.invoiceNumber}`, 20, 45);

    autoTable(pdf, {
      startY: 55,
      head: [['Description', 'Amount']],
      body: doc.content.items.map((i: any) => [i.description, `$${i.amount}`]),
    });

    const finalY = (pdf as any).lastAutoTable.finalY || 80;
    pdf.setFontSize(12);
    pdf.text("STATUS: PAID", 190, finalY + 10, { align: 'right' });
    pdf.text(`Total: $${doc.content.total}`, 190, finalY + 17, { align: 'right' });
  }
  else if (doc.type === 'email') {
    pdf.setFontSize(12);
    pdf.text(`Subject: ${doc.content.subject}`, 20, 45);
    pdf.setFontSize(10);
    const splitBody = pdf.splitTextToSize(doc.content.body, 170);
    pdf.text(splitBody, 20, 55);
  }
  else if (doc.type === 'social_media') {
    pdf.setFontSize(12);
    const splitCaption = pdf.splitTextToSize(doc.content.caption, 170);
    pdf.text(splitCaption, 20, 45);
    pdf.text(`Hashtags: ${doc.content.hashtags.join(' ')}`, 20, 45 + (splitCaption.length * 7));
  }
  else if (doc.type === 'website_content') {
    pdf.setFontSize(16);
    pdf.text(doc.content.headline, 20, 45);
    pdf.setFontSize(12);
    pdf.text(doc.content.subheadline, 20, 55);
    pdf.text("Features:", 20, 70);
    doc.content.features.forEach((f: string, i: number) => {
      pdf.text(`• ${f}`, 25, 80 + (i * 7));
    });
  }
  else {
    // Generic fallback
    const text = JSON.stringify(doc.content, null, 2);
    const splitText = pdf.splitTextToSize(text, 170);
    pdf.text(splitText, 20, 45);
  }

  // Footer
  pdf.setFontSize(8);
  pdf.text(`Generated on ${new Date(doc.createdAt?.seconds * 1000).toLocaleDateString()}`, 105, 285, { align: 'center' });

  pdf.save(`${doc.type}-${doc.id}.pdf`);
};
