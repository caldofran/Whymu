import * as THREE from 'three'
import type { Id } from './astro'

const sphere = new THREE.SphereGeometry(1, 64, 40)
const ringGeometry = new THREE.RingGeometry(1.1, 2.39, 160)
const textures = new Map<string, THREE.Texture>()

function texture(file: string, color = true) {
  const cached = textures.get(file)
  if (cached) return cached

  const map = new THREE.TextureLoader().load(`${import.meta.env.BASE_URL}maps/${file}.jpg`)
  map.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace
  map.wrapS = THREE.RepeatWrapping
  map.anisotropy = 4
  textures.set(file, map)
  return map
}

interface Appearance {
  map: string
  tint?: number
  roughness?: number
  bump?: number
  tilt?: number
  longitude?: number
  air?: { color: number; height: number; strength: number }
}

const appearance: Record<Exclude<Id, 'Sun'>, Appearance> = {
  Mercury: { map: 'mercury', tint: 0xf3dcc8, bump: 0.065, longitude: 0.45 },
  Venus: {
    map: 'venus_atmosphere',
    tint: 0xffe6c6,
    tilt: -0.04,
    longitude: 0.45,
    air: { color: 0xffc886, height: 0.035, strength: 0.42 },
  },
  Earth: {
    map: 'earth_daymap',
    tint: 0xebf8ff,
    roughness: 0.94,
    tilt: -0.23,
    longitude: -1.48,
    air: { color: 0x4ab6ff, height: 0.044, strength: 0.72 },
  },
  Mars: {
    map: 'mars',
    tint: 0xffd5ba,
    bump: 0.036,
    tilt: -0.22,
    air: { color: 0xffa275, height: 0.018, strength: 0.2 },
  },
  Jupiter: {
    map: 'jupiter',
    tint: 0xffebdc,
    tilt: -0.055,
    longitude: -0.7,
    air: { color: 0xffcaa3, height: 0.021, strength: 0.26 },
  },
  Saturn: {
    map: 'saturn',
    tint: 0xffe6c9,
    tilt: -0.42,
    longitude: 0.6,
    air: { color: 0xffdeac, height: 0.022, strength: 0.3 },
  },
  Uranus: {
    map: 'uranus',
    tint: 0xc5fcff,
    tilt: -1.427,
    air: { color: 0x8df5ff, height: 0.033, strength: 0.39 },
  },
  Neptune: {
    map: 'neptune',
    tint: 0xbbd8ff,
    tilt: -0.24,
    longitude: 0.25,
    air: { color: 0x678fff, height: 0.032, strength: 0.53 },
  },
  // New Horizons / NASA, JHUAPL, SwRI: https://science.nasa.gov/resource/pluto-global-color-map/
  Pluto: { map: 'pluto', tint: 0xffe1c8, bump: 0.035, longitude: -1.55 },
  Moon: { map: 'moon', tint: 0xe9e9eb, bump: 0.072, tilt: -0.08, longitude: -1.57 },
  // Voyager and Galileo / USGS, JPL, Caltech: https://space.jpl.nasa.gov/tmaps/jupiter.html
  Io: { map: 'io', tint: 0xffe5a1, bump: 0.029 },
  Europa: { map: 'europa', tint: 0xfff8ef, bump: 0.038 },
  Callisto: { map: 'callisto', tint: 0xe6d7cd, bump: 0.072 },
  // Askaniy Anpilogov, USGS, Björn Jónsson, NASA/JPL-Caltech/SwRI/MSSS, Brian Swift.
  // https://commons.wikimedia.org/wiki/File:Ganymede_map_by_Askaniy.png
  // Thumbnail converted to JPEG. CC BY-SA 3.0: https://creativecommons.org/licenses/by-sa/3.0/
  Ganymede: { map: 'ganymede', tint: 0xe9decf, bump: 0.061 },
}

