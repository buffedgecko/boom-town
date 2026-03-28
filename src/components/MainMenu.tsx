import { useGame } from '../context/GameContext'

interface MenuProps {
  onPlay: () => void
  onLevels: () => void
  onShop: () => void
}

export default function MainMenu({ onPlay, onLevels, onShop }: MenuProps) {
  const { state } = useGame()

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-6 relative z-10">
      {/* Title */}
      <div className="text-center mb-12">
        <h1 className="text-6xl md:text-8xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary via-yellow-400 to-accent game-title mb-2">
          💥 BOOM TOWN
        </h1>
        <p className="text-white/60 text-lg">3D Physics Destruction</p>
      </div>

      {/* Animated preview */}
      <div className="w-48 h-48 mb-12 relative">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-accent/30 rounded-full blur-3xl animate-pulse" />
        <div className="absolute inset-8 bg-gradient-to-br from-primary to-orange-600 rounded-full flex items-center justify-center text-6xl shadow-2xl">
          🏗️💥
        </div>
      </div>

      {/* Stats */}
      <div className="flex gap-6 mb-10">
        <div className="text-center">
          <div className="text-3xl font-bold text-yellow-400">{state.coins.toLocaleString()}</div>
          <div className="text-xs text-white/50 uppercase">Coins</div>
        </div>
        <div className="text-center">
          <div className="text-3xl font-bold text-green-400">{Math.max(...state.highScore)}</div>
          <div className="text-xs text-white/50 uppercase">Best Score</div>
        </div>
        <div className="text-center">
          <div className="text-3xl font-bold text-blue-400">{state.level}</div>
          <div className="text-xs text-white/50 uppercase">Level</div>
        </div>
      </div>

      {/* Menu buttons */}
      <div className="flex flex-col gap-4 w-full max-w-xs">
        <button 
          onClick={onPlay}
          className="w-full py-4 bg-gradient-to-r from-primary to-orange-500 text-white rounded-2xl font-bold text-xl shadow-lg hover:scale-105 transition-transform active:scale-95"
        >
          🎮 PLAY
        </button>
        <button 
          onClick={onLevels}
          className="w-full py-4 bg-dark/80 border-2 border-white/20 text-white rounded-2xl font-bold text-xl hover:bg-white/10 transition"
        >
          📋 LEVELS
        </button>
        <button 
          onClick={onShop}
          className="w-full py-4 bg-dark/80 border-2 border-yellow-400/50 text-yellow-400 rounded-2xl font-bold text-xl hover:bg-yellow-400/10 transition"
        >
          🛒 SHOP
        </button>
      </div>

      {/* Footer */}
      <div className="mt-auto pt-8 text-center text-white/30 text-sm">
        <p>Telegram Mini App 💥</p>
      </div>
    </div>
  )
}
