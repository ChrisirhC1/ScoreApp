# Thème et styles

## Sombre et clair

Le thème est l'attribut `data-theme` sur `<html>`, sombre par défaut. Un script dans `index.html` l'applique avant le premier rendu pour éviter un flash. Le bouton ☀️ / 🌙 de la barre du haut le change (`ui/theme.ts`).

## Variables (`styles/tokens.css`)

| Variable | Usage |
|---|---|
| `--c-bg`, `--c-surface` | Fond de page, fond des panneaux |
| `--c-text`, `--c-text-muted` | Texte principal et secondaire |
| `--c-accent`, `--c-accent-2` | Violet et cyan |
| `--c-border`, `--c-glow` | Bordures et halos |
| `--space-2`, `--space-4`, `--space-6` | Espacements |
| `--radius` | Arrondi des cartes |
| `--tap` | Taille minimale d'une zone tactile (3 rem) |

Les jeux, joueurs et équipes ont une **teinte** (`--hue`), dont les styles dérivent bordure, fond et halo (`ui/hue.ts`).

## Organisation

- `styles/base.css` : ce qui sert à plusieurs écrans (boutons, champs, dialogues, interrupteurs, puces)
- un fichier CSS à côté de chaque écran ou composant

Dans `main.tsx`, les styles communs sont importés **avant** `App`, pour que les écrans puissent les surcharger.

## Accessibilité

- Zones tactiles d'au moins 48 px
- La sélection ne repose jamais sur la seule couleur (coche, épaisseur, couronne)
- Dialogues natifs `<dialog>` : focus piégé, Échap
- `prefers-reduced-motion` : pas d'animations ni de confettis sur le podium. L'easter egg, déclenché exprès, garde les siens.

## Easter egg

Sur l'accueil, toucher le titre « Score App » affiche « Créé par Chris 😏 » avec des confettis (`ui/Brand.tsx`). Toucher de nouveau les arrête.