const centerVertex = /* glsl */ `
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec3 vPosition;
  varying vec2 vSurfaceUv;
  varying vec3 vView;
  varying vec3 vNormalView;
  varying vec3 vCenter;
  varying float vRadius;

  void main() {
    vPosition = position;
    vSurfaceUv = uv;
    vNormalView = normalize(normalMatrix * normal);
    vCenter = modelViewMatrix[3].xyz;
    vRadius = length(modelViewMatrix[0].xyz);
    vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
    vView = viewPosition.xyz;
    gl_Position = projectionMatrix * viewPosition;
    #include <logdepthbuf_vertex>
  }
`

const keyLight = /* glsl */ `
  #if NUM_DIR_LIGHTS > 0
    struct DirectionalLight {
      vec3 direction;
      vec3 color;
    };
    uniform DirectionalLight directionalLights[NUM_DIR_LIGHTS];
  #endif

  vec3 keyDirection() {
    #if NUM_DIR_LIGHTS > 0
      return directionalLights[0].direction;
    #else
      return normalize(vec3(-0.53, 0.66, 0.53));
    #endif
  }
`

const shellFragment = /* glsl */ `
  #include <logdepthbuf_pars_fragment>
  varying vec3 vCenter;
  varying vec3 vView;
  varying float vRadius;

  vec3 tangentPoint() {
    vec3 ray = isOrthographic ? vec3(0.0, 0.0, -1.0) : normalize(vView);
    vec3 toAxis = isOrthographic ? vCenter - vView : vCenter;
    return (ray * dot(ray, toAxis) - toAxis) / vRadius;
  }
`

function addAtmosphere(parent: THREE.Group, { color, height, strength }: NonNullable<Appearance['air']>) {
  const material = new THREE.ShaderMaterial({
    uniforms: {
      ...THREE.UniformsUtils.clone(THREE.UniformsLib.lights),
      airColor: { value: new THREE.Color(color) },
      airHeight: { value: height },
      airStrength: { value: strength },
    },
    lights: true,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    vertexShader: centerVertex,
    fragmentShader: /* glsl */ `
      ${keyLight}
      ${shellFragment}
      uniform vec3 airColor;
      uniform float airHeight;
      uniform float airStrength;
      varying vec3 vNormalView;

      void main() {
        #include <logdepthbuf_fragment>
        float impact = length(tangentPoint()) * (1.0 + airHeight);
        float inside = exp(-max(1.0 - impact, 0.0) * 22.0);
        float outside = exp(-max(impact - 1.0, 0.0) / (airHeight * 0.44));
        float taper = 1.0 - smoothstep(1.0 + airHeight * 0.63, 1.0 + airHeight, impact);
        float sun = 0.14 + 0.86 * smoothstep(-0.31, 0.88, dot(normalize(vNormalView), keyDirection()));
        vec3 color = mix(airColor, vec3(0.53, 0.80, 1.0), 0.28 * pow(inside, 5.0));
        gl_FragColor = vec4(color, inside * outside * taper * sun * airStrength);
        #include <colorspace_fragment>
      }
    `,
  })
  const atmosphere = new THREE.Mesh(sphere, material)
  atmosphere.scale.setScalar(1 + height)
  atmosphere.raycast = () => {}
  atmosphere.renderOrder = 2
  parent.add(atmosphere)
}

// The C, B, and A rings, the Cassini division, and the narrow F ring.
const ringProfile = /* glsl */ `
  float ringBand(float radius, float low, float high, float feather) {
    float width = max(feather * 0.5, 0.60 * fwidth(radius));
    float start = low + feather * 0.5;
    float end = high - feather * 0.5;
    return smoothstep(start - width, start + width, radius)
         - smoothstep(end - width, end + width, radius);
  }

  float ringDensity(float radius) {
    float dust = 0.11 * ringBand(radius, 1.11, 1.24, 0.029);
    float c = 0.37 * ringBand(radius, 1.23, 1.53, 0.029);
    float b = 0.93 * ringBand(radius, 1.52, 1.95, 0.012);
    float a = 0.73 * ringBand(radius, 2.018, 2.275, 0.013);
    float divisions = 0.60 * ringBand(radius, 2.206, 2.218, 0.003)
                    + 0.49 * ringBand(radius, 2.253, 2.262, 0.003);
    float f = 0.29 * ringBand(radius, 2.324, 2.343, 0.007);
    return clamp(dust + c + b + a * (1.0 - divisions) + f, 0.0, 1.0);
  }
`

