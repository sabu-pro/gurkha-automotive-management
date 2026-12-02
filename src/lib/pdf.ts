import { renderToBuffer } from '@react-pdf/renderer';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { JobCardDocument } from '@/components/pdf/JobCardDocument';
import type { Job } from '@/lib/types';
export async function generateJobPdf(job: Job, address?: string) {
  const rendered = await renderToBuffer(JobCardDocument({ job, address }));
  const pdf = await PDFDocument.load(rendered);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const pages = pdf.getPages();
  pages.forEach((page, index) => {
    const label = `${job.job_number} | ${index > 0 ? 'Continuation | ' : ''}Page ${index + 1} of ${pages.length}`;
    page.drawText(label, {
      x: page.getWidth() - 32 - font.widthOfTextAtSize(label, 6.5),
      y: 23,
      size: 6.5,
      font,
      color: rgb(0.39, 0.45, 0.39),
    });
  });
  return pdf.save();
}
