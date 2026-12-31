// La liste des dossiers est fournie par vite.config.ts.
declare const __EXPERIENCES__: string[]

const liste = document.querySelector('#liste')!
for (const nom of __EXPERIENCES__) {
  const lien = document.createElement('a')
  lien.href = `./${nom}/`
  lien.textContent = nom
  const ligne = document.createElement('li')
  ligne.append(lien)
  liste.append(ligne)
}
