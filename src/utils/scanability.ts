import type { QRStyleConfig } from '../types/qr';
import { calculateContrastRatio } from './contrast';

export interface ScanabilityAdvice {
  id: string;
  type: 'critical' | 'warning' | 'info';
  title: string;
  message: string;
}

export interface ScanabilityReport {
  score: number; // 0 - 100
  grade: 'A+' | 'A' | 'B' | 'C' | 'D' | 'F';
  status: 'excellent' | 'good' | 'fair' | 'poor';
  contrastRatio: number;
  advice: ScanabilityAdvice[];
}

export function evaluateScanability(
  payload: string,
  style: QRStyleConfig
): ScanabilityReport {
  const advice: ScanabilityAdvice[] = [];
  let score = 100;

  // 1. Contrast Check
  const bg = style.transparentBackground ? '#FFFFFF' : style.backgroundColor;
  const { ratio, isForegroundDarker } = calculateContrastRatio(style.foregroundColor, bg);

  if (ratio < 2.5) {
    score -= 60;
    advice.push({
      id: 'contrast-critical',
      type: 'critical',
      title: 'Very Low Contrast',
      message: `Contrast ratio is ${ratio}:1. Most camera sensors will fail to read this code. Increase color contrast.`,
    });
  } else if (ratio < 4.5) {
    score -= 20;
    advice.push({
      id: 'contrast-warning',
      type: 'warning',
      title: 'Suboptimal Contrast',
      message: `Contrast ratio is ${ratio}:1. May struggle in low-light environments. Aim for 7:1 or higher.`,
    });
  }

  // 2. Inverted QR Check (Light QR on dark background)
  if (!isForegroundDarker && !style.transparentBackground) {
    score -= 15;
    advice.push({
      id: 'inverted-colors',
      type: 'warning',
      title: 'Inverted Color Scheme',
      message: 'Foreground is lighter than background. While many modern smartphones read inverted codes, older scanners and laser readers require dark modules on light backgrounds.',
    });
  }

  // 3. Transparent Background warning
  if (style.transparentBackground) {
    advice.push({
      id: 'transparent-bg',
      type: 'info',
      title: 'Transparent Background',
      message: 'Ensure the surface where this QR code is printed or placed has high contrast against the foreground color.',
    });
  }

  // 4. Logo vs Error Correction Check
  if (style.logoUrl) {
    const errorLevel = style.errorCorrectionLevel;
    if (errorLevel === 'L') {
      score -= 30;
      advice.push({
        id: 'logo-ec-l',
        type: 'critical',
        title: 'Error Correction Too Low for Logo',
        message: 'Level L only recovers 7% data. A logo covers QR modules and will make it unreadable. Switch Error Correction to Q (25%) or H (30%).',
      });
    } else if (errorLevel === 'M') {
      score -= 15;
      advice.push({
        id: 'logo-ec-m',
        type: 'warning',
        title: 'Moderate Error Correction with Logo',
        message: 'Level M recovers 15% data. For maximum scan reliability with a logo, choose Level H (30%).',
      });
    }

    if (style.logoSize > 0.35) {
      score -= 15;
      advice.push({
        id: 'logo-size',
        type: 'warning',
        title: 'Large Logo Overlay',
        message: 'Logo occupies over 35% of the center area. Consider reducing logo scale to prevent scanning issues.',
      });
    }
  }

  // 5. Quiet Zone / Margin Check
  if (style.margin === 0) {
    score -= 10;
    advice.push({
      id: 'margin-zero',
      type: 'warning',
      title: 'Zero Quiet Zone',
      message: 'QR codes require a quiet boundary to isolate modules from surrounding graphics or print edges.',
    });
  }

  // 6. Data density check
  const charLength = payload.length;
  if (charLength > 400 && style.errorCorrectionLevel === 'H') {
    score -= 5;
    advice.push({
      id: 'dense-payload',
      type: 'info',
      title: 'Dense Data Payload',
      message: `Payload is ${charLength} characters. Resulting QR code will have very small modules. Print at a larger physical dimension (min 3cm x 3cm).`,
    });
  }

  score = Math.max(0, Math.min(100, score));

  let grade: ScanabilityReport['grade'] = 'A+';
  let status: ScanabilityReport['status'] = 'excellent';

  if (score >= 90) {
    grade = 'A+';
    status = 'excellent';
  } else if (score >= 80) {
    grade = 'A';
    status = 'good';
  } else if (score >= 65) {
    grade = 'B';
    status = 'fair';
  } else if (score >= 45) {
    grade = 'C';
    status = 'poor';
  } else {
    grade = 'F';
    status = 'poor';
  }

  return {
    score,
    grade,
    status,
    contrastRatio: ratio,
    advice,
  };
}
