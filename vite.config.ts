import { cpSync, existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vite'

const site = fileURLToPath(new URL('./site', import.meta.url))
const dist = fileURLToPath(new URL('./dist', import.meta.url))

const fichiers = readdirSync(site, { recursive: true, encoding: 'utf8' })
const pages = fichiers.filter((f) => /(^|[\\/])index\.html$/.test(f))

// Une expérience = un dossier de site/ avec une page d'accueil, en HTML ou en PHP.
const experiences = readdirSync(site, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .filter((nom) => ['index.html', 'index.php'].some((f) => existsSync(join(site, nom, f))))

// Vite ne connaît pas le PHP : on le recopie tel quel, à la même place.
const copierPhp: Plugin = {
  name: 'copier-php',
  apply: 'build',
  closeBundle() {
    for (const f of fichiers.filter((f) => f.endsWith('.php'))) cpSync(join(site, f), join(dist, f))
  },
}

export default defineConfig({
  root: site,
  base: './',
  publicDir: '../public',
  plugins: [copierPhp],
  define: { __EXPERIENCES__: JSON.stringify(experiences) },
  // En développement, les .php sont confiés à « npm run php ».
  server: { proxy: { '^/.*\\.php(\\?.*)?$': 'http://localhost:8000' } },
  build: {
    target: 'es2022',
    outDir: dist,
    emptyOutDir: true,
    rollupOptions: { input: pages.map((p) => join(site, p)) },
  },
})
