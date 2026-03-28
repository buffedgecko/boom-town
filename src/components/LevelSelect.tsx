import { useGame } from '../context/GameContext'

interface Props {
  onSelectLevel: (level: number) => void
  onBack: () => void
}

export default function LevelSelect({ onSelectLevel, onBack }: Props) {
  const { state } = useGame()

  return (
    <div className="w-full h-full flex flex-col p-4 relative z-10">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <button 
          onClick={onBack}
          className="w-12 h-12 bg-dark/80 rounded-full flex items-center justify-center text-white text-xl hover:bg-white/10 transition"
        >
          ←
        </button>
        <h1 className="text-3xl font-bold text-white flex-1 text-center">📋 Select Level</h1>
        <div className="w-12" />
      </div>

      {/* Level grid */}
      <div className="flex-1 overflow-y-auto">
        <div className="grid grid-cols-5 gap-3">
          {Array.from({ length: 50 }, (_, i) => i + 1).map(level => {
            const isUnlocked = level <= Math.max(...state.highScore.filter((s, idx) => idx < state.level || s > 0), 1)
            const score = state.highScore[level - 1] || 0
            const stars = score > 5000 ? 3 : score > 2000 ? 2 : score > 500 ? 1 : 0

            return (
              <button
                key={level}
                onClick={() => isUnlocked && onSelectLevel(level)}
                disabled={!isUnlocked}
                className={`
                  aspect-square rounded-xl flex flex-col items-center justify-center font-bold transition-all
                  ${isUnlocked 
                    ? 'bg-gradient-to-br from-primary to-orange-600 text-white hover:scale-105 active:scale-95 shadow-lg' 
                    : 'bg-dark/50 text-white/30 cursor-not-allowed'
                  }
                `}
              >
                <span className="text-lg">{level}</span>
                {isUnlocked && stars > 0 && (
                  <div className="flex gap-0.5 mt-1">
                    {Array.from({ length: 3 }, (_, i) => (
                      <span key={i} className="text-xs">{i < stars ? '⭐' : '☆'}</span>
                    ))}
                  </div>
                )}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
