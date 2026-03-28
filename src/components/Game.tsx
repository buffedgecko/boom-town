import { useRef, useState, useCallback, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Text, PerspectiveCamera } from '@react-three/drei'
import * as THREE from 'three'
import { useGame } from '../context/GameContext'

interface BuildingProps {
  position: [number, number, number]
  size: [number, number, number]
  color: string
  onCoinCollect: (pos: [number, number, number]) => void
}

function Building({ position, size, color, onCoinCollect }: BuildingProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const [velocity, setVelocity] = useState<[number, number, number]>([0, 0, 0])
  const [fallen, setFallen] = useState(false)
  const [coinsAwarded, setCoinsAwarded] = useState(false)

  useFrame((_, delta) => {
    if (fallen && meshRef.current) {
      meshRef.current.position[0] += velocity[0] * delta
      meshRef.current.position[1] += velocity[1] * delta
      meshRef.current.position[2] += velocity[2] * delta
      velocity[1] -= 15 * delta

      if (meshRef.current.position[1] < -5 && !coinsAwarded) {
        setCoinsAwarded(true)
        onCoinCollect(position)
      }
    }
  })

  const collapse = useCallback((direction: number) => {
    setFallen(true)
    setVelocity([direction * 3 + (Math.random() - 0.5) * 2, 2, (Math.random() - 0.5) * 2])
  }, [])

  return (
    <mesh ref={meshRef} position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} />
    </mesh>
  )
}

function Ground() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} receiveShadow>
      <planeGeometry args={[50, 50]} />
      <meshStandardMaterial color="#2d4a3e" />
    </mesh>
  )
}

function Missile({ startPos, target, onComplete }: { 
  startPos: [number, number, number]
  target: [number, number, number]
  onComplete: () => void
}) {
  const meshRef = useRef<THREE.Mesh>(null)
  const [progress, setProgress] = useState(0)
  const curveRef = useRef<THREE.QuadraticBezierCurve3 | null>(null)

  useEffect(() => {
    const start = new THREE.Vector3(...startPos)
    const mid = new THREE.Vector3(
      (startPos[0] + target[0]) / 2 + (Math.random() - 0.5) * 5,
      8,
      (startPos[2] + target[2]) / 2
    )
    const end = new THREE.Vector3(...target)
    curveRef.current = new THREE.QuadraticBezierCurve3(start, mid, end)
  }, [startPos, target])

  useFrame((_, delta) => {
    if (!meshRef.current || !curveRef.current) return
    const newProgress = Math.min(progress + delta * 2, 1)
    setProgress(newProgress)
    const pos = curveRef.current.getPoint(newProgress)
    meshRef.current.position.copy(pos)

    if (newProgress >= 1) {
      onComplete()
    }
  })

  if (progress >= 1) return null

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[0.3, 16, 16]} />
      <meshStandardMaterial color="#ff4444" emissive="#ff0000" emissiveIntensity={0.5} />
    </mesh>
  )
}

function TrajectoryLine({ start, end }: { start: [number, number, number], end: [number, number, number] }) {
  const points = useMemo(() => {
    const pts: THREE.Vector3[] = []
    const startV = new THREE.Vector3(...start)
    const mid = new THREE.Vector3((start[0] + end[0]) / 2 + (Math.random() - 0.5) * 5, 8, (start[2] + end[2]) / 2)
    const endV = new THREE.Vector3(...end)
    const curve = new THREE.QuadraticBezierCurve3(startV, mid, endV)
    for (let i = 0; i <= 20; i++) {
      pts.push(curve.getPoint(i / 20))
    }
    return pts
  }, [start, end])

  const lineGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry().setFromPoints(points)
    return geometry
  }, [points])

  return (
    <line geometry={lineGeometry}>
      <lineBasicMaterial color="#ffff00" transparent opacity={0.7} />
    </line>
  )
}

function Scene({ 
  level, 
  onCoinsCollected, 
  showTrajectory,
  trajectoryEnd,
  missileData,
  onMissileComplete
}: { 
  level: number
  onCoinsCollected: (amount: number) => void
  showTrajectory: boolean
  trajectoryEnd: [number, number, number] | null
  missileData: { start: [number, number, number], target: [number, number, number] } | null
  onMissileComplete: () => void
}) {
  const buildings = useMemo(() => {
    const configs: { pos: [number, number, number], size: [number, number, number], color: string }[] = []
    const numBuildings = Math.min(1 + Math.floor(level / 3), 5)
    const colors = ['#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6']
    
    for (let i = 0; i < numBuildings; i++) {
      const width = 1.5 + Math.random() * 1.5
      const height = 2 + Math.random() * 3 + level * 0.2
      const depth = 1.5 + Math.random() * 1.5
      const x = -6 + (12 / (numBuildings + 1)) * (i + 1)
      const y = height / 2 - 0.5
      const z = -3 - Math.random() * 2
      configs.push({
        pos: [x, y, z],
        size: [width, height, depth],
        color: colors[i % colors.length]
      })
    }
    return configs
  }, [level])

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 5, 12]} fov={60} />
      <OrbitControls enableZoom={false} enablePan={false} minPolarAngle={Math.PI / 4} maxPolarAngle={Math.PI / 2.2} />
      
      <ambientLight intensity={0.4} />
      <directionalLight position={[10, 20, 5]} intensity={1} castShadow />
      <pointLight position={[-10, 10, -10]} intensity={0.5} color="#ff6b35" />
      
      <Ground />
      
      {buildings.map((b, i) => (
        <Building 
          key={i} 
          position={b.pos} 
          size={b.size} 
          color={b.color}
          onCoinCollect={(pos) => onCoinsCollected(Math.floor(b.size[1] * 10))}
        />
      ))}
      
      {showTrajectory && trajectoryEnd && (
        <TrajectoryLine 
          start={[0, 1, 5]} 
          end={trajectoryEnd}
        />
      )}
      
      {missileData && (
        <Missile 
          start={missileData.start}
          target={missileData.target}
          onComplete={onMissileComplete}
        />
      )}
    </>
  )
}

