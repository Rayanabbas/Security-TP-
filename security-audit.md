# Rapport d'audit de sécurité — app-vuln.js

## Vulnérabilité #1
- **Type** : Broken Access Control
- **Route** : GET /admin/users
- **OWASP** : A01:2021 - Broken Access Control
- **Description** : Tout utilisateur non authentifié peut accéder à la liste de tous les utilisateurs.
- **Impact** : Exposition des données sensibles (mots de passe, emails).
- **Preuve** : `$response = Invoke-RestMethod -Uri http://localhost:3000/admin/users -Method GET`
- **Recommandation** : Ajouter authentification JWT + vérification rôle admin.

## Vulnérabilité #2
- **Type** : Insecure Direct Object References (IDOR)
- **Route** : GET /notes/:id
- **OWASP** : A01:2021 - Broken Access Control
- **Description** : Un utilisateur peut accéder aux notes privées d’un autre utilisateur en changeant l’ID.
- **Impact** : Fuite de données confidentielles.
- **Preuve** : `$response = Invoke-RestMethod -Uri http://localhost:3000/notes/1 -Method GET`
- **Recommandation** : Vérifier que l’utilisateur est le propriétaire de la note.

## Vulnérabilité #3
- **Type** : Sensitive Data Exposure
- **Route** : POST /login
- **OWASP** : A02:2021 - Cryptographic Failures
- **Description** : Le token contient le mot de passe en clair encodé en Base64.
- **Impact** : Tout token intercepté révèle le mot de passe.
- **Preuve** : `$response.token`
- **Recommandation** : Utiliser JWT sans mot de passe.

## Vulnérabilité #4
- **Type** : Injection simulée
- **Route** : GET /search?q=...
- **OWASP** : A03:2021 - Injection
- **Description** : La requête affiche directement `debug: SELECT * ...`, risque d’injection si DB réelle.
- **Impact** : Potentiel risque d’injection SQL.
- **Preuve** : `$response = Invoke-RestMethod -Uri "http://localhost:3000/search?q=alice" -Method GET`
- **Recommandation** : Sanitiser les entrées et utiliser requêtes paramétrées.