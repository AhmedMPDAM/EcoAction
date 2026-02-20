# 🌿 EcoAction — Application de Bénévolat Écologique

> Application mobile permettant aux citoyens de découvrir, s'inscrire et gérer des missions de bénévolat locales.

---

## 📋 Sommaire

- [Aperçu](#aperçu)
- [Fonctionnalités](#fonctionnalités)
- [Stack Technique](#stack-technique)
- [Structure du Projet](#structure-du-projet)
- [Installation](#installation)
- [Lancement](#lancement)
- [Architecture](#architecture)
- [Stratégie de Cache](#stratégie-de-cache)

---

## 🌍 Aperçu

**EcoAction** est une application mobile développée avec **React Native / Expo** qui facilite la participation citoyenne aux actions écologiques locales : nettoyage de plages, plantation d'arbres et ateliers zéro déchet.

L'application offre une expérience fluide même en cas de réseau instable grâce à une gestion intelligente du cache via **TanStack Query**.

---

## ✅ Fonctionnalités

### 🔐 Authentification
- Connexion (email + mot de passe)
- Création de compte avec validation
- Persistance de session via AsyncStorage
- Déconnexion sécurisée

### 🔍 Exploration des Missions
- Liste des missions disponibles avec images
- **Filtres par catégorie** : Plages, Arbres, Zéro Déchet
- **Recherche textuelle** par titre et lieu
- Détails d'une mission : description, date, lieu, places restantes
- Barre de progression visuelle des inscriptions

### 📋 Gestion des Participations
- **Inscription** à une mission (Mutation avec Optimistic UI)
- **Annulation** de participation
- Vue **"Mes Missions"** — agenda personnel des missions inscrites

### 👤 Profil Utilisateur
- Avatar avec initiales
- Statistiques : missions réalisées, missions inscrites, date d'inscription
- Menu (Notifications, Paramètres, Aide)
- Bouton de déconnexion

---

## 🛠 Stack Technique

| Technologie | Rôle |
|---|---|
| **Expo SDK 54** | Framework React Native |
| **Expo Router v6** | Navigation basée sur le système de fichiers |
| **TypeScript** | Typage strict (aucun `any`) |
| **TanStack Query v5** | Gestion de l'état serveur, cache, mutations |
| **AsyncStorage** | Persistance locale de la session |
| **JSON Server** | Backend REST API simulé |
| **StyleSheet (CSS-in-JS)** | Design avec palette blanc / bleu / vert |

---

## 📁 Structure du Projet

```
EcoAction/
├── app/                          # Pages Expo Router
│   ├── _layout.tsx               # Layout racine (QueryClient + Auth)
│   ├── index.tsx                 # Redirection initiale
│   ├── (auth)/                   # Stack d'authentification
│   │   ├── _layout.tsx
│   │   ├── login.tsx
│   │   └── register.tsx
│   ├── (tabs)/                   # Navigation par onglets
│   │   ├── _layout.tsx           # Tab navigator
│   │   ├── index.tsx             # Explorer les missions
│   │   ├── my-missions.tsx       # Mes missions
│   │   └── profile.tsx           # Profil utilisateur
│   └── mission/
│       └── [id].tsx              # Détail d'une mission
├── src/
│   ├── api/
│   │   └── client.ts             # Client API typé
│   ├── context/
│   │   └── AuthContext.tsx        # Contexte d'authentification
│   ├── hooks/
│   │   ├── useMissions.ts        # Hooks TanStack Query (missions)
│   │   └── useParticipations.ts  # Hooks mutations (inscriptions)
│   └── types/
│       └── index.ts              # Interfaces TypeScript
├── server/
│   └── db.json                   # Base de données JSON Server
├── app.json                      # Configuration Expo
├── tsconfig.json                 # Configuration TypeScript
├── package.json
├── README.md
└── TECHNICAL_NOTE.md
```

---

## ⚙️ Installation

### Prérequis
- **Node.js** v18+
- **npm** ou **yarn**
- **Expo Go** sur votre téléphone ou un émulateur

### Étapes

```bash
# 1. Cloner le projet
git clone <repo-url>
cd EcoAction

# 2. Installer les dépendances
npm install

# 3. Installer JSON Server (globalement)
npm install -g json-server
```

---

## 🚀 Lancement

### 1. Démarrer le backend (JSON Server)

```bash
npm run server
```

Le serveur démarre sur `http://localhost:3001` avec les endpoints :
- `GET /missions` — Liste des missions
- `GET /missions/:id` — Détail d'une mission
- `GET /participations` — Liste des participations
- `POST /participations` — Créer une participation
- `DELETE /participations/:id` — Supprimer une participation
- `GET /users` — Liste des utilisateurs
- `POST /users` — Créer un utilisateur

### 2. Configurer l'URL du serveur

Dans `src/api/client.ts`, adaptez `BASE_URL` selon votre configuration :

```typescript
// Émulateur Android
const BASE_URL = "http://10.0.2.2:3001";

// Simulateur iOS / Navigateur web
// const BASE_URL = "http://localhost:3001";

// Appareil physique (remplacez par votre IP locale)
// const BASE_URL = "http://192.168.x.x:3001";
```

### 3. Démarrer l'application Expo

```bash
npm start
```

---

## 🏗 Architecture

L'application suit une architecture modulaire et séparée en couches :

- **`types/`** — Interfaces TypeScript pour les objets API (Mission, User, Participation, ApiError)
- **`api/`** — Client HTTP générique typé avec gestion d'erreurs
- **`hooks/`** — Logique métier via TanStack Query (useQuery / useMutation)
- **`context/`** — État global d'authentification (React Context + AsyncStorage)
- **`app/`** — Couche présentation avec Expo Router (file-based routing)

---

## 🗄 Stratégie de Cache

### Configuration TanStack Query

| Paramètre | Valeur | Justification |
|---|---|---|
| `staleTime` | 5 min | Les données restent fraîches 5 min, évitant les requêtes réseau superflues |
| `gcTime` | 30 min | Le cache est conservé 30 min même après démontage du composant |
| `retry` | 2 | Deux tentatives automatiques en cas de réseau instable |

### Optimistic UI

L'inscription et l'annulation de missions utilisent le **pattern Optimistic Update** :

1. **`onMutate`** — Met à jour le cache instantanément avant la réponse serveur
2. **`onError`** — Restaure les données précédentes (rollback) en cas d'échec
3. **`onSettled`** — Invalide le cache pour synchroniser avec le serveur

Cela garantit une expérience utilisateur réactive, même avec une connexion lente.

---

## 📝 Licence

Projet académique — Tous droits réservés.
