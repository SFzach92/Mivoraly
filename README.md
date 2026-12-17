# Mivoraly — espace numérique tout-en-un

Mivoraly est une application web française construite avec Next.js 14, React, TypeScript, Tailwind CSS et lucide-react.

## Espace de travail disponible

Le tableau de bord `/workspace` regroupe une première version interactive de plusieurs modules :

- Accueil avec indicateurs, raccourcis et visuels.
- Notes et idées avec recherche, édition et sauvegarde locale.
- Tâches avec suivi d'avancement.
- Calendrier mensuel avec création et suppression d'événements.
- Bibliothèque de documents et référencement de fichiers importés.
- Éditeur de texte et export TXT.
- Tableur léger modifiable et export CSV.
- Préparation de plans de présentation.
- Assistant IA : interface préparée, moteur non connecté.
- Calculatrice.
- Suivi manuel des entrées et dépenses.
- Studio d'inspiration avec images.
- Espace études et calcul de moyenne.
- Espace professionnel, équipe et automatisations (interfaces de préparation).
- Statistiques locales.
- Formateur et validateur JSON.
- Minuteur, convertisseur de distance, export et import de sauvegarde.
- Paramètres de confidentialité et suppression des données locales.

La boîte à outils texte existante est disponible sur `/tools`.

## Données et limites actuelles

Les notes, tâches, événements, documents référencés et opérations financières sont conservés dans le stockage local du navigateur. Ils ne sont pas synchronisés entre appareils et ne constituent pas un stockage cloud. L'import de fichier ajoute actuellement une référence (nom, type, taille) ; le contenu du fichier n'est pas téléversé.

Les interfaces Assistant IA, collaboration, messagerie, automatisations avancées, comptes utilisateurs, stockage cloud, paiements et abonnements nécessitent encore un backend sécurisé et des intégrations. Elles ne doivent pas être considérées comme actives. Aucun paiement n'est traité.

Les images d'illustration du tableau de bord sont chargées depuis Unsplash et nécessitent une connexion Internet.

## Développement local

1. Installer Node.js 20+.
2. Exécuter `npm install`.
3. Exécuter `npm run dev`.
4. Ouvrir `http://localhost:3000`.

Commandes utiles :
- `npm run typecheck`
- `npm run build`

## Prochaines étapes techniques

1. Ajouter une authentification réelle et une base de données (par exemple Supabase) avec règles d'accès par utilisateur.
2. Ajouter un stockage cloud avec gestion des fichiers et versions.
3. Ajouter des routes IA côté serveur, quotas, protections contre les abus et journalisation.
4. Connecter un prestataire de paiement, les webhooks vérifiés, factures et résiliation.
5. Implémenter les fonctionnalités collaboratives et les intégrations externes.
6. Ajouter les pages légales, les contrôles de confidentialité, le support et le monitoring.
7. Vérifier le build et configurer un hébergement adapté à Next.js.

Ne jamais placer de clés API privées dans le code navigateur ni accepter de paiements avant la validation complète du parcours légal et technique.
