[README.md](https://github.com/user-attachments/files/30285811/README.md)
# Budget — App installable (PWA)

## 1. Installer les dépendances
```bash
npm install
```

## 2. Tester en local
```bash
npm run dev
```
Ouvre l'URL affichée (ex: http://localhost:5173) sur ton ordinateur ou ton téléphone (même réseau Wi-Fi).

## 3. Générer la version de production
```bash
npm run build
```
Cela crée un dossier `dist/` prêt à être déployé.

## 4. Mettre en ligne (choisis une option, gratuite)

### Option A — Netlify (le plus simple)
1. Va sur https://app.netlify.com/drop
2. Glisse-dépose le dossier `dist/` généré à l'étape 3
3. Netlify te donne une URL en https (obligatoire pour l'installation PWA)

### Option B — Vercel
```bash
npm install -g vercel
vercel --prod
```

### Option C — GitHub Pages / autre hébergeur
Uploade simplement le contenu du dossier `dist/` sur n'importe quel hébergeur statique en https.

## 5. Installer l'app sur ton téléphone
Une fois le site en ligne (en https) :

**Sur Android (Chrome)** : ouvre le lien → menu ⋮ → "Installer l'application" (ou une bannière apparaît automatiquement).

**Sur iPhone (Safari)** : ouvre le lien → bouton Partager (carré avec flèche) → "Sur l'écran d'accueil".

L'icône apparaît alors comme une vraie app, en plein écran, avec tes données sauvegardées localement sur l'appareil (localStorage).

## Notes
- Les données restent sur l'appareil (pas de synchronisation entre appareils pour l'instant — il faudrait ajouter un vrai backend pour ça).
- Tailwind est chargé via CDN pour simplifier ; pour une vraie mise en prod à grande échelle, tu peux migrer vers une install Tailwind classique.
- Les icônes se trouvent dans `public/` — remplace-les si tu veux ton propre visuel.
