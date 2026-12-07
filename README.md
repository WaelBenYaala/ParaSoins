# 🌿 ParaSoins – Plateforme Web Full-Stack de Parapharmacie & Assistant IA

**Projet d'Intégration 2026 — Spring Boot 3, Angular 20, PostgreSQL 18 & Google Gemini API**

- **Équipe :** Malik Hnaien (`malek-hnaien` — Développeur Full-Stack) • Wael Ben Yaala (WaelBenYaala — Développeur)
•Chiffa Laabidi (Scrum Master)

- **Encadrante / Product Owner :** Mme Chifa Labidi
- **Dépôt GitHub :** [WaelBenYaala/ParaSoins](https://github.com/WaelBenYaala/ParaSoins)
- **Suivi Scrum (GitHub Projects) :** [Backlog & Sprints ParaSoins](https://github.com/users/WaelBenYaala/projects/2/views/3)

---

## ✨ Fonctionnalités Principales (10 / 10 User Stories Livrées)

- **🔐 Authentification & Profil (`#1`) :** Inscription, connexion sécurisée par **JWT + BCrypt**, gestion du profil et changement de mot de passe, avec protection contre les accès non autorisés (**IDOR**).
- **📂 Gestion du Catalogue Admin (`#2`, `#8`) :** Back-office réservé au rôle `ADMIN` pour le CRUD des catégories, sous-catégories, marques et produits (prix en `DT` à 3 décimales, gestion du stock, blocage HTTP `409 Conflict` en cas de suppression d'un produit déjà commandé ou d'une catégorie utilisée).
- **🔍 Recherche Multicritère (`#3`) :** Barre de recherche en temps réel filtrant les produits par **nom**, **description** ou **marque** via requête JPQL.
- **🛒 Panier & Passage de Commande (`#4`, `#5`) :** Gestion dynamique des quantités, calcul automatique des frais de livraison (**gratuite dès `100.000 DT`**, sinon **`7.000 DT`** partout en Tunisie), choix du mode de paiement (à la livraison ou par carte bancaire simulée avec validation).
- **📦 Suivi & Historique des Commandes (`#6`, `#9`) :** Page de confirmation après achat, consultation de l'historique personnel (`/mes-commandes`) et mise à jour des statuts côté administrateur.
- **⭐ Avis & Favoris (`#10`) :** Publication d'évaluations (note + commentaire) sur les fiches produits et gestion d'une liste personnelle de favoris (`/favoris`).
- **🤖 Chatbot IA Génératif (`#7`) :** Widget flottant disponible sur toutes les pages, propulsé par **Google Gemini API** (LLM réel). Le backend injecte dynamiquement le catalogue PostgreSQL en temps réel dans le *System Prompt* (approche RAG légère) afin de recommander uniquement des produits réels avec leurs prix exacts en `DT`, tout en conservant le contexte de la conversation et en assurant une **bascule automatique entre modèles** (`gemini-3.8-flash` → `gemini-4-hydrogen` → `gemini-3.5-flash-lite`) en cas de pic de charge (`429`/`503`).

---

## 🏗️ Architecture Technique

Le projet suit une architecture découplée **API REST + SPA** :

```text
ParaSoins/
├── database/
│   └── para_db_postgresql.sql       # Script d'initialisation PostgreSQL
├── backend/                         # API REST Spring Boot 3.3.5 (Java 17/21, Port 8085)
│   ├── pom.xml
│   └── src/main/
│       ├── resources/application.properties
│       └── java/tn/parasoins/
│           ├── ParaSoinsApplication.java
│           ├── config/              # DataInitializer (données de démonstration)
│           ├── entity/              # User, Role, Categorie, SousCategorie, Marque, Produit, Commande, LigneCommande, Avis, Favori
│           ├── repository/          # Interfaces Spring Data JPA (+ @Query recherche)
│           ├── dto/                 # Objets de transfert (Auth, Produit, Commande, Chatbot)
│           ├── security/            # SecurityConfig, JwtUtil, JwtAuthenticationFilter
│           ├── service/             # Logique métier (Auth, Categorie, Produit, Commande, Chatbot IA)
│           └── controller/          # Endpoints REST (/api/auth, /api/produits, /api/commandes, /api/chatbot, /api/admin...)
└── frontend/                        # SPA Angular 20.3 (100% Standalone, TypeScript 5.9, Port 4200)
    └── src/
        ├── styles.css
        ├── environments/environment.ts
        └── app/
            ├── app.component.ts, app.config.ts, app.routes.ts
            ├── models/parasoins.models.ts
            ├── guards/auth.guard.ts
            ├── interceptors/jwt.interceptor.ts
            ├── services/            # auth, catalogue, panier, commande, avis-favori, chatbot
            └── components/          # header, home, categorie, boutique, produit-detail, panier, favoris, chatbot, commande/*, auth/*, admin/*
```

---

## 📊 État d'Avancement des Sprints (24 / 24 pts)

| Sprint | Période | Stories | Points | État |
| :--- | :--- | :--- | :---: | :--- |
| **Sprint 1** | 23/10/2026 – 05/11/2026 | `#1` Auth JWT & Profil, `#2` CRUD Catégories, `#8` CRUD Produits & Stock, `#6` Suivi état commandes | 8 pts | ✅ **Terminé (Done)** |
| **Sprint 2** | 06/11/2026 – 19/11/2026 | `#4` Gestion dynamique du panier, `#5` Passage commande & paiement, `#9` Historique des achats | 8 pts | ✅ **Terminé (Done)** |
| **Sprint 3** | 20/11/2026 – 03/12/2026 | `#3` Recherche multicritère, `#10` Avis & Favoris, `#7` Chatbot IA Génératif (Gemini) | 8 pts | ✅ **Terminé (Done)** |

---

## 🚀 Instructions d'Installation et de Lancement

### Prérequis
- **Java 17+** (testé avec Java 21)
- **PostgreSQL 18** (base de données nommée `para_db` sur `localhost:5432`, utilisateur `postgres`)
- **Node.js 20+** (testé avec Node `v22.20.0`) & **npm**
- Une clé **Google Gemini API** gratuite (obtenue sur [Google AI Studio](https://aistudio.google.com))

### 1. Base de données PostgreSQL
1. Créez la base `para_db` dans PostgreSQL et exécutez `database/para_db_postgresql.sql`.
2. Au démarrage de Spring Boot, `DataInitializer` complète automatiquement les données de démonstration (3 comptes, 12 marques, 6 catégories, 14 sous-catégories, 20 produits, 2 commandes).

**Comptes de démonstration :**
- **Administrateur :** `admin@parasoins.tn` / `admin123`
- **Client :** `malik@parasoins.tn` / `client123`

### 2. Variables d'environnement (Backend)
Aucun secret n'est stocké dans le dépôt Git. Configurez les variables suivantes dans votre IDE (ex: IntelliJ *Run Configuration → Environment variables*) ou votre terminal avant de lancer le backend :

| Variable | Obligatoire | Description |
| :--- | :---: | :--- |
| `DB_PASSWORD` | Oui | Mot de passe de l'utilisateur PostgreSQL `postgres` |
| `GEMINI_API_KEY` | Oui (pour l'IA) | Clé API Google Gemini (`AIza...`) |
| `GEMINI_MODEL` | Non | Modèle principal (défaut : `gemini-3.8-flash`) |
| `JWT_SECRET` | Non | Clé secrète JWT (une clé de développement par défaut existe en local) |

### 3. Lancer le Back-end (Spring Boot — Port `8085`)
```bash
cd backend
./mvnw spring-boot:run
```
*(Sous Windows : `mvnw.cmd spring-boot:run`, ou directement via `ParaSoinsApplication` dans IntelliJ IDEA.)*
L'API REST démarre sur **`http://localhost:8085/api`**.

### 4. Lancer le Front-end (Angular — Port `4200`)
```bash
cd frontend
npm install
npm start
```
L'application est accessible sur **`http://localhost:4200`**.