function addSaturnRings(parent: THREE.Group) {
  const material = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.clone(THREE.UniformsLib.lights),
    lights: true,
    side: THREE.DoubleSide,
    forceSinglePass: true,
    transparent: true,
    depthWrite: false,
    vertexShader: centerVertex,
    fragmentShader: /* glsl */ `
      #include <logdepthbuf_pars_fragment>
      ${keyLight}
      ${ringProfile}
      varying vec3 vPosition;
      varying vec3 vView;
      varying vec3 vNormalView;
      varying vec3 vCenter;
      varying float vRadius;

      float stripe(float radius, float frequency, float phase, float spacing) {
        float visibility = 1.0 - smoothstep(0.25, 1.65, frequency * spacing);
        return sin(radius * frequency + phase) * visibility;
      }

      void main() {
        #include <logdepthbuf_fragment>
        float radius = length(vPosition.xy);
        float spacing = fwidth(radius);
        float bands = 0.10 * stripe(radius, 38.0, 0.3, spacing)
                    + 0.12 * stripe(radius, 137.0, 2.0, spacing)
                    + 0.09 * stripe(radius, 281.0, 0.4, spacing)
                    + 0.075 * stripe(radius, 460.0, 1.8, spacing)
                    + 0.06 * stripe(radius, 720.0, 0.6, spacing);
        float density = ringDensity(radius);
        float tone = clamp(0.53 + bands + 0.10 * sin((radius - 0.5) * 12.0), 0.0, 1.0);
        vec3 ice = mix(vec3(0.33, 0.215, 0.14), vec3(0.96, 0.84, 0.65), tone);
        vec3 sun = keyDirection();
        vec3 localView = (vView - vCenter) / vRadius;
        float onNightSide = 1.0 - smoothstep(-0.025, 0.025, dot(localView, sun));
        float behindPlanet = 1.0 - smoothstep(0.965, 1.025, length(cross(localView, sun)));
        float shadow = onNightSide * behindPlanet;
        float sunlight = 0.70 + 0.40 * abs(dot(normalize(vNormalView), sun));
        gl_FragColor = vec4(ice * sunlight * mix(1.0, 0.20, shadow), density * (0.90 + bands * 0.62));
        #include <colorspace_fragment>
      }
    `,
  })
  const rings = new THREE.Mesh(ringGeometry, material)
  rings.rotation.x = -Math.PI / 2
  rings.renderOrder = 1
  rings.raycast = () => {}
  parent.add(rings)
}

function shadeSaturn(material: THREE.MeshStandardMaterial) {
  material.customProgramCacheKey = () => 'saturn-ring-shadows'
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `
        #include <common>
        varying vec3 vRingNormal;
        varying vec3 vRingCenter;
        varying float vPlanetRadius;
      `,
      )
      .replace(
        '#include <project_vertex>',
        `
        #include <project_vertex>
        vRingNormal = normalize(normalMatrix * vec3(0.0, 1.0, 0.0));
        vRingCenter = modelViewMatrix[3].xyz;
        vPlanetRadius = length(modelViewMatrix[0].xyz);
      `,
      )
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `
        #include <common>
        ${ringProfile}
        varying vec3 vRingNormal;
        varying vec3 vRingCenter;
        varying float vPlanetRadius;
      `,
      )
      .replace(
        '#include <lights_fragment_end>',
        `
        #include <lights_fragment_end>
        #if NUM_DIR_LIGHTS > 0
          vec3 ringToSun = directionalLights[0].direction;
          vec3 ringSurfacePoint = (-vViewPosition - vRingCenter) / vPlanetRadius;
          float sunAngle = dot(vRingNormal, ringToSun);
          float pathToRing = -dot(vRingNormal, ringSurfacePoint) / (abs(sunAngle) > 0.002 ? sunAngle : 0.002);
          float ringRadius = length(ringSurfacePoint + pathToRing * ringToSun);
          float ringShadow = smoothstep(0.0, 0.05, pathToRing) * ringDensity(ringRadius);
          reflectedLight.directDiffuse *= 1.0 - 0.70 * ringShadow;
          reflectedLight.directSpecular *= 1.0 - 0.70 * ringShadow;
        #endif
      `,
      )
  }
}

