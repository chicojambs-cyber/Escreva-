import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

/**
 * Converte cores oklch(...) para rgb/rgba com precisão matemática padrão CIE
 */
export function oklchToRgb(oklchStr: string): string {
  try {
    const match = oklchStr.match(
      /oklch\(\s*([\d.]+%?)[,\s]+([\d.]+|none)[,\s]+([\d.]+|none)(?:[,\s]*\/[,\s]*([\d.]+%?|none))?\s*\)/i
    );
    if (!match) return 'rgb(229, 231, 235)';

    let l = match[1].endsWith('%') ? parseFloat(match[1]) / 100 : parseFloat(match[1]);
    let c = match[2] === 'none' ? 0 : parseFloat(match[2]);
    let h = match[3] === 'none' ? 0 : parseFloat(match[3]);
    let alpha = 1;
    if (match[4] && match[4] !== 'none') {
      alpha = match[4].endsWith('%') ? parseFloat(match[4]) / 100 : parseFloat(match[4]);
    }

    if (isNaN(l)) l = 0.5;
    if (isNaN(c)) c = 0;
    if (isNaN(h)) h = 0;
    if (isNaN(alpha)) alpha = 1;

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
      return `rgba(${r}, ${g}, ${bComp}, ${Number(alpha.toFixed(2))})`;
    }
    return `rgb(${r}, ${g}, ${bComp})`;
  } catch {
    return 'rgb(229, 231, 235)';
  }
}

/**
 * Substitui todas as cores modernas (oklch, oklab, color-mix, color(srgb)) por formatos seguros rgb/rgba
 */
export function cleanAllColorStrings(str: string): string {
  if (!str || typeof str !== 'string') return str;
  if (!str.includes('oklch') && !str.includes('oklab') && !str.includes('color-mix') && !str.includes('color(')) {
    return str;
  }
  return str
    .replace(/oklch\([^)]+\)/gi, (m) => oklchToRgb(m))
    .replace(/oklab\([^)]+\)/gi, 'rgb(16, 185, 129)')
    .replace(/color-mix\([^)]+\)/gi, 'rgb(240, 240, 240)')
    .replace(/color\(srgb[^)]+\)/gi, 'rgb(15, 23, 42)');
}

/**
 * Envolve o getComputedStyle de uma janela para interceptar e limpar qualquer string com oklch
 */
function wrapWindowGetComputedStyle(win: Window | null | undefined): () => void {
  if (!win || typeof win.getComputedStyle !== 'function') return () => {};

  const originalGetComputedStyle = win.getComputedStyle;

  try {
    win.getComputedStyle = function(elt: Element, pseudoElt?: string | null): CSSStyleDeclaration {
      const realDecl = originalGetComputedStyle.call(win, elt, pseudoElt);

      return new Proxy(realDecl, {
        get(target, prop, receiver) {
          if (prop === 'getPropertyValue') {
            return function(propertyName: string): string {
              const raw = target.getPropertyValue(propertyName);
              return cleanAllColorStrings(raw);
            };
          }
          const val = (target as any)[prop];
          if (typeof val === 'function') {
            return val.bind(target);
          }
          if (typeof val === 'string') {
            return cleanAllColorStrings(val);
          }
          return val;
        }
      });
    };
  } catch (e) {
    console.warn('Não foi possível interceptar getComputedStyle:', e);
  }

  return () => {
    try {
      win.getComputedStyle = originalGetComputedStyle;
    } catch {}
  };
}

/**
 * Converte qualquer formato de cor moderno para formato seguro RGB/HEX
 */
export function resolveSafeColor(colorStr: string): string {
  if (!colorStr) return 'rgb(15, 23, 42)';
  return cleanAllColorStrings(colorStr);
}

/**
 * Sanitiza o nome de arquivo para download em PDF seguro
 */
