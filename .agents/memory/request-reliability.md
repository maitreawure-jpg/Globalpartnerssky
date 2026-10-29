---
name: Fiabilité des envois
description: Ne pas confondre perte de réponse réseau et échec d’enregistrement d’un message.
---

Un envoi de message doit pouvoir être réessayé sans créer de doublon. Une absence d’accusé de réception HTTP ne suffit pas pour affirmer que l’enregistrement a échoué.

**Why:** la vérification du parcours équipe a révélé un message affiché en échec alors qu’il était déjà visible dans le dossier client ; une nouvelle tentative pouvait induire des doublons.

**How to apply:** conserver une identité logique stable pour chaque envoi lors des reprises, vérifier l’enregistrement avant d’annoncer un échec et préserver le texte si le résultat reste incertain.

Pour les formulaires publics Globalpartnersky envoyés par Resend, réutiliser la même clé d’idempotence lors d’une reprise; l’application ne crée pas d’enregistrement en base ni de référence visible. Une confirmation signifie que Resend a accepté la demande, pas que le message est déjà arrivé dans la boîte du destinataire.

**Why:** le créateur a choisi l’e-mail comme seul canal de traitement de ces demandes et a demandé qu’aucun numéro d’envoi ne soit affiché.

**How to apply:** ne jamais journaliser le contenu personnel du formulaire; en cas d’échec du fournisseur, afficher un message de reprise sans prétendre que la demande a été transmise.
