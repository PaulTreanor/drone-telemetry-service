# Drone Telemetry Service
This service handles ingesting telemetry from drones into a database. 

# Decisions
Used serverless framework to provision infrastructure. It also makes things like staging environments and running lambdas locally quite easy. There is some licencing concerns with Serverless Framework compared to CDK or STS but since Serverless Framework was mentioned as a preferred option on the take home assignment specification it is definitely a reasonable choice. 

TypeScript natural option for lambda as it's typed, well supported in the AWS ecosystem, and code models easily map to frontend services. 

Mock JSON events are in the `events` directory to help with testing. AI is helpful for exploring edge cases here and writing the events.

Testing using Vitest as it's fast and modern TS standard for testing. Core validation business logic is in separate file for easier testing. 

DynamoDB integrated with a telemetryStore.ts file to make code more modular and testable (easier mocking and even swapping out DB)

DynamoDB chosen as it integrates very naturally with the serverless aws stack and scales naturally with Lambda. The table uses `droneId` as the partition key for efficient per-drone queries, and `timestamp` as the sort key to enable time-range queries on a drone's history. A Global Secondary Index on `eventType` + `timestamp` allows querying all events of a specific type (e.g. all alerts) across the fleet.

Minimum IAM permissions granted to limit security attack surface area.

Docker used to run dynamodb locally for easy testing.

# Not included

For itegration tests I would use Supertest to test the full request/response cycle against the local server, verifying HTTP status codes, response bodies, and DynamoDB writes. 

In production, this could use a staging environment with nightly regression tests run against it.

PostgreSQL could be a better fit than DynamoDB particularly for something like dashboard widgets and queries but DynamoDB's serverless scaling are ideal for high-volume write ingestion. Analytics could be offloaded to a data warehouse if needed.

There's a good bit more that could be included if it was required by a production system: rate limiting, maybe allowing drones to batch many updates every few minutes to save battery life, authentication.

For monitoring there should definitely be more structured logging in here on every request to make filtering and tracing easier in Datadog or CloudWatch. For alerting, I'd set up CloudWatch alarms for validation error rates spiking. 

# AI usage
I used AI quite a bit for this. I am quite familiar with the Serverless Framework, TS, and DynamoDB but it was useful for writing code faster and identifying edge cases in testing. All code has ultimately been reviewed and signed off by me and largely rewritten in some cases.

## Setup

Requirements: Node 22 or newer, serverless framework account, and docker.

### Install dependencies 

```bash
npm install
```

### Local Development

Run API:
```bash
# Ensure docker is running
# You will need to be logged into the serverless framework CLI
npx serverless offline start
```

Test events API:

```bash
# This script simulates a drone pinging service with requests
node test-api.js
```

Run tests:

```bash
npm run test
```


### Deploy

```bash
npx serverless deploy
```

## Endpoints

### POST /telemetry

Ingests telemetry data from drones.

**Request Body:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `droneId` | string | Yes | Unique identifier for the drone |
| `timestamp` | string | Yes | Timestamp |
| `eventType` | string | Yes | One of: `POSITION_UPDATE`, `DELIVERY_COMPLETE`, `DELIVERY_FAILED`, `STATUS_CHANGE`, `ALERT` |
| `location` | object | Yes | GPS coordinates |
| `location.lat` | number | Yes | Latitude |
| `location.lng` | number | Yes | Longitude |
| `telemetryData` | object | Yes | Additional telemetry data (varies by event type) |

**Example Request:**

```json
{
  "droneId": "drone-001",
  "timestamp": "2024-03-15T10:30:00Z",
  "eventType": "POSITION_UPDATE",
  "location": {
    "lat": 54.5973,
    "lng": -5.9301
  },
  "telemetryData": {
    "altitude": 120,
    "speed": 45,
    "batteryLevel": 78
  }
}
```
