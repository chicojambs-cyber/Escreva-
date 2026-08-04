import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

/**
 * Converte cores oklch(...) para rgb/rgba para garantir compatibilidade com html2canvas
 */
function oklchToRgb(oklchStr: string): string {
  try {
    const match = oklchStr.match(/oklch\(\s*([\d.%]+)\s+([\d.%]+)\s+([\d.]+)(?:\s*\/\s*([\d.%]+))?\s*\)/i);
    if (!match) return 'rgb(240, 240, 240)';

    let l = match[1].endsWith('%') ? parseFloat(match[1]) / 100 : parseFloat(match[1]);
    let c = match[2].endsWith('%') ? parseFloat(match[2]) / 100 : parseFloat(match[2]);
    let h = parseFloat(match[3]);
    let alpha = match[4] ? (match[4].endsWith('%') ? parseFloat(match[4]) / 100 : parseFloat(match[4])) : 1;

    if (isNaN(l)) l = 0;
    if (isNaN(c)) c = 0;
    if (isNaN(h)) h = 0;

    const hRad = (h * Math.PI) / 180;
    const a = c * Math.cos(hRad);
    const b = c * Math.sin(hRad);

    const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
    const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
    const s_ = l - 0.0894841775 * a - 1.2914855480 * b;

    const L = l_ * l_ * l_;
    const M = m_ * m_ * m_;
    const S = s_ * s_ * s_;

    let rLinear = 4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S;
    let gLinear = -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S;
    let bLinear = -0.0041960863 * L - 0.7034186147 * M + 1.7076147010 * S;

    const gamma = (val: number) => {
      if (val <= 0) return 0;
      if (val >= 1) return 255;
      const comp = val <= 0.0031308 ? 12.92 * val : 1.055 * Math.pow(val, 1 / 2.4) - 0.055;
      return Math.min(255, Math.max(0, Math.round(comp * 255)));
    };

    const r = gamma(rLinear);
    const g = gamma(gLinear);
    const bComp = gamma(bLinear);

    if (alpha < 1) {
      return `rgba(${r}, ${g}, ${bComp}, ${alpha})`;
    }
    return `rgb(${r}, ${g}, ${bComp})`;
  } catch {
    return 'rgb(240, 240, 240)';
  }
}

/**
 * Converte cores oklab(...) para rgb/rgba para garantir compatibilidade com html2canvas
 */
function oklabToRgb(oklabStr: string): string {
  try {
    const match = oklabStr.match(/oklab\(\s*([\d.%]+)\s+([-\d.%]+)\s+([-\d.%]+)(?:\s*\/\s*([\d.%]+))?\s*\)/i);
    if (!match) return 'rgb(240, 240, 240)';

    let L = match[1].endsWith('%') ? parseFloat(match[1]) / 100 : parseFloat(match[1]);
    let a = match[2].endsWith('%') ? parseFloat(match[2]) / 100 : parseFloat(match[2]);
    let b = match[3].endsWith('%') ? parseFloat(match[3]) / 100 : parseFloat(match[3]);
    let alpha = match[4] ? (match[4].endsWith('%') ? parseFloat(match[4]) / 100 : parseFloat(match[4])) : 1;

    if (isNaN(L)) L = 0;
    if (isNaN(a)) a = 0;
    if (isNaN(b)) b = 0;

    const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
    const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
    const s_ = L - 0.0894841775 * a - 1.2914855480 * b;

    const l3 = l_ * l_ * l_;
    const m3 = m_ * m_ * m_;
    const s3 = s_ * s_ * s_;

    let rLinear = 4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3;
    let gLinear = -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3;
    let bLinear = -0.0041960863 * l3 - 0.7034186147 * m3 + 1.7076147010 * s3;

    const gamma = (val: number) => {
      if (val <= 0) return 0;
      if (val >= 1) return 255;
      const comp = val <= 0.0031308 ? 12.92 * val : 1.055 * Math.pow(val, 1 / 2.4) - 0.055;
      return Math.min(255, Math.max(0, Math.round(comp * 255)));
    };

    const r = gamma(rLinear);
    const g = gamma(gLinear);
    const bComp = gamma(bLinear);

    if (alpha < 1) {
      return `rgba(${r}, ${g}, ${bComp}, ${alpha})`;
    }
    return `rgb(${r}, ${g}, ${bComp})`;
  } catch {
    return 'rgb(240, 240, 240)';
  }
}

/**
 * Sanitiza strings de CSS removendo/convertendo funções de cor modernas (oklch, oklab, color-mix) não suportadas pelo html2canvas
 */
function sanitizeCssForHtml2Canvas(cssText: string): string {
  if (!cssText) return cssText;
  let result = cssText;
  if (result.includes('oklch')) {
    result = result.replace(/oklch\([^)]+\)/gi, (match) => oklchToRgb(match));
  }
  if (result.includes('oklab')) {
    result = result.replace(/oklab\([^)]+\)/gi, (match) => oklabToRgb(match));
  }
  if (result.includes('color-mix')) {
    result = result.replace(/color-mix\([^)]+\)/gi, 'rgba(0,0,0,0.1)');
  }
  return result;
}

