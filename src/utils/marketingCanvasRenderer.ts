import { SlideItem } from '../components/MarketingKitModal';

export interface CustomizerData {
  schoolName: string;
  contactName: string;
  contactWhatsapp: string;
  websiteOrHandle: string;
}

/**
 * Função utilitária para quebra de texto em Canvas 2D
 */
function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  if (!text) return [];
  const words = text.split(' ');
  const lines: string[] = [];
  let currentLine = '';

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && i > 0) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) {
    lines.push(currentLine);
  }
  return lines;
}

/**
 * Desenha um retângulo com cantos arredondados
 */
function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  fillColor?: string,
  strokeColor?: string,
  strokeWidth: number = 1
) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();

  if (fillColor) {
    ctx.fillStyle = fillColor;
    ctx.fill();
  }
  if (strokeColor) {
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = strokeWidth;
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Renderiza um slide em um elemento HTMLCanvasElement na resolução nativa vertical (1080 x 1920)
 * 100% nativo em JavaScript, sem dependência de parsing CSS do html2canvas.
 */
export function renderSlideToCanvas(
  slide: SlideItem,
  customizer: CustomizerData
): HTMLCanvasElement {
  const width = 1080;
  const height = 1920;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // 1. Fundo Gradiente Esmeralda Elegante
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#f0fdf4');
  bgGrad.addColorStop(0.4, '#ecfdf5');
  bgGrad.addColorStop(1, '#d1fae5');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Círculos Decorativos Sutis
  ctx.save();
  ctx.fillStyle = 'rgba(167, 243, 208, 0.45)';
  ctx.beginPath();
  ctx.arc(width - 60, 120, 320, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(110, 231, 183, 0.35)';
  ctx.beginPath();
  ctx.arc(80, height - 150, 380, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Moldura Suave
  drawRoundRect(ctx, 36, 36, width - 72, height - 72, 48, undefined, 'rgba(16, 185, 129, 0.25)', 3);

  // 2. Cabeçalho da Marca (Header)
  const headerY = 110;

  // Logotipo E+
  drawRoundRect(ctx, 70, headerY, 84, 84, 22, '#059669', '#047857', 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 44px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('E+', 70 + 42, headerY + 44);

  // Textos da Marca
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#064e3b';
  ctx.font = '900 34px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText('ESCREVA+', 174, headerY + 6);

  ctx.fillStyle = '#047857';
  ctx.font = 'bold 22px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText('Intervenção Textual & BNCC', 174, headerY + 48);

  // 3. Badge Temática do Slide
  let currentY = 240;
  if (slide.badge) {
    ctx.font = '900 22px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    const badgeText = slide.badge.toUpperCase();
    const badgeWidth = Math.min(width - 140, ctx.measureText(badgeText).width + 60);

    drawRoundRect(ctx, 70, currentY, badgeWidth, 54, 27, '#064e3b');
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeText, 70 + badgeWidth / 2, currentY + 27);
    currentY += 80;
  }

  // 4. Título Principal do Slide
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#022c22';
  ctx.font = '900 48px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

  const titleLines = wrapText(ctx, slide.title, width - 140);
  for (const line of titleLines) {
    ctx.fillText(line, 70, currentY);
    currentY += 60;
  }
  currentY += 15;

  // 5. Subtítulo (se houver)
  if (slide.subtitle) {
    ctx.fillStyle = '#334155';
    ctx.font = '600 28px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    const subLines = wrapText(ctx, slide.subtitle, width - 140);
    for (const line of subLines) {
      ctx.fillText(line, 70, currentY);
      currentY += 40;
    }
    currentY += 25;
  }

  // 6. Cards de Conteúdo (Pontos/Tópicos)
  if (slide.points && slide.points.length > 0) {
    const isFour = slide.points.length >= 4;
    const cardHeight = isFour ? 140 : 165;
    const cardGap = isFour ? 18 : 22;

    for (const pt of slide.points) {
      // Cartão Branco
      drawRoundRect(ctx, 70, currentY, width - 140, cardHeight, 28, '#FFFFFF', '#a7f3d0', 2.5);

      // Ícone / Emoji
      ctx.font = '40px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pt.icon || '📌', 70 + 55, currentY + cardHeight / 2);

      // Título do Tópico
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#064e3b';
      ctx.font = 'bold 30px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.fillText(pt.title, 70 + 115, currentY + (isFour ? 20 : 25));

      // Descrição do Tópico
      ctx.fillStyle = '#475569';
      ctx.font = '500 24px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      const descLines = wrapText(ctx, pt.desc, width - 290);
      let descY = currentY + (isFour ? 64 : 74);
      for (let dIdx = 0; dIdx < Math.min(2, descLines.length); dIdx++) {
        ctx.fillText(descLines[dIdx], 70 + 115, descY);
        descY += 32;
      }

      currentY += cardHeight + cardGap;
    }
    currentY += 15;
  }

  // 7. Bloco de Destaque
  if (slide.highlight) {
    drawRoundRect(ctx, 70, currentY, width - 140, 100, 26, '#059669', '#047857', 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 26px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const hlLines = wrapText(ctx, slide.highlight, width - 180);
    if (hlLines.length === 1) {
      ctx.fillText(hlLines[0], width / 2, currentY + 50);
    } else {
      ctx.fillText(hlLines[0], width / 2, currentY + 32);
      ctx.fillText(hlLines[1], width / 2, currentY + 68);
    }
    currentY += 120;
  }

  // 8. Bloco de CTA (se houver)
  if (slide.cta) {
    drawRoundRect(ctx, 70, currentY, width - 140, 130, 28, '#FFFFFF', '#059669', 3.5);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    ctx.fillStyle = '#047857';
    ctx.font = 'bold 22px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText('ACESSO IMEDIATO', width / 2, currentY + 18);

    ctx.fillStyle = '#064e3b';
    ctx.font = '900 36px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText(customizer.websiteOrHandle || 'escreva-mais.app', width / 2, currentY + 48);

    ctx.fillStyle = '#059669';
    ctx.font = 'bold 22px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText(slide.cta.secondary, width / 2, currentY + 92);
  }

  // 9. Rodapé Fixo (Footer)
  const footerY = height - 160;

  // Linha divisória
  ctx.strokeStyle = '#a7f3d0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(70, footerY);
  ctx.lineTo(width - 70, footerY);
  ctx.stroke();

  // Informações de Preços e Contato
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#047857';
  ctx.font = '900 24px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText(customizer.schoolName || 'R$ 29,90/mês • R$ 150/semestre • R$ 250/ano', 70, footerY + 22);

  ctx.fillStyle = '#064e3b';
  ctx.font = 'bold 22px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText(`${customizer.websiteOrHandle || 'escreva-mais.app'} • ${customizer.contactWhatsapp}`, 70, footerY + 58);

  // Botão/Pílula de Ação à Direita
  const actionText = slide.footerText || 'Arraste 👉';
  ctx.font = '900 22px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  const actionWidth = ctx.measureText(actionText).width + 48;
  drawRoundRect(ctx, width - 70 - actionWidth, footerY + 28, actionWidth, 48, 24, '#d1fae5', '#a7f3d0', 2);

  ctx.fillStyle = '#065f46';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(actionText, width - 70 - actionWidth / 2, footerY + 52);

  return canvas;
}

/**
 * Disparador de download universal resiliente a navegadores e iframes
 */
export function triggerUniversalDownload(blobOrUrl: Blob | string, fileName: string) {
  let url: string;
  let isBlob = false;

  if (typeof blobOrUrl === 'string') {
    url = blobOrUrl;
  } else {
    url = window.URL.createObjectURL(blobOrUrl);
    isBlob = true;
  }

  try {
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();

    setTimeout(() => {
      if (document.body.contains(link)) {
        document.body.removeChild(link);
      }
      if (isBlob) {
        window.URL.revokeObjectURL(url);
      }
    }, 1500);
  } catch (err) {
    console.error('Falha no download via link:', err);
    // Fallback: abrir em nova janela
    window.open(url, '_blank');
  }
}
