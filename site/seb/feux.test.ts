import { describe, expect, it } from 'vitest'
import { creerFusee, eclat, estFinie, positionEtincelle, positionFusee } from './feux'

const sommet = { x: 0.5, y: 0.3 }

describe('fusée', () => {
  it('part du bas et arrive au sommet', () => {
    const f = creerFusee(sommet, 1.2)
    expect(positionFusee(f, 0)).toEqual(f.depart)
    expect(f.depart.y).toBe(1.2)
    const fin = positionFusee(f, f.montee + 5)
    expect(fin.x).toBeCloseTo(sommet.x)
    expect(fin.y).toBeCloseTo(sommet.y)
  })

  it('existe quel que soit le hasard', () => {
    for (const h of [0, 0.1, 0.5, 0.9, 0.9999]) {
      const f = creerFusee(sommet, 1, () => h)
      expect(f.couleur).toMatch(/^#/)
      expect(f.etincelles.length).toBeGreaterThan(0)
    }
  })

  it('finit par s’éteindre, mais pas avant d’avoir éclaté', () => {
    const f = creerFusee(sommet, 1)
    expect(estFinie(f, f.montee)).toBe(false)
    expect(estFinie(f, f.montee + 4)).toBe(true)
  })
})

describe('étincelle', () => {
  const e = { vx: 0.5, vy: 0, duree: 2 }

  it('part du point d’explosion, ralentit et retombe', () => {
    expect(positionEtincelle(sommet, e, 0)).toEqual(sommet)
    const [a, b, c] = [0, 0.5, 1].map((t) => positionEtincelle(sommet, e, t))
    expect(b!.x - a!.x).toBeGreaterThan(c!.x - b!.x)
    expect(c!.y).toBeGreaterThan(b!.y)
  })

  it('pâlit de 1 à 0', () => {
    expect(eclat(e, 0)).toBe(1)
    expect(eclat(e, 2)).toBe(0)
    expect(eclat(e, 9)).toBe(0)
  })
})