export function sanitizePdfFilename(name: string): string {
  if (!name) return 'atividade-escreva-mais';
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 60) || 'atividade';
}

/**
 * Portal global isolado para impressão direta sem páginas em branco
 */
function getOrCreatePrintPortal(): HTMLElement {
  let portal = document.getElementById('escreva-print-portal');
  if (!portal) {
    portal = document.createElement('div');
    portal.id = 'escreva-print-portal';
    document.body.appendChild(portal);
  }
  return portal;
}

/**
 * Prepara o elemento clonado no portal de impressão garantindo todas as bordas nítidas
 */
function stageElementForPrint(element: HTMLElement): void {
  const portal = getOrCreatePrintPortal();
  portal.innerHTML = '';

  const clone = element.cloneNode(true) as HTMLElement;
  // Mantém o ID original no clone e adiciona classe do portal para que seletores CSS continuem válidos
  clone.id = element.id || 'printable-sheet';
  clone.classList.add('print-portal-cloned-content');

  // Remove botões interativos e elementos que não devem ser impressos
  const noPrintEls = clone.querySelectorAll('button, .no-print, .screen-only');
  noPrintEls.forEach((el) => el.remove());

  // Garante que o contêiner clonado não herde limites de scroll ou altura
  clone.style.maxHeight = 'none';
  clone.style.overflow = 'visible';
  clone.style.width = '100%';
  clone.style.maxWidth = '100%';
  clone.style.margin = '0 auto';
  clone.style.boxShadow = 'none';

  const printFontCaseAttr = clone.getAttribute('data-print-font-case');
  if (printFontCaseAttr === 'uppercase' || printFontCaseAttr === 'lowercase') {
    clone.style.textTransform = printFontCaseAttr;
    clone.querySelectorAll<HTMLElement>('*').forEach((child) => {
      child.style.textTransform = printFontCaseAttr;
    });
  }

  const isBwEconomic =
    clone.getAttribute('data-print-bw') === 'true' ||
    clone.classList.contains('print-bw-economic');
  if (isBwEconomic) {
    clone.style.backgroundColor = '#ffffff';
    clone.style.color = '#000000';
    clone.querySelectorAll<HTMLElement>('*').forEach((child) => {
      child.style.backgroundColor = 'transparent';
      child.style.backgroundImage = 'none';
      child.style.color = '#000000';
      child.style.boxShadow = 'none';
      if (child.style.borderColor) {
        child.style.borderColor = '#000000';
      }
    });
  }

  // Força TODAS as tabelas e células do jogo de stop / atividades a terem bordas sólidas pretas nítidas
  const tables = clone.querySelectorAll('table');
  tables.forEach((t) => {
    t.style.border = '2.5px solid #000000';
    t.style.borderCollapse = 'collapse';
    (t as HTMLTableElement).border = '2';
    t.style.setProperty('-webkit-print-color-adjust', 'exact', 'important');
    t.style.setProperty('print-color-adjust', 'exact', 'important');
  });

  const cells = clone.querySelectorAll('th, td');
  cells.forEach((cell) => {
    const el = cell as HTMLElement;
    el.style.border = '2px solid #000000';
    el.style.borderWidth = '2px';
    el.style.borderStyle = 'solid';
    el.style.borderColor = '#000000';
    el.style.setProperty('-webkit-print-color-adjust', 'exact', 'important');
    el.style.setProperty('print-color-adjust', 'exact', 'important');
  });

  portal.appendChild(clone);
}

