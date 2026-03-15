import { describe, it, expect } from 'vitest';
import { validateTelemetry } from './telemetryValidator';

const validInput = {
  droneId: 'drone-001',
  timestamp: '2024-03-15T10:30:00Z',
  eventType: 'POSITION_UPDATE',
  location: { lat: 54.5973, lng: -5.9301 },
  telemetryData: { altitude: 120, speed: 45 },
};

describe('validateTelemetry', () => {
  it('accepts valid telemetry', () => {
    const result = validateTelemetry(validInput);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.droneId).toBe('drone-001');
      expect(result.data.eventType).toBe('POSITION_UPDATE');
      expect(result.data.processedAt).toBeDefined();
    }
  });

  it('accepts all valid event types', () => {
    const eventTypes = ['POSITION_UPDATE', 'DELIVERY_COMPLETE', 'DELIVERY_FAILED', 'STATUS_CHANGE', 'ALERT'];
    for (const eventType of eventTypes) {
      const result = validateTelemetry({ ...validInput, eventType });
      expect(result.success).toBe(true);
    }
  });

  it('rejects non-object input', () => {
    expect(validateTelemetry(null).success).toBe(false);
    expect(validateTelemetry('string').success).toBe(false);
    expect(validateTelemetry(123).success).toBe(false);
    expect(validateTelemetry([]).success).toBe(false);
  });

  it('rejects missing droneId', () => {
    const { droneId, ...rest } = validInput;
    const result = validateTelemetry(rest);
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error).toContain('droneId');
  });

  it('rejects empty droneId', () => {
    const result = validateTelemetry({ ...validInput, droneId: '   ' });
    expect(result.success).toBe(false);
  });

  it('rejects invalid timestamp', () => {
    const result = validateTelemetry({ ...validInput, timestamp: 'not-a-date' });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error).toContain('timestamp');
  });

  it('rejects invalid eventType', () => {
    const result = validateTelemetry({ ...validInput, eventType: 'INVALID_TYPE' });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error).toContain('eventType');
  });

  it('rejects invalid location coordinates', () => {
    expect(validateTelemetry({ ...validInput, location: { lat: 91, lng: 0 } }).success).toBe(false);
    expect(validateTelemetry({ ...validInput, location: { lat: 0, lng: 181 } }).success).toBe(false);
    expect(validateTelemetry({ ...validInput, location: { lat: 'bad', lng: 0 } }).success).toBe(false);
  });

  it('rejects missing telemetryData', () => {
    const { telemetryData, ...rest } = validInput;
    const result = validateTelemetry(rest);
    expect(result.success).toBe(false);
  });
});
