# Max Service — déploiement sécurisé de l'assistant IA

## Fichiers concernés

- `index.html` : application web publiée par GitHub Pages.
- `assistant-worker.js` : code du Worker Cloudflare qui appelle Workers AI. Ce fichier n'est pas automatiquement publié par GitHub Pages.

## Déployer la correction de l'assistant

1. Dans Cloudflare, ouvrez **Workers & Pages** et sélectionnez le Worker dont l'URL est `maxassistant.badobalimaxime.workers.dev`.
2. Ouvrez **Edit code** (ou le mécanisme de déploiement utilisé pour ce Worker).
3. Remplacez le code du Worker par le contenu de `assistant-worker.js` de cette branche.
4. Vérifiez qu'un binding **Workers AI** nommé exactement `AI` est attaché au Worker.
5. Déployez, puis testez depuis `https://max-service-bf.github.io/`.
6. Vérifiez qu'une requête provenant d'une autre origine est refusée et que les questions générales obtiennent une réponse.

Le Worker applique une restriction d'origine navigateur, une limitation de débit et des limites de taille. **CORS n'est pas une authentification** : les règles d'accès aux données privées doivent toujours être appliquées dans Firebase / côté serveur.

## Paiements CinetPay — état

CinetPay n'est pas encore activé dans cette branche. Une intégration réelle nécessite :
- un compte marchand CinetPay validé et ses identifiants API ;
- un endpoint serveur/Worker qui crée une transaction à partir d'un montant calculé côté serveur ;
- une URL de notification (IPN) qui vérifie la transaction auprès de CinetPay avant de marquer une commande comme payée ;
- une protection contre les notifications rejouées et les doubles validations ;
- des tests en mode sandbox avant production.

Ne placez jamais de clé API ou de secret CinetPay dans `index.html`, dans le dépôt public, ni dans le navigateur. Configurez-les comme **secrets** dans l'environnement Cloudflare. N'acceptez jamais une capture d'écran ou un paramètre envoyé par le navigateur comme preuve de paiement.

## Limite de cette correction

Cette branche durcit le Worker IA. Elle ne prétend pas déployer le Worker Cloudflare, modifier la configuration Firebase, ni activer CinetPay automatiquement. Ces actions requièrent l'accès aux comptes Cloudflare/Firebase/CinetPay et, pour CinetPay, les identifiants marchands privés.
