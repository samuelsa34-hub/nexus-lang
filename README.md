# NEXUS | 0.2.0

Un langage expérimental pour écrire des programmes courts et les exécuter dans un navigateur ou depuis un terminal. Le moteur vérifie les noms et le nombre d’arguments avant le démarrage, puis les types et les unités pendant le calcul.

**[Manuel illustré](docs/NEXUS.pdf)** · [Référence en français](docs/Manuel.md) · [Exemples](examples) · [Architecture](docs/Architecture.md)

**[Présentation PDF](docs/Presentation.pdf)** · [Diaporama interactif](docs/Presentation.html) · [Étude de faisabilité et jalons V1](docs/Vers-V1.md)

## Découvrir la version 0.2

Télécharge [l’archive](https://github.com/samuelsa34-hub/nexus-lang/archive/refs/heads/main.zip) puis décompresse-la. Ouvre docs/Presentation.html dans un navigateur. Les flèches changent de diapositive. Huit exercices sur douze sont modifiables. Utilise Rétablir pour revenir à la version initiale.

Le manuel détaille les 14 exemples et les paramètres des fonctions. Les nouvelles extensions couvrent gzip, SQLite temporaire, lecture HTTPS, JSON, graphiques et tests de périphériques. La cible Rust prend en charge les calculs numériques simples. La V1 reste un objectif de stabilité.

## Essayer en une minute

Télécharge le projet via **Code → Download ZIP**, décompresse-le et ouvre **Nexus-Studio.html** dans un navigateur récent. Choisis vitesse.nx et clique sur **Exécuter**. Remplace 100 par 150 puis relance. La console passe de 50 à 75 km/h. Le bouton **Enregistrer** télécharge une copie de ton code. Aucun serveur requis.

~~~text
distance = 100 km
duree = 2 h
print(distance / duree)
~~~

## Terminal sur Mac, Windows ou Linux

Installe [Node.js](https://nodejs.org/) 24 puis ouvre le dossier décompressé dans Terminal, PowerShell ou un shell Linux. Exécute ces commandes une par une. Aucune dépendance npm à installer.

~~~sh
node --version
node nx.js check examples/vitesse.nx
node nx.js run examples/systeme.nx
node nx.js run examples/call.nx
mkdir sortie
node nx.js run examples/fichiers.nx --read sample --write sortie
node nx.js build examples/factorielle.nx sortie/fact.cjs
node sortie/fact.cjs
npm test
~~~

Le rapport apparaît dans sortie/rapport.txt. La dernière démonstration affiche 720. Pour recommencer avec des fichiers, prends un dossier de sortie neuf. Les créations refusent l’écrasement.

## Développer

- **src/core.js** contient le compilateur vers une représentation intermédiaire et son interpréteur.
- **nx.js** fournit les commandes et les accès locaux. Seuls les programmes de confiance doivent recevoir un accès aux fichiers.
- **src/template.html** définit l’interface. Après modification du moteur, du modèle ou des exemples, lance **node src/studio.js** pour régénérer Studio et le diaporama.
- **vscode/** contient une grammaire de coloration locale. Lance **code --extensionDevelopmentPath=./vscode .** depuis la racine avec la commande code installée. Ouvre un fichier .nx dans la fenêtre de développement.
- **docs/render.py** régénère le manuel PDF depuis la racine avec Python 3, ReportLab et les polices DejaVu Sans et Mono. Le script **docs/print_slides.py** produit le diaporama PDF avec les mêmes dépendances et Node.js. La variable NX_FONTS indique le dossier des polices.
- **.github/workflows/test.yml** définit la matrice de tests pour les trois systèmes.

## Limites de cette édition

Prototype à typage dynamique. Le format .cjs embarque un moteur JavaScript et exige Node. La génération Rust et le test WebGPU sont expérimentaux. La régression est un exemple pédagogique. Le contrôle général des applications, la 3D et les modèles d’IA intégrés restent à développer. Les exemples financiers utilisent des chiffres fictifs et des nombres flottants. Aucun ordre de marché ni flux de cours réel.
