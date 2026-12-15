# NEXUS | 0.1.0

Un langage expérimental pour écrire des programmes courts et les exécuter dans un navigateur ou depuis un terminal. Le moteur vérifie les noms et le nombre d’arguments avant le démarrage, puis les types et les unités pendant le calcul.

**[Manuel illustré](docs/NEXUS.pdf)** · [Référence en français](docs/Manuel.md) · [Exemples](examples) · [Architecture](docs/Architecture.md)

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
node --test tests/core.test.js
~~~

Le rapport apparaît dans sortie/rapport.txt. La dernière démonstration affiche 720. Pour recommencer avec des fichiers, prends un dossier de sortie neuf. Les créations refusent l’écrasement.

## Développer

- **src/core.js** contient le compilateur vers une représentation intermédiaire et son interpréteur.
- **nx.js** fournit les commandes et les accès locaux. Seuls les programmes de confiance doivent recevoir un accès aux fichiers.
- **src/template.html** définit l’interface. Après modification du moteur, du modèle ou des exemples, lance **node src/studio.js** pour régénérer le fichier autonome.
- **vscode/** contient une grammaire de coloration locale. Lance **code --extensionDevelopmentPath=./vscode .** depuis la racine avec la commande code installée. Ouvre un fichier .nx dans la fenêtre de développement.
- **docs/render.py** régénère le manuel PDF depuis la racine avec Python 3, ReportLab et les polices DejaVu Sans et Mono. Voir le chemin des polices dans le script.
- **.github/workflows/test.yml** définit la matrice de tests pour les trois systèmes.

## Limites de cette édition

Prototype à typage dynamique. Le format .cjs embarque un moteur JavaScript et exige Node. Pas de binaire natif, de compilation LLVM, de GPU, de contrôle général des applications, de moteur 3D ou d’IA intégrée. Les exemples financiers utilisent des chiffres fictifs et des nombres flottants. Aucun ordre de marché ni flux de cours réel.
