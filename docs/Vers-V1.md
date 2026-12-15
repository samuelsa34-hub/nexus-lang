# NEXUS, de la version 0.2 à la V1

**Verdict de faisabilité.** Le même programme de calcul peut fonctionner sur trois systèmes avec un moteur commun. Une interface identique pour tout le matériel reste hors de portée sans pilotes, autorisations et adaptations. Pour la V1, la proposition est de garantir les résultats du cœur du langage et de rendre les capacités optionnelles détectables et testables.

## Pour qui et pour quoi faire ?

| Situation | Avantage à vérifier | Limite actuelle |
|---|---|---|
| Un étudiant partage un exercice sur les options | Les hypothèses, les devises et le résultat sont visibles dans quelques lignes. Studio ouvre le fichier hors ligne. | Les calculs flottants conviennent aux démonstrations. Une comptabilité exige des règles d’arrondi et des décimales adaptées. |
| Une équipe exploite le même rapport sur trois systèmes | Les dossiers d’entrée et de sortie changent sans modifier le programme. Une création exclusive préserve le rapport précédent. | Seuls les formats décrits dans le manuel sont acceptés. La base SQLite est temporaire. |
| Un enseignant explique une régression | Les mises à jour de la pente et de la constante sont écrites en .nx. L’élève peut changer le pas et examiner la convergence. | Les trois points artificiels ne permettent pas d’évaluer la généralisation. |
| Un développeur expérimente un calcul compilé | Le même exemple permet de comparer le résultat interprété et celui d’un binaire Rust. | Un seul programme de conformité natif est testé. Aucun gain de vitesse démontré. |

### Exemple pour Northstar

Un analyste fixe une prime et un prix d’exercice en EUR, puis évalue différents prix à échéance avec [call.nx](../examples/call.nx). Il peut modifier le scénario et le transmettre avec le fichier source. [change.nx](../examples/change.nx) illustre la conversion explicite d’une seconde devise. Une intégration future à Northstar devrait figer la source, la date et le sens des taux, journaliser les hypothèses, contrôler les arrondis et comparer les résultats à un calcul indépendant. Le dépôt ne se connecte à aucun courtier.

## Capacités par environnement

| Opération | Studio | Terminal Node 24 | Export .cjs | Rust expérimental |
|---|---|---|---|---|
| Arithmétique numérique simple | Oui | Oui | Oui | Oui, sous-ensemble |
| Fonctions, unités, récursion | Oui | Oui | Oui | Non |
| Nom du système | Web | Système hôte | Système hôte | Non |
| Texte et gzip | Import du code uniquement | Dossiers autorisés | Non | Non |
| SQLite et HTTPS | Non | Mémoire et une réponse | Non | Non |
| Jauges et événements locaux | Oui | Non | Non | Non |
| Tests matériels | Selon navigateur et accord | Non | Non | Non |

## Jalons proposés et conditions de passage

Les numéros suivants décrivent un plan de livraison. Les prototypes intégrés en 0.2 servent à vérifier les choix techniques. Ils ne constituent pas des versions stables distinctes.

