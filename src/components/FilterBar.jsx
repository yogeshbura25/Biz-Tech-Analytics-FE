/**
 * FilterBar — uses plain IDs (no static names).
 * workerIds / stationIds are string arrays e.g. ['W1','W2',...]
 */
export default function FilterBar({
  selectedWorker, setSelectedWorker,
  selectedStation, setSelectedStation,
  workerIds, stationIds,
}) {
  const hasFilter = selectedWorker || selectedStation;

  return (
    <div className="flex flex-wrap items-center gap-3 px-1">
      {/* Worker filter */}
      <div className="flex items-center gap-2">
        <label htmlFor="worker-filter" className="text-xs font-medium text-slate-400 whitespace-nowrap">
          Worker
        </label>
        <select
          id="worker-filter"
          value={selectedWorker}
          onChange={(e) => setSelectedWorker(e.target.value)}
          className="bg-slate-800 border border-slate-700 text-white text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/40 transition-colors cursor-pointer min-w-[130px]"
        >
          <option value="">All Workers</option>
          {workerIds.map((id) => (
            <option key={id} value={id}>{id}</option>
          ))}
        </select>
      </div>

      <div className="w-px h-5 bg-slate-700 hidden sm:block" />

      {/* Station filter */}
      <div className="flex items-center gap-2">
        <label htmlFor="station-filter" className="text-xs font-medium text-slate-400 whitespace-nowrap">
          Station
        </label>
        <select
          id="station-filter"
          value={selectedStation}
          onChange={(e) => setSelectedStation(e.target.value)}
          className="bg-slate-800 border border-slate-700 text-white text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/40 transition-colors cursor-pointer min-w-[130px]"
        >
          <option value="">All Stations</option>
          {stationIds.map((id) => (
            <option key={id} value={id}>{id}</option>
          ))}
        </select>
      </div>

      {/* Clear */}
      {hasFilter && (
        <button
          onClick={() => { setSelectedWorker(''); setSelectedStation(''); }}
          className="ml-auto text-xs px-3 py-1.5 rounded-lg bg-slate-700/60 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-600/40 transition-colors flex items-center gap-1.5"
        >
          <svg viewBox="0 0 16 16" fill="currentColor" className="w-3 h-3">
            <path d="M5.28 4.22a.75.75 0 0 0-1.06 1.06L6.94 8l-2.72 2.72a.75.75 0 1 0 1.06 1.06L8 9.06l2.72 2.72a.75.75 0 1 0 1.06-1.06L9.06 8l2.72-2.72a.75.75 0 0 0-1.06-1.06L8 6.94 5.28 4.22Z" />
          </svg>
          Clear
        </button>
      )}
    </div>
  );
}
