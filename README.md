# ClimCheck

Appli de contrôle qualité d'une climatisation après la pose : on identifie l'appareil (photo de la plaque), on mesure, on passe chaque point de contrôle, et on remet au client un rapport Word.

Elle s'installe sur l'écran d'accueil de l'iPhone avec sa propre icône, sans aucune mention de Claude, et marche sans réseau. Les contrôles restent dans le téléphone.

## Comment le site est rangé

| Fichier | Ce qu'il contient | Quand y toucher |
|---|---|---|
| `index.html` | La page : en-tête, onglets, ordre des fichiers | Rarement |
| `css/brand.css` | **La marque** : couleurs, polices, arrondis | Pour changer de look |
| `css/skin.css` | L'habillage propre à la marque | Pour changer de look |
| `js/brand.js` | Nom, logo, voix (mots de l'appli), couleurs du rapport Word | Pour changer de nom, de logo ou de mots |
| `js/checklist.js` | **Les points de contrôle** | Pour ajouter, retirer ou modifier un point |
| `js/lexique.js` | **Les mots de la clim** et le quiz du jour | Pour ajouter un mot ou une question |
| `js/donnees.js` | **La base** : appareils (fiches fabricants), fluides (PRP, tables pression-température), règles F-gas | Pour ajouter un modèle ou corriger une valeur |
| `js/schema.js` + `css/schema.css` | **Le schéma de la clim** dans « Les mots » (22 pièces, froid et chaud, cycle) | Pour changer un texte de pièce ou le dessin |
| `js/config.js` | Numéro de version, adresse du serveur IA | À chaque mise en ligne |
| `sw.js` | Ce que le téléphone garde pour marcher sans réseau | À chaque mise en ligne (version) |
| `js/app.js` | L'appli elle-même (écrans, calculs, mode terrain) | Pour une nouvelle fonction |
| `js/report.js` | La mise en page du rapport Word | Pour changer le rapport |
| `js/platform.js` | Où sont gardés les contrôles, comment parler à l'IA | Presque jamais |
| `fonts/` | Les polices, gardées dans le site | Quand tu changes de police |
| `icons/` | Icône de l'écran d'accueil | Quand tu changes de logo |
| `img/` | La photo de la synthèse | Quand tu changes de photo |
| `serveur-ia/` | Le petit serveur qui fait lire les plaques (optionnel) | Une fois, pour l'activer |

## Mettre une nouvelle version en ligne

1. Modifie le fichier voulu (sur GitHub : ouvre le fichier, crayon, « Commit changes »).
2. Augmente le numéro de version **aux deux endroits** : `js/config.js` (`appVersion`) et `sw.js` (`VERSION`). Exemple : `4.2.1` devient `4.2.2`.
3. Attends quelques minutes que GitHub Pages publie. L'appli installée cherche la nouvelle version à chaque ouverture et à chaque retour dedans : elle affiche « Nouvelle version » et se recharge seule, le contrôle en cours reste enregistré. Si un champ est en train d'être rempli, elle attend la prochaine ouverture. Le numéro de version est en bas de « Mes contrôles ».

Sans l'étape 2, les téléphones gardent l'ancienne version.

## Les points de contrôle

Chaque point est une ligne dans `js/checklist.js` :

```js
{ id: "ue_plots", t: "Plots anti-vibratiles en place", d: "Silent-blocs entre l'unité et le support", maj: false }
```

- `id` : un nom unique, jamais réutilisé (il sert à retrouver les anciens contrôles).
- `t` : la question, courte. `d` : le détail qui aide à répondre.
- `maj: true` : un défaut sur ce point rend l'installation « non conforme ».
- `si: { type: ["cassette"] }` ou `si: { fluide: ["R32"] }` : le point n'apparaît que pour ce type d'appareil ou ce fluide.
- Pour retirer un point, ajoute `retire: true` au lieu de l'effacer : les anciens contrôles restent lisibles.

Change aussi la date `version` en haut du fichier : elle s'imprime en bas de chaque rapport, pour savoir avec quelle check-list il a été fait.

## Le lexique

`js/lexique.js` contient les mots (`termes`), les questions du quiz (`quiz`) et la liste `mots` qui dit quels mots souligner dans l'appli. Pour qu'un nouveau mot soit souligné, ajoute-le à `termes` puis une ligne dans `mots` : `["condensats", "H₂O"]` (le mot tel qu'il apparaît, puis le code du terme).

## La base

`js/donnees.js` contient `window.CC_DATA` :
- `modeles` : un objet par appareil, avec ses valeurs relevées dans la fiche du fabricant (`source`). `cles` = le début des références sans tirets ni espaces (ex. `"FTXM25A"`) : quand le technicien tape une référence qui commence ainsi, l'appli propose de remplir l'appareil et ajoute les points du modèle (longueurs, dénivelé, charge en plus, diamètres). `note` signale une valeur à vérifier.
- `fluides` : PRP (4e rapport du GIEC, celui du règlement F-gas), classe de sécurité, et `bulle` / `rosee` = pression absolue en bar de −30 à +60 °C, degré par degré (calcul CoolProp).
- `regles` : seuils du contrôle d'étanchéité, calendrier F-gas, garanties, règles françaises.

Une valeur manque (`null`) quand la fiche ne la donne pas : rien n'est inventé.

## La marque

Identité actuelle : **Nuit menthe** (noir doux, crème, menthe), logo **Souffle thermique**.

- `css/brand.css` : les couleurs, les polices, les arrondis. La couleur de la marque est `--heat` (la menthe).
- `css/skin.css` : l'habillage que les couleurs seules ne font pas (champs sur une ligne, pas de boîtes, textes masqués pour alléger).
- `js/brand.js` : le nom, le logo (`LOGO`, un dessin SVG qui sert d'icône et de petit logo en haut), les couleurs du rapport Word, et la **voix** : `voix` remplace des textes de l'appli à l'affichage, par exemple `"Défaut": "Souci"`. Mettre `""` efface un texte.
- `img/photo.jpg` : la photo en tête de la synthèse (la cassette Hitachi de l'école).

Si tu changes de police ou de photo, il faut aussi remplacer les fichiers de `fonts/` ou `img/` et la liste de `sw.js`. Si tu changes le logo, il faut refaire les icônes de `icons/` (outil `icons.js`).

## Lire les plaques avec l'IA (optionnel)

Sur ce site, la photo de la plaque est gardée pour le rapport et la référence se tape à la main. Pour que l'appli lise la plaque toute seule, il faut le petit serveur de `serveur-ia/`, avec **ta propre clé API Claude** (payante, à l'usage : quelques centimes par plaque).

1. Crée une clé sur console.anthropic.com et fixe une limite de dépense mensuelle (par exemple 10 €).
2. Crée un compte gratuit Cloudflare, puis dans le dossier `serveur-ia/` : `npm install`, `npx wrangler login`, `npx wrangler secret put ANTHROPIC_API_KEY` (colle la clé), `npm run deploy`.
3. Copie l'adresse donnée (en `…workers.dev`) dans `js/config.js`, champ `aiEndpoint`, et augmente la version.

La clé reste sur le serveur, jamais dans le site, et le serveur ne répond qu'à l'adresse de ton site (`ALLOWED_ORIGIN` dans `wrangler.toml`).

## Installer sur l'iPhone

Ouvre l'adresse du site dans Safari, bouton Partager, « Sur l'écran d'accueil ». L'icône ClimCheck apparaît, l'appli s'ouvre en plein écran.

Les contrôles sont gardés dans le téléphone. Onglet Historique, « Exporter une sauvegarde » de temps en temps : si tu changes de téléphone, tu l'importes.
