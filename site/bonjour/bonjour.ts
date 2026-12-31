// Vérifie que les deux mondes répondent : TypeScript dans le navigateur, PHP sur le serveur.
const ecrire = (id: string, texte: string) => (document.getElementById(id)!.textContent = texte)

ecrire('typescript', 'TypeScript : ça marche')
try {
  const reponse = await fetch('./heure.php')
  if (!reponse.ok) throw new Error(String(reponse.status))
  const { heure } = (await reponse.json()) as { heure: string }
  ecrire('php', `PHP : ça marche, il est ${heure} sur le serveur`)
} catch {
  ecrire('php', 'PHP : pas de réponse')
}
