---
name: Fiabilité des envois
description: Ne pas confondre perte de réponse réseau et échec d’enregistrement d’un message.
---

Un envoi de message doit pouvoir être réessayé sans créer de doublon. Une absence d’accusé de réception HTTP ne suffit pas pour affirmer que l’enregistrement a échoué.

**Why:** la vérification du parcours équipe a révélé un message affiché en échec alors qu’il était déjà visible dans le dossier client ; une nouvelle tentative pouvait induire des doublons.

**How to apply:** conserver une identité logique stable pour chaque envoi lors des reprises, vérifier l’enregistrement avant d’annoncer un échec et préserver le texte si le résultat reste incertain.

Les soumissions Globalpartnersky enregistrées dans Neon doivent être idempotentes : une reprise avec la même clé ne doit pas créer un deuxième dossier ou une deuxième demande de contact.

**Why:** une connexion interrompue peut laisser l’utilisateur dans le doute sur l’enregistrement; les dossiers sont maintenant traités dans l’application plutôt qu’envoyés par e-mail.

**How to apply:** réutiliser la même clé lors d’une reprise, confirmer seulement après persistance en base et ne pas afficher de numéro de suivi.
