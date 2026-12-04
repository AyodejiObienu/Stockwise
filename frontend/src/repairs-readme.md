# Repairs Feature

Pages a customer uses to find a technician and request a repair.

- **Technician Directory**: list of technicians, filterable by specialty
- **Repair Request Form**: pick a technician, describe the problem, submit
- **Repair Status**: look up a request by ID to see if it is Pending, In progress, or Completed

Data code is in `frontend/src/services/` (technicianService.js, repairRequestService.js, mockData.js).

Currently runs on sample data. Set `USE_MOCK = false` in both service files once the backend is ready.

Built by Sadela Omobolanle. 