import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb';
import type { ValidTelemetryRecord } from '../types/telemetry';

export class TelemetryRepository {
  private readonly client: DynamoDBDocumentClient;
  private readonly tableName: string;

  constructor(client: DynamoDBDocumentClient) {
    this.client = client;
    this.tableName = process.env.TELEMETRY_TABLE_NAME!;
  }

  async save(record: ValidTelemetryRecord): Promise<void> {
    await this.client.send(
      new PutCommand({
        TableName: this.tableName,
        Item: record,
      })
    );
  }
}
