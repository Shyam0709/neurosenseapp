const SleepStageCard = ({ stage, percentage, color, isActive = false, showPercentage = true }) => {
  return (
    <div
      className={`rounded-xl shadow-lg p-6 border ${
        isActive ? 'bg-slate-900 border-teal-500/40' : 'bg-slate-950 border-slate-800'
      }`}
    >
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-lg font-semibold text-slate-100">{stage}</h3>
        {showPercentage && (
          <span className="text-2xl font-bold" style={{ color }}>
            {percentage}%
          </span>
        )}
      </div>
      {showPercentage && (
        <div className="w-full bg-slate-800 rounded-full h-3">
          <div
            className="h-3 rounded-full transition-all duration-500"
            style={{
              width: `${percentage}%`,
              backgroundColor: color,
            }}
          />
        </div>
      )}
    </div>
  )
}

export default SleepStageCard
