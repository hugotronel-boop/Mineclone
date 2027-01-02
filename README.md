# Mineclone

Jeu de survie voxel dans le navigateur (HTML/CSS/JS, aucun build).
Jouable sur GitHub Pages : https://hugotronel-boop.github.io/Mineclone/

## Structure du code

Le 29 décembre 2026, le fichier unique `index.html` (13 521 lignes,
commit `750d82778a28cdce743152e5f51d23946009af07`) a été découpé en
plusieurs fichiers, sans changement de comportement : scripts classiques
(pas de modules ES, pas de build), chargés dans l'ordre d'origine,
mêmes variables globales.

| Fichier | Lignes | Contenu (lignes d'origine) |
|---|---:|---|
| `index.html` | 406 | Page/interface, HTML du body inchangé (1-9 + 2301-2680 + 13519-13521) |
| `css/style.css` | 2 289 | Tout le CSS (11-2299) |
| `js/engine.js` | 292 | Moteur WebGL minimal « THREE » maison (2682-2973) |
| `js/core.js` | 279 | Constantes, météo, IDs blocs/items (2974-3252) |
| `js/textures.js` | 672 | Textures procédurales des blocs (3253-3922) |
| `js/world.js` | 1 674 | Scène/renderer, îles/biomes, grotte, génération chunks/villages, maillage (3923-5596) |
| `js/player.js` | 370 | Joueur, survie (jauges), paramètres, mort/respawn, recettes (5597-5966) |
| `js/inventory.js` | 1 156 | Icônes items, inventaire/craft (UI), carte, usage des items (5967-7119) |
| `js/interactions.js` | 810 | Loot/coffres du monde, sommeil, collecteurs d'eau, interactions, spawn (7120-7929) |
| `js/mobs.js` | 1 845 | Animaux & cannibales : définitions/meshes, spawn, écologie, IA, nuits, patrouilles (7930-9774) |
| `js/gameplay.js` | 1 492 | Combat, casse de blocs, furtivité, construction, radeau, déplacements, contrôles, menu/boot (9775-11266) |
| `js/save.js` | 212 | Sauvegarde/chargement localStorage (11267-11478) |
| `js/systems.js` | 720 | Manette, lance-pierre/arc, coffres joueur, cuisson (11479-12198) |
| `js/audio.js` | 542 | Audio Web Audio : SFX, ambiances, musiques MP3 adaptatives (voir ci-dessous) |
| `js/ui.js` | 836 | Éditeur HUD, feedback, viewmodel 1re personne, boucle `animate()` (12682-13517) |

Ordre de chargement (dans `index.html`, à ne pas changer sans vérifier les
dépendances entre fichiers) : engine, core, textures, world, player,
inventory, interactions, mobs, gameplay, save, systems, audio, ui.

Pourquoi 13 fichiers JS plutôt que 6 : dans le fichier unique, les thèmes
s'entremêlent (déplacements/contrôles/menu après les mobs, audio avant le
HUD…). Chaque fichier est un intervalle contigu du code d'origine, dans
l'ordre — c'est ce qui rend la preuve de fidélité ci-dessous possible.

## Musiques d'ambiance

Depuis le 30 décembre 2026, la musique de fond est assurée par 6 pistes
MP3 dans le dossier `audio/` (2 par ambiance, ré-encodées en 128 kbps,
~21,7 Mo au total, chargées une à la fois), en remplacement de l'ancienne
musique procédurale. Les effets sonores et ambiances d'environnement
(Web Audio) sont inchangés, et le réglage de volume du jeu s'applique
aussi à la musique.

| Ambiance | Pistes | Quand |
|---|---|---|
| Calme | `audio/calme1.mp3`, `audio/calme2.mp3` | le jour (et à l'aube) |
| Nuit | `audio/nuit1.mp3`, `audio/nuit2.mp3` | la nuit, au crépuscule, et dans les grottes |
| Camp | `audio/camp1.mp3`, `audio/camp2.mp3` | près d'un village cannibale ou du camp de la grotte |

Priorité : camp > nuit > calme. L'ambiance camp s'active à moins de
28 blocs d'un village cannibale ou du camp de grotte, et se relâche
au-delà de 38 blocs (hystérésis anti-bascule en bordure). Dans chaque
ambiance, les deux pistes s'enchaînent en alternance ; tout changement
d'ambiance ou de piste se fait en fondu enchaîné de 3 secondes. La
musique se met en pause quand l'onglet est caché, puis reprend où elle
en était.

Sur la page d'accueil, les deux pistes **Calme** tournent aussi en
rotation, dès le premier toucher sur l'écran d'accueil (le son ne peut
pas démarrer avant un geste sur iPhone/navigateur ; aucun bouton son
supplémentaire). Elle s'arrête dès qu'on lance une partie : sans
chevauchement avec la vidéo d'intro en nouvelle partie, et en enchaînant
sur la musique de partie en Continuer.

## Vidéo d'intro

Au lancement d'une **nouvelle partie** (et uniquement à ce moment-là :
jamais au menu, sur Continuer ou après une mort), la vidéo
`video/intro.mp4` (34 s, 1280×720, H.264 + AAC, ~7,9 Mio) se joue en
plein écran avec le son, **sans possibilité de la zapper**. Le monde se
génère derrière, gameplay et musique en pause ; à la fin de la vidéo, la
partie démarre et la musique d'ambiance prend le relais. Si la vidéo
échoue à se charger, la partie démarre quand même.

