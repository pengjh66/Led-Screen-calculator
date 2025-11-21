import { PixelPitch } from './types';

export const MODULE_WIDTH_MM = 320;
export const MODULE_HEIGHT_MM = 160;

export const PIXEL_PITCH_OPTIONS = [
  { value: PixelPitch.P1_25, label: 'P1.25 (Ultra HD)' },
  { value: PixelPitch.P1_53, label: 'P1.53 (High Def)' },
  { value: PixelPitch.P1_86, label: 'P1.86 (Standard)' },
  { value: PixelPitch.P2_5, label: 'P2.5 (Entry Level)' },
];

export const PRESET_SIZES = [
  { label: '16:9 1080p Approx', width: 3840, height: 2160 }, // Just a target placeholder
  { label: 'Conference Room', width: 3000, height: 1800 },
  { label: 'Stage Backdrop', width: 6000, height: 3500 },
];
