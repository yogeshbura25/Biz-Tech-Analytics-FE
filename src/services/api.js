/**
 * API service layer
 * In development, Vite proxies /api → http://localhost:8080
 * In production, set VITE_API_BASE or configure your reverse proxy.
 */
const BASE_URL = import.meta.env.VITE_API_BASE ?? '/api';

/**
 * GET /metrics/factory
 * Returns: { active_time, idle_time, utilization, total_units, units_per_hour }
 */
export async function fetchFactoryMetrics() {
  const res = await fetch(`${BASE_URL}/metrics/factory`);
  if (!res.ok) throw new Error(`Factory metrics failed: ${res.status}`);
  return res.json();
}

/**
 * GET /metrics
 * GET /metrics?worker_id=W1
 * GET /metrics?station_id=S1
 * Returns: { metrics: { active_time, idle_time, utilization, total_units, units_per_hour }, total_events }
 */
export async function fetchMetrics({ workerId, stationId } = {}) {
  const params = new URLSearchParams();
  if (workerId)  params.set('worker_id', workerId);
  if (stationId) params.set('station_id', stationId);
  const query = params.toString();
  const res = await fetch(`${BASE_URL}/metrics${query ? '?' + query : ''}`);
  if (!res.ok) throw new Error(`Metrics failed: ${res.status}`);
  return res.json();
}

/** Fetch metrics for every worker in parallel — returns { W1: flatMetrics, W2: ... } */
export async function fetchAllWorkerMetrics(workerIds) {
  const results = await Promise.allSettled(
    workerIds.map((id) => fetchMetrics({ workerId: id }).then((d) => ({ id, ...d })))
  );
  const map = {};
  results.forEach((r) => {
    if (r.status === 'fulfilled') map[r.value.id] = r.value;
  });
  return map;
}

/** Fetch metrics for every station in parallel — returns { S1: flatMetrics, S2: ... } */
export async function fetchAllStationMetrics(stationIds) {
  const results = await Promise.allSettled(
    stationIds.map((id) => fetchMetrics({ stationId: id }).then((d) => ({ id, ...d })))
  );
  const map = {};
  results.forEach((r) => {
    if (r.status === 'fulfilled') map[r.value.id] = r.value;
  });
  return map;
}
