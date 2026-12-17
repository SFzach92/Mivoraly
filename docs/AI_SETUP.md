# Connexion de l'assistant IA Mivoraly

## État actuel

Le site est exporté en fichiers statiques et publié sur GitHub Pages (`output: "export"`). GitHub Pages ne peut pas exécuter une route API Next.js côté serveur et ne doit jamais contenir une clé secrète de fournisseur IA.

L'interface de l'assistant est présente dans l'espace de travail, mais reste désactivée tant qu'un serveur IA sécurisé n'est pas configuré.

## Architecture attendue

1. Déployer un backend HTTPS (par exemple une fonction serverless sur Vercel, Netlify ou Cloudflare Workers).
2. Stocker la clé du fournisseur IA uniquement dans les variables d'environnement privées de ce backend.
3. Exposer un endpoint `POST` protégé, compatible avec le contrat ci-dessous.
4. Définir `NEXT_PUBLIC_MIVORALY_AI_ENDPOINT` lors de la compilation du site pour pointer vers cet endpoint.
5. Ajouter une authentification, des limites d'utilisation par compte, une protection anti-abus et un suivi des coûts avant d'ouvrir l'accès payant.

## Contrat HTTP

Requête JSON :

```json
{
  "prompt": "Résume ce document en cinq points.",
  "document": {
    "title": "Mon document",
    "content": "Contenu du document"
  }
}
```

Réponse JSON :

```json
{
  "text": "Voici le résumé..."
}
```

Le backend doit vérifier l'identité et le quota de l'utilisateur, limiter la taille du contenu et renvoyer des erreurs HTTP adaptées. Ne jamais placer une clé OpenAI ou autre fournisseur dans une variable `NEXT_PUBLIC_*`, le code du navigateur ou le dépôt Git.

## Abonnements proposés

Les quotas affichés sur la page Tarifs sont une proposition commerciale de départ. Ils ne sont pas encore appliqués techniquement : il faudra les relier aux comptes, à la facturation et à la consommation réelle du fournisseur IA avant d'encaisser des paiements.