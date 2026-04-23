import { useEffect } from 'react';

function Stat({ label, value, highlight }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs text-slate-500">{label}</span>
      <span className={`text-sm font-semibold ${highlight ? 'text-amber-400' : 'text-white'}`}>{value ?? '—'}</span>
    </div>
  );
}

function fmtMs(ms, unit) {
  if (ms === undefined || ms === null) return '—';
  if (unit === 'h') return `${(ms / 3_600_000).toFixed(4)}h`;
  if (unit === 'm') return `${(ms / 60_000).toFixed(2)}m`;
  return String(ms);
}

export default function DetailDrawer({ type, id, metrics, loading, onClose }) {
  useEffect(() => {
    const h = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);

  if (!id) return null;

  const m = metrics;
  const label = type === 'worker' ? 'Worker' : 'Station';
  const accentBg = type === 'worker' ? 'bg-violet-500/20 text-violet-400' : 'bg-cyan-500/20 text-cyan-400';

  return (
    <>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40" onClick={onClose} />
      <div className="fixed top-0 right-0 h-full w-80 max-w-full bg-slate-900 border-l border-slate-700/60 z-50 flex flex-col shadow-2xl shadow-black/40 animate-slide-in">

        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-700/60">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold ${accentBg}`}>
              {id}
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wider">{label} Detail</p>
              <p className="text-base font-semibold text-white font-mono">{id}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
          >
            <svg viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4">
              <path d="M5.28 4.22a.75.75 0 0 0-1.06 1.06L6.94 8l-2.72 2.72a.75.75 0 1 0 1.06 1.06L8 9.06l2.72 2.72a.75.75 0 1 0 1.06-1.06L9.06 8l2.72-2.72a.75.75 0 0 0-1.06-1.06L8 6.94 5.28 4.22Z" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-5">
          {/* API endpoint hint */}
          <div className="rounded-lg bg-slate-800/60 border border-slate-700/40 px-3 py-2 text-xs font-mono text-slate-400">
            GET /metrics?{type === 'worker' ? 'worker_id' : 'station_id'}={id}
          </div>

          {loading ? (
            <div className="flex flex-col gap-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-8 rounded-lg bg-slate-800 animate-pulse" />
              ))}
            </div>
          ) : m ? (
            <>
              <section>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-3">Live Metrics</p>
                <div className="grid grid-cols-2 gap-4">
                  <Stat label="Utilization" value={`${m.utilization.toFixed(4)}%`} />
                  <Stat label="Total Units" value={m.total_units.toLocaleString()} />
                  <Stat label="Units / Hour" value={m.units_per_hour.toFixed(6)} />
                  <Stat label="Total Events" value={m.total_events} />
                  <Stat label="Active Time" value={fmtMs(m.active_time, 'h')} />
                  <Stat label="Idle Time" value={fmtMs(m.idle_time, 'm')} highlight={m.idle_time > 1_800_000} />
                </div>
              </section>

              {/* Utilization bar */}
              <div>
                <div className="flex justify-between text-xs mb-1.5 text-slate-400">
                  <span>Utilization</span>
                  <span>{m.utilization.toFixed(2)}%</span>
                </div>
                <div className="w-full bg-slate-700/60 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${m.utilization >= 85 ? 'bg-emerald-500' : m.utilization >= 60 ? 'bg-amber-500' : 'bg-red-500'}`}
                    style={{ width: `${Math.min(m.utilization, 100)}%` }}
                  />
                </div>
              </div>

              {/* Raw values section */}
              <section className="rounded-lg bg-slate-800/40 border border-slate-700/30 p-3">
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">Raw Values (ms)</p>
                <div className="flex flex-col gap-1 text-xs font-mono">
                  <div className="flex justify-between text-slate-400">
                    <span>active_time</span>
                    <span className="text-slate-300">{m.active_time}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>idle_time</span>
                    <span className="text-slate-300">{m.idle_time}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>utilization</span>
                    <span className="text-slate-300">{m.utilization}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>total_units</span>
                    <span className="text-slate-300">{m.total_units}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>units_per_hour</span>
                    <span className="text-slate-300">{m.units_per_hour}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>total_events</span>
                    <span className="text-slate-300">{m.total_events}</span>
                  </div>
                </div>
              </section>
            </>
          ) : (
            <p className="text-sm text-slate-500 text-center py-8">No metrics available</p>
          )}
        </div>

        <div className="p-5 border-t border-slate-700/60">
          <button
            onClick={onClose}
            className="w-full text-sm py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </>
  );
}
