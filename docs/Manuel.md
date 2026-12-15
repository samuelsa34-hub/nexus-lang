# Premier programme
Dans Studio, ouvre vitesse.nx. Les trois premières affectations nomment les deux données et le résultat. La dernière instruction écrit dans la console. Tu peux reprendre ce programme tel quel dans un fichier texte UTF-8 portant l’extension .nx.

~~~text
distance = 100 km
duree = 2 h
vitesse = distance / duree
print("Vitesse moyenne", vitesse)
~~~

## Lire et modifier le résultat
**distance** contient un nombre suivi du symbole km. La valeur de **duree** porte l’unité h. La division construit une vitesse en km/h. Avec 100 et 2, la console affiche « Vitesse moyenne 50 km/h ».

Remplace 2 h par 0 h. La ligne 3 signale une division par zéro. Corrige avec 4 h et relance. Le résultat devient 25 km/h. Ce test montre la différence entre un programme syntaxiquement valide et un calcul possible.

## Les commandes de Studio
**Ouvrir .nx** charge le texte d’un fichier choisi sur l’ordinateur. **Vérifier** contrôle la syntaxe, les noms et le nombre d’arguments sans lancer le calcul. **Exécuter** lance le programme depuis le début et remplace la sortie précédente.

**Enregistrer .nx** télécharge programme.nx. Renomme cette copie pour la retrouver. Le raccourci Cmd + Entrée sur Mac ou Ctrl + Entrée ailleurs exécute le code depuis l’éditeur. Les modifications restent en mémoire jusqu’à la fermeture.

# Un programme, trois systèmes
Le fichier .nx reste identique. Node.js exécute le moteur adapté au système et au processeur. Il traduit les demandes de fichiers vers le système local. Chaque machine a ses propres chemins, fichiers et autorisations. Aucun transfert automatique ne relie les ordinateurs.

## Ouvrir le bon dossier
**macOS** — Dans Terminal, saisis cd suivi d’une espace, glisse le dossier décompressé dans la fenêtre et valide. Sur Mac Apple Silicon, une installation native de Node donne généralement arm64.

**Windows** — Ouvre le dossier décompressé dans l’Explorateur et lance PowerShell dans ce dossier. Si le chemin contient des espaces, utilise des guillemets, par exemple cd "C:\Mes projets\NEXUS".

**Linux** — Ouvre un terminal dans le dossier contenant nx.js. Respecte les majuscules des noms. Si node est introuvable, installe Node.js 24 et rouvre le terminal. Cette étape vaut pour les trois systèmes.

~~~sh
node --version
node nx.js run examples/systeme.nx
node nx.js run examples/vitesse.nx
~~~

## Vérifier l’environnement
**os()** renvoie macOS, Windows ou Linux sur les plateformes visées. **arch()** indique l’architecture du processus Node, par exemple x64 ou arm64. Ces deux fonctions ne prennent aucun argument.

Dans Studio, elles renvoient Web et navigateur. Le navigateur limite l’accès au système. Une page locale peut ouvrir un fichier choisi et télécharger une copie. Les fonctions de dossier passent par le terminal.

# Syntaxe et logique
Un nom commence par une lettre latine ASCII ou un trait de soulignement. Les chiffres sont ensuite admis. La casse compte. Les mots du langage et les symboles d’unités sont réservés. Les commentaires commencent par //.

~~~text
fn somme(n) {
  let total = 0
  while n > 0 {
    total = total + n
    n = n - 1
  }
  return total
}
if somme(4) == 10 { print("OK") } else { print("Erreur") }
~~~

## Suivre l’exécution
**fn** définit une fonction au niveau du fichier. Le paramètre n reçoit ici 4. **let** crée un nom neuf. Le signe = crée une variable si elle manque ou modifie une variable visible. Les paramètres et variables d’une fonction lui sont propres. Passe les données globales en arguments.

**while** répète le bloc tant que le test vaut true. Le total passe par 4, 7, 9 puis 10. **return** transmet le résultat à l’appelant. Chaque chemin exécuté dans une fonction doit renvoyer une valeur. **if** choisit un bloc selon un booléen. **else** est facultatif.

## Ordre des opérations
Des plus prioritaires aux moins prioritaires, on trouve les opérateurs unaires - et !, puis * / %, puis + et -, puis < <= > >=, ensuite == et !=, enfin && puis ||. Utilise des parenthèses pour modifier cet ordre. && et || évitent le second calcul quand le résultat est déjà connu.

Sépare deux instructions simples par un saut de ligne ou un point-virgule. Les textes utilisent les guillemets doubles et les échappements JSON. Les nombres emploient le point décimal. Les deux booléens sont true et false.

# Calculs et paramètres
Les arguments sont positionnels. Le nombre d’arguments est fixe sauf pour print. Les nombres sont représentés en virgule flottante double précision. Une opération qui donne une valeur non finie interrompt le programme.

## Affichage et contrôles
**print(a, b, …)** affiche zéro ou plusieurs valeurs séparées par une espace, puis passe à la ligne. Renvoie true. Le signe + concatène deux textes. Pour mélanger du texte et un nombre, utilise deux arguments de print.

**assert(test)** exige un booléen vrai. Si le test échoue, l’exécution s’arrête à cette ligne. Exemple utilisable dans un programme de contrôle.

~~~text
assert(abs(-3) == 3)
assert(round(sqrt(2), 3) == 1.414)
print(min(4, 9), max(4, 9))
~~~

