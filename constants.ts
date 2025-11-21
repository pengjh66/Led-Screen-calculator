import { PixelPitch } from './types';

export const MODULE_WIDTH_MM = 320;
export const MODULE_HEIGHT_MM = 160;

export const PIXEL_PITCH_OPTIONS = [
  { value: PixelPitch.P1_25, label: 'P1.25 (Ultra HD)' },
  { value: PixelPitch.P1_53, label: 'P1.53 (High Def)' },
  { value: PixelPitch.P1_86, label: 'P1.86 (Standard)' },
  { value: PixelPitch.P2_5, label: 'P2.5 (Entry Level)' },
];

export const ASPECT_RATIOS = [
  { label: '16:9', value: 16 / 9, desc: 'Standard' },
  { label: '9:16', value: 9 / 16, desc: 'Portrait' },
  { label: '21:9', value: 21 / 9, desc: 'Ultrawide' },
  { label: '4:3', value: 4 / 3, desc: 'Presentation' },
  { label: '1:1', value: 1, desc: 'Square' },
];

export const RESOLUTION_TARGETS = [
  { label: 'HD', width: 1280, desc: '720p' },
  { label: 'FHD', width: 1920, desc: '1080p' },
  { label: '4K', width: 3840, desc: 'UHD' },
  { label: '8K', width: 7680, desc: 'Ultra' },
];

export const PRESET_SIZES = [
  { label: 'Conference Room', width: 3840, height: 2160 }, 
  { label: 'Lobby Wall', width: 4800, height: 2700 },
  { label: 'Auditorium', width: 8000, height: 4500 },
];