import { CanvasTexture, ShaderMaterial } from "three"

// Monochrome print masks. Recolour in the shader so a layer change never
// re-rasterizes the artwork or uploads another texture.
function facePrint(index) {
  const canvas = document.createElement("canvas")
  canvas.width = 1200
  canvas.height = 800
  const ctx = canvas.getContext("2d")
  ctx.fillStyle = "white"
  ctx.fillRect(0, 0, 1200, 800)
  ctx.strokeStyle = ctx.fillStyle = "black"
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.roundRect(46, 46, 1108, 708, 38)
  ctx.stroke()

  ctx.save()
  ctx.clip()
  if (index === 0) {
    ctx.lineWidth = 4
    for (let i = 0; i < 41; i++) {
      ctx.beginPath()
      ctx.ellipse(1130, 358, 455, 100 + i * 6, -.92 + .033 * i, 0, Math.PI * 2)
      ctx.stroke()
    }
    ctx.font = "900 294px Arial, sans-serif"
    ctx.letterSpacing = "-25px"
    ctx.fillText("D.O", 111, 484)
    ctx.letterSpacing = "3px"
    ctx.font = "bold 28px monospace"
    ctx.fillText("DANIEL OTOO", 132, 541)
  } else {
    for (let i = 0; i < 25; i++) {
      const x = 215 + 32 * i
      ctx.beginPath()
      ctx.moveTo(x, 42)
      ctx.lineTo(x, 165)
      ctx.lineTo(x + 64, 229)
      ctx.lineTo(x + 64, 575)
      ctx.lineTo(x, 639)
      ctx.lineTo(x, 758)
      ctx.stroke()
      ctx.fillRect(x - 6, 674, 12, 12)
    }
    const count = index === 1 ? 1 : 4
    const pitch = 840 / count
    for (let i = 0; i < count; i++) {
      const x = 180 + pitch * i
      ctx.fillRect(x + 16, 216, pitch - 32, 368)
      ctx.strokeRect(x + 8, 208, pitch - 16, 384)
      ctx.save()
      ctx.fillStyle = "white"
      for (let j = 36; j < pitch - 36; j += 18) {
        ctx.fillRect(x + j, 510, 8, 48)
      }
      ctx.font = "bold 84px monospace"
      ctx.fillText(index === 1 ? "{ API }" : "0" + (i + 1), x + 48, 402)
      ctx.restore()
    }
  }
  ctx.restore()

  // Countersunk fasteners, registration marks and edge printing.
  for (const x of [96, 1104]) {
    for (const y of [96, 704]) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate((x + y) * .013)
      ctx.beginPath()
      ctx.arc(0, 0, 26, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = "white"
      ctx.fillRect(-15, -3, 30, 6)
      ctx.restore()
    }
  }
  ctx.font = "bold 30px monospace"
  ctx.fillText(["01 / INTERFACES", "02 / SERVICES", "03 / INFRASTRUCTURE"][index], 165, 116)
  for (let i = 0; i < 42; i++) ctx.fillRect(165 + i * 11, 681, i % 3 ? 4 : 8, 38)
  const texture = new CanvasTexture(canvas)
  texture.anisotropy = 4
  return texture
}

export function stackMaterial(index) {
  return new ShaderMaterial({
    uniforms: {
      artwork: { value: facePrint(index) },
      focus: { value: 0 },
      sweep: { value: 1 },
      above: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 part;
      varying vec3 localNormal;
      varying vec3 eyeNormal;
      void main() {
        part = position;
        localNormal = normal;
        eyeNormal = normalMatrix * normal;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 part;
      varying vec3 localNormal;
      varying vec3 eyeNormal;
      uniform sampler2D artwork;
      uniform float focus;
      uniform float sweep;
      uniform float above;

      // Studio lighting in view space. Broad softboxes on the flats and
      // narrow strip reflections that travel over the machined bevels.
      float band(float x, float width) {
        return 1. - smoothstep(width, width + fwidth(x), abs(x));
      }
      void main() {
        vec3 n = normalize(eyeNormal);
        vec3 r = reflect(vec3(0.,0.,-1.), n);
        vec3 local = normalize(localNormal);
        vec2 uv = part.xz / vec2(3.6, -2.4) + .5;
        float ink = texture2D(artwork, uv).r;
        float h = part.y;
        float u = abs(local.z) > .5 ? part.x : part.z;
        float span = abs(local.z) > .5 ? 1.8 : 1.2;
        float light = .5 + .5 * dot(n, normalize(vec3(-.6,.85,.35)));
        float edge = pow(1. - max(n.z,0.), 3.);
        float strip = pow(abs(r.x * .8 + r.y * .6), 16.);
        float soft = .5 + .5 * sin(6. * r.x + 1.8 * part.x - part.z);
        vec3 lime = vec3(.838,1.,.265);
        vec3 alloy = vec3(.91,.956,1.) * (.13 + .24*light + soft*.18 + strip*.44 + edge*.27);
        vec3 graphite = vec3(.06,.071,.076) + .19 * alloy;
        vec3 panel = mix(alloy*.63, lime * (.82 + light*.19), focus);

        // Anodized shell, milled slot, cooling fins and status lamps.
        float side = 1. - smoothstep(.65,.98,local.y);
        float slot = band(h + .016, .058) * (1. - smoothstep(1.02, 1.06, abs(u)));
        float fins = band(fract(u * 14.) - .5,.26);
        vec3 grille = mix(graphite, vec3(.022), fins);
        vec3 color = mix(alloy, panel, focus * smoothstep(.01,.09,h));
        color = mix(color, grille, slot);
        float led = band(h + .016, .019) * band(u + .76,.17);
        color = mix(color, lime, led);
        color += lime * .28 * exp(-abs(h + .016)*24.) * band(u+.76,.19);
        color = mix(color, graphite, band(h+.098,.018));
        color += (strip*.44 + edge*.28) * smoothstep(.05,.62,abs(local.y));
        color += lime * focus * .48 * band(h-.064,.009);
        float endcap = smoothstep(1.04,1.06,abs(u)) * (1. - smoothstep(span-.12,span-.085,abs(u)));
        color *= 1. - .55 * endcap * band(h+.015,.072);
        float contacts = band(fract(u * 25.)-.5,.26) * band(h+.015,.044);
        color += endcap * contacts * vec3(.46,.42,.32);
        color += lime * focus * .23 * band(h+.115,.018);

        // Printed lid, edge falloff and a glint following the selection.
        float shade = smoothstep(-1.4, 1.15, part.z);
        vec3 lid = mix(graphite*.48, panel, ink);
        lid *= mix(.42 + .52 * shade, 1., focus);
        float rim = pow(max(abs(part.x)/1.8, abs(part.z)/1.2), 4.);
        lid += lime * above * (.026 + .135*rim) * (1. - .65*shade);
        lid += vec3(.085) * smoothstep(.35,1.,rim) * (1. - focus);
        float shine = part.x * .27 - part.z * .13 - (sweep - .5) * 2.;
        lid += vec3(.17) * exp(-shine * shine * 42.) * focus;
        color = mix(lid, color, side);
        gl_FragColor = vec4(color, 1.);
      }
    `,
  })
}
