/**
 * WorkerCard — shows live API metrics only.
 * No static names or roles.
 */

function Bar({ value, colorClass }) {
  return (
    <div className="w-full bg-slate-700/60 rounded-full h-1.5 mt-1">
      <div
        className={`${colorClass} h-1.5 rounded-full transition-all duration-500`}
        style={{ width: `${Math.min(Math.max(value ?? 0, 0), 100)}%` }}
      />
    </div>
  );
}

function Skel() {
  return <span className="inline-block w-12 h-3.5 rounded bg-slate-700 animate-pulse" />;
}

function utilColor(v) {
  if (v === null || v === undefined) return 'bg-slate-600';
  return v >= 85 ? 'bg-emerald-500' : v >= 60 ? 'bg-amber-500' : 'bg-red-500';
}

export default function WorkerCard({ workerId, metrics, loading, selected, onClick }) {
  const util = metrics ? +metrics.utilization.toFixed(1) : null;
  const activeH = metrics ? +(metrics.active_time / 3_600_000).toFixed(2) : null;
  const idleM = metrics ? +(metrics.idle_time / 60_000).toFixed(1) : null;
  const uph = metrics ? +metrics.units_per_hour.toFixed(4) : null;

  return (
    <div
      onClick={onClick}
      className={`cursor-pointer rounded-xl border p-4 flex flex-col gap-3 transition-all duration-200
        hover:border-violet-500/50 hover:shadow-lg hover:shadow-violet-500/5
        ${selected
          ? 'border-violet-500/60 bg-violet-500/10 shadow-md shadow-violet-500/10'
          : 'border-slate-700/60 bg-slate-800/60'}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-violet-500/20 flex items-center justify-center text-violet-400 text-xs font-bold">
            {workerId}
          </div>
          <div>
            <p className="font-semibold text-white text-sm">Worker</p>
            <p className="text-xs text-slate-500 font-mono">{workerId}</p>
          </div>
        </div>
        {loading && <span className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-pulse" />}
      </div>

      {/* Utilization */}
      <div>
        <div className="flex justify-between text-xs mb-0.5 text-slate-400">
          <span>Utilization</span>
          <span className="text-white">{loading ? '…' : util !== null ? `${util}%` : 'N/A'}</span>
        </div>
        <Bar value={util} colorClass={utilColor(util)} />
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
        <div>
          <p className="text-slate-500">Total Units</p>
          <p className="font-semibold text-white">
            {loading ? <Skel /> : metrics ? metrics.total_units.toLocaleString() : '—'}
          </p>
        </div>
        <div>
          <p className="text-slate-500">Events</p>
          <p className="font-semibold text-white">
            {loading ? <Skel /> : metrics ? metrics.total_events : '—'}
          </p>
        </div>
        <div>
          <p className="text-slate-500">Active Time</p>
          <p className="font-semibold text-white">
            {loading ? <Skel /> : activeH !== null ? `${activeH}h` : '—'}
          </p>
        </div>
        <div>
          <p className="text-slate-500">Idle Time</p>
          <p className={`font-semibold ${idleM > 30 ? 'text-amber-400' : 'text-white'}`}>
            {loading ? <Skel /> : idleM !== null ? `${idleM}m` : '—'}
          </p>
        </div>
      </div>

      <div className="pt-1 border-t border-slate-700/50 text-xs text-slate-500 flex justify-between">
        <span>u/h</span>
        <span className="text-slate-300">{uph !== null ? uph : '—'}</span>
      </div>
    </div>
  );
}
