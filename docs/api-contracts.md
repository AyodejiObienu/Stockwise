# API Contracts

Owner: Aigbedion John (backend). Base URL (local): `http://localhost:8080`

All responses are JSON. Field names are camelCase and must not be renamed.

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
Returns one device.

Response `200 OK`:
```json
{ "id": 1, "manufacturer": "Samsung", "model": "Galaxy A15", "category": "Smartphone" }
```

Response `404 Not Found`:
```json
{ "status": 404, "message": "Device not found with id 999", "timestamp": "2026-12-03T10:15:30Z" }
```

## Error format
Every error uses this shape:
```json
{ "status": 404, "message": "Human-readable text", "timestamp": "ISO-8601 time" }
```

## Planned (not built yet)
- GET /api/troubleshooting-guides
- GET /api/troubleshooting-guides/{id}
- GET /api/technicians
- POST /api/repair-requests
- GET /api/repair-requests/{id}
- PUT /api/repair-requests/{id}/status