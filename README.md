# Pokemon Explorer (Expo React Native)

Application mobile Expo/React Native permettant d’explorer les Pokémon avec une interface en cartes, la recherche locale, la pagination et un mode en ligne via PokeAPI. Le projet est prêt pour Android, iOS et Web.

## Aperçu

- Cartes animées avec recto/verso et couleurs par type
- Recherche par nom/ID avec normalisation (accents, apostrophes)
- Pagination configurable
- Mode hors-ligne (JSON embarqué) ou en ligne (PokeAPI)
- Lecture du cri des Pokémon (audio) quand disponible

## Stack technique

- Expo ~54, React 19, React Native 0.81, TypeScript strict
- React Navigation (Stack)
- `expo-linear-gradient`, `expo-status-bar`, `expo-asset`, `expo-audio`

## Installation

```bash
npm install
```

## Démarrage

```bash
# Expo en mode interactif
npm start

# Android (build/launch)
npm run android

# iOS (build/launch)
npm run ios

# Web
npm run web
```

## Configuration des données

Le projet supporte deux modes de chargement des données :

- Hors‑ligne (par défaut configurable) via `assets/data/pokemon.json`
- En ligne via PokeAPI

Paramètres dans `src/data/config.ts` :

```ts
export const USE_LIVE_API = true; // false pour utiliser le JSON local
export const PAGE_SIZE_DEFAULT = 30; // taille de page par défaut
export const POKEAPI_BASE = "https://pokeapi.co/api/v2";
export const CRY_BASE =
  "https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest";
```

- Quand `USE_LIVE_API` est `false`, les données proviennent de `assets/data/pokemon.json`
- Quand `USE_LIVE_API` est `true`, les données sont récupérées depuis PokeAPI avec des libellés FR quand possibles

## Données locales

- Fichier: `assets/data/pokemon.json`
- Schéma minimal par entrée:

```json
{
  "id": 25,
  "name": "pikachu",
  "frName": "Pikachu",
  "frTypes": ["Electrik"],
  "imageUrl": "https://…/official-artwork/25.png",
  "height": 0.4,
  "weight": 6.0,
  "base_experience": 112,
  "stats": [{ "name": "PV", "value": 35 }],
  "moves": [{ "name": "Éclair", "desc": "Décharge électrique." }],
  "cryUrl": "https://…/25.ogg"
}
```

## Architecture

```
assets/
  data/
    pokemon.json        # Données locales (FR)
src/
  components/
    PokemonCard.tsx     # Carte recto/verso, couleurs par type, audio
  data/
    config.ts           # Bascules de mode et constantes
    dataService.ts      # Accès au JSON local (getPage, search, …)
    apiService.ts       # Adaptateur PokeAPI (français si dispo)
  navigation/
    AppNavigator.tsx    # Stack Navigator
  screens/
    HomeScreen.tsx      # Recherche, pagination, liste
  theme/
    theme.ts            # Couleurs globales et des types
  utils/
    strings.ts          # Helpers de texte (normalize, capitalize)
App.tsx                 # Entrée, NavigationContainer
app.json                # Configuration Expo
```

## Scripts NPM

- `npm start` : lance Expo (dev server)
- `npm run android` : build/launch Android
- `npm run ios` : build/launch iOS
- `npm run web` : démarre en mode web

## Fonctionnement

- Écran principal: `HomeScreen.tsx`
  - Champ de recherche (diacritiques gérés)
  - Pagination visible quand la recherche est vide
  - Charge localement via `dataService` ou en ligne via `apiService` selon `USE_LIVE_API`
- Carte Pokémon: `PokemonCard.tsx`
  - Recto: nom FR, types, flip par geste
  - Verso: image officielle, taille/poids/XP, stats et mouvements
  - Bouton son: lecture du cri si `cryUrl` est disponible

## Dépendances principales

```json
{
  "dependencies": {
    "expo": "~54.0.0",
    "react": "19.1.0",
    "react-native": "0.81.5",
    "@react-navigation/native": "^6.1.10",
    "@react-navigation/stack": "^6.3.20",
    "expo-linear-gradient": "~15.0.8",
    "expo-status-bar": "~3.0.9",
    "expo-asset": "~12.0.11",
    "expo-audio": "^1.0.16"
  }
}
```

## Remarques

- Les noms, types, stats et mouvements sont normalisés ou localisés en français quand l’API les fournit.
- Le jeu de données local est un extrait de démonstration; en mode en ligne, la liste et les détails proviennent de PokeAPI.
- Crédits: [PokeAPI](https://pokeapi.co) et leur dépôt des sons.
