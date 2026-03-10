# Modèle de menaces STRIDE — API de notes

## Architecture
Client HTTP → Express API → Tableau en mémoire (simulation BDD)

## Menaces identifiées

| Catégorie | Menace | Composant ciblé | Contre-mesure |
|-----------|--------|-----------------|---------------|
| Spoofing  | Un utilisateur se fait passer pour un admin | /admin/users | Authentification JWT + vérification rôle |
| Tampering | Modification de note d’un autre utilisateur | /notes/:id | Vérification propriétaire de la note |
| Information Disclosure | Token contenant mot de passe | /login | JWT sans mot de passe |
| Repudiation | Actions non tracées | Toutes | Logs et JWT avec identifiant utilisateur |
| Denial of Service | Requêtes massives | Serveur API | express-rate-limit |
| Elevation of Privilege | Création d’un token admin falsifié | /login | JWT signé et vérification rôle |