function addEarthClouds(planet: THREE.Group, surface: THREE.MeshStandardMaterial) {
  const cloudMap = texture('earth_clouds', false)
  const cloudLongitude = { value: 0 }

  surface.customProgramCacheKey = () => 'earth-oceans-and-cloud-shadows'
  surface.onBeforeCompile = (shader) => {
    shader.uniforms.cloudMap = { value: cloudMap }
    shader.uniforms.cloudLongitude = cloudLongitude
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `
        #include <common>
        uniform sampler2D cloudMap;
        uniform float cloudLongitude;
      `,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `
        #include <roughnessmap_fragment>
        float blueOcean = smoothstep(0.018, 0.095, diffuseColor.b - diffuseColor.r * 1.34)
                        * (1.0 - smoothstep(0.24, 0.64, diffuseColor.r));
        roughnessFactor = mix(roughnessFactor, 0.42, blueOcean);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.62, 0.86, 1.29), blueOcean * 0.78);
      `,
      )
      .replace(
        '#include <lights_fragment_end>',
        `
        #include <lights_fragment_end>
        vec2 shadowUv = vMapUv - vec2(cloudLongitude + 0.0016, -0.0017);
        float cloudShadow = texture2D(cloudMap, shadowUv).g * 0.31;
        reflectedLight.directDiffuse *= 1.0 - cloudShadow;
        reflectedLight.directSpecular *= 1.0 - cloudShadow;
      `,
      )
  }

  const clouds = new THREE.Mesh(
    sphere,
    new THREE.MeshStandardMaterial({
      color: 0xf3f8ff,
      alphaMap: cloudMap,
      transparent: true,
      opacity: 0.91,
      depthWrite: false,
      roughness: 1,
    }),
  )
  clouds.scale.setScalar(1.007)
  clouds.raycast = () => {}
  planet.add(clouds)

  return (seconds: number) => {
    const rotation = (seconds * 0.017) % (Math.PI * 2)
    clouds.rotation.y = rotation
    cloudLongitude.value = rotation / (Math.PI * 2)
  }
}

