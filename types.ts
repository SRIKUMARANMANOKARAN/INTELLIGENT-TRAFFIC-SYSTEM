
export enum SignalPhase {
  NS_GREEN = 'North-South Green',
  NS_YELLOW = 'North-South Yellow',
  EW_GREEN = 'East-West Green',
  EW_YELLOW = 'East-West Yellow',
  ALL_RED = 'All Red',
}

export interface SensorData {
  north: number;
  south: number;
  east: number;
  west: number;
  pedestrians: number;
}

export interface AIResponse {
  nextPhase: SignalPhase;
  duration: number;
  reason: string;
}

export interface TrafficState {
  phase: SignalPhase;
  timer: number;
  sensorData: SensorData;
  lastDirection: 'NS' | 'EW';
}