# Sandbox

Bac à sable : https://sandbox.tibop.fr

**Une expérience = un dossier dans `site/`**, avec un `index.html` ou un `index.php`. Elle apparaît toute seule sur l'accueil et répond à `sandbox.tibop.fr/nom-du-dossier/`.

- TypeScript : `<script type="module" src="./truc.ts"></script>` dans un `index.html`.
- PHP : les `.php` sont recopiés tels quels. Pour mélanger les deux, la page est en HTML et le TypeScript appelle le PHP, comme dans `site/bonjour/`. Un `.ts` ne peut pas être chargé depuis une page `.php`.
- Autres fichiers à servir tels quels (images, données) : dans `public/`.

## Commandes

- `npm ci` puis `npm run dev` : le site en local. Relancer après avoir ajouté un dossier.
- `npm run php`, dans un second terminal : fait répondre le PHP en local (PHP doit être installé).
- `npm test`, `npm run build` : doivent passer avant tout envoi.

## Mise en ligne

Un push sur `main` ou `claude/...` teste, construit, puis range `dist/` dans la branche `ovh`, que l'hébergeur récupère. Ne jamais modifier `ovh` à la main. `version.txt` donne le commit en ligne.