function makeSun() {
  const root = new THREE.Group()
  const photosphere = new THREE.ShaderMaterial({
    uniforms: { solarMap: { value: texture('sun') }, time: { value: 0 } },
    vertexShader: centerVertex,
    fragmentShader: /* glsl */ `
      #include <logdepthbuf_pars_fragment>
      uniform sampler2D solarMap;
      uniform float time;
      varying vec3 vPosition;
      varying vec2 vSurfaceUv;
      varying vec3 vView;
      varying vec3 vNormalView;

      void main() {
        #include <logdepthbuf_fragment>
        vec3 p = normalize(vPosition);
        vec3 solar = texture2D(solarMap, vSurfaceUv).rgb;
        float activity = dot(solar, vec3(0.35, 0.55, 0.10));
        float hot = smoothstep(0.06, 0.63, activity);
        float flare = smoothstep(0.35, 0.80, activity);
        float flicker = 0.014 * sin(dot(p, vec3(10.0, 14.0, 8.0)) - time * 0.68);
        vec3 color = mix(vec3(0.77, 0.083, 0.006), vec3(1.0, 0.53, 0.041), hot);
        color += vec3(0.10, 0.28, 0.13) * flare;
        vec3 toCamera = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(-vView);
        float facing = max(dot(normalize(vNormalView), toCamera), 0.0);
        float limb = 0.65 + 0.35 * pow(facing, 0.42);
        color = color * (limb + flicker) + vec3(0.17, 0.040, 0.003) * pow(1.0 - facing, 3.0);
        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }
    `,
  })
  const surface = new THREE.Mesh(sphere, photosphere)
  surface.rotation.z = -0.12
  root.add(surface)

  const coronaRadius = 1.77
  const corona = new THREE.ShaderMaterial({
    uniforms: { time: { value: 0 }, shellRadius: { value: coronaRadius } },
    side: THREE.BackSide,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    vertexShader: centerVertex,
    fragmentShader: /* glsl */ `
      ${shellFragment}
      uniform float time;
      uniform float shellRadius;

      float hash(vec2 p) {
        vec3 q = fract(vec3(p.xyx) * 0.1031);
        q += dot(q, q.yzx + 33.33);
        return fract((q.x + q.y) * q.z);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                   mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
      }

      void main() {
        #include <logdepthbuf_fragment>
        vec3 tangent = tangentPoint();
        float radius = length(tangent) * shellRadius;
        float height = max(radius - 1.0, 0.0);
        vec2 direction = normalize(tangent.xy + vec2(0.00001, 0.0));
        float drift = time * 0.062;
        float structure = noise(direction * 7.0 + vec2(drift, -drift * 0.31));
        vec2 shear = vec2(-direction.y, direction.x) * height * (structure - 0.25) * 15.0;
        float stream = noise(direction * 26.0 + shear + vec2(drift * 1.1, drift));
        float strands = noise(direction * 72.0 + shear * 2.4 + vec2(drift * 2.6, -drift));
        float filament = pow(clamp(0.68 * stream + 0.32 * strands, 0.0, 1.0), 2.6);
        float reach = 0.031 + 0.28 * pow(structure, 2.6);
        float prominence = filament * exp(-height / reach) * 1.12;
        float chromosphere = exp(-height * (22.0 + 29.0 * strands)) * (0.31 + 0.29 * stream);
        float diffuseHalo = exp(-height * 8.4) * 0.18 + exp(-height * 23.0) * 0.19;
        float alpha = (diffuseHalo + prominence + chromosphere)
                      * (1.0 - smoothstep(0.35, shellRadius - 1.0, height));
        float gold = exp(-height * 12.0) * (0.62 + 0.38 * stream);
        vec3 color = mix(vec3(0.76, 0.075, 0.004), vec3(1.0, 0.49, 0.047), gold);
        gl_FragColor = vec4(color, min(alpha, 0.93));
        #include <colorspace_fragment>
      }
    `,
  })
  const glow = new THREE.Mesh(sphere, corona)
  glow.scale.setScalar(coronaRadius)
  glow.renderOrder = 2
  glow.raycast = () => {}
  root.add(glow)

  return {
    root,
    update(spin: number, seconds: number) {
      surface.rotation.y = spin
      photosphere.uniforms.time.value = seconds
      corona.uniforms.time.value = seconds
    },
  }
}

export function makeWorld(
  id: Id,
  geographic = false,
): { root: THREE.Group; update: (spin: number, seconds: number) => void } {
  if (id === 'Sun') return makeSun()

  const style = appearance[id]
  const root = new THREE.Group()
  const axis = new THREE.Group()
  axis.rotation.z = geographic ? 0 : (style.tilt ?? 0)
  if (id === 'Saturn') axis.rotation.x = 0.11
  root.add(axis)

  const planet = new THREE.Group()
  axis.add(planet)
  const map = texture(style.map)
  const material = new THREE.MeshStandardMaterial({
    map,
    color: style.tint ?? 0xffffff,
    roughness: style.roughness ?? 0.96,
    bumpMap: style.bump ? map : null,
    bumpScale: style.bump ?? 0,
  })
  planet.add(new THREE.Mesh(sphere, material))

  const updateClouds = id === 'Earth' ? addEarthClouds(planet, material) : undefined
  if (id === 'Europa') {
    // Warm up the darker fissures in the monochrome Voyager mosaic.
    material.customProgramCacheKey = () => 'europa-ice-and-fissures'
    material.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
        #include <map_fragment>
        float ice = smoothstep(0.09, 0.49, diffuseColor.r);
        diffuseColor.rgb *= mix(vec3(1.11, 0.63, 0.42), vec3(1.06, 1.06, 1.10), ice);
      `,
      )
    }
  }
  if (id === 'Saturn') {
    shadeSaturn(material)
    addSaturnRings(axis)
  }
  if (style.air) addAtmosphere(axis, style.air)

  const longitude = geographic ? 0 : (style.longitude ?? 0)
  planet.rotation.y = longitude
  return {
    root,
    update(spin, seconds) {
      planet.rotation.y = longitude + spin
      updateClouds?.(seconds)
    },
  }
}