function useMemo<T>(factory: () => T, deps: unknown[]): T {
  return React.useMemo(factory, deps)
}

export default function Game({ level, onBack, onNextLevel, onRestart }: {
  level: number
  onBack: () => void
  onNextLevel: () => void
  onRestart: () => void
}) {
  const { state, addCoins, completeLevel } = useGame()
  const [score, setScore] = useState(0)
  const [shots, setShots] = useState(0)
  const [showTrajectory, setShowTrajectory] = useState(false)
  const [trajectoryEnd, setTrajectoryEnd] = useState<[number, number, number] | null>(null)
  const [missileData, setMissileData] = useState<{ start: [number, number, number], target: [number, number, number] } | null>(null)
  const [gameState, setGameState] = useState<'playing' | 'won' | 'lost'>('playing')
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const handleCoinsCollected = useCallback((amount: number) => {
    setScore(prev => prev + amount)
    addCoins(amount)
  }, [addCoins])

  const handleMissileComplete = useCallback(() => {
    setMissileData(null)
    if (shots + 1 >= 3) {
      setTimeout(() => setGameState('won'), 500)
    }
    setShots(prev => prev + 1)
  }, [shots])

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    if (gameState !== 'playing' || state.missiles <= 0) return
    setShowTrajectory(true)
  }, [gameState, state.missiles])

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!showTrajectory) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1
    const y = -((e.clientY - rect.top) / rect.height) * 2 + 1
    setTrajectoryEnd([x * 8, 0, -5])
  }, [showTrajectory])

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    if (!showTrajectory || !trajectoryEnd) return
    setMissileData({ start: [0, 1, 5], target: trajectoryEnd })
    setShowTrajectory(false)
    setTrajectoryEnd(null)
  }, [showTrajectory, trajectoryEnd])

  useEffect(() => {
    if (gameState === 'won') {
      completeLevel(score)
    }
  }, [gameState, score, completeLevel])

  return (
    <div className="w-full h-full relative">
      {/* 3D Canvas */}
      <div 
        className="absolute inset-0"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <Canvas shadows ref={canvasRef} gl={{ antialias: true }}>
          <Scene 
            level={level}
            onCoinsCollected={handleCoinsCollected}
            showTrajectory={showTrajectory}
            trajectoryEnd={trajectoryEnd}
            missileData={missileData}
            onMissileComplete={handleMissileComplete}
          />
        </Canvas>
      </div>

      {/* HUD */}
      <div className="absolute top-0 left-0 right-0 p-4 hud-panel">
        <div className="flex justify-between items-center">
          <button 
            onClick={onBack}
            className="w-10 h-10 bg-dark/50 rounded-full flex items-center justify-center text-white text-xl"
          >
            ←
          </button>
          <div className="flex gap-4 items-center">
            <div className="bg-dark/50 px-4 py-2 rounded-full flex items-center gap-2">
              <span className="text-yellow-400">💰</span>
              <span className="text-white font-bold">{score}</span>
            </div>
            <div className="bg-dark/50 px-4 py-2 rounded-full flex items-center gap-2">
              <span className="text-orange-400">🚀</span>
              <span className="text-white font-bold">{state.missiles}</span>
            </div>
          </div>
          <div className="bg-dark/50 px-4 py-2 rounded-full">
            <span className="text-white font-bold">Level {level}</span>
          </div>
        </div>
      </div>

      {/* Bottom controls hint */}
      <div className="absolute bottom-8 left-0 right-0 text-center">
        <div className="bg-dark/50 inline-block px-6 py-3 rounded-full">
          <span className="text-white/80 text-sm">
            {showTrajectory ? 'Release to FIRE! 🎯' : 'Drag to AIM →'}
          </span>
        </div>
      </div>

      {/* Win overlay */}
      {gameState === 'won' && (
        <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center z-50">
          <h1 className="text-5xl font-bold text-green-400 mb-4">🎉 LEVEL COMPLETE!</h1>
          <p className="text-2xl text-white mb-8">Score: {score}</p>
          <div className="flex gap-4">
            <button 
              onClick={onRestart}
              className="px-8 py-3 bg-orange-500 text-white rounded-full font-bold text-xl hover:bg-orange-600 transition"
            >
              Replay
            </button>
            <button 
              onClick={onNextLevel}
              className="px-8 py-3 bg-green-500 text-white rounded-full font-bold text-xl hover:bg-green-600 transition"
            >
              Next Level →
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
