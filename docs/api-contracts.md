# API Contracts

Owner: Aigbedion John (backend). Base URL (local): `http://localhost:8080`

All responses are JSON. Field names are camelCase and must not be renamed.
Browsers on `http://localhost:5173` and `http://localhost:3000` are allowed to call the API.

## Devices

### GET /api/devices
Returns all devices. Optional query parameter: `category` (case-insensitive).

Example: `GET /api/devices?category=Laptop`

Response `200 OK`:
```json
[
  { "id": 1, "manufacturer": "Samsung", "model": "Galaxy A15", "category": "Smartphone" }
]
```

### GET /api/devices/{id}
Response `200 OK`:
```json
{ "id": 1, "manufacturer": "Samsung", "model": "Galaxy A15", "category": "Smartphone" }
```
Unknown id: `404`.

## Troubleshooting guides

### GET /api/troubleshooting-guides
Returns an array of guides. Optional query parameters:
- `category`: exact match, case-insensitive
- `q`: search text, matched against title and description

### GET /api/troubleshooting-guides/{id}
Response `200 OK`:
```json
{
  "id": 1,
  "title": "Phone will not charge",
  "description": "The phone does not charge, or charges only on and off.",
  "category": "Smartphone",
  "difficulty": "Easy",
  "estimatedMinutes": 15,
  "causes": [
    { "cause": "Dirty or damaged charging port", "solution": "Clean the port gently..." }
  ],
  "steps": [
    { "stepNumber": 1, "instruction": "Plug the phone into a wall socket..." }
  ]
}
```
Steps are returned in order. Unknown id: `404`.

## Technicians

### GET /api/technicians
Returns an array, highest rating first. Optional query parameters: `specialty`, `location`
(partial match, case-insensitive).

### GET /api/technicians/{id}
Response `200 OK`:
```json
{
  "id": 1,
  "name": "Tunde Adebayo",
  "specialty": "Smartphone",
  "location": "North District",
  "rating": 4.8,
  "phone": "0800-000-0001"
}
```
Unknown id: `404`.

## Repair requests

### POST /api/repair-requests
Request body:
```json
{ "technicianId": 1, "deviceId": 1, "description": "Screen cracked after a fall" }
```
`technicianId` and `deviceId` are required. `description` is required, not blank, max 1000 characters.

Response `201 Created`:
```json
{
  "id": 1,
  "technicianId": 1,
  "technicianName": "Tunde Adebayo",
  "deviceId": 1,
  "deviceName": "Samsung Galaxy A15",
  "description": "Screen cracked after a fall",
  "status": "PENDING",
  "createdAt": "2026-12-04T10:15:30Z"
}
```
Errors: `400` validation failed, `404` technician or device not found.

### GET /api/repair-requests
Returns all requests, newest first.

### GET /api/repair-requests/{id}
Same shape as the create response. Unknown id: `404`.

### PUT /api/repair-requests/{id}/status
Request body:
```json
{ "status": "ACCEPTED" }
```
Allowed values: `PENDING`, `ACCEPTED`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`.
Response `200 OK`: the updated request. Invalid value: `400`. Unknown id: `404`.

## Error format
Every error uses this shape:
```json
{ "status": 404, "message": "Device not found with id 999", "timestamp": "2026-12-04T10:15:30Z" }
```

Validation errors add an `errors` list:
```json
{
  "status": 400,
  "message": "Validation failed",
  "errors": ["description: must not be blank"],
  "timestamp": "2026-12-04T10:15:30Z"
}
```

## Not built yet
- Authentication
- Device diagnostics endpoints
- Admin endpoints