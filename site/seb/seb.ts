import { creerFusee, eclat, estFinie, positionEtincelle, positionFusee, type Fusee, type Point } from './feux'

const toile = document.querySelector<HTMLCanvasElement>('#ciel')!
const ctx = toile.getContext('2d')!
const calme = matchMedia('(prefers-reduced-motion: reduce)')

let largeur = 0
let hauteur = 0
let unite = 1 // nombre de pixels pour une longueur de 1

function ajuster() {
  const densite = Math.min(devicePixelRatio, 2)
  largeur = innerWidth
  hauteur = innerHeight
  unite = Math.sqrt(largeur * hauteur)
  toile.width = largeur * densite
  toile.height = hauteur * densite
  ctx.setTransform(densite, 0, 0, densite, 0, 0)
}
addEventListener('resize', ajuster)
ajuster()

let maintenant = 0
let prochaine = 0
let fusees: { fusee: Fusee; debut: number }[] = []

function lancer(x: number, y: number) {
  if (fusees.length >= 12) return
  const fusee = creerFusee({ x: x / unite, y: y / unite }, hauteur / unite)
  fusees.push({ fusee, debut: maintenant })
}

function trait(a: Point, b: Point) {
  ctx.beginPath()
  ctx.moveTo(a.x * unite, a.y * unite)
  ctx.lineTo(b.x * unite, b.y * unite)
  ctx.stroke()
}

function dessinerMontee(fusee: Fusee, age: number) {
  ctx.strokeStyle = '#ffe2ad'
  ctx.lineWidth = 2
  for (let i = 0; i < 6; i++) {
    ctx.globalAlpha = 0.8 * (1 - i / 6)
    trait(positionFusee(fusee, age - i * 0.03), positionFusee(fusee, age - (i + 1) * 0.03))
  }
}

function dessinerExplosion({ sommet, couleur, trainee, etincelles }: Fusee, age: number) {
  // La lueur qui éclaire le ciel au moment de l'explosion.
  const lueur = Math.max(1 - age / 0.7, 0)
  if (lueur > 0) {
    const x = sommet.x * unite
    const y = sommet.y * unite
    const rayon = 0.35 * unite
    const degrade = ctx.createRadialGradient(x, y, 0, x, y, rayon)
    degrade.addColorStop(0, couleur)
    degrade.addColorStop(1, 'transparent')
    ctx.globalAlpha = 0.3 * lueur
    ctx.fillStyle = degrade
    ctx.fillRect(x - rayon, y - rayon, rayon * 2, rayon * 2)
  }

  ctx.strokeStyle = couleur
  for (const e of etincelles) {
    const force = eclat(e, age)
    if (force === 0) continue
    const tete = positionEtincelle(sommet, e, age)
    const milieu = positionEtincelle(sommet, e, age - trainee / 2)
    const queue = positionEtincelle(sommet, e, age - trainee)
    ctx.globalAlpha = force * 0.35
    ctx.lineWidth = 1.3
    trait(queue, milieu)
    ctx.globalAlpha = force
    ctx.lineWidth = 2.2
    trait(milieu, tete)
  }
}

let precedent = performance.now()

function image(heure: number) {
  // Après un passage en arrière-plan, on reprend où on en était.
  maintenant += Math.min((heure - precedent) / 1000, 0.05)
  precedent = heure

  if (maintenant >= prochaine) {
    lancer(largeur * (0.1 + 0.8 * Math.random()), hauteur * (0.1 + 0.55 * Math.random()))
    prochaine = maintenant + (calme.matches ? 3 : 0.35 + 0.7 * Math.random())
  }
  fusees = fusees.filter(({ fusee, debut }) => !estFinie(fusee, maintenant - debut))

  ctx.globalCompositeOperation = 'source-over'
  ctx.clearRect(0, 0, largeur, hauteur)
  ctx.globalCompositeOperation = 'lighter'
  ctx.lineCap = 'round'
  for (const { fusee, debut } of fusees) {
    const age = maintenant - debut
    if (age < fusee.montee) dessinerMontee(fusee, age)
    else dessinerExplosion(fusee, age - fusee.montee)
  }
  requestAnimationFrame(image)
}
requestAnimationFrame(image)

// Un clic ou un doigt lance une fusée à cet endroit.
addEventListener('pointerdown', (e) => lancer(e.clientX, e.clientY))
