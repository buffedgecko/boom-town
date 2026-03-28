import { useState, useEffect, useCallback, Suspense } from 'react'
import Game from './components/Game'
import MainMenu from './components/MainMenu'
import LevelSelect from './components/LevelSelect'
import Shop from './components/Shop'
import { GameProvider } from './context/GameContext'

export type Screen = 'menu' | 'game' | 'levels' | 'shop'

function App() {
  const [screen, setScreen] = useState<Screen>('menu')
  const [level, setLevel] = useState(1)

  const handleStartGame = useCallback((lvl: number) => {
    setLevel(lvl)
    setScreen('game')
  }, [])

  const handleBack = useCallback(() => {
    setScreen('menu')
  }, [])

  // Initialize Telegram WebApp
  useEffect(() => {
    if (window.Telegram?.WebApp) {
      const tg = window.Telegram.WebApp
      tg.ready()
      tg.expand()
      tg.enableClosingConfirmation()
    }
  }, [])

  return (
    <GameProvider>
      <div className="w-full h-full bg-dark relative overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-darker via-dark to-dark" />
        
        <Suspense fallback={
          <div className="flex items-center justify-center h-full">
            <div className="text-primary text-2xl animate-pulse">Loading...</div>
          </div>
        }>
          {screen === 'menu' && (
            <MainMenu 
              onPlay={() => handleStartGame(1)} 
              onLevels={() => setScreen('levels')}
              onShop={() => setScreen('shop')}
            />
          )}
          {screen === 'game' && (
            <Game 
              level={level} 
              onBack={handleBack}
              onNextLevel={() => handleStartGame(level + 1)}
              onRestart={() => handleStartGame(level)}
            />
          )}
          {screen === 'levels' && (
            <LevelSelect 
              onSelectLevel={(lvl) => handleStartGame(lvl)}
              onBack={handleBack}
            />
          )}
          {screen === 'shop' && (
            <Shop onBack={handleBack} />
          )}
        </Suspense>
      </div>
    </GameProvider>
  )
}

export default App
