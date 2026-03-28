import { useGame } from '../context/GameContext'

interface Props {
  onBack: () => void
}

const ITEMS = [
  { id: 'missile', name: 'Missile', emoji: '🚀', price: 100, desc: '+1 Missile ammo' },
  { id: 'shield', name: 'Shield', emoji: '🛡️', price: 250, desc: 'Protect from miss' },
  { id: 'grenade', name: 'Grenade', emoji: '💣', price: 500, desc: 'Area damage bonus' },
  { id: 'double', name: '2x Coins', emoji: '💎', price: 1000, desc: '30s double coins' },
]

export default function Shop({ onBack }: Props) {
  const { state, buyMissile, buyShield, buyGrenade, activateDoubleCoins, spendCoins } = useGame()

  const handleBuy = (id: string) => {
    switch (id) {
      case 'missile': buyMissile(); break
      case 'shield': buyShield(); break
      case 'grenade': buyGrenade(); break
      case 'double': 
        if (state.coins >= 1000) {
          spendCoins(1000)
          activateDoubleCoins()
        }
        break
    }
  }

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
        <h1 className="text-3xl font-bold text-white flex-1 text-center">🛒 SHOP</h1>
        <div className="bg-yellow-400/20 px-4 py-2 rounded-full">
          <span className="text-yellow-400 font-bold">💰 {state.coins.toLocaleString()}</span>
        </div>
      </div>

      {/* Inventory */}
      <div className="flex gap-4 mb-6 justify-center">
        <div className="bg-dark/60 px-4 py-2 rounded-xl text-center">
          <div className="text-2xl">🚀 {state.missiles}</div>
          <div className="text-xs text-white/50">Missiles</div>
        </div>
        <div className="bg-dark/60 px-4 py-2 rounded-xl text-center">
          <div className="text-2xl">🛡️ {state.shields}</div>
          <div className="text-xs text-white/50">Shields</div>
        </div>
        <div className="bg-dark/60 px-4 py-2 rounded-xl text-center">
          <div className="text-2xl">💣 {state.grenades}</div>
          <div className="text-xs text-white/50">Grenades</div>
        </div>
      </div>

      {/* Shop items */}
      <div className="flex-1 overflow-y-auto">
        <div className="space-y-3">
          {ITEMS.map(item => {
            const canAfford = state.coins >= item.price
            return (
              <div 
                key={item.id}
                className="bg-dark/80 border border-white/10 rounded-2xl p-4 flex items-center gap-4"
              >
                <div className="text-4xl">{item.emoji}</div>
                <div className="flex-1">
                  <div className="text-white font-bold">{item.name}</div>
                  <div className="text-white/50 text-sm">{item.desc}</div>
                </div>
                <button
                  onClick={() => handleBuy(item.id)}
                  disabled={!canAfford}
                  className={`
                    px-4 py-2 rounded-xl font-bold transition-all
                    ${canAfford 
                      ? 'bg-yellow-400 text-dark hover:bg-yellow-300 active:scale-95' 
                      : 'bg-white/10 text-white/30 cursor-not-allowed'
                    }
                  `}
                >
                  💰 {item.price}
                </button>
              </div>
            )
          })}
        </div>
      </div>

      {/* Footer */}
      <div className="text-center text-white/30 text-sm py-4">
        Earn more coins by destroying buildings! 💥
      </div>
    </div>
  )
}
