# Projet : Jeu de Plateforme 2D (Type Mario)

## Objectif du Projet
Créer un jeu de plateforme 2D similaire à Mario en utilisant HTML5 Canvas et JavaScript Vanille. Conformément aux directives du `Prompt.md`, le code est propre, structuré, orienté objet (ES6) et facilement maintenable, sans utiliser de moteur tiers.

## Architecture Choisie
J'ai opté pour une architecture modulaire classique avec séparation des modules. Le dossier `src/` centralise les classes gérant les différentes entités du jeu pour respecter le principe de responsabilité unique (SOLID).

### Arborescence
```text
/
├── index.html        # Point d'entrée de l'application (Canvas)
├── styles.css        # Styles basiques (centrage du canvas)
├── main.js           # Point d'entrée JS (initialisation et boucle de jeu)
├── Projet.md         # Documentation du projet (ce fichier)
├── Prompt.md         # Règles du projet (existantes)
└── src/
    ├── Game.js       # Moteur principal du jeu (geston des entités et rafraîchissement)
    ├── Player.js     # Entité joueur (physique, vélocité, spriteshit ou carré basique)
    ├── InputHandler.js # Gestion des entrées clavier (isolée du reste)
    └── Platform.js   # Entité plateforme (obstacles statiques de base)
```

## Rôle des Fichiers et Choix Techniques

1. **`index.html` & `styles.css`** : Fournit le conteneur `<canvas>` centré au milieu de l'écran avec un fond "ciel" pour un look rappelant les jeux rétro.
2. **`main.js`** : Fichier principal (Module ES6). Il initialise le `Game` et gère la boucle `requestAnimationFrame()`. Le calcul du `deltaTime` y est anticipé pour rendre le jeu indépendant du taux de rafraichissement (framerate).
3. **`src/Game.js`** : Gère l'état global. Instancie le joueur, les inputs et le niveau (les plateformes). C'est lui qui orchestre les détections de collision de manière centralisée.
4. **`src/Player.js`** : Contient uniquement la logique du joueur. L'application d'une physique basique (gravité, force de saut, frottements/vitesse) y est gérée.
5. **`src/InputHandler.js`** : Stocke l'état des touches pressées en direct (`Array`) et écoute les événements `keydown`/`keyup`. Le joueur interroge cette classe pour savoir comment réagir.
6. **`src/Platform.js`** : Simple classe avec des propriétés x, y, largeur, hauteur pour faire office de mur ou de sol.

## Instructions pour exécuter le projet
1. Comme des modules ES6 sont utilisés (`import` / `export`), il est nécessaire d'utiliser un petit serveur local pour éviter une erreur CORS. (Par exemple, l'extension VSCode "Live Server" ou `npx serve`).
2. Ouvrez l'application dans votre navigateur.
3. Utilisez les Flèches Directionnelles (Gauche / Droite) pour vous déplacer.
4. Utilisez la Flèche Haut ou la barre Espace pour sauter sur les plateformes.
## 🎓 Explication Pédagogique : Les Collisions en 2D (AABB & Mouvements Séparés)

Puisqu'il est crucial de comprendre la logique derrière la création d'un jeu de plateforme sans moteur externe, voici les deux concepts fondamentaux implémentés dans notre `Player.js` pour gérer les collisions :

### 1. La Détection AABB (Axis-Aligned Bounding Box)
C'est la méthode mathématique la plus rapide et la plus utilisée en 2D pour savoir si deux rectangles non orientés (alignés sur les axes X et Y) se touchent.
La méthode `checkAABB()` de notre joueur vérifie simultanément 4 conditions :
- Le bord DROIT du joueur a-t-il dépassé le bord GAUCHE de la plateforme ?
- Le bord GAUCHE du joueur a-t-il dépassé le bord DROIT de la plateforme ?
- Le bord BAS du joueur a-t-il dépassé le bord HAUT de la plateforme ?
- Le bord HAUT du joueur a-t-il dépassé le bord BAS de la plateforme ?

> **Règle :** Si (et seulement si) ces 4 points sont vrais en même temps, les deux rectangles se chevauchent forcément. Il y a donc une collision active à corriger.

### 2. Le Mouvement à Axes Séparés (La "vraie" physique de plateforme)
C'est **LE** grand secret pour éviter les bugs frustrants (rester coincé dans un coin, traverser un mur en diagonale, etc.). Au lieu de déplacer le joueur en diagonale (`X` et `Y` en même temps) et d'essayer de deviner s'il a tapé un mur ou le sol, on procède en deux étapes strictes :

