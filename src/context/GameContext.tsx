import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react'

interface GameState {
  coins: number
  level: number
  highScore: number[]
  missiles: number
  shields: number
  grenades: number
  powerUpDouble: boolean
}

interface GameContextType {
  state: GameState
  addCoins: (amount: number) => void
  spendCoins: (amount: number) => boolean
  setLevel: (level: number) => void
  completeLevel: (score: number) => void
  buyMissile: () => boolean
  buyShield: () => boolean
  buyGrenade: () => boolean
  activateDoubleCoins: () => void
  reset: () => void
}

const initialState: GameState = {
  coins: 0,
  level: 1,
  highScore: Array(50).fill(0),
  missiles: 5,
  shields: 1,
  grenades: 0,
  powerUpDouble: false,
}

const GameContext = createContext<GameContextType | null>(null)

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GameState>(() => {
    const saved = localStorage.getItem('boomtown_state')
    return saved ? JSON.parse(saved) : initialState
  })

  const saveState = useCallback((newState: GameState) => {
    localStorage.setItem('boomtown_state', JSON.stringify(newState))
    setState(newState)
  }, [])

  const addCoins = useCallback((amount: number) => {
    setState(prev => {
      const multiplier = prev.powerUpDouble ? 2 : 1
      const newState = { ...prev, coins: prev.coins + amount * multiplier }
      localStorage.setItem('boomtown_state', JSON.stringify(newState))
      return newState
    })
  }, [])

  const spendCoins = useCallback((amount: number): boolean => {
    if (state.coins < amount) return false
    setState(prev => {
      const newState = { ...prev, coins: prev.coins - amount }
      localStorage.setItem('boomtown_state', JSON.stringify(newState))
      return newState
    })
    return true
  }, [state.coins])

  const setLevel = useCallback((level: number) => {
    setState(prev => ({ ...prev, level }))
  }, [])

  const completeLevel = useCallback((score: number) => {
    setState(prev => {
      const newHighScore = [...prev.highScore]
      if (score > newHighScore[prev.level - 1]) {
        newHighScore[prev.level - 1] = score
      }
      const newState = { 
        ...prev, 
        level: Math.min(prev.level + 1, 50),
        missiles: prev.missiles + 2,
        highScore: newHighScore
      }
      localStorage.setItem('boomtown_state', JSON.stringify(newState))
      return newState
    })
  }, [])

  const buyMissile = useCallback(() => {
    const cost = 100
    if (spendCoins(cost)) {
      setState(prev => ({ ...prev, missiles: prev.missiles + 1 }))
    }
  }, [spendCoins])

  const buyShield = useCallback(() => {
    const cost = 250
    if (spendCoins(cost)) {
      setState(prev => ({ ...prev, shields: prev.shields + 1 }))
    }
  }, [spendCoins])

  const buyGrenade = useCallback(() => {
    const cost = 500
    if (spendCoins(cost)) {
      setState(prev => ({ ...prev, grenades: prev.grenades + 1 }))
    }
  }, [spendCoins])

  const activateDoubleCoins = useCallback(() => {
    setState(prev => ({ ...prev, powerUpDouble: true }))
    setTimeout(() => {
      setState(prev => ({ ...prev, powerUpDouble: false }))
    }, 30000)
  }, [])

  const reset = useCallback(() => {
    localStorage.removeItem('boomtown_state')
    setState(initialState)
  }, [])

  return (
    <GameContext.Provider value={{ 
      state, addCoins, spendCoins, setLevel, 
      completeLevel, buyMissile, buyShield, buyGrenade,
      activateDoubleCoins, reset 
    }}>
      {children}
    </GameContext.Provider>
  )
}

export function useGame() {
  const context = useContext(GameContext)
  if (!context) throw new Error('useGame must be used within GameProvider')
  return context
}
