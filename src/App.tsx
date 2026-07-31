import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { FilterStack } from './effects/virtual-buddy/filters/FilterStack'
import { EFFECTS_DEFAULTS } from './effects/virtual-buddy/effectsDefaults'
import type { VirtualBuddyParams } from './effects/virtual-buddy/types'
import { virtualBuddyExport } from './virtualBuddyExport'

function mergeEffectsParams(): VirtualBuddyParams {
  // Effects export is a partial params object — fill missing keys so
  // FilterStack.sync can read a full VirtualBuddyParams.
  return {
    maxBuddies: 1,
    bodyScale: 1,
    weight: 1,
    model: 0,
    motion: 0,
    gravity: 9.81,
    muscleTone: 1,
    jointLooseness: 1,
    bounce: 0,
    friction: 1,
    airDrag: 0,
    grabStrength: 1,
    throwPower: 1,
    breakAwayPull: 0,
    cameraDistance: 4,
    cameraHeight: 1.5,
    playDepth: 1,
    groundColor: 0x111111,
    leftLightColor: 0x00e05a,
    rimLightStrength: 1,
    showPhysicsBodies: 0,
    showAddButton: 0,
    ...EFFECTS_DEFAULTS,
    ...(virtualBuddyExport.settings as Partial<VirtualBuddyParams>),
  }
}

export default function App() {
  const viewRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const params = useMemo(() => mergeEffectsParams(), [])

  useEffect(() => {
    const canvas = canvasRef.current
    const view = viewRef.current
    if (!canvas || !view) {
      return
    }

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100)
    camera.position.set(0, 0.4, 3.2)
    camera.lookAt(0, 0.2, 0)

    // Beauty pass: soft gradient backdrop + simple untextured forms.
    const bg = new THREE.Mesh(
      new THREE.PlaneGeometry(20, 12),
      new THREE.ShaderMaterial({
        uniforms: {
          top: { value: new THREE.Color(0x1a1f24) },
          bottom: { value: new THREE.Color(0x070809) },
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 top;
          uniform vec3 bottom;
          varying vec2 vUv;
          void main() {
            gl_FragColor = vec4(mix(bottom, top, vUv.y), 1.0);
          }
        `,
        depthWrite: false,
      }),
    )
    bg.position.z = -4
    scene.add(bg)

    const light = new THREE.DirectionalLight(0xffffff, 1.4)
    light.position.set(2, 4, 3)
    scene.add(light)
    scene.add(new THREE.AmbientLight(0x445566, 0.55))

    const material = new THREE.MeshStandardMaterial({
      color: 0x00e05a,
      roughness: 0.35,
      metalness: 0.15,
    })
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.55, 48, 48), material)
    sphere.position.set(-0.55, 0.15, 0)
    scene.add(sphere)

    const torus = new THREE.Mesh(
      new THREE.TorusKnotGeometry(0.32, 0.1, 128, 24),
      new THREE.MeshStandardMaterial({
        color: 0xd8ffe8,
        roughness: 0.25,
        metalness: 0.4,
      }),
    )
    torus.position.set(0.7, 0.05, 0.1)
    scene.add(torus)

    const composer = new EffectComposer(renderer)
    composer.addPass(new RenderPass(scene, camera))
    const filters = new FilterStack(composer)

    const resize = () => {
      const w = Math.max(1, view.clientWidth)
      const h = Math.max(1, view.clientHeight)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h, false)
      composer.setSize(w, h)
      filters.setSize(w, h, renderer.getPixelRatio())
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(view)

    let frame = 0
    const tick = (t: number) => {
      const time = t * 0.001
      sphere.rotation.y = time * 0.35
      torus.rotation.x = time * 0.55
      torus.rotation.y = time * 0.4
      filters.sync(params)
      composer.render()
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      filters.dispose()
      composer.dispose()
      renderer.dispose()
      material.dispose()
      sphere.geometry.dispose()
      torus.geometry.dispose()
      ;(torus.material as THREE.Material).dispose()
      bg.geometry.dispose()
      ;(bg.material as THREE.Material).dispose()
    }
  }, [params])

  return (
    <div ref={viewRef} className="relative h-full w-full overflow-hidden bg-background">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 block h-full w-full"
        aria-label="Virtual Buddy effects preview"
      />
    </div>
  )
}
