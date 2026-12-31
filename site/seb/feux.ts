// Les feux d'artifice, sans affichage. Tout se calcule à partir de l'âge de la fusée :
// rien à mettre à jour image par image. L'unité de longueur est la taille de l'écran.

export type Point = { x: number; y: number }

export type Etincelle = { vx: number; vy: number; duree: number }

export type Fusee = {
  depart: Point
  sommet: Point
  montee: number
  couleur: string
  trainee: number
  etincelles: Etincelle[]
}

type Hasard = () => number

const FREIN = 2.2
const GRAVITE = 0.16
const COULEURS = ['#ffd166', '#5ee6ff', '#8dff8a', '#c79bff', '#ff7ab8', '#fff3d6']

/** Prépare une fusée qui éclatera à l'endroit demandé. */
export function creerFusee(sommet: Point, bas: number, hasard: Hasard = Math.random): Fusee {
  const entre = (a: number, b: number) => a + (b - a) * hasard()
  const genre = hasard()
  const saule = genre < 0.25
  const anneau = genre > 0.8
  const force = entre(0.5, 0.85)

  const nombre = anneau ? 44 : 90
  const etincelles = Array.from({ length: nombre }, (_, i) => {
    const angle = anneau ? (i / nombre) * Math.PI * 2 : entre(0, Math.PI * 2)
    // La racine répartit les étincelles sur tout le disque au lieu de les tasser au centre.
    const vitesse = force * (anneau ? 1 : Math.sqrt(entre(0.05, 1)))
    return {
      vx: Math.cos(angle) * vitesse,
      vy: Math.sin(angle) * vitesse,
      duree: saule ? entre(2.2, 3.2) : entre(1.2, 2),
    }
  })

  return {
    depart: { x: sommet.x + entre(-0.08, 0.08), y: bas },
    sommet,
    montee: entre(0.8, 1.2),
    couleur: saule ? '#ffc46b' : COULEURS[Math.floor(hasard() * COULEURS.length)]!,
    trainee: saule ? 0.5 : 0.16,
    etincelles,
  }
}

/** Position de la fusée pendant la montée : rapide au départ, presque arrêtée au sommet. */
export function positionFusee({ depart, sommet, montee }: Fusee, age: number): Point {
  const t = Math.min(Math.max(age / montee, 0), 1)
  const avance = 1 - (1 - t) ** 2
  return {
    x: depart.x + (sommet.x - depart.x) * avance,
    y: depart.y + (sommet.y - depart.y) * avance,
  }
}

/** Position d'une étincelle, freinée par l'air et tirée vers le bas. */
export function positionEtincelle(origine: Point, { vx, vy }: Etincelle, age: number): Point {
  const t = Math.max(age, 0)
  const elan = (1 - Math.exp(-FREIN * t)) / FREIN
  return {
    x: origine.x + vx * elan,
    y: origine.y + vy * elan + (GRAVITE / FREIN) * (t - elan),
  }
}

/** Éclat d'une étincelle, de 1 à l'explosion à 0 quand elle s'éteint. */
export function eclat({ duree }: Etincelle, age: number): number {
  return Math.min(Math.max(1 - (age / duree) ** 2, 0), 1)
}

export function estFinie({ montee, etincelles }: Fusee, age: number): boolean {
  return etincelles.every((e) => age - montee >= e.duree)
}
