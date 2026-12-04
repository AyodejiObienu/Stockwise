import { mockTechnicians } from "./mockData";

const USE_MOCK = true;
const API_BASE_URL = import.meta.env?.VITE_API_BASE_URL || "";

/**
 * Fetches the list of technicians from the API or mock data.
 * @param {object} [options]
 * @param {AbortSignal} [options.signal]
 * @returns {Promise<Array>}
 */
export async function getTechnicians({ signal } = {}) {
  if (USE_MOCK) {
    return new Promise((resolve, reject) => {
      if (signal?.aborted) {
        reject(new DOMException("Aborted", "AbortError"));
        return;
      }

      const timer = setTimeout(() => {
        resolve(mockTechnicians.map((tech) => ({ ...tech })));
      }, 150);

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

  const response = await fetch(`${API_BASE_URL}/api/technicians`, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Failed to load technicians (HTTP ${response.status})`);
  }

  return response.json();
}

