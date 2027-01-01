import { describe, expect, it } from 'vitest'
import { ajouter, annulerCorrection, corriger, nouvellePartie, PAS, relire, totaux, valider } from './partie'

const manche = (p = nouvellePartie(), ...points: number[]) =>
  valider(points.reduce((q, n, j) => ajouter(q, j, n), p))

describe('compteur', () => {
  it('additionne les manches de chacun', () => {
    const p = manche(manche(undefined, PAS, 20, 0), 10, -5, 15)
    expect(p.manches).toEqual([[5, 20, 0], [10, -5, 15]])
    expect(totaux(p)).toEqual([15, 15, 15])
    expect(p.saisie).toEqual([0, 0, 0])
  })

  it('ignore une manche vide', () => {
    expect(valider(nouvellePartie()).manches).toEqual([])
  })

  it('corrige une manche sans perdre la saisie en cours', () => {
    let p = ajouter(manche(manche(undefined, 5, 5, 5), 10, 10, 10), 2, 25)
    p = corriger(corriger(p, 1), 0)
    expect(p.saisie).toEqual([5, 5, 5])
    p = valider(ajouter(p, 0, 5))
    expect(p.manches).toEqual([[10, 5, 5], [10, 10, 10]])
    expect(p.saisie).toEqual([0, 0, 25])
  })

  it('annule une correction', () => {
    const p = ajouter(manche(undefined, 5, 5, 5), 1, 10)
    expect(annulerCorrection(ajouter(corriger(p, 0), 0, 50))).toEqual(p)
  })
})

describe('relire', () => {
  it('retrouve une partie enregistrée', () => {
    const p = corriger(manche(undefined, 5, 10, 15), 0)
    expect(relire(JSON.stringify(p))).toEqual(p)
  })

  it('refuse ce qui est absent ou abîmé', () => {
    const p = nouvellePartie()
    for (const t of [null, '', '{', '{}', '[]', JSON.stringify({ ...p, manches: [[1, 2]] }), JSON.stringify({ ...p, saisie: ['5', 0, 0] })])
      expect(relire(t)).toBeNull()
  })
})
