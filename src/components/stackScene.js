import {
  AmbientLight, BoxGeometry, Color, DirectionalLight, Group, InstancedMesh, MathUtils,
  Mesh, MeshPhongMaterial, Object3D, OrthographicCamera, Raycaster, Scene, Vector2,
  WebGLRenderer,
} from "three"
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js"

const layerPositions = [0.91, 0, -0.91]
const baseRotation = -0.33
const circuitPatterns = [
  [
    [-0.8, 0, 1.42, 1.47], [0.62, -0.39, 1.2, 0.69], [0.62, 0.42, 1.2, 0.69],
    [-0.83, -0.94, 1.5, 0.08], [0.67, -0.94, 1.12, 0.08], [-0.44, 1, 2.28, 0.05],
  ],
  [
    [-0.88, -0.4, 0.86, 0.72], [0.87, -0.4, 0.86, 0.72], [0, 0.55, 0.94, 0.6],
    [0, -0.4, 0.9, 0.05], [0, -0.05, 0.06, 0.62], [1.34, 0.3, 0.05, 1.25], [-1.37, 0.26, 0.05, 1.13],
  ],
  [
    [-1, 0, 0.55, 1.7], [-0.35, 0, 0.55, 1.7], [0.3, 0, 0.55, 1.7], [0.95, 0, 0.55, 1.7],
    [-0.08, -0.98, 2.47, 0.07], [-0.08, 0.98, 2.47, 0.07],
  ],
]

function createLayer(pattern, geometry, circuitGeometry, index) {
  const group = new Group()
  group.position.y = layerPositions[index]
  const surfaceMaterial = new MeshPhongMaterial({ color: "#35442a", shininess: 45 })
  const circuitMaterial = new MeshPhongMaterial({ color: "#a3c47a", shininess: 65 })
  const surface = new Mesh(geometry, surfaceMaterial)
  surface.userData.layer = index

  const details = new InstancedMesh(circuitGeometry, circuitMaterial, pattern.length + 4)
  const mark = new Object3D()
  const tabs = [[-1.45, 1.125], [-1.15, 1.125], [1.15, 1.125], [1.45, 1.125]]

  pattern.forEach(([x, z, width, depth], position) => {
    mark.position.set(x, 0.127, z)
    mark.scale.set(width, 0.055, depth)
    mark.updateMatrix()
    details.setMatrixAt(position, mark.matrix)
  })

  tabs.forEach(([x, z], position) => {
    mark.position.set(x, -0.029, z)
    mark.scale.set(0.14, 0.065, 0.2)
    mark.updateMatrix()
    details.setMatrixAt(pattern.length + position, mark.matrix)
  })

  group.add(surface, details)
  return { group, surface, surfaceMaterial, circuitMaterial }
}

