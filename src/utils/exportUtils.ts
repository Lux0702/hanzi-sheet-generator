import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';

async function waitForFonts() {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }
}

async function renderPageToPng(el: HTMLElement): Promise<string> {
  const baseOptions = {
    pixelRatio: 2.5,
    backgroundColor: '#ffffff',
    width: 794,
    height: 1123,
    style: {
      transform: 'none',
      margin: '0',
      boxShadow: 'none',
    },
    cacheBust: true,
  };

  try {
    return await toPng(el, baseOptions);
  } catch {
    // Fallback for 100% offline mode if external Google Font stylesheet is unreachable
    return await toPng(el, { ...baseOptions, skipFonts: true });
  }
}

export async function exportPagesToPdf(
  pageElements: HTMLElement[],
  filename = 'vo-luyen-chu-han-A4.pdf',
  repeatCount = 1
): Promise<void> {
  if (pageElements.length === 0) return;
  await waitForFonts();

  const safeRepeat = Math.max(1, Math.min(20, Math.floor(repeatCount)));

  // Render each unique page once at high DPI for speed & sharpness
  const capturedPages: string[] = [];
  for (let i = 0; i < pageElements.length; i++) {
    capturedPages.push(await renderPageToPng(pageElements[i]));
  }

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pdfWidth = 210;
  const pdfHeight = 297;
  let isFirstPdfPage = true;

  for (let copy = 0; copy < safeRepeat; copy++) {
    for (let i = 0; i < capturedPages.length; i++) {
      if (!isFirstPdfPage) {
        pdf.addPage('a4', 'portrait');
      }
      isFirstPdfPage = false;
      pdf.addImage(capturedPages[i], 'PNG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
    }
  }

  pdf.save(filename);
}

export async function exportPagesToPng(
  pageElements: HTMLElement[],
  baseFilename = 'vo-luyen-chu-han'
): Promise<void> {
  if (pageElements.length === 0) return;
  await waitForFonts();

  for (let i = 0; i < pageElements.length; i++) {
    const dataUrl = await renderPageToPng(pageElements[i]);

    const link = document.createElement('a');
    link.download =
      pageElements.length === 1
        ? `${baseFilename}.png`
        : `${baseFilename}-trang-${i + 1}.png`;
    link.href = dataUrl;
    link.click();

    if (pageElements.length > 1) {
      await new Promise((r) => setTimeout(r, 250));
    }
  }
}
