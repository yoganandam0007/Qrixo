export interface ColorPalette {
  name: string;
  fg: string;
  bg: string;
}

export const PRESET_COLOR_PALETTES: ColorPalette[] = [
  { name: 'Classic Black & White', fg: '#000000', bg: '#FFFFFF' },
  { name: 'Google Professional Blue', fg: '#1A73E8', bg: '#FFFFFF' },
  { name: 'Deep Indigo', fg: '#1E1B4B', bg: '#EEF2FF' },
  { name: 'Forest Emerald', fg: '#0D652D', bg: '#F6FAF7' },
  { name: 'Royal Purple', fg: '#681DA8', bg: '#FAF5FF' },
  { name: 'Crimson Amber', fg: '#C5221F', bg: '#FFF8F6' },
  { name: 'Charcoal Modern', fg: '#202124', bg: '#F8FAFD' },
  { name: 'Slate Monochrome', fg: '#334155', bg: '#F8FAFC' },
  { name: 'Navy & Ice', fg: '#0369A1', bg: '#F0F9FF' },
  { name: 'Warm Terracotta', fg: '#9A3412', bg: '#FFF7ED' },
];

export const COMMON_SWATCHES = [
  '#000000',
  '#1A73E8',
  '#188038',
  '#D93025',
  '#F29900',
  '#A142F4',
  '#202124',
  '#374151',
  '#0F172A',
  '#FFFFFF',
  '#F8FAFD',
  '#F1F3F4',
  '#E8F0FE',
  '#E6F4EA',
  '#FCE8E6',
];