* **Étape 1 : On bouge uniquement sur la longueur (Axe X)** (`this.x += this.vx`)
  On applique la vitesse horizontale puis on interroge `checkAABB()`. Si une collision survient ici, on a la garantie absolue à 100% que c'est un Mur (Gaucher ou Droit).
  *Résolution :* On repousse le joueur juste contre le mur, sans le traverser, et on annule sa vitesse (`vx = 0`).
  
* **Étape 2 : On bouge uniquement sur la hauteur (Axe Y)** (`this.y += this.vy`)
  Maintenant que l'axe horizontal est propre et corrigé, on s'occupe de la gravité et des sauts. Une nouvelle collision sur cet axe veut mathématiquement dire que l'on heurte le Haut (Plafond) ou le Bas (Sol) du bloc.
  *Si on chute (`vy > 0`)* : On atterrit au-dessus du sol. On réactive la capacité de sauter (`onGround = true`).
  *Si on saute (`vy < 0`)* : On percute le plafond. On repousse le joueur juste en dessous et la gravité le fera retomber au prochain frame.

---

## 📝 Historique des Modifications

### [Création de la base] - Fichiers initiaux
**Action :** Création complète de la structure de base.
**Détails :**
- Création de `index.html` et `styles.css`.
- Écriture d'un moteur de jeu minimal dans `main.js`, `src/Game.js`, `src/Player.js`, `src/Platform.js` et `src/InputHandler.js`.
- Mise au point d'une logique de base pour la **gravité** et les **collisions (AABB)** rudimentaires (seulement la collision pour atterrir par le dessus des plateformes pour le moment).
- Documenté intégralement ce changement dans le fichier `Projet.md` tel que stipulé par `Prompt.md`.

### [Correction de Bug] - Collisions AABB avec le Sol
**Action :** Correction permettant au joueur d'atterrir et rester sur le sol sans passer à travers la map.
**Détails :**
- Ré-écriture de la logique de collision dans `src/Game.js`.
- Utilisation de la méthode AABB (Axis-Aligned Bounding Box) pour vérifier rigoureusement l'intersection du joueur et du sol.
- Ajout du calcul de la trajectoire (`previousBottom`) : On vérifie l'impact en prenant en considération `this.player.y - this.player.vy` pour s'assurer que le joueur percute bien la plateforme *par le haut* et lors d'une chute (vélocité > 0), réglant ainsi le bug de superposition et de passage au travers.

### [Correction de Bug] - Rétablissement du saut
**Action :** Réparation du saut qui ne s'activait plus à cause de l'arborescence des updates.
**Détails :**
- J'ai déplacé `this.player.onGround = false;` depuis `Player.update()` vers la méthode parente `Game.update()`.
- En réinitialisant le reset **après** que la classe Player ait lu les entrées clavier, le joueur sait qu'il est toujours sur le sol grâce à la boucle précédente et peut enclencher son saut !

### [Amélioration Physique] - Collisions complètes (Murs & Plafonds)
**Action :** Refonte majeure de l'architecture des collisions pour empêcher de traverser les blocs par le bas (se cogner la tête) ou par les côtés.
**Détails :**
- **Déplacement de la responsabilité :** J'ai retiré tout le bloc de collision complexe de `Game.js` pour l'encapsuler proprement dans `Player.js`. Le joueur reçoit un tableau complet `platforms` et calcule lui-même ses impacts. C'est plus en accord avec les principes OOD (Object-Oriented Design).
- **Séparation des axes :** (Essentiel dans un jeu de plateforme) Le mouvement se fait maintenant en deux temps distincts :
  1. Le joueur bouge sur l'axe X puis vérifie et résout les collisions X (Murs).
  2. Puis il bouge sur l'axe Y et résout les collisions Y (Sol et Plafond).
- Cela permet désormais de **se cogner la tête** (`vy < 0`) contre le bloc et de redescendre immédiatement.

### [Nouveau Système Visuel] - Stickman Procédural (Inverse/Forward Kinematics basique)
**Action :** Le vieux carré rouge a été supprimé au profit d'un véritable Stickman Bleu entièrement articulé (Genoux, Coudes, Torse, Cou).
**Détails :**
- **Création de `StickmanAnimator.js` :** J'ai extrait la logique de rendu hors de `Player.js` via un design pattern "Component". L'animateur prend l'état du joueur et calcule les angles de ses membres.
- La logique mathématique de **Cinématique directe (Forward Kinematics)** est utilisée :
  - **Idle :** Légère respiration calculée par des ondes sinusoïdales (`Math.sin()`).
  - **Course :** Un véritable cycle de marche avec déphasage (`Math.PI`) pour que les bras soient toujours opposés aux jambes, avec un point de rupture aux genoux et coudes.
  - **Saut/Chute :** Des "keyframes" statiques en angles radians en fonction de la direction de la chute `vy` calculée par la physique de notre `Game.js`.