| Jalon | Disponible en 0.2 | Travail restant et preuve attendue |
|---|---|---|
| 0.2 • Fichiers | Texte, liste, gzip mono-fichier, création exclusive | Étendre les tests aux liens, fichiers corrompus et différences de casse. Vérifier la récupération après échec sur les trois systèmes. |
| 0.3 • Applications | Touche et pointeur dans une zone Studio | Définir les événements, les fenêtres et la fermeture. Tester le changement de focus et l’annulation sans capturer de saisie extérieure. |
| 0.4 • Données | GET HTTPS explicite, JSON et SQLite en mémoire | Ajouter la persistance facultative, les transactions et les migrations. Tester coupure réseau, reprise, doublons et restauration. |
| 0.5 • Périphériques | Demande puis fermeture de flux, état Bluetooth et compteur USB | Définir une API asynchrone par capacité. Tester chaque appareil pris en charge avec accord, refus, révocation et débranchement. |
| 0.6 • Natif | Émission Rust numérique et comparaison sur un calcul | Étendre aux fonctions et aux unités. Faire passer le même corpus de résultats et erreurs au binaire et à l’interpréteur. |
| 0.7 • GPU | Test WebGPU sur les carrés de quatre entiers | Ajouter des tableaux, un calcul CPU de secours et la comparaison des résultats. Mesurer aussi le transfert mémoire et le temps de préparation. |
| 0.8 • Apprentissage | Régression linéaire en .nx | Ajouter des jeux d’entraînement et de validation distincts. Comparer à une référence simple, mesurer l’erreur et conserver les paramètres. |
| 0.9 • Graphisme | Jauges HTML, éditeur et console | Définir composants, navigation clavier et rendu 2D. Évaluer une scène 3D seulement après les tests d’accessibilité et de fluidité. |
| 1.0 • Stabilité | Tests automatisés et guide de démarrage | Publier la grammaire normative, les règles de compatibilité, les installateurs vérifiés, le guide de migration et une politique de maintenance. |

## Comment décider si une V1 est prête ?

1. **Portabilité.** Un même corpus doit produire les sorties attendues sur les trois systèmes. Chaque différence numérique tolérée doit être documentée. Enregistrer versions, processeurs et environnement.
2. **Compatibilité.** Rejouer les programmes 0.2, lister les comportements qui changent et fournir une migration testée avant de figer la syntaxe.
3. **Permissions.** Une capacité indisponible doit donner une erreur exploitable. Tester les refus et la fermeture des ressources. Le moteur actuel reste réservé au code de confiance.
4. **Performances.** Chronométrer séparément démarrage, compilation, calcul, transferts et mémoire. Comparer des entrées identiques sur la même machine, avec plusieurs répétitions et médiane. Ne revendiquer un gain qu’après mesure.
5. **Distribution.** Valider une installation depuis zéro sur des machines indépendantes. Publier les empreintes des fichiers, un retour à la version précédente et les limites connues. Choisir une licence avant d’annoncer des droits de redistribution.

## Reproduire les vérifications

Depuis la racine, avec Node 24, exécuter les commandes suivantes.

~~~sh
npm test
npm run studio
node nx.js run examples/regression.nx
node nx.js native examples/natif.nx demo.rs
rustc demo.rs -o demo
~~~

Le dernier appel exige Rust. Le test natif automatisé est actif quand NX_RUST vaut 1. Sur macOS ou Linux, utiliser NX_RUST=1 npm test. Dans PowerShell, exécuter $env:NX_RUST="1" puis npm test. Le test Chrome sous Linux utilise node tests/browser.js et nécessite google-chrome. Les tests réseau emploient des réponses simulées. Les capteurs et le GPU demandent un essai manuel sur chaque configuration. [Historique GitHub Actions](https://github.com/samuelsa34-hub/nexus-lang/actions).

## Références techniques

Les documentations décrivent les mécanismes disponibles. Les tests du dépôt établissent ce qui est effectivement intégré.

- [Node.js, fichiers](https://nodejs.org/api/fs.html), [compression](https://nodejs.org/api/zlib.html) et [SQLite](https://nodejs.org/api/sqlite.html) pour les trois services locaux.
- [MDN, Fetch](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch) pour le traitement des réponses HTTP.
- [MDN, getUserMedia](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia) pour les conditions de permission et les flux.
- [MDN, USB.getDevices](https://developer.mozilla.org/en-US/docs/Web/API/USB/getDevices) et [Web Bluetooth](https://developer.mozilla.org/en-US/docs/Web/API/Web_Bluetooth_API) pour distinguer autorisation, disponibilité et communication.
- [MDN, WebGPU](https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API) pour la compatibilité des navigateurs et le calcul sur GPU.
- [Rust, cibles prises en charge](https://doc.rust-lang.org/rustc/platform-support.html) et [génération de code](https://rustc-dev-guide.rust-lang.org/backend/codegen.html). NEXUS produit du Rust, puis rustc se charge de la compilation. Le projet n’intègre pas directement LLVM.
