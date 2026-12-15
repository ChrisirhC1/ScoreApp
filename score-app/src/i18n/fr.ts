/** Tous les textes affichés sont ici. */

const plural = (n: number, word: string) => (Math.abs(n) > 1 ? `${word}s` : word)

export const fr = {
  appName: 'Score App',
  easterEgg: 'Créé par Chris 😏',

  units: {
    points: (n: number) => plural(n, 'point'),
    wins: (n: number) => plural(n, 'victoire'),
  },

  common: {
    back: 'Retour',
    cancel: 'Annuler',
    close: 'Fermer',
    comingSoon: 'Bientôt',
  },

  home: {
    title: 'À quoi on joue ?',
    subtitle: 'Choisis un jeu, ajoute les joueurs, et c’est parti.',
    currentGame: 'Partie en cours',
    finishedGame: 'Partie terminée',
    resume: 'Reprendre',
    seeResult: 'Voir le résultat',
    drop: 'Abandonner',
    dropTitle: 'Abandonner la partie ?',
    dropText: 'Les scores de cette partie seront effacés.',
  },

  game: {
    howTo: 'Comment ça marche',
    play: 'Jouer',
  },

  setup: {
    title: 'Qui joue ?',
    playerName: 'Nom du joueur',
    add: 'Ajouter',
    recent: 'Derniers joueurs',
    full: (max: number) => `${max} joueurs maximum`,
    players: 'Joueurs',
    removePlayer: (name: string) => `Retirer ${name}`,
    teamMode: 'Jouer en équipes',
    teams: 'Équipes',
    teamCount: 'Nombre d’équipes',
    lessTeams: 'Une équipe de moins',
    moreTeams: 'Une équipe de plus',
    teamName: (n: number) => `Équipe ${n}`,
    teamNameLabel: (n: number) => `Nom de l’équipe ${n}`,
    teamOf: (name: string) => `Équipe de ${name}`,
    shuffle: 'Mélanger les équipes',
    options: 'Réglages',
    start: 'C’est parti !',
    replaceTitle: 'Remplacer la partie ?',
    replaceText: 'Une autre partie est en cours. Ses scores seront effacés.',
    replaceConfirm: 'Commencer la nouvelle',
    errors: {
      tooFewPlayers: (min: number) => `Il faut au moins ${min} ${plural(min, 'joueur')}.`,
      emptyName: 'Un joueur n’a pas de nom.',
      duplicateName: 'Deux joueurs portent le même nom.',
      emptyTeam: 'Chaque équipe doit avoir au moins un joueur.',
    },
  },

  play: {
    goal: (n: number, unit: string) => `Objectif : ${n} ${unit}`,
    endsAt: (n: number, unit: string) => `Fin à ${n} ${unit}`,
    limitReached: 'Seuil atteint ! Voir le résultat',
    addPoints: 'Points',
    screenAwake: 'Écran maintenu allumé',
    enterRound: (n: number) => `Saisir la manche ${n}`,
    tapToFix: 'Touche un score pour le corriger.',
    undoRound: (n: number) => `Annuler : manche ${n}`,
    undoFinal: 'Annuler le décompte final',
    lowestWins: 'Le plus bas gagne',
    leader: 'En tête',
    add: (name: string, delta: number) => `${name} : ${delta > 0 ? 'ajouter' : 'retirer'} ${Math.abs(delta)}`,
    openKeypad: (name: string, total: number, unit: string) =>
      `${name} : ${total} ${unit}. Saisir un montant`,
    teamTotal: 'Total',
    undo: 'Annuler',
    undoLast: (name: string, delta: number) => `Annuler : ${name} ${delta > 0 ? '+' : '−'}${Math.abs(delta)}`,
    finish: 'Terminer',
    finishTitle: 'Terminer la partie ?',
    finishText: 'Le classement final sera affiché.',
    goalReached: 'Objectif atteint ! Voir le résultat',
    notSaved:
      'Sauvegarde impossible sur ce téléphone : la partie sera perdue si tu fermes la page.',
  },

  keypad: {
    amount: 'Montant',
    erase: 'Effacer le dernier chiffre',
    sign: 'Changer le signe',
    add: 'Ajouter',
    remove: 'Retirer',
    setTotal: 'Fixer le total',
  },

  round: {
    title: 'Fin de manche',
    winner: 'Qui a gagné la manche ?',
    closer: 'Qui a retourné toutes ses cartes en premier ?',
    emptiedRack: 'Qui a posé toutes ses lettres ?',
    nobody: 'Personne',
    tilesLeft: 'Valeur des lettres restant à chacun :',
    tilesOf: (name: string) => `Lettres restantes de ${name}`,
    pointsFor: (name: string) => `Points de ${name}`,
    negativeFor: (name: string) => `Score négatif pour ${name}`,
    doubled: (n: number) => `Doublé : ${n}`,
    typeTotal: 'Saisir le total',
    countCards: 'Compter les cartes',
    removeCard: (n: number) => `Retirer la dernière carte (${n})`,
    validate: 'Valider la manche',
    validateAndFinish: 'Compter et terminer',
    skip: 'Terminer sans décompte',
  },

  update: {
    available: 'Nouvelle version disponible.',
    apply: 'Mettre à jour',
  },

  settings: {
    title: 'Réglages',
    screen: 'Écran',
    keepAwake: 'Garder l’écran allumé pendant une partie',
    unavailable: 'Non disponible sur ce navigateur',
    appearance: 'Apparence',
    theme: 'Thème de l’application',
    storage: 'Stockage',
    clearCache: 'Vider le cache',
    clearCacheHelp:
      'Retélécharge la dernière version de l’app. La partie et les joueurs sont gardés.',
    reloading: 'Rechargement…',
    offline: 'Serveur injoignable : le cache est gardé. Réessaie avec du réseau.',
    erase: 'Effacer mes données',
    eraseHelp: 'Supprime la partie en cours, les derniers joueurs et les réglages.',
    eraseTitle: 'Effacer mes données ?',
    erased: 'Données effacées.',
    install: 'Installer l’application',
    installIos: 'iPhone, iPad : bouton Partager, puis « Sur l’écran d’accueil ».',
    installAndroid: 'Android : menu ⋮ du navigateur, puis « Installer l’application ».',
  },

  summary: {
    winner: (name: string) => `${name} gagne !`,
    tie: (names: string) => `Égalité : ${names}`,
    ranking: 'Classement',
    rematch: 'Revanche',
    newGame: 'Nouveau jeu',
    fix: 'Corriger les scores',
  },

  theme: {
    toLight: 'Passer en thème clair',
    toDark: 'Passer en thème sombre',
  },

  games: {
    noLimitHelp: '0 = sans limite',
    scrabble: {
      tagline: 'Les points de chaque mot, et le décompte des lettres à la fin.',
      bonus: 'Scrabble ! +50',
      finalTitle: 'Lettres restantes',
      link: 'Règles Mattel (PDF en anglais)',
      rules: [
        'Après chaque coup, touche « + Points » et saisis le total du coup.',
        'Poser ses 7 lettres d’un coup rapporte 50 points de plus.',
        'À la fin, chacun retire la valeur de ses lettres restantes ; celui qui a tout posé ajoute celles des autres.',
        'Lettres en français : 1 pt A E I L N O R S T U · 2 pts D G M · 3 pts B C P · 4 pts F H V · 8 pts J Q · 10 pts K W X Y Z · joker 0.',
        'Le plus haut score gagne.',
      ],
    },
    domino: {
      tagline: 'Manche après manche, jusqu’au score choisi.',
      goal: 'Score à atteindre',
      link: 'Règles de l’éditeur Schmidt (PDF, français p. 9)',
      rules: [
        'En général : 7 dominos chacun à deux, 5 à trois ou quatre.',
        'Le gagnant d’une manche marque les points des dominos restés chez les autres.',
        'Si plus personne ne peut jouer, le plus petit total restant l’emporte en général.',
        'Les variantes sont nombreuses : mettez-vous d’accord avant de commencer.',
      ],
    },
    uno: {
      tagline: 'Le gagnant de la manche marque les cartes des autres.',
      goal: 'Score à atteindre',
      plusTwo: '+2',
      actionCard: 'Inv. / Passe',
      wildCard: 'Joker',
      link: 'Règles Mattel (PDF, français p. 2)',
      rules: [
        'Le premier sans cartes gagne la manche et marque les cartes restées chez les autres.',
        'Cartes chiffres : leur valeur. +2, Inversion, Passer : 20 points. Jokers : 50 points.',
        'Le premier à 500 points gagne la partie.',
      ],
    },
    skyjo: {
      tagline: 'Le plus petit score gagne. Le doublement est calculé pour toi.',
      goal: 'La partie s’arrête à',
      link: 'Page du jeu chez l’éditeur Magilano',
      rules: [
        'Après chaque manche, saisis le total des cartes de chaque joueur.',
        'Si celui qui a tout retourné en premier n’a pas strictement le plus petit score, ses points de la manche sont doublés (s’ils sont positifs).',
        'La partie s’arrête dès qu’un joueur atteint 100 points.',
        'Le plus petit score gagne.',
      ],
    },
    freePoints: {
      name: 'Points libres',
      tagline: 'Un compteur pour n’importe quel jeu : points ou parties gagnées.',
      counter: 'On compte',
      counterPoints: 'Des points',
      counterWins: 'Des parties gagnées',
      goal: 'Score à atteindre',
      winsGoal: 'Victoires pour gagner',
      ranking: 'Le gagnant est',
      highest: 'Le plus haut',
      lowest: 'Le plus bas',
      allowNegative: 'Autoriser les scores négatifs',
      rules: [
        'Ajoute les points de chacun au fil de la partie.',
        'Touche un score pour saisir un montant précis.',
        'En équipes, le total de l’équipe additionne les scores de ses joueurs.',
        'La partie se termine quand l’objectif est atteint, ou quand tu appuies sur «\u00a0Terminer\u00a0».',
      ],
    },
  },
}
