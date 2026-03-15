# Drone Telemetry Service


# Decision ideas
Serverless framework
staging envs 
typescript ingestion types
AI was useful for testing edge cases and creating mock events
mock json event data
data shape - document this
vitest - standard
separate validator file - easier to test 
error responses in validator should be accumulative
minimum iam permissions
docker to run dynamodb localy
dynamdb - why
dynamdodb partitions and sort keys and GIS

## Todo 
- [x] Set up a tidy package.json
- [x] Set up basic lambda api
- [x] Add lambda API details to readme 
- [x] Get solid mocks working for very simple ingestion code
- [ ] Document JSON API
- [x] Integrate simple validator with API
- [ ] Make validation code really nice
- [ ] Refactor all existing code 
- [x] Write some solid tests for it all
- [x] Integrate this with simple DB 
- [ ] Document useful API endpoints considering DB


## Setup

Requirements - node 22 - can I use 24
docker

```bash
npm install
```

### Local Development

Invoke a function locally:
```bash
npx serverless offline start
npx serverless invoke local -f ingestTelemetry

# with mock data
npx serverless invoke local -f ingestTelemetry --path events/valid-position.json

```



### Deploy

```bash
npx serverless deploy

### Testing 
node scripts/test-api.mjs
npm run test
```

## Endpoints

### POST /telemetry

Ingests telemetry data from drones.

**Request Body:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `droneId` | string | Yes | Unique identifier for the drone |
| `timestamp` | string | Yes | ISO 8601 timestamp |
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

**Response:**

```json
{
  "message": "Hello from drone telemetry service!",
  "timestamp": "2024-03-15T10:30:00.000Z"
}
```
