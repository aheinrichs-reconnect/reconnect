# RECONNECT · Plateforme de formations

Site privé qui réunit les formations RECONNECT d'Alexandre Heinrichs. Les élèves se connectent par lien e-mail, sur invitation, sans paiement.

- **Next.js 15** (App Router), aux couleurs de la charte RECONNECT (Anton + Poppins, palette brun / or / crème).
- **Supabase** pour les comptes élèves et la progression.
- **Contenu dans le dépôt** : chaque formation est un dossier `content/courses/<formation>/`.

## Lancer en local

```bash
npm install
npm run dev
```

Sans variables Supabase, le site tourne en **mode démo** : pas de connexion, progression non enregistrée. Pratique pour relire les cours.

## Ajouter ou modifier une formation

```
content/courses/lancez-vous/
  course.json        titre, description, chapitres et leçons dans l'ordre
  lessons/*.md       une leçon texte par fichier (Markdown)
public/courses/lancez-vous/
  images/            images des leçons
  pdfs/              fiches de travail
```

Dans `course.json`, une leçon est soit `{"type": "text", "slug": "..."}` (le texte est dans `lessons/<slug>.md`), soit `{"type": "pdf", "pdf": "/courses/.../fiche.pdf"}`.

Champs facultatifs de `course.json` :

- `defaultStatus: "draft"` : statut tant que l'admin n'en a pas choisi un dans `/admin` (sinon la formation est publiée d'office).
- `review` sur une leçon : note de validation visible par l'admin seul. Avec `blocking: true`, le contenu reste masqué aux élèves ; retirer `review` une fois la leçon validée.
- `optional: true` sur une leçon : leçon facultative, hors du pourcentage de progression et du bouton « Continuer ».
- `companion` : lien vers une formation complémentaire, affiché seulement aux personnes qui y ont accès.
- `files` : documents du dossier `fichiers/`, servis sur `/cours/<formation>/fichiers/<nom>` aux seuls élèves qui ont accès à la formation (les fichiers de `public/` sont ouverts à tout élève connecté). `blocking: true` les réserve à l'admin.
- `journal: true` : journal de 30 jours décrit dans `journal.json` (`start` et `intro` facultatifs), enregistré dans le navigateur de l'élève.

Fiches produits : `produits.json` les centralise, et une ligne `:::produit <id>` les affiche dans une leçon. Pour Cleanse & Restore, les PDF se régénèrent avec `scripts/cleanse-restore-pdfs.mjs`, et pour le Challenge Hiver avec `scripts/challenge-hiver-pdfs.mjs`.

Deux blocs de mise en page en plus du Markdown :

```
:::split
Texte à gauche
:::image
![](/courses/lancez-vous/images/illustration.png)
:::

:::row
![](/a.png) ![](/b.png)
:::
```

## Mise en ligne

### 1. Supabase (comptes élèves)

1. Créer un projet sur [supabase.com](https://supabase.com) (région Europe, Zurich ou Francfort).
2. **SQL Editor** : exécuter `supabase/schema.sql`.
3. **Authentication → Sign In / Providers** : garder *Email*, désactiver *Allow new users to sign up* (accès sur invitation uniquement).
4. **Authentication → URL Configuration** : *Site URL* = adresse du site, et ajouter `https://<adresse>/auth/lien` dans *Redirect URLs*.
5. **SMTP** (obligatoire pour écrire à des élèves : l'envoi par défaut de Supabase ne va qu'aux membres de l'équipe) : *Authentication → Emails → Set up SMTP* avec la boîte Infomaniak (`mail.infomaniak.com`, port 465).
6. *(Facultatif, une fois le SMTP en place)* **Authentication → Emails** : dans les modèles *Invite user* et *Magic Link*, remplacer le lien par
   `{{ .SiteURL }}/auth/lien?token_hash={{ .TokenHash }}&type=invite` (invitation) et
   `{{ .SiteURL }}/auth/lien?token_hash={{ .TokenHash }}&type=email` (connexion). Traduire les textes en français. Les liens par défaut fonctionnent aussi.
7. Créer le premier compte (le vôtre) : **Authentication → Users → Invite user**.

### 2a. Infomaniak (hébergement choisi)

Prérequis : un hébergement Web Infomaniak avec Node.js ([guide Infomaniak](https://www.infomaniak.com/fr/support/faq/2537/creer-un-site-nodejs-chez-infomaniak)).

1. Manager Infomaniak → Hébergement Web → **Ajouter un site Node.js** (version Node 20 ou plus), sur un sous-domaine, par exemple `formations.heinrichs.coach`.
2. Récupérer le code dans le dossier du site (SSH : `git clone https://github.com/aheinrichs-reconnect/reconnect .`).
3. Créer un fichier `.env.local` avec les variables de `.env.example`.
4. Dans la configuration du site Node.js : commande de build `npm ci && npm run build`, commande de démarrage `npm start` (Next.js écoute le port fourni par la variable `PORT`).
5. Mise à jour après un changement : `git pull && npm ci && npm run build`, puis redémarrer le site depuis le Manager.

### 2b. Vercel (alternative)

1. Importer le dépôt GitHub `reconnect` sur [vercel.com](https://vercel.com).
2. Renseigner les variables de `.env.example` (*Project Settings → Environment Variables*). `ADMIN_EMAILS` = votre adresse.
3. Déployer. Le nom de domaine se branche plus tard dans *Project Settings → Domains*.

## Administration

`/admin` (réservé aux adresses de `ADMIN_EMAILS`) : inviter un élève par e-mail, voir sa dernière connexion, ouvrir ses formations, supprimer son compte (définitif, avec accès et progression ; impossible pour un compte admin).
