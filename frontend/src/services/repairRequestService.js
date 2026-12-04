import { mockRepairRequests } from "./mockData";

const USE_MOCK = true;
const API_BASE_URL = import.meta.env?.VITE_API_BASE_URL || "";

const mockStore = mockRepairRequests.map((req) => ({ ...req }));

function delayWithSignal(ms, signal, callback) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }

    const timer = setTimeout(() => {
      try {
        resolve(callback());
      } catch (err) {
        reject(err);
      }
    }, ms);

    signal?.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(new DOMException("Aborted", "AbortError"));
      },
      { once: true }
    );
  });
}

/**
 * Creates a new repair request.
 * @param {object} payload
 * @param {number} payload.technicianId
 * @param {string} payload.deviceType
 * @param {string} payload.deviceModel
 * @param {string} payload.issueDescription
 * @param {string} payload.customerName
 * @param {string} payload.customerEmail
 * @param {object} [options]
 * @param {AbortSignal} [options.signal]
 * @returns {Promise<object>}
 */
export async function createRepairRequest(payload, { signal } = {}) {
  if (USE_MOCK) {
    return delayWithSignal(150, signal, () => {
      const nextId =
        mockStore.length > 0 ? Math.max(...mockStore.map((item) => item.id)) + 1 : 1;

      const created = {
        id: nextId,
        technicianId: Number(payload.technicianId),
        deviceType: payload.deviceType,
        deviceModel: payload.deviceModel,
        issueDescription: payload.issueDescription,
        customerName: payload.customerName,
        customerEmail: payload.customerEmail,
        status: "Pending",
        createdAt: new Date().toISOString(),
      };

      mockStore.push(created);
      return { ...created };
    });
  }

  const response = await fetch(`${API_BASE_URL}/api/repair-requests`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
    signal,
  });

  if (!response.ok) {
    throw new Error(`Failed to submit repair request (HTTP ${response.status})`);
  }

  return response.json();
}

/**
 * Fetches a single repair request by its ID.
 * @param {number|string} id
 * @param {object} [options]
 * @param {AbortSignal} [options.signal]
 * @returns {Promise<object>}
 */
export async function getRepairRequestById(id, { signal } = {}) {
  if (USE_MOCK) {
    return delayWithSignal(150, signal, () => {
      const found = mockStore.find((item) => String(item.id) === String(id));
      if (!found) {
        throw new Error(`Repair request #${id} was not found.`);
      }
      return { ...found };
    });
  }

  const response = await fetch(
    `${API_BASE_URL}/api/repair-requests/${encodeURIComponent(id)}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      signal,
    }
  );

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(`Repair request #${id} was not found.`);
    }
    throw new Error(`Failed to load repair request (HTTP ${response.status})`);
  }

  return response.json();
}

