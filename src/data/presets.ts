import type { QRStyleConfig } from '../types/qr';

export interface StylePreset {
  id: string;
  name: string;
  description: string;
  previewColor: string;
  style: Partial<QRStyleConfig>;
}

export const STYLE_PRESETS: StylePreset[] = [
  {
    id: 'classic',
    name: 'Classic Standard',
    description: 'High-contrast standard black and white with square modules for maximum compatibility.',
    previewColor: '#000000',
    style: {
      foregroundColor: '#000000',
      backgroundColor: '#FFFFFF',
      transparentBackground: false,
      dotType: 'square',
      cornerSquareType: 'square',
      cornerDotType: 'square',
      errorCorrectionLevel: 'M',
    },
  },
  {
    id: 'google-blue',
    name: 'Professional Blue',
    description: 'Material Design inspired clean blue with smooth rounded modules.',
    previewColor: '#1A73E8',
    style: {
      foregroundColor: '#1A73E8',
      backgroundColor: '#FFFFFF',
      transparentBackground: false,
      dotType: 'rounded',
      cornerSquareType: 'extra-rounded',
      cornerDotType: 'dot',
      errorCorrectionLevel: 'Q',
    },
  },
  {
    id: 'minimal-dark',
    name: 'Minimal Charcoal',
    description: 'Sophisticated deep charcoal with classy subtle module geometry.',
    previewColor: '#202124',
    style: {
      foregroundColor: '#202124',
      backgroundColor: '#FFFFFF',
      transparentBackground: false,
      dotType: 'classy',
      cornerSquareType: 'extra-rounded',
      cornerDotType: 'dot',
      errorCorrectionLevel: 'M',
    },
  },
  {
    id: 'nature-emerald',
    name: 'Nature Emerald',
    description: 'Fresh botanical green on subtle mint background.',
    previewColor: '#0D652D',
    style: {
      foregroundColor: '#0D652D',
      backgroundColor: '#F6FAF7',
      transparentBackground: false,
      dotType: 'rounded',
      cornerSquareType: 'extra-rounded',
      cornerDotType: 'dot',
      errorCorrectionLevel: 'Q',
    },
  },
  {
    id: 'royal-purple',
    name: 'Royal Purple',
    description: 'Modern vibrant purple on soft lavender.',
    previewColor: '#681DA8',
    style: {
      foregroundColor: '#681DA8',
      backgroundColor: '#FAF5FF',
      transparentBackground: false,
      dotType: 'classy-rounded',
      cornerSquareType: 'extra-rounded',
      cornerDotType: 'dot',
      errorCorrectionLevel: 'Q',
    },
  },
  {
    id: 'crimson-bold',
    name: 'Crimson Bold',
    description: 'Energetic warm crimson designed for sales and promotions.',
    previewColor: '#C5221F',
    style: {
      foregroundColor: '#C5221F',
      backgroundColor: '#FFF8F6',
      transparentBackground: false,
      dotType: 'dots',
      cornerSquareType: 'extra-rounded',
      cornerDotType: 'dot',
      errorCorrectionLevel: 'Q',
    },
  },
  {
    id: 'monochrome-slate',
    name: 'Monochrome Slate',
    description: 'Subtle slate gray for architectural or fine art layouts.',
    previewColor: '#374151',
    style: {
      foregroundColor: '#374151',
      backgroundColor: '#F9FAFB',
      transparentBackground: false,
      dotType: 'extra-rounded',
      cornerSquareType: 'extra-rounded',
      cornerDotType: 'dot',
      errorCorrectionLevel: 'M',
    },
  },
  {
    id: 'transparent-crisp',
    name: 'Transparent Print',
    description: 'Transparent background optimized for overlaying on packaging.',
    previewColor: '#0F172A',
    style: {
      foregroundColor: '#0F172A',
      backgroundColor: '#FFFFFF',
      transparentBackground: true,
      dotType: 'rounded',
      cornerSquareType: 'extra-rounded',
      cornerDotType: 'dot',
      errorCorrectionLevel: 'H',
    },
  },
];
