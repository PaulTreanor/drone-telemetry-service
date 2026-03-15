import type { EventType, ValidTelemetryRecord } from '../types/telemetry';

export type ValidationResult =
  | { success: true; data: ValidTelemetryRecord }
  | { success: false; error: string };

const VALID_EVENT_TYPES: EventType[] = [
  'POSITION_UPDATE',
  'DELIVERY_COMPLETE',
  'DELIVERY_FAILED',
  'STATUS_CHANGE',
  'ALERT',
];

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidEventType(value: unknown): value is EventType {
  return typeof value === 'string' && VALID_EVENT_TYPES.includes(value as EventType);
}

function isValidLocation(value: unknown): value is { lat: number; lng: number } {
  if (!isObject(value)) return false;
  const { lat, lng } = value;
  return (
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

function isValidTimestamp(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const date = new Date(value);
  return !isNaN(date.getTime());
}

export function validateTelemetry(input: unknown): ValidationResult {
  if (!isObject(input)) {
    return { success: false, error: 'Input must be an object' };
  }

  const { droneId, timestamp, eventType, location, telemetryData } = input;

  if (typeof droneId !== 'string' || droneId.trim() === '') {
    return { success: false, error: 'droneId must be a non-empty string' };
  }

  if (!isValidTimestamp(timestamp)) {
    return { success: false, error: 'timestamp must be a valid ISO 8601 date string' };
  }

  if (!isValidEventType(eventType)) {
    return { success: false, error: `eventType must be one of: ${VALID_EVENT_TYPES.join(', ')}` };
  }

  if (!isValidLocation(location)) {
    return { success: false, error: 'location must be an object with valid lat (-90 to 90) and lng (-180 to 180)' };
  }

  if (!isObject(telemetryData)) {
    return { success: false, error: 'telemetryData must be an object' };
  }

  return {
    success: true,
    data: {
      droneId: droneId.trim(),
      timestamp: timestamp as string,
      eventType,
      location: location as { lat: number; lng: number },
      telemetryData: telemetryData as Record<string, unknown>,
      processedAt: new Date().toISOString(),
    },
  };
}
