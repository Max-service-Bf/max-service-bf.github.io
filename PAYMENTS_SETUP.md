# Max Service BF — préparation des paiements avec commission

## État actuel
- La boutique calcule déjà une commission de 5 % et un net vendeur de 95 % dans l'interface.
- Cette donnée est actuellement enregistrée depuis le navigateur : elle ne constitue pas une preuve de paiement ni un prélèvement.
- Le flux WhatsApp/paiement direct au vendeur reste le flux visible actuel.
- Le Worker `payments-worker.js` ajouté dans ce dépôt est un squelette séparé, non déployé et non raccordé au site.
- Les paiements réels restent désactivés.

## Règle de calcul préparée
La commission est calculée sur le montant final après réduction :
- total client = prix - réduction ;
- commission Max Service = arrondi inférieur(total client × 5 / 100) ;
- net vendeur = total client - commission.

Exemple : 50 000 FCFA → 2 500 FCFA de commission → 47 500 FCFA vendeur.

## Routes préparées dans le Worker
- `GET /health` : état du service.
- `POST /api/commission/quote` : simulation arithmétique, sans paiement.
- `POST /api/payment/create` : volontairement désactivée (503).
- `POST /api/payment/webhook` : volontairement désactivée (503).

## Conditions avant activation
1. Obtenir de PayDunya une confirmation écrite de la possibilité de répartir une transaction entre la plateforme et chaque vendeur, ou de payer automatiquement le vendeur après encaissement.
2. Confirmer les documents d'ouverture, les frais, les moyens de paiement Burkina Faso et les délais de reversement.
3. Obtenir la documentation/API exacte correspondant au compte marchand approuvé.
4. Déployer le Worker avec les secrets PayDunya uniquement dans les variables secrètes Cloudflare, jamais dans GitHub ou le navigateur.
5. Ajouter l'authentification serveur, la lecture du prix et du vendeur depuis Firestore, la vérification de signature du webhook, l'idempotence et la journalisation des transactions.
6. Tester en mode sandbox avant toute activation en production.

## Sécurité importante
Le navigateur ne doit jamais décider du montant final, du vendeur bénéficiaire ou de la commission à enregistrer comme paiement effectué. Le serveur devra recalculer ces valeurs à partir des données fiables de la commande et ne confirmer une commande payée qu'après notification PayDunya vérifiée.

## Ce qui n'est pas encore fait
Aucun compte PayDunya n'est configuré, aucune clé API n'est ajoutée, aucun paiement réel n'est déclenché, aucun reversement automatique n'est opérationnel et le Worker n'est pas déployé.