// Configura interceptores automáticos do navegador para atalho Ctrl+P / Cmd+P
if (typeof window !== 'undefined') {
  window.addEventListener('beforeprint', () => {
    if (document.body.classList.contains('is-printing-active')) {
      return;
    }
    const candidateIds = [
      'stop-printable-sheet',
      'bingo-printable-sheet',
      'crossword-printable-sheet',
      'story-printable-sheet',
      'detective-printable-sheet',
      'roulette-printable-sheet',
      'domino-printable-sheet',
      'rhyme-battle-printable-sheet',
      'theme-printable-a4-sheet',
      'parent-report-a4-sheet',
      'class-report-a4-sheet',
      'printable-a4-sheet'
    ];
    let targetEl: HTMLElement | null = null;
    for (const id of candidateIds) {
      const el = document.getElementById(id);
      if (el && el.offsetParent !== null) {
        targetEl = el;
        break;
      }
    }
    if (!targetEl) {
      targetEl = document.querySelector<HTMLElement>('.printable-target, [data-printable="true"]');
    }
    if (targetEl) {
      stageElementForPrint(targetEl);
      document.body.classList.add('is-printing-active');
    }
  });

  window.addEventListener('afterprint', () => {
    document.body.classList.remove('is-printing-active');
    document.body.classList.remove('print-landscape');
    const portal = document.getElementById('escreva-print-portal');
    if (portal) {
      portal.innerHTML = '';
    }
  });
}

/**
 * Dispara a impressão nativa do navegador para o elemento A4 garantindo ZERO páginas em branco e bordas nítidas
 */
export const printElement = (
  elementId: string = 'printable-a4-sheet',
  orientation: 'portrait' | 'landscape' = 'portrait'
) => {
  let element = document.getElementById(elementId);
  if (!element) {
    element = document.querySelector<HTMLElement>('.printable-target, [data-printable="true"]');
  }

  if (!element) {
    console.warn(`Elemento de impressão #${elementId} não encontrado. Acionando impressão padrão.`);
    window.print();
    return;
  }

  // Prepara o portal no topo do body (evita que elementos anteriores ocupem altura na página 1)
  stageElementForPrint(element);

  document.body.classList.add('is-printing-active');
  if (orientation === 'landscape') {
    document.body.classList.add('print-landscape');
  } else {
    document.body.classList.remove('print-landscape');
  }

  const cleanup = () => {
    document.body.classList.remove('is-printing-active');
    document.body.classList.remove('print-landscape');
    const portal = document.getElementById('escreva-print-portal');
    if (portal) {
      portal.innerHTML = '';
    }
    window.removeEventListener('afterprint', cleanup);
  };

  window.addEventListener('afterprint', cleanup);
  setTimeout(cleanup, 5000);

  window.focus();
  window.print();
};

/**
 * Exporta o elemento A4 diretamente como arquivo PDF (.pdf) com compatibilidade total (oklch-safe) e suporte multi-páginas
 */
