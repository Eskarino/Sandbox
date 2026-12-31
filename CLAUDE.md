# Sandbox

Bac à sable pour essayer n'importe quoi dans le navigateur. TypeScript, Vite, Vitest, et PHP côté serveur. En ligne : https://sandbox.tibop.fr

Le `README.md` explique comment ajouter une expérience : le lire avant, et le tenir à jour.

## Avec l'utilisateur

- Répondre en français, en tutoyant, sans jargon inutile. Il teste souvent depuis son téléphone.
- « Fais-moi X » veut dire : le faire, le tester, regarder le résultat, le mettre en ligne, puis donner le lien `https://sandbox.tibop.fr/nom-du-dossier/`.
- Une simple question (« est-ce qu'on pourrait... ») appelle une réponse, pas du code.
- Envoyer sur `main` sans redemander si types, tests et build passent. Depuis une session cloud, pousser sur une branche `claude/...` : le pipeline la teste, la fusionne dans `main` et la met en ligne tout seul. Pas besoin de pull request.
- Demander avant : si un test casse, si la demande est ambiguë, si une info personnelle serait exposée, ou si ça touche autre chose que Sandbox.
- Le dépôt est public. Ni mail personnel, ni mot de passe, ni clé, ni adresse de webhook, y compris dans l'auteur des commits : utiliser une adresse `noreply`. Si une expérience a besoin d'un secret, en parler avant.
- Au début d'une session sur l'ordinateur : `git fetch`, comparer à `origin/main`, dire ce qui est nouveau.

## Commandes

- `npm ci` puis `npm run dev` : le site sur http://localhost:5173. Relancer après avoir ajouté un dossier.
- `npm run php`, dans un second terminal : fait répondre le PHP en local, si PHP est installé.
- `npx tsc --noEmit`, `npm test`, `npm run build` : les trois doivent passer avant tout envoi

## Mise en ligne

Un push sur `main` ou sur `claude/...` lance `.github/workflows/deployer.yml` : vérification du PHP, tests, build, puis `dist/` est rangé dans la branche `ovh`, que l'hébergeur récupère par webhook. Compter environ une minute, puis vérifier que https://sandbox.tibop.fr/version.txt donne le commit envoyé. Ne jamais modifier la branche `ovh` à la main. `public/.htaccess` redirige http vers https.

## Principes à respecter

- **Une expérience = un dossier** dans `site/`. Il est découvert tout seul : aucune liste à modifier.
- **Les expériences s'ignorent.** Ne pas en modifier une pour en faire marcher une autre, ni créer de code commun sans vrai besoin.
- **Rester simple.** Pas de dépendance ni de base de données si on peut s'en passer.
- Séparer la logique de l'affichage, et tester la logique (`*.test.ts` à côté du fichier).
- Interface, code et commentaires en français.
- Une seule version pour ordinateur et téléphone : souris et doigt, petit écran compris.

## PHP

- Hébergement mutualisé : pas de programme qui tourne en continu, donc pas de WebSocket. Pour du multijoueur, les écrans interrogent le serveur régulièrement.
- Ne rien croire de ce que le navigateur envoie : vérifier côté serveur, échapper les textes affichés.
- Données partagées dans un fichier : le verrouiller (`flock`) le temps de le lire et de l'écrire. Ne pas le rendre lisible depuis une adresse du site, ne pas le mettre dans le dépôt, et vérifier qu'il survit à une mise en ligne.

## Vérifier à l'œil

Toujours regarder une capture avant d'envoyer un changement visible, sur ordinateur et en 390 × 844. Playwright convient (l'installer hors du projet), avec `--use-angle=swiftshader --enable-unsafe-swiftshader` sans carte graphique.
