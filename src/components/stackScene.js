import {
  AdditiveBlending, BufferGeometry, Float32BufferAttribute, Group, LineSegments,
  MathUtils, Mesh, OrthographicCamera, Raycaster, Scene, ShaderMaterial, Vector2, WebGLRenderer,
} from "three"
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js"
import { stackMaterial } from "./stackMaterial"

const home = -.61
const { clamp, lerp } = MathUtils

function dataLines() {
  const points = []
  for (const x of [-1.51, 1.51]) {
    for (const z of [-.92, .92]) {
      for (const offset of [-.06, 0, .06]) points.push(x + offset, -1, z, x + offset, 1, z)
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute("position", new Float32BufferAttribute(points, 3))
  const material = new ShaderMaterial({
    uniforms: { pulse: { value: 0 } },
    transparent: true, depthWrite: false, blending: AdditiveBlending,
    vertexShader: /* glsl */ `
      varying float level;
      void main() {
        level = position.y + position.x * .12;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float pulse;
      varying float level;
      void main() {
        float packet = 1. - smoothstep(.02, .26, abs(level - pulse));
        gl_FragColor = vec4(.81,1.,.33, .24 + .76*packet);
      }
    `,
  })
  return new LineSegments(geometry, material)
}

export function mountStackScene(stage, context, { initialLayer, pose, onSelect, onContextLost, onContextRestored }) {
  const canvas = context.canvas
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  const touch = window.matchMedia("(pointer: coarse)").matches
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, touch ? 1.5 : 2))

  const scene = new Scene()
  const camera = new OrthographicCamera(-3, 3, 2, -2, .1, 30)
  camera.position.z = 8
  const board = new RoundedBoxGeometry(3.6, .29, 2.4, 4, .092)
  const stack = new Group()
  const layers = [0, 1, 2].map(index => {
    const layer = new Mesh(board, stackMaterial(index))
    layer.userData.layer = index
    return layer
  })
  const lines = dataLines()
  stack.add(...layers, lines)
  scene.add(stack)

  const raycaster = new Raycaster()
  const pointer = new Vector2()
  let selected = initialLayer
  let pitch = .47
  let yaw = home
  let turn = yaw
  let tilt = pitch
  let drift = 0
  let velocity = 0
  let pulse = 1
  let aspect = 1
  let frame = 0
  let lastFrame
  let visible = true
  let lost = false
  let press

  function selectLayer(index) {
    selected = index
    pulse = 0
    wake()
  }

  function update(elapsed, snap = false) {
    let moving = false
    const progress = snap ? 1 : 1 - Math.exp(-elapsed / (press ? 35 : 93))
    function approach(current, target) {
      if (Math.abs(current - target) < .001) return target
      moving = true
      return lerp(current, target, progress)
    }

    if (!press && Math.abs(velocity) > .0001) {
      yaw += velocity * elapsed
      velocity *= Math.exp(-elapsed / 128)
    }
    turn = approach(turn, yaw + drift)
    tilt = approach(tilt, pitch)
    const { assembly, scroll } = pose
    const compact = 1 - assembly
    const accent = Math.sin(pulse * Math.PI) * (1 - pulse)
    stack.rotation.y = turn - compact * 1.78 + scroll * 1.18 + .22 * accent
    stack.rotation.x = tilt + compact * .56 - scroll * .16
    const spacing = .99 - compact * .65 - scroll * .56 + accent * .23
    lines.scale.y = spacing
    pulse = Math.min(1, pulse + elapsed / 680)
    lines.material.uniforms.pulse.value = 1.4 - 2.8 * (pulse < 1 ? pulse : assembly)

    layers.forEach(({ position, rotation, material }, index) => {
      const { focus, sweep, above } = material.uniforms
      if (index) above.value = layers[index - 1].material.uniforms.focus.value
      focus.value = approach(focus.value, selected === index ? 1 : 0)
      sweep.value = Math.min(pulse, assembly)
      position.y = (1 - index) * spacing
      position.z = focus.value * (index ? .52 : .04) * assembly * (1 - scroll)
      rotation.y = (index - 1) * compact * .65
    })

    // Fit the projected depth as the user pitches or rotates the assembly.
    const depth = 1.8 * Math.abs(Math.sin(stack.rotation.y)) + 1.2 * Math.abs(Math.cos(stack.rotation.y))
    const halfHeight = (spacing + .15) * Math.cos(stack.rotation.x) + depth * Math.sin(stack.rotation.x)
    const extension = layers[2].position.z * Math.cos(stack.rotation.y) * Math.sin(stack.rotation.x)
    stack.position.y = extension * .5
    const fit = Math.max(2.08, 2.61 / aspect, halfHeight + .17 + Math.abs(extension) * .5)
    camera.zoom = 2 / fit
    camera.updateProjectionMatrix()
    return moving || pulse < 1
  }

  function render(time) {
    frame = 0
    const elapsed = lastFrame === undefined ? 16 : Math.min(time - lastFrame, 50)
    lastFrame = time
    const moving = update(elapsed)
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
    aspect = width / height
    camera.left = -2 * aspect
    camera.right = 2 * aspect
    renderer.setSize(width, height, false)
    wake()
  }

  function begin(event) {
    if (!event.isPrimary || event.button !== 0) return
    velocity = drift = 0
    yaw = turn
    pitch = tilt
    press = { id: event.pointerId, x: event.clientX, y: event.clientY, yaw, pitch, time: event.timeStamp, moved: false }
    canvas.setPointerCapture(event.pointerId)
  }

  function move(event) {
    if (!press && event.pointerType === "mouse") {
      drift = (event.offsetX / stage.clientWidth - .5) * .32
      wake()
      return
    }
    if (press?.id !== event.pointerId) return
    const dx = event.clientX - press.x
    const dy = event.clientY - press.y
    if (!press.moved && Math.abs(dx) + Math.abs(dy) < 6) return
    const angle = press.yaw + dx * .012
    velocity = clamp((angle - yaw) / Math.max(8, event.timeStamp - press.time), -.009, .009)
    press.time = event.timeStamp
    press.moved = true
    yaw = angle
    if (event.pointerType === "mouse") pitch = clamp(press.pitch + dy * .005, .17, .8)
    wake()
  }

  function leave() {
    drift = 0
    wake()
  }

  function end(event) {
    if (press?.id !== event.pointerId) return
    if (event.type !== "pointerup" || event.timeStamp - press.time > 80) velocity = 0
    if (event.type === "pointerup" && !press.moved) {
      const bounds = canvas.getBoundingClientRect()
      pointer.set(
        ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
        -((event.clientY - bounds.top) / bounds.height) * 2 + 1,
      )
      raycaster.setFromCamera(pointer, camera)
      const hit = raycaster.intersectObjects(layers, false)[0]
      if (hit) onSelect(hit.object.userData.layer)
    }
    press = undefined
    wake()
  }

  function visibilityChanged() {
    if (document.hidden) stop()
    else wake()
  }

  // Detach the old context's GPU resource listeners before Three re-uploads
  // these geometries and textures on the first restored frame.
  function releaseResources() {
    layers.forEach(({ material }) => {
      material.uniforms.artwork.value.dispose()
      material.dispose()
    })
    board.dispose()
    lines.geometry.dispose()
    lines.material.dispose()
  }

  function contextLost(event) {
    event.preventDefault()
    lost = true
    press = undefined
    velocity = drift = 0
    stop()
    releaseResources()
    onContextLost()
  }

  function contextRestored() {
    lost = false
    resize()
    onContextRestored()
  }

  update(0, true)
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
  const events = {
    pointerdown: begin, pointermove: move, pointerleave: leave,
    pointerup: end, pointercancel: end, lostpointercapture: end,
    webglcontextlost: contextLost, webglcontextrestored: contextRestored,
  }
  Object.entries(events).forEach(([type, listener]) => canvas.addEventListener(type, listener))
  document.addEventListener("visibilitychange", visibilityChanged)

  return {
    wake,
    selectLayer,
    rotateView() {
      velocity = 0
      yaw += Math.PI / 2
      pitch = .47
      pulse = 0
      wake()
    },
    dispose() {
      stop()
      observer.disconnect()
      sizes.disconnect()
      document.removeEventListener("visibilitychange", visibilityChanged)
      Object.entries(events).forEach(([type, listener]) => canvas.removeEventListener(type, listener))
      if (!lost) releaseResources()
      renderer.dispose()
      if (!lost) renderer.forceContextLoss()
      canvas.remove()
    },
  }
}