## Bibliothèque mathématique
**abs(x)** renvoie la valeur absolue de x et conserve son unité. **min(a, b)** et **max(a, b)** choisissent le plus petit ou le plus grand de deux nombres de même unité.

**round(x, d)** arrondit x en conservant son unité. d indique le nombre de décimales, entier de 0 à 12. Les zéros finaux peuvent disparaître. Les fractions binaires peuvent produire des écarts d’arrondi.

**sqrt(x)** prend une valeur positive ou nulle. **log(x)** calcule le logarithme naturel d’une valeur strictement positive. **exp(x)** calcule e puissance x. **pow(x, y)** élève la base x à l’exposant y. Ces quatre fonctions exigent des nombres sans unité et un résultat réel fini.

# Unités et devises
Les suffixes de nombres disponibles sont km, h, EUR, USD et GBP. Les contrôles ont lieu pendant l’exécution. Addition, soustraction, reste et comparaisons entre nombres exigent des unités identiques. Un nombre sans unité peut servir de multiplicateur ou de diviseur.

## Convertir une position
~~~text
cash = 100 EUR
position = 200 USD
taux = 0.92
total = cash + fx(position, taux, "EUR")
print(total)
~~~

**fx(montant, taux, cible)** reçoit un montant muni d’une devise, un taux positif sans unité et le code cible entre guillemets. Le taux indique combien d’unités cibles vaut une unité source. Ici, 200 × 0,92 donne 184 EUR. Avec le cash, le résultat atteint 284 EUR.

Le taux est fourni par le programme. Aucune cotation externe n’est récupérée. Additionner directement 100 EUR et 200 USD déclenche une erreur. La division de deux nombres de même unité annule leur unité. Le seul quotient composé disponible est km divisé par h.

## Lire l’exemple call.nx
**resultat(spot, strike, prime)** est une fonction définie dans cet exemple. spot représente le prix final, strike le prix d’exercice et prime le coût initial par unité. Les trois arguments sont en EUR. La boucle balaie des scénarios fictifs de 90 à 120 EUR avec un pas de 5 EUR.

Pour un strike de 100 EUR et une prime de 5 EUR, le résultat à échéance vaut −5 EUR à 90 EUR, zéro à 105 EUR et 15 EUR à 120 EUR. Le modèle ignore frais, fiscalité et financement. Il ne calcule pas la valeur de marché avant échéance.

# Fichiers et autorisations
Depuis la racine du projet, crée un dossier vide pour la sortie. La même commande fonctionne dans Terminal, PowerShell ou un shell Linux. Les options accordent deux accès distincts, valables pour cette exécution.

~~~sh
mkdir sortie
node nx.js run examples/fichiers.nx --read sample --write sortie
~~~

## De la source au rapport
**list()** renvoie les noms des fichiers ordinaires .txt du dossier de lecture, triés et séparés par des sauts de ligne. Un fichier listé peut être refusé à la lecture si son nom, son type ou sa taille ne respecte pas les restrictions.

**read(nom)** lit un fichier texte UTF-8 dans le dossier de lecture. **write(nom, texte)** crée un fichier dans le dossier de sortie et renvoie true. Le second argument doit être du texte. Un fichier existant reste intact.

~~~text
print(list())
texte = read("entree.txt")
write("rapport.txt", os() + " / " + arch() + "\n" + texte)
~~~

## Règles à respecter
Nom de base de 1 à 120 caractères ASCII avant .txt, avec lettres, chiffres, tirets, points ou traits de soulignement. Le premier caractère ne peut pas être un point. Évite les noms réservés de Windows. Aucun sous-dossier ni chemin absolu dans le nom. Taille maximale de 1 000 000 octets par fichier.

En cas d’erreur EEXIST, utilise un nouveau dossier de sortie. Si le dossier est refusé, contrôle les options et les droits locaux. Pour les essais, utilise un dossier dédié, sans données sensibles ni modification simultanée par un autre programme.

# Commandes et limites
**node nx.js --help** rappelle les commandes. Dans les exemples ci-dessous, fichier.nx désigne un programme existant et app.cjs un nouveau fichier de destination.

~~~sh
node nx.js check fichier.nx
node nx.js run fichier.nx --steps 200000
node nx.js build fichier.nx app.cjs
node app.cjs
~~~

## Choisir une commande
**check** vérifie le programme sans l’exécuter. **run** compile en instructions internes puis les interprète. **build** enregistre les instructions et le moteur dans un fichier .cjs transportable avec Node. Le fichier produit n’accepte pas les options de dossier. Utilise run pour les programmes qui manipulent des fichiers.

**--read dossier** autorise la liste et la lecture. **--write dossier** autorise la création exclusive. Chaque dossier doit exister. Ces options sont absentes par défaut. **--steps entier** fixe un budget de 1 à 10 000 000 étapes. La valeur initiale est 100 000. Une instruction ou une expression évaluée consomme une étape.

## Étendue des interactions
Le moteur limite la profondeur à 128 appels utilisateur et la sortie à 100 000 unités de texte, sauts de ligne inclus. Un budget d’étapes ne fixe pas de limite de temps ou de mémoire. Exécute uniquement du code de confiance.

Le terminal dispose de l’identification du système et des fichiers texte autorisés. Les fenêtres d’autres applications, le presse-papiers système, les processus, le réseau, les ports USB, le Bluetooth, la caméra et le GPU demandent des interfaces supplémentaires. Chaque intégration devra gérer les pilotes, les droits et les refus propres à la plateforme.
