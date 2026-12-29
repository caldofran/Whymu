import * as T from 'three'

// One fixed grain pattern per stock. All cutouts share these textures.
let seed = 41
function noise() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 4294967296 - .5
}

function print(width, height, paint, grain) {
  const page = document.createElement('canvas')
  page.width = width
  page.height = height
  const ctx = page.getContext('2d')
  paint(ctx)
  const pixels = ctx.getImageData(0, 0, width, height)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = 4 * (y * width + x)
      const n = grain(x, y)
      for (let k = 0; k < 3; k++) pixels.data[i + k] += n
    }
  }
  ctx.putImageData(pixels, 0, 0)
  const map = new T.CanvasTexture(page)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 4
  map.colorSpace = T.SRGBColorSpace
  return map
}

const stock = print(384, 384, ctx => {
  ctx.fillStyle = '#efebe6'
  ctx.fillRect(0, 0, 384, 384)
  ctx.strokeStyle = '#a0927440'
  for (let i = 0; i < 5000; i++) {
    const x = (noise() + .5) * 384, y = (noise() + .5) * 384
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + noise() * 12, y + noise() * 12)
    ctx.stroke()
  }
}, () => 55 * noise())

const veneer = print(1024, 512, ctx => {
  ctx.fillStyle = '#e6b075'
  ctx.fillRect(0, 0, 1024, 512)
}, (x, y) => {
  const line = y + 6 * Math.sin(x * Math.PI / 512 + Math.sin(y / 27)) + 3 * Math.sin(y / 16)
  return 25 * noise() + 11 * Math.sin(line) + 9 * Math.sin(line * .21) - 25 * Math.pow(Math.sin(line * .12), 10)
})

export const brass = new T.MeshStandardMaterial({ color: 0xf0af42, metalness: .48, roughness: .26 })
export const wood = new T.MeshStandardMaterial({ map: veneer, bumpMap: veneer, bumpScale: .024, roughness: .75 })
export const paper = (color, map = stock) => new T.MeshStandardMaterial({
  color, map, bumpMap: stock, bumpScale: .023, roughness: .94,
})

// An illustrative print for the mechanical toy, independent of the astronomy catalogue.
export const globe = paper('white', print(1024, 512, ctx => {
  ctx.fillStyle = '#1744ba'
  ctx.fillRect(0, 0, 1024, 512)
  ctx.fillStyle = '#84d4ba'
  for (const land of [
    'M52 97L138 68 200 77 236 55 304 85 277 109 328 118 352 139 288 168 260 195 257 216 242 202 223 214 249 239 223 230 180 201 165 166 142 122 95 117 62 132Z',
    'M250 237L278 232 296 245 326 249 352 277 391 292 367 330 346 338 310 391 291 417 281 382 287 329 254 310 239 272Z',
    'M317 53L404 36 461 51 438 94 388 122 356 88Z',
    'M454 211L489 170 539 171 578 191 607 187 638 241 664 241 625 289 635 325 579 371 554 349 540 289 514 269 472 271 452 246Z',
    'M480 161L477 144 524 136 545 118 528 110 577 62 611 85 686 69 740 80 810 58 948 82 996 111 933 120 908 156 864 172 876 198 827 218 809 250 774 216 756 203 717 259 689 212 654 198 674 221 639 233 611 182 563 160 534 151 502 169Z',
    'M828 335L865 308 894 314 915 294 944 351 921 380 897 368 867 375 833 367Z',
    'M0 482L194 464 343 470 414 454 535 481 719 456 923 465 1024 482V512H0Z',
    'M486 104l12 24-19 5z M654 305l-6 28-10-4z M916 171l-10 29-8-4z M808 270l40 7-5 10z',
  ]) ctx.fill(new Path2D(land))
}, () => 45 * noise()))

export const striped = paper('white', print(512, 256, ctx => {
  const inks = ['#efa02a','#ffce50','#ffe6a2','#f8b536','#f99429','#ffbf32']
  for (let y = 0; y < 256; y += 12) {
    ctx.fillStyle = inks[(y / 12) % inks.length]
    ctx.fillRect(0, y, 512, 12)
  }
}, () => noise() * 42))
