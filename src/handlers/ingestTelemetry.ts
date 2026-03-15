import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { validateTelemetry } from '../validation/telemetryValidator';
import { TelemetryRepository } from '../repositories/telemetryRepository';

const isOffline = process.env.IS_OFFLINE === 'true';
const dynamoClient = new DynamoDBClient(
  isOffline ?
    {
      endpoint: 'http://localhost:8000',
      // region and credentials account for incase a developer doesn't have AWS credentials setup at all on test machine
      region: 'localhost',
      credentials: { accessKeyId: 'LOCAL', secretAccessKey: 'LOCAL' },
    }
    : {}
);
const docClient = DynamoDBDocumentClient.from(dynamoClient);
const repository = new TelemetryRepository(docClient);

export const handler = async (
  event: APIGatewayProxyEventV2
): Promise<APIGatewayProxyResultV2> => {
  let body: unknown;
  try {
    body = typeof event.body === 'string' ? JSON.parse(event.body) : event.body;
  } catch {
    return {
      statusCode: 400,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Invalid JSON in request body' }),
    };
  }

  const result = validateTelemetry(body);

  if (!result.success) {
    return {
      statusCode: 400,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: result.error }),
    };
  }

  try {
    await repository.save(result.data);
  } catch (error) {
    console.error('Failed to save telemetry:', error);
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Failed to save telemetry data' }),
    };
  }

  return {
    statusCode: 201,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: 'Telemetry ingested successfully',
      data: result.data,
    }),
  };
};
