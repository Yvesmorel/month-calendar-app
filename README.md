# 🌿 Month Calendar Application

Une application de calendrier mensuel moderne, performante et esthétique, conçue avec **React**, **TypeScript** et un design inspiré par la nature ("Emerald Green"). Ce projet permet de gérer des tâches et des projets avec une interface fluide et intuitive.

---

## ✨ Fonctionnalités

- **Navigation Mensuelle Flue** : Changez de mois, revenez à aujourd'hui ou sélectionnez une date précise via un calendrier intégré.
- **Gestion de Projets** : Créez des projets avec des visions, des objectifs et des niveaux de priorité distincts.
- **Planification de Tâches** :
  - Ajout de tâches via un Drawer latéral élégant.
  - Gestion de la durée, de la priorité et de l'état de complétion.
  - Liste de sous-étapes (milestones) pour chaque tâche.
- **Glisser-Déposer (Drag & Drop)** : Déplacez facilement vos tâches d'un jour à l'autre.
- **Détection de Collisions** : Empêche la superposition de tâches sur le même créneau horaire.
- **Design Premium** : 
  - Thème "Emerald Green" avec effets de glassmorphism.
  - Décorations naturelles (ex: floating pot).
  - Typographie moderne et icônes Lucide.

---

## 🚀 Technologies Utilisées

- **Core** : [React 19](https://reactjs.org/), [TypeScript](https://www.typescriptlang.org/)
- **Moteur de Calendrier** : [react-weekly-planning](https://www.npmjs.com/package/react-weekly-planning)
- **Styling** : [Tailwind CSS](https://tailwindcss.com/)
- **Composants UI** : [Ant Design (Antd)](https://ant.design/)
- **Icônes** : [Lucide React](https://lucide.dev/)
- **Gestion des Dates** : [Day.js](https://day.js.org/)

---

## 🏗️ Structure du Projet

```text
src/
├── components/          # Composants UI réutilisables
│   ├── calendarGrid.tsx    # Grille principale du mois
│   ├── calendarHeader.tsx  # Barre de navigation et titre
│   ├── EventPill.tsx       # Rendu visuel d'une tâche
│   └── virtualItem.tsx     # Wrapper pour les éléments de la grille
├── contexts/            # Contextes React (Projets, etc.)
│   └── ProjectContext.tsx  # Gestion de l'état des projets
├── definition.ts        # Types et Interfaces TypeScript
├── App.tsx              # Point d'entrée principal
└── index.tsx           # Initialisation React
```

---

## 🛠️ Installation et Lancement

### 1. Cloner le projet
```bash
git clone <url-du-repo>
cd month-calendar-app
```

### 2. Installer les dépendances
```bash
npm install
```

### 3. Lancer l'application en mode développement
```bash
npm start
```
L'application sera accessible sur [http://localhost:3000](http://localhost:3000).

---

## 📖 Guide d'Utilisation

### Navigation
- Utilisez les flèches **`<`** et **`>`** dans l'en-tête pour naviguer entre les mois.
- Cliquez sur **"Today"** pour revenir au mois actuel.
- Utilisez le sélecteur de date pour sauter directement à un mois/année spécifique.

### Gestion des Projets
- Dans la barre latérale gauche, cliquez sur le bouton **`+`** pour créer un nouveau projet.
- Sélectionnez un projet pour filtrer les tâches affichées ou pour définir le projet par défaut des nouvelles tâches.

### Gestion des Tâches
- **Créer** : Cliquez sur n'importe quelle cellule du calendrier pour ouvrir le formulaire de création.
- **Modifier** : Cliquez sur une tâche existante (Event Pill) pour modifier ses détails.
- **Déplacer** : Maintenez le clic sur une tâche et glissez-la vers un autre jour.
- **Compléter** : Cliquez sur la checkbox d'une tâche directement dans la grille pour marquer son état.

---

## 🎨 Design System

Le projet utilise une palette de couleurs centrée sur l'émeraude et la nature :
- **Primaire** : `#3d5a35` (Emerald Green)
- **Fonds** : Glassmorphism avec `white/40` et `backdrop-blur`.
- **Typographie** : Font sans-serif propre avec graisses variables (Black pour les titres).

---

## 📦 Scripts Disponibles

- `npm start` : Lance le serveur de développement.
- `npm run build` : Crée une version optimisée pour la production.
- `npm test` : Lance les tests unitaires.
- `npm run eject` : Permet de personnaliser la configuration de build (irréversible).

---

## 📄 Licence

Ce projet est sous licence MIT. Libre à vous de l'utiliser et de le modifier !
