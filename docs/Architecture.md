# Du fichier .nx au système

~~~mermaid
flowchart TD
  A["Source UTF-8"] --> B["Analyse lexicale"]
  B --> C["Analyse et résolution des noms"]
  C --> D["Instructions structurées"]
  D --> E["Interpréteur"]
  E --> F["Studio dans le navigateur"]
  E --> G["Hôte Node.js"]
  G --> H["macOS"]
  G --> I["Windows"]
  G --> J["Linux"]
~~~

## Contrat du moteur

**compile(source)** reçoit le texte complet et produit un objet JSON avec main (instructions) et functions (paires nom, définition). Une définition contient params et code. Les instructions store, drop, if, while et return font référence à des expressions literal, load, unary, binary ou call. Le jeton t conserve la ligne et la colonne. Ce format interne peut changer entre versions.

**execute(program, host, limit)** exécute uniquement un programme produit par compile. host fournit des fonctions synchrones print(texte), os(), arch(), list(), read(nom) et write(nom, texte). Seul print a un repli vers la console. limit vaut 100000 par défaut. La valeur de retour est le nombre d’étapes. Les erreurs lèvent Error. Chaque appel utilisateur reçoit son propre tableau de variables. Un bloc peut modifier les variables de son parent. Ses nouveaux noms restent locaux.

~~~js
const {compile, execute} = require("./src/core");
const program = compile('print(os(), 6 * 7)');
execute(program, {os: () => "Démo", print: console.log});
~~~

## Étendre les interactions

Pour ajouter une opération, définir son nombre d’arguments dans arities, sa validation dans call et une implémentation dans chaque hôte concerné. Prévoir une erreur explicite si une capacité manque, puis tester les cas autorisé, refusé et indisponible. Régénérer Studio. Exemple d’évolution possible pour la caméra : demander le consentement, choisir le périphérique, capturer une image, libérer la ressource. Cette opération nécessiterait aussi un modèle asynchrone.

Les fichiers sont destinés à un dossier de confiance sans modification concurrente. La vérification avant lecture ne protège pas contre un remplacement entre contrôle et ouverture. Le compteur d’étapes ne borne ni la mémoire totale ni la durée des entrées-sorties. Le moteur ne constitue pas un bac à sable pour du code tiers.

## Feuille de route proposée

1. Stabiliser les diagnostics et le format du langage avec des tests de conformité.
2. Ajouter tableaux, modules et types statiques facultatifs. Définir les règles de compatibilité.
3. Étendre les hôtes aux opérations asynchrones et aux capacités par périphérique.
4. Comparer un moteur Rust et une cible WebAssembly sur les mêmes programmes. Mesurer temps, mémoire et cohérence des résultats avant de choisir une chaîne native.
5. Évaluer ensuite les bibliothèques spécialisées en calcul, finance, graphisme et IA avec des tests propres à chaque domaine.
