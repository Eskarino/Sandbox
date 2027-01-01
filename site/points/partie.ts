// Les règles du compteur, sans affichage. Chaque fonction rend une nouvelle partie.

export const PAS = 5
export const JOUEURS = 3

export type Partie = {
  noms: string[]
  manches: number[][]
  /** Les points en cours de saisie. */
  saisie: number[]
  /** La manche qu'on est en train de corriger, et la saisie à retrouver ensuite. */
  correction: { manche: number; attente: number[] } | null
}

const zeros = () => Array<number>(JOUEURS).fill(0)

export function nouvellePartie(noms = Array.from({ length: JOUEURS }, (_, i) => `Joueur ${i + 1}`)): Partie {
  return { noms, manches: [], saisie: zeros(), correction: null }
}

export function totaux({ manches }: Partie): number[] {
  return zeros().map((_, j) => manches.reduce((somme, m) => somme + m[j]!, 0))
}

export function ajouter(partie: Partie, joueur: number, points: number): Partie {
  return { ...partie, saisie: partie.saisie.map((p, j) => (j === joueur ? p + points : p)) }
}

/** Une manche vide est sûrement un appui en trop, sauf si on corrige. */
export function peutValider({ saisie, correction }: Partie): boolean {
  return correction !== null || saisie.some((p) => p !== 0)
}

export function valider(partie: Partie): Partie {
  if (!peutValider(partie)) return partie
  const { manches, saisie, correction } = partie
  if (!correction) return { ...partie, manches: [...manches, saisie], saisie: zeros() }
  return {
    ...partie,
    manches: manches.map((m, i) => (i === correction.manche ? saisie : m)),
    saisie: correction.attente,
    correction: null,
  }
}

export function corriger(partie: Partie, manche: number): Partie {
  const points = partie.manches[manche]
  if (!points) return partie
  return { ...partie, saisie: points, correction: { manche, attente: partie.correction?.attente ?? partie.saisie } }
}

export function annulerCorrection(partie: Partie): Partie {
  return partie.correction ? { ...partie, saisie: partie.correction.attente, correction: null } : partie
}

/** Relit une partie enregistrée ; null si elle est absente ou abîmée. */
export function relire(texte: string | null): Partie | null {
  const points = (v: unknown): v is number[] =>
    Array.isArray(v) && v.length === JOUEURS && v.every((n) => Number.isSafeInteger(n))
  try {
    const p = JSON.parse(texte ?? 'null')
    const noms = Array.isArray(p.noms) && p.noms.length === JOUEURS && p.noms.every((n: unknown) => typeof n === 'string')
    if (!noms || !points(p.saisie) || !Array.isArray(p.manches) || !p.manches.every(points)) return null
    const c = p.correction
    if (c !== null && !(points(c.attente) && p.manches[c.manche])) return null
    return { noms: p.noms, manches: p.manches, saisie: p.saisie, correction: c }
  } catch {
    return null
  }
}
