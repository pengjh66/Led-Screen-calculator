
import { PixelPitch } from './types';

export const MODULE_WIDTH_MM = 320;
export const MODULE_HEIGHT_MM = 160;

export const LAN_PORT_CAPACITY = 600000;

export const POWER_CONSUMPTION = {
  indoor: { max: 30, avg: 15 }, // Watts per module
  outdoor: { max: 40, avg: 20 }, // Watts per module
};

export const PSU_SPECS = {
  indoor: { modulesPerPsu: 6, watts: 200 },
  outdoor: { modulesPerPsu: 6, watts: 300 },
};

export const PIXEL_PITCH_OPTIONS = [
  { value: 1.25, label: 'P1.25 Indoor', environment: 'indoor', moduleRes: '256×128' },
  { value: 1.53, label: 'P1.53 Indoor', environment: 'indoor', moduleRes: '208×104' },
  { value: 1.86, label: 'P1.86 Indoor', environment: 'indoor', moduleRes: '172×86' },
  { value: 2.5, label: 'P2.5 Indoor', environment: 'indoor', moduleRes: '128×64' },
  { value: 2.5, label: 'P2.5 Outdoor', environment: 'outdoor', moduleRes: '128×64' },
  { value: 4, label: 'P4 Outdoor', environment: 'outdoor', moduleRes: '80×40' },
  { value: 5, label: 'P5 Outdoor', environment: 'outdoor', moduleRes: '64×32' },
] as const;

export const ASPECT_RATIOS = [
  { label: '16:9', value: 16 / 9, desc: 'Standard' },
  { label: '9:16', value: 9 / 16, desc: 'Portrait' },
  { label: '21:9', value: 21 / 9, desc: 'Ultrawide' },
  { label: '4:3', value: 4 / 3, desc: 'Presentation' },
  { label: '1:1', value: 1, desc: 'Square' },
];

export const RESOLUTION_TARGETS = [
  { label: 'HD', width: 1280, desc: '1280 x 720' },
  { label: '2K', width: 1920, desc: '1920 x 1080' },
  { label: '4K', width: 3840, desc: '3840 x 2160' },
];

export const PRESET_SIZES = [
  { id: 'preset110', label: '110" LED Wall (FHD)', width: 2400, height: 1350 },
  { id: 'preset138', label: '138" LED Wall (FHD)', width: 3000, height: 1680 },
  { id: 'preset165', label: '165" LED Wall (FHD)', width: 3600, height: 2025 },
  { id: 'preset220', label: '220" LED Wall (4K)', width: 4800, height: 2700 },
  { id: 'ballroomDisplay', label: 'Grand Ballroom Display', width: 6400, height: 3600 },
  { id: 'commandCenter', label: 'Command Center Wall', width: 9600, height: 3200 },
];