export const exportToPDF = async (
  elementId: string = 'printable-a4-sheet', 
  filename: string = 'ficha-atividade',
  orientation: 'portrait' | 'landscape' = 'portrait'
): Promise<boolean> => {
  const element = document.getElementById(elementId);
  if (!element) {
    console.error(`Elemento com id '${elementId}' não encontrado para gerar PDF.`);
    printElement(elementId, orientation);
    return false;
  }

  const safeFilename = sanitizePdfFilename(filename);

  // Intercepta getComputedStyle da janela principal para impedir erro oklch no html2canvas
  const restoreMainWindow = typeof window !== 'undefined' ? wrapWindowGetComputedStyle(window) : () => {};
  let restoreClonedWindow = () => {};

  try {
    const isLandscape = orientation === 'landscape';

    const canvas = await html2canvas(element, {
      scale: 2, // 2x escala para alta nitidez de texto e linhas de tabelas
      useCORS: true,
      allowTaint: true,
      logging: false,
      backgroundColor: '#ffffff',
      scrollX: 0,
      scrollY: 0,
      onclone: (clonedDoc) => {
        // 1. Intercepta getComputedStyle da janela do iframe clonado
        if (clonedDoc.defaultView) {
          restoreClonedWindow = wrapWindowGetComputedStyle(clonedDoc.defaultView);
        }

        // 2. Força cores seguras no html e body do iframe
        clonedDoc.documentElement.style.backgroundColor = '#ffffff';
        clonedDoc.documentElement.style.color = '#0f172a';
        if (clonedDoc.body) {
          clonedDoc.body.style.backgroundColor = '#ffffff';
          clonedDoc.body.style.color = '#0f172a';
        }

        // 3. Sanitiza todos os blocos de <style> dentro do documento clonado
        const styles = clonedDoc.querySelectorAll('style');
        styles.forEach((st) => {
          if (st.textContent && (st.textContent.includes('oklch') || st.textContent.includes('color-mix') || st.textContent.includes('oklab') || st.textContent.includes('color('))) {
            st.textContent = cleanAllColorStrings(st.textContent);
          }
        });

        // 4. Injeta folha de estilos de alta prioridade para bordas perfeitas e prevenção de oklch em pseudo-elementos
        const resetStyle = clonedDoc.createElement('style');
        resetStyle.textContent = `
          *, *::before, *::after {
            border-color: #000000;
            outline-color: transparent;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          table, .printable-table, .stop-student-slip table {
            border: 2.5px solid #000000 !important;
            border-collapse: collapse !important;
          }
          th, td, .stop-student-slip th, .stop-student-slip td, .printable-table th, .printable-table td {
            border: 2px solid #000000 !important;
            border-width: 2px !important;
            border-style: solid !important;
            border-color: #000000 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .stop-student-slip {
            border: 2.5px solid #000000 !important;
          }
          [data-print-font-case="uppercase"],
          [data-print-font-case="uppercase"] * {
            text-transform: uppercase !important;
          }
          [data-print-font-case="lowercase"],
          [data-print-font-case="lowercase"] * {
            text-transform: lowercase !important;
          }
          [data-print-bw="true"],
          .print-bw-economic {
            background: #ffffff !important;
            color: #000000 !important;
          }
          [data-print-bw="true"] *,
          .print-bw-economic * {
            background-color: transparent !important;
            background-image: none !important;
            color: #000000 !important;
            border-color: #000000 !important;
            box-shadow: none !important;
          }
        `;
        clonedDoc.head?.appendChild(resetStyle);

        // 5. Desbloqueia overflow dos elementos pais para capturar a altura total
        const clonedTarget = clonedDoc.getElementById(elementId);
        if (clonedTarget) {
          clonedTarget.style.maxHeight = 'none';
          clonedTarget.style.overflow = 'visible';
          clonedTarget.style.height = 'auto';

          let p = clonedTarget.parentElement;
          while (p && p !== clonedDoc.body) {
            p.style.maxHeight = 'none';
            p.style.overflow = 'visible';
            p.style.height = 'auto';
            p = p.parentElement;
          }

          // Força bordas explícitas em todas as tabelas e células do elemento alvo
          const targetTables = clonedTarget.querySelectorAll('table');
          targetTables.forEach((t) => {
            t.style.border = '2.5px solid #000000';
            t.style.borderCollapse = 'collapse';
            (t as HTMLTableElement).border = '2';
          });

          const targetCells = clonedTarget.querySelectorAll('th, td');
          targetCells.forEach((c) => {
            const el = c as HTMLElement;
            el.style.border = '2px solid #000000';
            el.style.borderWidth = '2px';
            el.style.borderStyle = 'solid';
            el.style.borderColor = '#000000';
          });
        }

        // 6. Sanitiza atributos inline style em todos os elementos clonados
        const allCloned = clonedDoc.querySelectorAll<HTMLElement>('*');
        allCloned.forEach((el) => {
          const s = el.getAttribute('style');
          if (s && (s.includes('oklch') || s.includes('color-mix') || s.includes('oklab') || s.includes('color('))) {
            el.setAttribute('style', cleanAllColorStrings(s));
          }
        });
      }
    });

    const pdf = new jsPDF({
      orientation: isLandscape ? 'landscape' : 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const pdfWidth = pdf.internal.pageSize.getWidth(); // 210mm portrait / 297mm landscape
    const pdfHeight = pdf.internal.pageSize.getHeight(); // 297mm portrait / 210mm landscape
    const margin = 5; // Margem mínima de 5mm para máxima economia de espaço e enquadramento perfeito
    const usableWidth = pdfWidth - (margin * 2);
    const usableHeight = pdfHeight - (margin * 2);

    const imgWidth = canvas.width;
    const imgHeight = canvas.height;

    // Altura proporcional da imagem no PDF mantendo a largura útil
    const scaledHeight = (imgHeight * usableWidth) / imgWidth;

    if (scaledHeight <= usableHeight) {
      // Caso 1: O conteúdo cabe em 1 página A4 única
      const posX = margin;
      const posY = margin; // Posiciona no topo com margem mínima de 5mm
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', posX, posY, usableWidth, scaledHeight);
    } else {
      // Caso 2: Conteúdo extenso (ex: múltiplas cartelas de bingo). Divide em páginas A4 sem perda
      let remainingHeight = imgHeight;
      let sourceY = 0;
      const pageCanvasHeight = Math.floor((usableHeight * imgWidth) / usableWidth);

      let pageNum = 0;
      while (remainingHeight > 0) {
        if (pageNum > 0) {
          pdf.addPage('a4', isLandscape ? 'landscape' : 'portrait');
        }

        const sliceHeight = Math.min(pageCanvasHeight, remainingHeight);
        const sliceCanvas = document.createElement('canvas');
        sliceCanvas.width = imgWidth;
        sliceCanvas.height = sliceHeight;
        const sliceCtx = sliceCanvas.getContext('2d');
        if (sliceCtx) {
          sliceCtx.fillStyle = '#ffffff';
          sliceCtx.fillRect(0, 0, imgWidth, sliceHeight);
          sliceCtx.drawImage(
            canvas,
            0, sourceY, imgWidth, sliceHeight,
            0, 0, imgWidth, sliceHeight
          );
          const sliceImgData = sliceCanvas.toDataURL('image/png');
          const renderedSliceHeight = (sliceHeight * usableWidth) / imgWidth;
          pdf.addImage(sliceImgData, 'PNG', margin, margin, usableWidth, renderedSliceHeight);
        }

        sourceY += sliceHeight;
        remainingHeight -= sliceHeight;
        pageNum++;
      }
    }

    pdf.save(`${safeFilename}.pdf`);
    return true;
  } catch (err) {
    console.error('Erro ao gerar PDF com html2canvas:', err);
    // Em caso de falha de renderização no canvas, aciona a impressão de segurança com os dados preparados
    printElement(elementId, orientation);
    return false;
  } finally {
    restoreMainWindow();
    restoreClonedWindow();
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

  const clone = element.cloneNode(true) as HTMLElement;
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
      <style>
        @page {
          size: 210mm 297mm;
          margin: 15mm;
        }
        body {
          font-family: Arial, sans-serif;
          font-size: 11pt;
          line-height: 1.4;
          color: #0f172a;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 10px;
          margin-bottom: 10px;
        }
        th, td {
          border: 1px solid #94a3b8;
          padding: 6px;
          text-align: left;
        }
        th {
          background-color: #f1f5f9;
        }
      </style>
    </head>
    <body>
      ${contentHtml}
    </body>
    </html>
  `;

  const blob = new Blob(['\ufeff', docTemplate], {
    type: 'application/msword;charset=utf-8'
  });

  const url = URL.createObjectURL(blob);
  const downloadLink = document.createElement('a');
  downloadLink.href = url;
  downloadLink.download = `${sanitizePdfFilename(filename)}.doc`;
  document.body.appendChild(downloadLink);
  downloadLink.click();
  document.body.removeChild(downloadLink);
  URL.revokeObjectURL(url);
};