/**
 * Dispara a impressão nativa do navegador para o elemento A4
 */
export const printElement = (elementId: string = 'printable-a4-sheet') => {
  const element = document.getElementById(elementId);
  if (!element) {
    window.print();
    return;
  }
  window.focus();
  window.print();
};

/**
 * Exporta o elemento A4 diretamente como arquivo PDF (.pdf)
 */
export const exportToPDF = async (elementId: string = 'printable-a4-sheet', filename: string = 'ficha-atividade') => {
  const element = document.getElementById(elementId);
  if (!element) return;

  try {
    const canvas = await html2canvas(element, {
      scale: 2, // 2x escala para texto nítido
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      windowWidth: 1024,
      onclone: (clonedDoc) => {
        // Sanitiza todos os blocos de <style> para converter cores oklch, oklab e color-mix incompatíveis com html2canvas
        const styleTags = Array.from(clonedDoc.querySelectorAll('style'));
        styleTags.forEach((style) => {
          if (style.textContent) {
            style.textContent = sanitizeCssForHtml2Canvas(style.textContent);
          }
        });

        // Sanitiza os atributos style inline de todos os elementos
        const allElements = Array.from(clonedDoc.querySelectorAll<HTMLElement>('*'));
        allElements.forEach((el) => {
          const inlineStyle = el.getAttribute('style');
          if (inlineStyle) {
            el.setAttribute('style', sanitizeCssForHtml2Canvas(inlineStyle));
          }
        });
      }
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const pdfWidth = pdf.internal.pageSize.getWidth(); // 210mm
    const pdfHeight = pdf.internal.pageSize.getHeight(); // 297mm
    const imgWidth = canvas.width;
    const imgHeight = canvas.height;
    
    // Calcula proporção ideal
    const ratio = Math.min(pdfWidth / imgWidth, (pdfHeight - 10) / imgHeight);
    const renderedWidth = imgWidth * ratio;
    const renderedHeight = imgHeight * ratio;
    
    const posX = (pdfWidth - renderedWidth) / 2;
    const posY = 5;

    pdf.addImage(imgData, 'PNG', posX, posY, renderedWidth, renderedHeight);
    pdf.save(`${filename}.pdf`);
  } catch (err) {
    console.error('Erro ao gerar PDF:', err);
    // Fallback se houver erro
    window.print();
  }
};

/**
 * Exporta o elemento A4 como documento Word (.doc) editável
 */
export const exportToDoc = (
  elementId: string = 'printable-a4-sheet',
  title: string = 'Ficha de Atividade Escreva+',
  filename: string = 'ficha-atividade'
) => {
  const element = document.getElementById(elementId);
  if (!element) return;

  // Clona o elemento para ajustar classes e inline styles para suporte ao Word
  const clone = element.cloneNode(true) as HTMLElement;
  
  // Remove botões de ação do clone se houver
  const buttons = clone.querySelectorAll('button, .no-print, .screen-only');
  buttons.forEach((btn) => btn.remove());

  const contentHtml = clone.innerHTML;

  const docTemplate = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office'
          xmlns:w='urn:schemas-microsoft-com:office:word'
          xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <meta charset='utf-8'>
      <title>${title}</title>
      <!--[if gte mso 9]>
      <xml>
        <w:WordDocument>
          <w:View>Print</w:View>
          <w:Zoom>100</w:Zoom>
          <w:DoNotOptimizeForCustomXSL/>
        </w:WordDocument>
      </xml>
      <![endif]-->
      <style>
        @page WordSection1 {
          size: 210mm 297mm;
          margin: 15mm 15mm 15mm 15mm;
          mso-header-margin: 35.4pt;
          mso-footer-margin: 35.4pt;
          mso-paper-source: 0;
        }
        div.WordSection1 {
          page: WordSection1;
        }
        body {
          font-family: Arial, sans-serif;
          font-size: 11pt;
          line-height: 1.4;
          color: #0f172a;
          background-color: #ffffff;
        }
        h1 { font-size: 16pt; font-weight: bold; margin-bottom: 4pt; color: #0f172a; text-transform: uppercase; }
        h2 { font-size: 12pt; font-weight: bold; margin-top: 8pt; margin-bottom: 4pt; color: #0f172a; }
        h3 { font-size: 11pt; font-weight: bold; margin-top: 6pt; margin-bottom: 4pt; }
        p { margin-top: 4pt; margin-bottom: 4pt; }
        .border-b { border-bottom: 1px solid #cbd5e1; }
        .border-b-2 { border-bottom: 2px solid #0f172a; }
        table { border-collapse: collapse; width: 100%; margin-top: 8pt; margin-bottom: 8pt; }
        th, td { border: 1px solid #94a3b8; padding: 6pt; text-align: left; font-size: 10pt; }
        th { background-color: #e2e8f0; font-weight: bold; }
        .line-notebook { border-bottom: 1px solid #94a3b8; height: 28pt; margin-bottom: 8pt; }
      </style>
    </head>
    <body>
      <div class="WordSection1">
        ${contentHtml}
      </div>
    </body>
    </html>
  `;

  const blob = new Blob(['\ufeff' + docTemplate], {
    type: 'application/msword;charset=utf-8'
  });

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};
