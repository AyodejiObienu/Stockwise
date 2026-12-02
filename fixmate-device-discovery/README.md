# FixMate – Device Discovery frontend

A starter React + Vite implementation for the Device Discovery responsibility.

## Requirements
- Node.js (LTS recommended)
- Visual Studio Code

## Run locally
1. Extract this ZIP file.
2. Open the extracted `fixmate-device-discovery` folder in VS Code.
3. Open Terminal → New Terminal.
4. Run:

   ```bash
   npm install
   npm run dev
   ```

5. Open the local URL printed by Vite (usually http://localhost:5173).

## Build check
Run:

```bash
npm run build
```

## Current implementation
- Responsive application shell and navigation.
- Device category selection.
- Manufacturer filtering based on category.
- Model selection.
- Device search across manufacturer, model and category.
- Selected-device confirmation state.

## Important integration notes
- `src/data/devices.js` currently contains sample data for UI development. It is not the PostgreSQL database and must not be treated as production data.
- The team's handbook proposes `GET /api/devices` and this device shape: `{ "id": 1, "manufacturer": "Samsung", "model": "Galaxy A15", "category": "Smartphone" }`.
- Confirm the final API contract with the backend owner before replacing sample data with API calls. Agree category naming (for example, `Smartphones` versus `Smartphone`) with the team.
- Navigation destinations for other team modules are placeholders. The Continue button currently confirms selection only; it does not claim to perform troubleshooting or diagnostics.
- This starter uses React state and CSS only; it does not add a routing or icon dependency.
- The handbook labels React + Vite as proposed and asks the team to confirm lecturer-specific requirements.
