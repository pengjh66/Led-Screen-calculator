
export enum PixelPitch {
  P1_25 = 1.25,
  P1_53 = 1.53,
  P1_86 = 1.86,
  P2_5 = 2.5,
  P4 = 4,
  P5 = 5,
}

export type DimensionUnit = 'mm' | 'cm' | 'm';

export type ModuleOrientation = 'landscape' | 'portrait';

export type Environment = 'indoor' | 'outdoor';

export type Language = 'en' | 'zh';

export interface ScreenConfig {
  wallWidth: number; // always stored in mm
  wallHeight: number; // always stored in mm
  pitch: number;
  environment: Environment;
  orientation: ModuleOrientation;
  pricePerSqm?: number;
}

export interface CalculationResult {
  cols: number;
  rows: number;
  totalModules: number;
  actualWidth: number; // mm
  actualHeight: number; // mm
  resolutionX: number;
  resolutionY: number;
  totalPixels: number;
  aspectRatio: number;
  // New fields
  maxPower: number; // Watts
  avgPower: number; // Watts
  lanPorts: number;
  psuCount: number;
  psuWatts: number;
  receivingCardCount: number;
  receivingCardModel: string;
  powerCables: number;
  estimatedCost?: number;
}

export interface AIAnalysisState {
  loading: boolean;
  response: string | null;
  error: string | null;
}

// --- Connection Diagram Types ---

export interface ConnectionGroup {
  startCol: number;
  endCol: number;
  startRow: number;
  endRow: number;
  moduleCount: number;
}

export interface PSUConnection {
  id: number;
  group: ConnectionGroup;
  watts: number;
}

export interface ReceiverCardConnection {
  id: number;
  group: ConnectionGroup;
  model: string;
}

export interface ControllerConnection {
  id: number;
  lanPort: number;
  rcIds: number[];
}

export interface ConnectionLayout {
  psuList: PSUConnection[];
  receiverCardList: ReceiverCardConnection[];
  controllerConnections: ControllerConnection[];
}

export type ViewMode = 'layout' | 'connections';
