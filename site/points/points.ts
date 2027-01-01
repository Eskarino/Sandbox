import { ajouter, annulerCorrection, corriger, nouvellePartie, PAS, peutValider, relire, totaux, valider, type Partie } from './partie'

const CLE = 'sandbox-points'
const trouver = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
const signe = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0')

function charger(): Partie {
  try {
    return relire(localStorage.getItem(CLE)) ?? nouvellePartie()
  } catch {
    return nouvellePartie()
  }
}

let partie = charger()

function changer(suite: Partie) {
  partie = suite
  try {
    localStorage.setItem(CLE, JSON.stringify(partie))
  } catch {
    // Enregistrement impossible (navigation privée) : le compteur marche quand même.
  }
  afficher()
}

function creer<K extends keyof HTMLElementTagNameMap>(balise: K, classe: string, texte = '') {
  const element = document.createElement(balise)
  element.className = classe
  element.textContent = texte
  return element
}

/** Un appui donne un pas ; rester appuyé fait défiler. */
function boutonPas(joueur: number, points: number) {
  const bouton = creer('button', points < 0 ? 'pas moins' : 'pas', signe(points))
  bouton.type = 'button'
  let minuterie = 0
  let defile = false
  const avancer = () => changer(ajouter(partie, joueur, points))
  const arreter = () => clearTimeout(minuterie)
  const repeter = () => {
    defile = true
    avancer()
    minuterie = window.setTimeout(repeter, 110)
  }
  bouton.addEventListener('pointerdown', (e) => {
    arreter()
    defile = false
    if (e.button === 0) minuterie = window.setTimeout(repeter, 450)
  })
  for (const fin of ['pointerup', 'pointercancel', 'pointerleave']) bouton.addEventListener(fin, arreter)
  bouton.addEventListener('contextmenu', (e) => e.preventDefault())
  bouton.addEventListener('click', () => {
    if (!defile) avancer()
    defile = false
  })
  return bouton
}

const colonnes = partie.noms.map((_, j) => {
  const bloc = creer('div', 'joueur')
  const nom = creer('input', 'nom')
  nom.maxLength = 20
  nom.autocomplete = 'off'
  nom.enterKeyHint = 'done'
  nom.setAttribute('aria-label', `Nom du joueur ${j + 1}`)
  nom.addEventListener('focus', () => nom.select())
  nom.addEventListener('keydown', (e) => e.key === 'Enter' && nom.blur())
  nom.addEventListener('change', () => {
    const choisi = nom.value.trim() || `Joueur ${j + 1}`
    changer({ ...partie, noms: partie.noms.map((n, i) => (i === j ? choisi : n)) })
  })
  const total = creer('output', 'total')
  const saisie = creer('output', 'saisie')
  const plus = boutonPas(j, PAS)
  const moins = boutonPas(j, -PAS)
  bloc.append(nom, total, plus, saisie, moins)
  trouver('joueurs').append(bloc)
  return { nom, total, saisie, plus, moins }
})

function afficher() {
  const { noms, manches, correction } = partie
  const sommes = totaux(partie)
  colonnes.forEach(({ nom, total, saisie, plus, moins }, j) => {
    if (document.activeElement !== nom) nom.value = noms[j]!
    total.textContent = String(sommes[j]).replace('-', '−')
    total.classList.toggle('long', total.textContent.length > 3)
    saisie.textContent = signe(partie.saisie[j]!)
    plus.setAttribute('aria-label', `Ajouter ${PAS} à ${noms[j]}`)
    moins.setAttribute('aria-label', `Retirer ${PAS} à ${noms[j]}`)
  })

  const bouton = trouver<HTMLButtonElement>('valider')
  bouton.textContent = correction ? `Corriger la manche ${correction.manche + 1}` : `Valider la manche ${manches.length + 1}`
  bouton.disabled = !peutValider(partie)
  trouver('annuler').hidden = !correction
  trouver('historique').hidden = manches.length === 0

  // La dernière manche en premier.
  trouver('manches').replaceChildren(
    ...manches
      .map((points, i) => {
        const ligne = creer('button', correction?.manche === i ? 'en-correction' : '')
        ligne.type = 'button'
        ligne.setAttribute('aria-label', `Corriger la manche ${i + 1} : ${points.map((p, j) => `${noms[j]} ${p}`).join(', ')}`)
        ligne.append(creer('span', 'numero', String(i + 1)), ...points.map((p) => creer('span', '', signe(p))))
        ligne.addEventListener('click', () => {
          changer(corriger(partie, i))
          scrollTo({ top: 0, behavior: 'smooth' })
        })
        const item = creer('li', '')
        item.append(ligne)
        return item
      })
      .reverse(),
  )
}

trouver('valider').addEventListener('click', () => changer(valider(partie)))
trouver('annuler').addEventListener('click', () => changer(annulerCorrection(partie)))
trouver('nouvelle').addEventListener('click', () => {
  if (confirm('Effacer toutes les manches et repartir de zéro ? Les noms sont gardés.')) changer(nouvellePartie(partie.noms))
})

afficher()