- **Remplacement de Hitbox :** Le joueur fait maintenant `60` de haut et `30` de large pour un style anatomique plus fin que notre brique précédente.

### [Amélioration Visuelle] - Réalisme des Articulations (Ondes lissées)
**Action :** Refonte mathématique des coudes et des genoux pour un réalisme accru et une disparation totale de la sensation de saccade.
**Détails :**
- L'utilisation basique de conditions strictes (`if` ou `Math.abs()`) sur les angles d'articulation créait un effet robotique brutal.
- Pour remplacer ça, j'ai introduit la combinaison continue de `Math.sin()` et `Math.cos()` qui créent une onde `(-Math.cos(cycle) - 1)`.
- Grâce à cela, **le genou du mollet** se plie avec douceur au maximum dans les phases aériennes et redevient parfaitement **droit** (0 radiant) précisément à l'instant où la cuisse traverse l'axe vertical pour heurter le sol ! 
- Les membres au Repos (Idle) tremblent subtilement au lieu d'être cloués sur place, et le saut reproduit la pose d'élan iconique d'un athlète en pleine extension.

### [Système de Particules] - Nuages de Terre et Agrandissement
**Action :** Ajout d'une trace d'impact avec le sol quand le joueur court et redimensionnement du joueur pour être plus lisible.
**Détails :**
- J'ai augmenté la `Hitbox` à `40x80`, ainsi que les lignes (`lineWidth=6`), la longueur des membres et la force de saut qui en découle proportionnellement.
- J'ai créé un tout nouveau fichier **`src/Particle.js`** représentant des débris marrons ronds (`rgba(139, 69, 19, X)`).
- La classe `Game` gère maintenant l'apparition (Spawn) d'une particule si et seulement si (`onGround && vx > 0.1` : Il court sur le sol).
- *Gestion Mémoire (Garbage Collection)* : Les particules ont une propriété de vie (`life`). Lorsqu'elle tombe à `0`, la particule devient complètement transparente pour le Canvas, puis elle est auto-supprimée de la mémoire (via la fonction native `filter()`).

### [Mécanique de Jeu] - Le Double Saut
**Action :** Le joueur peut désormais sauter une seconde fois en l'air, mais avec une impulsion plus faible.
**Détails :**
- Ajout d'une propriété interne `this.jumpsLeft` limitée à `2`. Elle se réinitialise instantanément à `2` lors d'une collision "Y descendante" (atterrissage) avec une Plateforme.
- Distinction dynamique de la vélocité : Lors de l'appel du saut, on vérifie si `jumpsLeft === 2` (`vy = jumpForce`) ou `jumpsLeft === 1` (`vy = jumpForce * 0.75`). Le deuxième saut perd arbitrairement 25% de hauteur.
- **Lutte contre le Spam :** Implémentation d'un "Lock Logiciel" (`this.jumpPressed`). Cela force d'avoir relâché la flèche du haut (`ArrowUp` absente de `keys`) avant de pouvoir consommer le prochain saut. Sans ça, le jeu aurait consommé les 2 sauts en l'espace de 2 millisecondes si on gardait le doigt sur la touche.

### [Nouvelle Compétence] - Le Dash Météore (Esquive / Rush Rapide)
**Action :** Le joueur peut utiliser les touches `E` (Dash Droit) et `A` (Dash Gauche) pour effectuer une accélération phénoménale en l'air ou au sol.
**Détails :**
- **Physique** : Pendant les 12 *frames* du Dash, le joueur ignore la loi de la gravité (`vy = 0`) et fige sa vélocité X à une valeur extrême (`dashSpeed = 22`).
- **Effets Graphiques (Rémanence)** : Pendant son élan, le personnage dépose des "clones" ou "fantômes" (`this.ghosts.push`) derrière lui toutes les 2 frames. Ces clones s'évaporent progressivement (couleur `#5dade2` cyan clair et opacité diminuée via `alphaOverride`), donnant un pur style *Anime* ou *Ninja*.
- **Postures (Naruto Run)** : Si le joueur est sous l'état `isDashing`, le moteur d'animation (`StickmanAnimator.js`) outrepasse les autres poses pour forcer une Posture Aérodynamique extrême. Le dos est penché vers le sol horizontalement (`torsoLean = 1.2`), les bras sont tendus à ras du dos (`arm_arm = -1.5`), et la jambe avant se replie vers le thorax tandis que la jambe arrière s'aligne horizontalement dans les airs.
