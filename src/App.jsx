import { useState, useEffect, useCallback } from 'react';
import SummaryCard from './components/SummaryCard';
import WorkerCard from './components/WorkerCard';
import WorkstationCard from './components/WorkstationCard';
import FilterBar from './components/FilterBar';
import DetailDrawer from './components/DetailDrawer';
import {
  fetchFactoryMetrics,
  fetchAllWorkerMetrics,
  fetchAllStationMetrics,
} from './services/api';

// ── Config ─────────────────────────────────────────────────────────────────
const WORKER_IDS = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6'];
const STATION_IDS = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'];
const REFRESH_MS = 30_000;

// ── Helpers ────────────────────────────────────────────────────────────────
function fmtMs(ms, unit) {
  if (ms === null || ms === undefined) return '—';
  if (unit === 'h') return (ms / 3_600_000).toFixed(2);
  if (unit === 'm') return (ms / 60_000).toFixed(1);
  return String(ms);
}

function ErrorBanner({ message, onRetry }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
      <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 shrink-0">
        <path fillRule="evenodd" d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-8-5a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-1.5 0v-4.5A.75.75 0 0 1 10 5Zm0 10a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" />
      </svg>
      <span className="flex-1">{message}</span>
      {onRetry && <button onClick={onRetry} className="text-xs underline">Retry</button>}
    </div>
  );
}

function EmptyState({ label }) {
  return (
    <div className="flex items-center justify-center rounded-xl border border-dashed border-slate-700 h-28 text-slate-500 text-sm">
      {label}
    </div>
  );
}

