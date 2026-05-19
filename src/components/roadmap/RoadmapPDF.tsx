import { useState } from 'react';
import { Download, Loader2 } from 'lucide-react';
import { GlowButton } from '@/components/ui/GlowButton';
import { toast } from 'sonner';
import jsPDF from 'jspdf';
import { roadmapData, SubtopicStep } from '@/data/roadmapData';

// Strip markdown formatting for clean PDF text
function stripMarkdown(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, (match) => {
      // Keep code content but remove backtick markers
      const lines = match.split('\n');
      return lines.slice(1, -1).join('\n');
    })
    .replace(/!\[.*?\]\(.*?\)/g, '')        // Remove images
    .replace(/\[([^\]]+)\]\(.*?\)/g, '$1')   // Links → just text
    .replace(/#{1,6}\s*/g, '')               // Remove heading markers
    .replace(/\*\*([^*]+)\*\*/g, '$1')       // Bold → plain
    .replace(/\*([^*]+)\*/g, '$1')           // Italic → plain
    .replace(/`([^`]+)`/g, '$1')             // Inline code → plain
    .replace(/^[-*]\s/gm, '• ')             // List markers → bullets
    .replace(/^\d+\.\s/gm, (m) => m)         // Keep numbered lists
    .replace(/\n{3,}/g, '\n\n')              // Collapse triple newlines
    .trim();
}

function addWrappedText(doc: jsPDF, text: string, x: number, y: number, maxWidth: number, lineHeight: number): number {
  const lines = doc.splitTextToSize(text, maxWidth);
  for (const line of lines) {
    if (y > 270) {
      doc.addPage();
      y = 25;
    }
    doc.text(line, x, y);
    y += lineHeight;
  }
  return y;
}

function renderStepToPdf(doc: jsPDF, step: SubtopicStep, y: number, depth: number, maxWidth: number): number {
  const indent = 15 + depth * 5;
  const contentWidth = maxWidth - indent - 10;

  // Page check
  if (y > 250) {
    doc.addPage();
    y = 25;
  }

  // Title with hierarchy indicator
  const prefix = depth === 0 ? '▸ ' : depth === 1 ? '  ▹ ' : '    ◦ ';
  const fontSize = depth === 0 ? 13 : depth === 1 ? 11 : 10;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(fontSize);
  doc.setTextColor(30, 60, 120);
  y = addWrappedText(doc, `${prefix}${step.title}`, indent, y, contentWidth, fontSize * 0.45);

  // Description
  if (step.desc) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    y = addWrappedText(doc, step.desc, indent + 3, y, contentWidth - 5, 4);
    y += 1;
  }

  // Estimated hours
  if (step.estimatedHours) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(80, 130, 80);
    doc.text(`⏱ Estimated: ${step.estimatedHours} hours`, indent + 3, y);
    y += 5;
  }

  // Theory content (stripped of markdown)
  if (step.theory) {
    const cleanTheory = stripMarkdown(step.theory);
    // Limit theory to a reasonable amount per section
    const truncated = cleanTheory.length > 1500 ? cleanTheory.substring(0, 1500) + '...' : cleanTheory;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(50, 50, 50);
    y = addWrappedText(doc, truncated, indent + 3, y, contentWidth - 5, 4);
    y += 3;
  }

  // Separator
  doc.setDrawColor(220, 220, 220);
  doc.line(indent, y, indent + contentWidth, y);
  y += 5;

  // Recursively render subtopics
  if (step.subtopics && step.subtopics.length > 0) {
    for (const sub of step.subtopics) {
      y = renderStepToPdf(doc, sub, y, depth + 1, maxWidth);
    }
  }

  return y;
}

export const RoadmapPDF = ({ profile }: { profile: any }) => {
  const [generating, setGenerating] = useState(false);

  const handleDownload = async () => {
    setGenerating(true);
    try {
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageWidth = doc.internal.pageSize.getWidth();
      const maxWidth = pageWidth - 30;
      let y = 20;

      // ═══════════ COVER PAGE ═══════════
      // Title bar background
      doc.setFillColor(20, 30, 60);
      doc.rect(0, 0, pageWidth, 55, 'F');

      // Title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(26);
      doc.setTextColor(255, 255, 255);
      doc.text('LearnForge', 15, 25);

      doc.setFontSize(14);
      doc.setTextColor(180, 200, 255);
      doc.text('Personalized Placement Roadmap', 15, 35);

      doc.setFontSize(9);
      doc.setTextColor(150, 170, 220);
      doc.text(`Generated on ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`, 15, 45);

      y = 70;

      // Profile Summary
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(30, 60, 120);
      doc.text('Your Profile', 15, y);
      y += 8;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(50, 50, 50);

      const profileItems = [
        `Target Role: ${profile?.targetRole || 'Full Stack Developer'}`,
        `Target Companies: ${profile?.targetCompanies?.join(', ') || 'Top Tech'}`,
        `Preparation Time: ${profile?.timeAvailable || 6} months`,
        `Priority: ${profile?.priority || 'A mix of everything'}`,
      ];

      for (const item of profileItems) {
        doc.text(`• ${item}`, 20, y);
        y += 6;
      }
      y += 8;

      // Roadmap nodes overview
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(30, 60, 120);
      doc.text('Roadmap Overview', 15, y);
      y += 8;

      const nodeNames = [
        { key: 'full-stack-developer', label: '💻 Full Stack Development' },
        { key: 'dsa', label: '🧩 Data Structures & Algorithms' },
        { key: 'computer-networks', label: '🌐 Computer Networks' },
        { key: 'system-design', label: '🏗️ System Design' },
      ];

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(50, 50, 50);

      for (const node of nodeNames) {
        const data = roadmapData[node.key];
        if (data) {
          doc.text(`${node.label} — ${data.steps.length} main topics`, 20, y);
          y += 6;
        }
      }

      // ═══════════ DETAILED CONTENT PAGES ═══════════
      for (const node of nodeNames) {
        const data = roadmapData[node.key];
        if (!data) continue;

        // New page for each major section
        doc.addPage();
        y = 20;

        // Section header bar
        doc.setFillColor(30, 50, 90);
        doc.rect(0, 0, pageWidth, 30, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(18);
        doc.setTextColor(255, 255, 255);
        doc.text(data.title, 15, 20);

        y = 40;

        // Section description
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(10);
        doc.setTextColor(100, 100, 100);
        y = addWrappedText(doc, data.description, 15, y, maxWidth, 5);
        y += 8;

        // Render all steps
        for (const step of data.steps) {
          y = renderStepToPdf(doc, step, y, 0, maxWidth);
          y += 3;
        }
      }

      // ═══════════ FOOTER ON EVERY PAGE ═══════════
      const totalPages = doc.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text(`LearnForge — Page ${i} of ${totalPages}`, pageWidth / 2, 290, { align: 'center' });
      }

      // Save
      const filename = `LearnForge_Roadmap_${(profile?.targetRole || 'FullStack').replace(/\s+/g, '_')}.pdf`;
      doc.save(filename);
      toast.success('Roadmap PDF downloaded successfully!');
    } catch (error) {
      console.error('PDF generation error:', error);
      toast.error('Failed to generate PDF. Please try again.');
    }
    setGenerating(false);
  };

  return (
    <GlowButton variant="blue" className="flex items-center gap-2" onClick={handleDownload} disabled={generating}>
      {generating ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin" />
          Generating...
        </>
      ) : (
        <>
          <Download className="w-4 h-4" />
          Download PDF
        </>
      )}
    </GlowButton>
  );
};