## Fond vidéo du menu

La page d'accueil affiche `video/menu.mp4` (9 s, 1280×720, H.264 sans
audio, ~1,9 Mo) en plein écran, en boucle et en muet, derrière le titre
et les boutons placés à droite et centrés verticalement. Le poster
`video/menu-poster.jpg` s'affiche instantanément et sert de repli si la
vidéo échoue. Le fond se met en pause quand la partie ou l'intro
démarre, et quand l'onglet est caché.

## Fidélité au code d'origine

- Aucune ligne de code modifiée. En remettant les morceaux bout à bout (et la
  ligne déplacée ci-dessous à sa place), on reconstruit l'original
  **octet pour octet** (SHA-256 identique : `602c51be…dfe`).
- **Une seule ligne déplacée** (verbatim) : la boucle d'icônes hotbar,
  ex-ligne 3920, de la fin de `textures.js` à la fin de `inventory.js`. Elle
  appelle `paintItemToCanvas`, définie dans la partie inventaire : dans le
  fichier unique, le hoisting des fonctions la rendait disponible plus tôt ;
  en scripts séparés, elle doit s'exécuter après sa définition. Sans ce
  déplacement : `ReferenceError` au chargement (constaté en test, puis
  corrigé). 5 lignes de commentaire explicatif ajoutées, c'est tout.
- `node --check` OK sur les 13 fichiers JS.

## Tests du découpage (29 décembre 2026)

Chromium headless réel, viewport mobile 390×844, émulation tactile, vrais
événements touch, même scénario sur la version découpée et sur l'original :
menu affiché, tap « Nouvelle partie » → partie démarrée (chunks et animaux
spawnés), drag joystick → déplacement, drag caméra, inventaire ouvert/fermé,
sauvegarde localStorage puis reprise après rechargement. **0 exception JS**
des deux côtés ; CSS + 13 JS servis en 200.

Non testé à cette occasion : ressenti réel sur iPhone (tactile, fluidité,
audio), parties longues, nuit/cannibales en conditions réelles, craft
complet, construction, manette.

## Visée et munitions (lance-pierre / arc)

- Maintenir le bouton tirer charge l'arme ; glisser le même doigt vise
  (sensibilité fine), relâcher tire. Tap rapide : tir faible immédiat.
  Glisser franchement vers le bas puis relâcher annule sans tirer.
- Munitions réelles : chaque tir consomme 1 caillou/pierre
  (lance-pierre : pochette, cailloux en vrac, puis blocs Pierre/Gravier)
  ou 1 flèche (arc : carquois puis flèches en vrac). À 0, tir
  impossible. Le compteur sur le bouton tirer affiche le total
  utilisable, en rouge à 0. Même règle en mode Créatif.

## Point de départ

Les nouvelles parties solo commencent au nord-ouest de la petite île de
l’ouest. Après une nuit dans un lit ou une tente, ce couchage devient le
point de réapparition. S’il est détruit, le joueur revient au départ de
sa partie. Continuer reprend la position sauvegardée. Le multijoueur
conserve son point d’arrivée partagé.

## Mes parties (3 solo + 3 multijoueur)

« Mes parties » sur l'écran d'accueil liste jusqu'à **3 parties solo** et
**3 parties multijoueur** en cours. Chaque partie solo a son propre
emplacement (monde, inventaire, position, mode) ; la partie 1 reprend
l'ancienne sauvegarde Hautes cimes sans copie. Nouvelle partie prend le
premier emplacement libre ; à 3 parties, il faut en supprimer une pour en
créer une nouvelle. Les parties multijoueur sont les mondes partagés
connus sur cet appareil (code + pseudo) : les retirer de la liste ne
supprime pas le monde des autres joueurs. Les anciens mondes (Ancien
relief, Îles classiques) restent accessibles dans la même liste.

## Tchat vocal multijoueur

En multijoueur, le micro est demandé au moment d'entrer dans le monde.
La voix passe en pair-à-pair (WebRTC, comme les positions) avec un volume
de proximité : pleine à moins de 8 blocs, silence à 48 blocs. Le bouton
🎙️ en jeu coupe ou réactive le micro ; le pseudo d'un joueur qui parle
s'allume en vert. Refuser le micro n'empêche pas de jouer ni d'entendre
les autres.

## Lancer en local

Servir le dossier en HTTP (les `<script src>` ne marchent pas en `file://`
partout) :

```sh
python3 -m http.server 8000
# puis ouvrir http://localhost:8000/
```