// ── Main App ───────────────────────────────────────────────────────────────
export default function App() {
  const [selectedWorker, setSelectedWorker] = useState('');
  const [selectedStation, setSelectedStation] = useState('');
  const [drawer, setDrawer] = useState(null); // { type, id }

  // API state
  const [factoryMetrics, setFactoryMetrics] = useState(null);
  const [workerMetrics, setWorkerMetrics] = useState({});   // { W1: flatObj, … }
  const [stationMetrics, setStationMetrics] = useState({});

  const [loadingFactory, setLoadingFactory] = useState(true);
  const [loadingWorkers, setLoadingWorkers] = useState(true);
  const [loadingStations, setLoadingStations] = useState(true);
  const [error, setError] = useState(null);

  // ── Load all data ──────────────────────────────────────────────────────
  const loadAll = useCallback(async () => {
    setError(null);
    setLoadingFactory(true);
    setLoadingWorkers(true);
    setLoadingStations(true);
    try {
      const [factory, wMap, sMap] = await Promise.all([
        fetchFactoryMetrics(),
        fetchAllWorkerMetrics(WORKER_IDS),
        fetchAllStationMetrics(STATION_IDS),
      ]);
      setFactoryMetrics(factory);

      // Flatten { id: { metrics:{…}, total_events } } → { id: flatObj }
      const flatten = (map) => {
        const out = {};
        Object.entries(map).forEach(([id, d]) => {
          out[id] = { ...d.metrics, total_events: d.total_events };
        });
        return out;
      };
      setWorkerMetrics(flatten(wMap));
      setStationMetrics(flatten(sMap));
    } catch (e) {
      setError(`Cannot reach API (localhost:8080): ${e.message}`);
    } finally {
      setLoadingFactory(false);
      setLoadingWorkers(false);
      setLoadingStations(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
    const tid = setInterval(loadAll, REFRESH_MS);
    return () => clearInterval(tid);
  }, [loadAll]);

  // ── Filtered visible lists ─────────────────────────────────────────────
  const visibleWorkerIds = !selectedWorker && !selectedStation
    ? WORKER_IDS
    : WORKER_IDS.filter(id => !selectedWorker || id === selectedWorker);

  const visibleStationIds = !selectedWorker && !selectedStation
    ? STATION_IDS
    : STATION_IDS.filter(id => !selectedStation || id === selectedStation);

  // ── Drawer data ────────────────────────────────────────────────────────
  const drawerMetrics = drawer
    ? drawer.type === 'worker' ? workerMetrics[drawer.id] : stationMetrics[drawer.id]
    : null;

  const fm = factoryMetrics;

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans">

      {/* ── Navbar ──────────────────────────────────────────────────────── */}
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-[1440px] mx-auto px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-violet-500/20">
              <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 0 0 6 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0 1 18 16.5h-2.25m-7.5 0h7.5m-7.5 0-1 3m8.5-3 1 3m0 0 .5 1.5m-.5-1.5h-9.5m0 0-.5 1.5" />
              </svg>
            </div>
            <div>
              <h1 className="text-sm font-semibold text-white leading-tight">Biz-Tech Analytics</h1>
              <p className="text-xs text-slate-500">Factory Operations Dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={loadAll}
              className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition-colors border border-slate-700"
              title="Refresh"
            >
              <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5">
                <path d="M1.705 8.005a.75.75 0 0 1 .834.656 5.5 5.5 0 0 0 9.592 2.97l-1.204-1.204a.25.25 0 0 1 .177-.427h3.646a.25.25 0 0 1 .25.25v3.646a.25.25 0 0 1-.427.177l-1.38-1.38A7.002 7.002 0 0 1 1.05 8.84a.75.75 0 0 1 .656-.834ZM8 2.5a5.487 5.487 0 0 0-4.131 1.869l1.204 1.204A.25.25 0 0 1 4.896 6H1.25A.25.25 0 0 1 1 5.75V2.104a.25.25 0 0 1 .427-.177l1.38 1.38A7.002 7.002 0 0 1 14.95 7.16a.75.75 0 0 1-1.49.178A5.5 5.5 0 0 0 8 2.5Z" />
              </svg>
            </button>
            <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-3 py-1">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
              Live · {REFRESH_MS / 1000}s
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1440px] mx-auto px-6 py-6 flex flex-col gap-6">

        <div>
          <h2 className="text-xl font-bold text-white">Operations Overview</h2>
          <p className="text-xs text-slate-500 mt-0.5">Factory · Workers · Workstations</p>
        </div>

        {error && <ErrorBanner message={error} onRetry={loadAll} />}

        {/* ── Factory Summary Cards ───────────────────────────────────── */}
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <SummaryCard
            title="Utilization"
            value={loadingFactory ? '…' : fm ? fm.utilization.toFixed(1) : '—'}
            unit="%" icon="efficiency" color="green"
          />
          <SummaryCard
            title="Total Units"
            value={loadingFactory ? '…' : fm ? fm.total_units.toLocaleString() : '—'}
            icon="throughput" color="purple"
          />
          <SummaryCard
            title="Units / Hour"
            value={loadingFactory ? '…' : fm ? fm.units_per_hour.toFixed(4) : '—'}
            icon="cycle" color="cyan"
          />
          <SummaryCard
            title="Active Time"
            value={loadingFactory ? '…' : fm ? fmtMs(fm.active_time, 'h') : '—'}
            unit="h" icon="events" color="blue"
          />
          <SummaryCard
            title="Idle Time"
            value={loadingFactory ? '…' : fm ? fmtMs(fm.idle_time, 'm') : '—'}
            unit="min" icon="downtime" color="amber"
          />
        </section>

        {/* ── Filter Bar ─────────────────────────────────────────────── */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl px-4 py-3">
          <FilterBar
            selectedWorker={selectedWorker}
            setSelectedWorker={setSelectedWorker}
            selectedStation={selectedStation}
            setSelectedStation={setSelectedStation}
            workerIds={WORKER_IDS}
            stationIds={STATION_IDS}
          />
        </div>

        {/* ── Worker Cards ────────────────────────────────────────────── */}
        <section>
          <h3 className="text-base font-semibold text-white mb-4">
            Workers
            <span className="ml-2 text-xs font-normal text-slate-500">
              {visibleWorkerIds.length} of {WORKER_IDS.length}
            </span>
          </h3>
          {visibleWorkerIds.length === 0
            ? <EmptyState label="No workers match the current filter." />
            : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {visibleWorkerIds.map(id => (
                  <WorkerCard
                    key={id}
                    workerId={id}
                    metrics={workerMetrics[id] ?? null}
                    loading={loadingWorkers}
                    selected={drawer?.type === 'worker' && drawer.id === id}
                    onClick={() => setDrawer({ type: 'worker', id })}
                  />
                ))}
              </div>
            )}
        </section>

        {/* ── Workstation Cards ───────────────────────────────────────── */}
        <section className="mb-6">
          <h3 className="text-base font-semibold text-white mb-4">
            Workstations
            <span className="ml-2 text-xs font-normal text-slate-500">
              {visibleStationIds.length} of {STATION_IDS.length}
            </span>
          </h3>
          {visibleStationIds.length === 0
            ? <EmptyState label="No stations match the current filter." />
            : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {visibleStationIds.map(id => (
                  <WorkstationCard
                    key={id}
                    stationId={id}
                    metrics={stationMetrics[id] ?? null}
                    loading={loadingStations}
                    selected={drawer?.type === 'workstation' && drawer.id === id}
                    onClick={() => setDrawer({ type: 'workstation', id })}
                  />
                ))}
              </div>
            )}
        </section>

      </main>

      {/* ── Detail Drawer ──────────────────────────────────────────────────── */}
      {drawer && (
        <DetailDrawer
          type={drawer.type}
          id={drawer.id}
          metrics={drawerMetrics ?? null}
          loading={drawer.type === 'worker' ? loadingWorkers : loadingStations}
          onClose={() => setDrawer(null)}
        />
      )}
    </div>
  );
}
