# Ouvrir une app au public : liste de contrôle

Pour un futur projet (table `projets`, id `app-publique`). Recherche du 25.12.2026 ; prix et règles à revérifier avant usage. Information générale, pas un avis juridique.

Décision de départ : **une nouvelle base et un nouveau dépôt**, pas Mes-apps ouvert à tous. Ici, tous les membres d'une app voient les mêmes lignes.

## Porte 1 · Bêta privée (10 à 50 personnes invitées)

- [ ] Chaque ligne porte un `foyer_id` ; chaque règle RLS le vérifie, en lecture et en écriture, fichiers compris.
- [ ] Tests automatiques : le foyer A ne lit, ne modifie et ne supprime rien du foyer B.
- [ ] Inscription fermée, invitations seulement, e-mails vérifiés.
- [ ] IA : comptes connectés seulement, quota par personne, taille limitée, plafond de dépense, offre payante de Gemini (obligatoire pour des utilisateurs en Suisse, EEE ou Royaume-Uni).
- [ ] IA : elle propose, la personne confirme ; un texte ou une page importés ne déclenchent jamais une action.
- [ ] Double authentification sur les comptes GitHub, Supabase et Google du propriétaire.
- [ ] Copie chiffrée hors du fournisseur, et une restauration réussie.

## Porte 2 · Sur invitation élargie

- [ ] Hébergement autre que GitHub Pages (ses règles excluent les services commerciaux et déconseillent les mots de passe), avec de vrais en-têtes de sécurité.
- [ ] Domaine et envoi d'e-mails propres (SPF, DKIM, DMARC).
- [ ] Supabase Pro : copies quotidiennes, pas de mise en pause, plafond de dépense, mots de passe fuités refusés.
- [ ] CAPTCHA et limites sur l'inscription, la connexion et le mot de passe oublié.
- [ ] Version d'essai séparée de la version en ligne ; retour en arrière testé.
- [ ] Alerte de panne et adresse de contact.

## Porte 3 · Public

- [ ] Politique de confidentialité, contrats de sous-traitance, export et suppression du compte dans l'app.
- [ ] Clause Gemini sur les moins de 18 ans tranchée par écrit, ou autre fournisseur.
- [ ] Recettes et vidéos importées visibles seulement par le foyer, avec le lien d'origine.
- [ ] Relecture OWASP ASVS niveau 1, puis test d'intrusion externe avant de vendre ou de garder des données sensibles.
- [ ] Marche à suivre écrite en cas de fuite de données, et une 2e personne avec accès.
