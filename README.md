# Drone Telemetry Service


# Decision ideas
Serverless framework
staging envs 
typescript ingestion types
AI was useful for testing edge cases and creating mock events
mock json event data
data shape - document this


## Todo 
- [x] Set up a tidy package.json
- [x] Set up basic lambda api
- [x] Add lambda API details to readme 
- [ ] Get solid mocks working for very simple ingestion code
- [ ] Document JSON API
- [ ] Make validation code really nice
- [ ] Refactor all existing code 
- [ ] Write some solid tests for it all


## Setup

```bash
npm install
```

### Local Development

Invoke a function locally:
```bash
npx serverless invoke local -f ingestTelemetry

# with mock data
npx serverless invoke local -f ingestTelemetry --path events/valid-position.json

```



### Deploy

```bash
npx serverless deploy
```

## Endpoints
