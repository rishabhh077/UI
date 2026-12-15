import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { bus } from '../../lib/shinigamiBus'
import { CharacterController } from './CharacterController'
import { buildVesper } from './Vesper'

const FOV = 30

/** Keeps 1 world unit = 1 CSS pixel on the z = 0 plane, origin at the viewport centre. */
function PixelCamera() {
  const { camera, size } = useThree()
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera
    cam.fov = FOV
    cam.aspect = size.width / size.height
    cam.position.set(0, 0, size.height / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2)))
    cam.near = 10
    cam.far = cam.position.z * 4
    cam.updateProjectionMatrix()
  }, [camera, size])
  return null
}

function Environment() {
  const { gl, scene } = useThree()
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    const room = new RoomEnvironment()
    const env = pmrem.fromScene(room, 0.04).texture
    scene.environment = env
    scene.environmentIntensity = 0.35
    return () => {
      scene.environment = null
      env.dispose()
      room.dispose()
      pmrem.dispose()
    }
  }, [gl, scene])
  return null
}

/** Drops the pixel ratio if frames run long, so laptops stay smooth. */
function AdaptiveDpr() {
  const setDpr = useThree((s) => s.setDpr)
  const acc = useRef({ t: 0, n: 0, slow: 0, dpr: Math.min(1.75, window.devicePixelRatio || 1) })
  useFrame((_, dt) => {
    const a = acc.current
    a.t += dt
    a.n++
    if (a.t > 2) {
      const avg = a.t / a.n
      if (avg > 1 / 40 && a.dpr > 1) {
        a.dpr = Math.max(1, a.dpr - 0.35)
        setDpr(a.dpr)
      }
      a.t = 0
      a.n = 0
    }
  })
  return null
}

function Character() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const getState = useThree((s) => s.get)
  const vesper = useMemo(() => buildVesper(), [])
  const controller = useMemo(() => new CharacterController(vesper, camera), [vesper, camera])

  useEffect(() => {
    if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).__vesper = { vesper, controller, bus, getState }
    bus.hitTest = controller.hitTest
    return () => {
      bus.hitTest = null
      document.documentElement.classList.remove('over-shinigami')
    }
  }, [controller, vesper, getState])
  useEffect(() => () => vesper.dispose(), [vesper])

  useFrame((state, dt) => {
    controller.update(Math.min(dt, 1 / 30), state.clock.elapsedTime)
  })

  return <primitive object={vesper.root} />
}

export default function ShinigamiScene() {
  return (
    <div className="pointer-events-none fixed inset-0 z-[25]" aria-hidden="true">
      <Canvas
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        camera={{ fov: FOV, position: [0, 0, 1000] }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.15
        }}
        style={{ pointerEvents: 'none' }}
      >
        <PixelCamera />
        <Environment />
        <AdaptiveDpr />
        <ambientLight intensity={0.45} color="#b9c0d4" />
        <directionalLight position={[-0.6, 0.9, 0.8]} intensity={2.1} color="#f4f1ea" />
        <directionalLight position={[0.9, 0.2, 0.5]} intensity={0.55} color="#8ea2c8" />
        <directionalLight position={[0.2, 0.6, -1]} intensity={1.4} color="#ff4b4b" />
        <Character />
      </Canvas>
    </div>
  )
}