export function mountStackScene(stage, context, { initialLayer, onSelect, onContextLost }) {
  const canvas = context.canvas
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  const touch = window.matchMedia("(pointer: coarse)").matches
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, touch ? 1.2 : 1.6))

  const scene = new Scene()
  const camera = new OrthographicCamera(-3, 3, 2, -2, 0.1, 30)
  camera.position.set(5.7, 3.45, 7.3)
  camera.lookAt(0, 0.1, 0)

  scene.add(new AmbientLight("#eef5da", 2.3))
  const key = new DirectionalLight("#f8ffd8", 2.15)
  const fill = new DirectionalLight("#aaccff", 1.1)
  key.position.set(-3, 6, 4)
  fill.position.set(5, 1, -4)
  scene.add(key, fill)

  const board = new RoundedBoxGeometry(3.44, 0.24, 2.26, 2, 0.06)
  const circuit = new BoxGeometry()
  const stack = new Group()
  stack.rotation.y = baseRotation
  const layers = circuitPatterns.map((pattern, index) => createLayer(pattern, board, circuit, index))
  const surfaces = layers.map(({ surface }) => surface)
  stack.add(...layers.map(({ group }) => group))

  const spacerGeometry = new BoxGeometry(0.036, 2.36, 0.035)
  const spacerMaterial = new MeshPhongMaterial({ color: "#82916d", transparent: true, opacity: 0.45 })
  for (const x of [-1.47, 1.47]) {
    for (const z of [-0.9, 0.86]) {
      const spacer = new Mesh(spacerGeometry, spacerMaterial)
      spacer.position.set(x, 0, z)
      stack.add(spacer)
    }
  }

  scene.add(stack)
  const activeSurface = new Color("#8bbd2c")
  const inactiveSurface = new Color("#364c2e")
  const activeCircuit = new Color("#e1ff82")
  const inactiveCircuit = new Color("#789e62")
  const raycaster = new Raycaster()
  const pointer = new Vector2()
  let selected = initialLayer
  let pitch = 0
  let yaw = baseRotation
  let frame = 0
  let lastFrame
  let visible = true
  let lost = false
  let press

  function selectLayer(index) {
    selected = index
    wake()
  }

  function update(progress) {
    let moving = false
    function approach(current, target) {
      if (Math.abs(current - target) < 0.002) return target
      moving = true
      return MathUtils.lerp(current, target, progress)
    }

    stack.rotation.y = approach(stack.rotation.y, yaw)
    stack.rotation.x = approach(stack.rotation.x, pitch)

    layers.forEach(({ group, surfaceMaterial, circuitMaterial }, index) => {
      const active = selected === index
      const y = layerPositions[index] + Math.sign(selected - index) * 0.11
      group.position.y = approach(group.position.y, y)
      group.position.z = approach(group.position.z, active ? 0.2 : -0.07)
      const nextSurface = active ? activeSurface : inactiveSurface
      const nextCircuit = active ? activeCircuit : inactiveCircuit
      surfaceMaterial.color.setRGB(
        approach(surfaceMaterial.color.r, nextSurface.r),
        approach(surfaceMaterial.color.g, nextSurface.g),
        approach(surfaceMaterial.color.b, nextSurface.b),
      )
      circuitMaterial.color.setRGB(
        approach(circuitMaterial.color.r, nextCircuit.r),
        approach(circuitMaterial.color.g, nextCircuit.g),
        approach(circuitMaterial.color.b, nextCircuit.b),
      )
    })
    return moving
  }

  function render(time) {
    frame = 0
    const elapsed = lastFrame === undefined ? 16 : Math.min(time - lastFrame, 50)
    lastFrame = time
    const moving = update(1 - Math.exp(-elapsed / 54))
    renderer.render(scene, camera)
    if (moving) wake()
    else lastFrame = undefined
  }

  function wake() {
    if (!frame && visible && !document.hidden && !lost) frame = requestAnimationFrame(render)
  }

  function stop() {
    cancelAnimationFrame(frame)
    frame = 0
    lastFrame = undefined
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = stage
    if (!width || !height || lost) return

    const aspect = width / height
    const halfHeight = Math.max(1.95, 2.28 / aspect)
    camera.left = -halfHeight * aspect
    camera.right = halfHeight * aspect
    camera.top = halfHeight
    camera.bottom = -halfHeight
    camera.updateProjectionMatrix()
    renderer.setSize(width, height, false)
    wake()
  }

  function begin(event) {
    if (!event.isPrimary || event.button !== 0) return
    press = { id: event.pointerId, x: event.clientX, y: event.clientY, yaw, pitch, moved: false }
    canvas.setPointerCapture(event.pointerId)
  }

  function move(event) {
    if (press?.id !== event.pointerId) return
    const dx = event.clientX - press.x
    const dy = event.clientY - press.y
    if (Math.abs(dx) + Math.abs(dy) < 6 && !press.moved) return

    press.moved = true
    yaw = MathUtils.clamp(press.yaw + dx * 0.011, baseRotation - 1.65, baseRotation + 1.65)
    if (event.pointerType === "mouse") pitch = MathUtils.clamp(press.pitch + dy * 0.006, -0.34, 0.4)
    wake()
  }

  function end(event) {
    if (press?.id !== event.pointerId) return

    if (event.type === "pointerup" && !press.moved) {
      const bounds = canvas.getBoundingClientRect()
      pointer.set(
        ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
        -((event.clientY - bounds.top) / bounds.height) * 2 + 1,
      )
      raycaster.setFromCamera(pointer, camera)
      const hit = raycaster.intersectObjects(surfaces, false)[0]
      if (hit) onSelect(hit.object.userData.layer)
    }
    press = undefined
  }

  function visibilityChanged() {
    if (document.hidden) stop()
    else wake()
  }

  function contextLost() {
    lost = true
    stop()
    onContextLost()
  }

  update(1)
  stage.append(canvas)
  resize()

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) wake()
    else stop()
  })
  const sizes = new ResizeObserver(resize)
  observer.observe(stage)
  sizes.observe(stage)
  canvas.addEventListener("pointerdown", begin)
  canvas.addEventListener("pointermove", move)
  canvas.addEventListener("pointerup", end)
  canvas.addEventListener("pointercancel", end)
  canvas.addEventListener("lostpointercapture", end)
  canvas.addEventListener("webglcontextlost", contextLost)
  document.addEventListener("visibilitychange", visibilityChanged)

  return {
    selectLayer,
    rotateView() {
      yaw = yaw >= baseRotation + 1.3 ? baseRotation - 0.59 : yaw + 0.72
      pitch = 0
      wake()
    },
    dispose() {
      stop()
      observer.disconnect()
      sizes.disconnect()
      document.removeEventListener("visibilitychange", visibilityChanged)
      canvas.removeEventListener("webglcontextlost", contextLost)
      layers.forEach(({ surfaceMaterial, circuitMaterial }) => {
        surfaceMaterial.dispose()
        circuitMaterial.dispose()
      })
      board.dispose()
      circuit.dispose()
      spacerGeometry.dispose()
      spacerMaterial.dispose()
      renderer.forceContextLoss()
      renderer.dispose()
      canvas.remove()
    },
  }
}
