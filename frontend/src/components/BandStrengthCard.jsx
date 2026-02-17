const BandStrengthCard = ({ band, strength, frequency }) => {
  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl shadow-lg p-4">
      <div className="flex justify-between items-center mb-2">
        <div>
          <h4 className="font-semibold text-slate-100">{band}</h4>
          <p className="text-xs text-slate-400">{frequency}</p>
        </div>
        <span className="text-xl font-bold text-teal-300">
          {(strength * 100).toFixed(1)}%
        </span>
      </div>
      <div className="w-full bg-slate-800 rounded-full h-2">
        <div
          className="h-2 rounded-full bg-teal-400 transition-all duration-500"
          style={{ width: `${strength * 100}%` }}
        />
      </div>
    </div>
  )
}

export default BandStrengthCard
