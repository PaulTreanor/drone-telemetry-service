export interface RawTelemetryRecord {
  droneId?: unknown;
  timestamp?: unknown;
  eventType?: unknown;
  location?: unknown;
  telemetryData?: unknown;
}

export type EventType = 'POSITION_UPDATE' 
  | 'DELIVERY_COMPLETE' 
  | 'DELIVERY_FAILED' 
  | 'STATUS_CHANGE' 
  | 'ALERT';

export interface ValidTelemetryRecord {
  droneId: string;
  timestamp: string;
  eventType: EventType;
  location: {
    lat: number;
    lng: number;
  };
  telemetryData: Record<string, unknown>;
  processedAt: string;
}