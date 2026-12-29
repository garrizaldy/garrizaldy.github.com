/**
 * Pyrois — NCLC 4–7+ Canadian French Assessment Bank
 * 100% client-side, zero-server-cost dataset covering all 4 NCLC skills:
 * Compréhension écrite, Compréhension orale, Expression écrite, Expression orale.
 */

window.AssessmentData = {
    nclcScale: [
        { min: 90, level: 7, label: 'NCLC 7+', cefr: 'B2', badge: 'Autonome avancé', milestone: 'Éligible aux points bonis francophones (Entrée express)' },
        { min: 78, level: 6, label: 'NCLC 6', cefr: 'B1+', badge: 'Intermédiaire supérieur', milestone: 'Dépasse largement l\'objectif NCLC 5' },
        { min: 65, level: 5, label: 'NCLC 5', cefr: 'B1', badge: 'Intermédiaire fonctionnel', milestone: 'Objectif NCLC 5 atteint (Mobilité francophone)' },
        { min: 50, level: 4, label: 'NCLC 4', cefr: 'A2+', badge: 'Pré-intermédiaire', milestone: 'Seuil minimal pour la citoyenneté canadienne' },
        { min: 35, level: 3, label: 'NCLC 3', cefr: 'A2', badge: 'Élémentaire', milestone: 'En progression vers l\'autonomie quotidienne' },
        { min: 20, level: 2, label: 'NCLC 2', cefr: 'A1+', badge: 'Débutant avancé', milestone: 'Bases établies — pratique régulière recommandée' },
        { min: 0,  level: 1, label: 'NCLC 1', cefr: 'A1', badge: 'Débutant', milestone: 'Point de départ idéal avec les modules guidés' }
    ],

    reading: [
        {
            id: 'r1',
            type: 'reading',
            level: 'NCLC 4',
            context: 'Avis municipal · Services publics',
            passage: "Avis aux résidents : En raison des travaux d'aqueduc sur la rue Saint-Denis entre les avenues Mont-Royal et Laurier, l'eau courante sera coupée ce jeudi 14 mai de 8 h 30 à 15 h. Il est conseillé de faire des réserves d'eau potable la veille. Au retour du service, laissez couler l'eau froide pendant cinq minutes avant de la consommer.",
            question: "Que doivent faire les résidents lorsque l'eau revient après les travaux?",
            options: [
                "Faire bouillir l'eau pendant quinze minutes",
                "Laisser couler l'eau froide pendant cinq minutes",
                "Contacter la mairie pour confirmer le rétablissement",
                "Éviter d'utiliser l'eau jusqu'au lendemain matin"
            ],
            correct: 1,
            explanation: "L'avis précise qu'au retour du service, il faut laisser couler l'eau froide pendant cinq minutes avant de la consommer."
        },
        {
            id: 'r2',
            type: 'reading',
            level: 'NCLC 5',
            context: 'Courriel professionnel · Ressources humaines',
            passage: "Bonjour à toute l'équipe,\nÀ compter du mois prochain, notre politique de travail hybride sera ajustée. Les employés devront être présents au bureau deux jours par semaine, idéalement le mardi et le jeudi, afin de faciliter les réunions d'équipe. Toutefois, les personnes habitant à plus de 60 kilomètres du centre-ville pourront demander un aménagement particulier auprès de leur gestionnaire avant le 25 du mois.",
            question: "Qui peut demander une exception à la nouvelle règle de présence au bureau?",
            options: [
                "Les employés travaillant dans l'entreprise depuis plus de deux ans",
                "Toute personne qui préfère travailler le lundi et le vendredi",
                "Les employés résidant à plus de 60 km du centre-ville",
                "Uniquement les gestionnaires de projet"
            ],
            correct: 2,
            explanation: "Le courriel indique que les personnes habitant à plus de 60 kilomètres du centre-ville peuvent demander un aménagement particulier."
        },
        {
            id: 'r3',
            type: 'reading',
            level: 'NCLC 5',
            context: 'Système de santé canadien',
            passage: "Le système de santé canadien repose sur cinq principes fondamentaux : la gestion publique, l'intégralité, l'universalité, la transférabilité et l'accessibilité. Bien que les soins hospitaliers et médicaux essentiels soient couverts par l'assurance publique provinciale, certains services comme les soins dentaires privés, les lunettes et les médicaments sur ordonnance dépendent souvent d'assurances complémentaires ou de régimes provinciaux spécifiques.",
            question: "Quelle nuance importante le texte apporte-t-il au sujet de la couverture publique?",
            options: [
                "Tous les frais de santé, y compris les lunettes, sont toujours gratuits",
                "Certains services comme les soins dentaires privés ne sont pas automatiquement couverts",
                "Seuls les citoyens nés au Canada bénéficient de l'universalité",
                "Les soins hospitaliers exigent un paiement direct avant le remboursement"
            ],
            correct: 1,
            explanation: "Le texte nuance que les soins dentaires privés, les lunettes et les médicaments dépendent souvent d'assurances complémentaires ou de régimes spécifiques."
        },
        {
            id: 'r4',
            type: 'reading',
            level: 'NCLC 5',
            context: 'Logement · Renouvellement de bail au Québec',
            passage: "Au Québec, un bail résidentiel d'un an se renouvelle automatiquement aux mêmes conditions si ni le propriétaire ni le locataire n'envoie d'avis écrit dans les délais prévus. Si le propriétaire souhaite augmenter le loyer, il doit transmettre un avis écrit au locataire entre trois et six mois avant la fin du bail. Le locataire dispose ensuite d'un mois pour accepter, refuser l'augmentation tout en restant, ou décider de quitter le logement.",
            question: "Si un locataire refuse une hausse de loyer dans les délais, que peut-il faire?",
            options: [
                "Il doit obligatoirement déménager à la fin du bail",
                "Il peut refuser la hausse tout en conservant son logement",
                "Il doit attendre six mois avant de répondre au propriétaire",
                "Son bail est automatiquement annulé le mois suivant"
            ],
            correct: 1,
            explanation: "Le texte indique clairement que le locataire peut « refuser l'augmentation tout en restant » dans le logement."
        },
        {
            id: 'r5',
            type: 'reading',
            level: 'NCLC 5',
            context: 'Immigration · Entrée express',
            passage: "Dans le système canadien Entrée express, les candidats francophones bénéficient de points supplémentaires lorsqu'ils atteignent au moins le niveau NCLC 7 dans les quatre compétences en français (lire, écrire, parler, écouter). Même lorsque le français est utilisé comme langue seconde, une solide maîtrise reconnue par le TEF Canada ou le TCF Canada augmente considérablement les chances de recevoir une invitation à présenter une demande de résidence permanente.",
            question: "À partir de quel niveau les points supplémentaires francophones s'appliquent-ils dans Entrée express selon le texte?",
            options: [
                "NCLC 7 dans les quatre compétences",
                "NCLC 5 uniquement en lecture et écriture",
                "NCLC 4 en compréhension orale",
                "NCLC 6 dans au moins deux compétences"
            ],
            correct: 0,
            explanation: "Le texte précise qu'il faut atteindre au moins le niveau NCLC 7 dans les quatre compétences en français."
        },
        {
            id: 'r6',
            type: 'reading',
            level: 'NCLC 5',
            context: 'Transport collectif · Politique tarifaire',
            passage: "À compter du 1er juillet, la société de transport simplifiera sa grille tarifaire en regroupant les déplacements en quatre zones métropolitaines. Les usagers détenteurs d'une carte rechargeable pourront transférer gratuitement entre l'autobus, le métro et le train de banlieue pendant 120 minutes, à condition de valider leur titre à chaque correspondance.",
            question: "Quelle condition faut-il respecter pour profiter de la correspondance gratuite pendant 120 minutes?",
            options: [
                "Voyager uniquement en dehors des heures de pointe",
                "Acheter un billet papier à chaque station",
                "Rester à l'intérieur d'une seule ligne de métro",
                "Valider sa carte rechargeable à chaque correspondance"
            ],
            correct: 3,
            explanation: "Le passage précise « à condition de valider leur titre à chaque correspondance »."
        },
        {
            id: 'r7',
            type: 'reading',
            level: 'NCLC 6',
            context: 'Économie · Marché du travail technologique',
            passage: "Selon une récente étude pancanadienne, la pénurie de spécialistes en cybersécurité et en analyse de données pousse de nombreuses PME à repenser leurs méthodes de recrutement. Plutôt que d'exiger systématiquement un diplôme universitaire précis, près de 45 % des employeurs interrogés valorisent désormais les projets pratiques, les certifications professionnelles et la capacité d'apprentissage autonome.",
            question: "Quelle tendance principale cette étude met-elle en évidence chez les PME canadiennes?",
            options: [
                "Elles réduisent leurs investissements en cybersécurité",
                "Elles accordent davantage de poids aux compétences démontrées qu'au seul diplôme",
                "Elles recrutent exclusivement dans les grandes universités",
                "Elles ont résolu la pénurie de main-d'œuvre grâce à l'automatisation"
            ],
            correct: 1,
            explanation: "L'étude montre que près de 45 % des PME valorisent les projets pratiques, certifications et l'apprentissage autonome plutôt que d'exiger systématiquement un diplôme précis."
        },
        {
            id: 'r8',
            type: 'reading',
            level: 'NCLC 6',
            context: 'Culture & communauté · Bibliothèques publiques',
            passage: "Longtemps perçues uniquement comme des lieux silencieux consacrés au prêt de livres, les bibliothèques publiques canadiennes jouent aujourd'hui un rôle pivot dans l'intégration des nouveaux arrivants. On y trouve des ateliers de conversation en français, l'emprunt gratuit d'équipements numériques, ainsi que des séances d'aide à la recherche d'emploi — le tout accessible sans frais avec une simple preuve de résidence locale.",
            question: "Quel est l'objectif principal de ce paragraphe?",
            options: [
                "Expliquer pourquoi les bibliothèques ferment leurs salles de lecture",
                "Critiquer le coût élevé des abonnements municipaux",
                "Montrer l'évolution des bibliothèques vers des centres communautaires gratuits",
                "Comparer les bibliothèques canadiennes aux librairies privées"
            ],
            correct: 2,
            explanation: "Le texte illustre comment les bibliothèques ont évolué au-delà du prêt de livres pour offrir gratuitement des services communautaires et d'intégration."
        },
        {
            id: 'r9',
            type: 'reading',
            level: 'NCLC 6',
            context: 'Droits des consommateurs',
            passage: "Lorsqu'un produit acheté en ligne au Canada n'est pas livré dans les 30 jours suivant la date promise par le commerçant, le consommateur a généralement le droit d'annuler la commande par écrit et d'obtenir un remboursement intégral. Il est toutefois essentiel de conserver la confirmation de commande et les échanges de courriels afin de pouvoir prouver les délais convenus en cas de litige.",
            question: "Pourquoi le texte recommande-t-il de garder la confirmation de commande et les courriels?",
            options: [
                "Pour documenter les délais promis en cas de contestation",
                "Pour obtenir un rabais sur un prochain achat en ligne",
                "Pour prolonger automatiquement la garantie du fabricant",
                "Pour payer moins de frais de livraison"
            ],
            correct: 0,
            explanation: "Le texte précise qu'il faut conserver ces preuves « afin de pouvoir prouver les délais convenus en cas de litige »."
        },
        {
            id: 'r10',
            type: 'reading',
            level: 'NCLC 6',
            context: 'Environnement · Climat urbain',
            passage: "Pour lutter contre les îlots de chaleur durant les étés de plus en plus chauds, plusieurs municipalités canadiennes subventionnent le remplacement des toits sombres par des membranes réfléchissantes ou des toits végétalisés. Ces aménagements permettent non seulement d'abaisser la température intérieure des bâtiments sans recourir excessivement à la climatisation, mais aussi de retenir une partie des eaux de pluie lors d'orages intenses.",
            question: "Quel double avantage offrent les toits végétalisés selon le texte?",
            options: [
                "Ils éliminent le besoin de chauffage en hiver et augmentent la valeur foncière",
                "Ils produisent de l'électricité solaire et réduisent le bruit routier",
                "Ils diminuent la chaleur intérieure et aident à retenir l'eau de pluie",
                "Ils coûtent moins cher à installer que les toits traditionnels"
            ],
            correct: 2,
            explanation: "Le texte cite deux bénéfices : abaisser la température intérieure et retenir une partie des eaux de pluie."
        },
        {
            id: 'r11',
            type: 'reading',
            level: 'NCLC 7',
            context: 'Chronique · Vie numérique',
            passage: "Si les outils collaboratifs en nuage ont indéniablement accéléré la coordination entre équipes dispersées, plusieurs chercheurs soulignent un effet secondaire moins visible : la fragmentation constante de l'attention. Recevoir des notifications continues oblige le cerveau à changer de contexte des dizaines de fois par jour, ce qui réduit la qualité de la réflexion approfondie tout en donnant l'illusion d'être productif.",
            question: "Que critiquent principalement les chercheurs mentionnés dans l'extrait?",
            options: [
                "Le prix croissant des abonnements aux logiciels en nuage",
                "Le manque de sécurité des plateformes de messagerie instantanée",
                "Le fait que les équipes à distance refusent d'utiliser des outils modernes",
                "La perte de concentration profonde causée par les interruptions fréquentes"
            ],
            correct: 3,
            explanation: "Les chercheurs soulignent que les notifications continues fragmentent l'attention et réduisent la qualité de la réflexion approfondie."
        },
        {
            id: 'r12',
            type: 'reading',
            level: 'NCLC 7',
            context: 'Éducation · Formation continue',
            passage: "Au Canada, la formation continue n'est plus réservée aux réorientations de carrière tardives. De plus en plus de professionnels suivent des microprogrammes de courte durée en parallèle de leur emploi pour actualiser leurs compétences techniques ou linguistiques. Les établissements collégiaux et universitaires adaptent donc leurs horaires en proposant des cours asynchrones le soir et la fin de semaine.",
            question: "Comment les établissements d'enseignement réagissent-ils à la demande croissante de formation continue?",
            options: [
                "En rendant les cours obligatoirement en présentiel le matin",
                "En créant des cours flexibles et asynchrones adaptés aux adultes en emploi",
                "En supprimant les diplômes universitaires classiques",
                "En réservant les microprogrammes aux personnes sans emploi"
            ],
            correct: 1,
            explanation: "Le texte précise qu'ils adaptent leurs horaires en proposant des cours asynchrones le soir et la fin de semaine."
        }
    ],

    listening: [
        {
            id: 'l1',
            type: 'listening',
            level: 'NCLC 4',
            context: 'Bulletin météo · Radio-Canada',
            audio: "Bonjour, ici Radio-Canada. Il est 8 heures. Voici les prévisions pour la région de Montréal : ciel dégagé ce matin, mais les nuages s'installeront dès midi. La température maximale atteindra 16 degrés, avec des averses prévues en fin d'après-midi. Pensez à prendre un imperméable avant de quitter la maison.",
            question: "Quand la pluie est-elle attendue selon le bulletin?",
            options: [
                "Tôt le matin",
                "En fin d'après-midi",
                "Uniquement pendant la nuit",
                "Toute la journée sans interruption"
            ],
            correct: 1,
            explanation: "Le bulletin mentionne « des averses prévues en fin d'après-midi »."
        },
        {
            id: 'l2',
            type: 'listening',
            level: 'NCLC 4',
            context: 'Annonce aéroportuaire · Montréal-Trudeau',
            audio: "Attention, passagers du vol Air Canada 247 à destination de Vancouver. En raison d'un changement d'appareil, l'embarquement ne se fera plus à la porte 12 mais à la porte 18. L'embarquement prioritaire débutera dans vingt minutes. Merci de garder votre passeport et votre carte d'embarquement à portée de main.",
            question: "À quelle porte les passagers du vol 247 doivent-ils finalement se rendre?",
            options: [
                "Porte 12",
                "Porte 15",
                "Porte 18",
                "Porte 20"
            ],
            correct: 2,
            explanation: "L'annonce précise que l'embarquement a été déplacé de la porte 12 à la porte 18."
        },
        {
            id: 'l3',
            type: 'listening',
            level: 'NCLC 4',
            context: 'Boîte vocale · Clinique médicale',
            audio: "Bonjour, vous avez joint la clinique médicale du Parc. Nos bureaux sont ouverts du lundi au vendredi de 8 h 30 à 17 h, ainsi que le samedi matin jusqu'à midi pour les rendez-vous sans rendez-vous. Si vous devez annuler une consultation, veuillez nous aviser au moins 24 heures à l'avance pour éviter des frais.",
            question: "Que risque un patient qui annule son rendez-vous seulement deux heures avant l'heure prévue?",
            options: [
                "De devoir payer des frais d'annulation",
                "D'être transféré vers une autre clinique",
                "De perdre sa carte d'assurance maladie",
                "Aucun frais n'est facturé en semaine"
            ],
            correct: 0,
            explanation: "Le message indique qu'il faut aviser au moins 24 heures à l'avance pour éviter des frais."
        },
        {
            id: 'l4',
            type: 'listening',
            level: 'NCLC 5',
            context: 'Message vocal · Collègue de travail',
            audio: "Salut Marc, c'est Nadia. Je t'appelle parce que notre rencontre avec le client de Québec a été déplacée de 10 heures à 13 h 30 aujourd'hui. Comme je dois encore réviser la présentation financière ce matin, pourrais-tu m'envoyer les derniers chiffres de vente avant 11 h 30? Merci beaucoup, on se parle tantôt!",
            question: "Que demande Nadia à Marc avant 11 h 30?",
            options: [
                "D'annuler la rencontre avec le client de Québec",
                "De réserver une salle de conférence pour 10 heures",
                "De présenter le rapport financier à sa place",
                "De lui transmettre les plus récents chiffres de vente"
            ],
            correct: 3,
            explanation: "Nadia demande explicitement : « pourrais-tu m'envoyer les derniers chiffres de vente avant 11 h 30? »"
        },
        {
            id: 'l5',
            type: 'listening',
            level: 'NCLC 5',
            context: 'Annonce · Transport en commun',
            audio: "Mesdames et messieurs, votre attention s'il vous plaît. En raison d'une intervention technique à la station Berri-UQAM, le service sur la ligne verte est temporairement ralenti entre les stations Lionel-Groulx et Honoré-Beaugrand. Des autobus navettes ont été déployés en surface pour les voyageurs pressés. Nous estimons un retour à la normale vers 9 h 15.",
            question: "Quelle solution est proposée aux passagers pressés?",
            options: [
                "Utiliser les autobus navettes mis en service en surface",
                "Attendre gratuitement un taxi devant la station",
                "Prendre la ligne orange jusqu'à Honoré-Beaugrand",
                "Revenir après midi lorsque la station rouvrira"
            ],
            correct: 0,
            explanation: "L'annonce précise que des autobus navettes ont été déployés en surface pour les voyageurs pressés."
        },
        {
            id: 'l6',
            type: 'listening',
            level: 'NCLC 5',
            context: 'Service à la clientèle · Institution financière',
            audio: "Bienvenue chez Desjardins. Pour vérifier le solde de votre compte, faites le 1. Pour signaler une carte perdue ou volée, faites le 2 immédiatement ; ce service est disponible 24 heures sur 24. Pour parler à un conseiller au sujet d'un prêt hypothécaire, faites le 3 entre 8 heures et 20 heures.",
            question: "Quelle option permet d'obtenir de l'aide à toute heure du jour et de la nuit?",
            options: [
                "L'option 1 pour consulter son solde avec un conseiller",
                "L'option 2 pour déclarer une carte perdue ou volée",
                "L'option 3 pour les prêts hypothécaires",
                "Aucune option n'est offerte après 20 heures"
            ],
            correct: 1,
            explanation: "Le service pour carte perdue ou volée (option 2) est disponible 24 heures sur 24."
        },
        {
            id: 'l7',
            type: 'listening',
            level: 'NCLC 5',
            context: 'Vie quotidienne · Bibliothèque municipale',
            audio: "Avis aux usagers de la bibliothèque : la conférence gratuite sur l'histoire du cinéma québécois, initialement prévue dans la salle principale, aura lieu à l'auditorium du deuxième étage en raison du grand nombre d'inscriptions. Les portes ouvriront à 18 h 15 et le film débutera à 18 h 45 précises.",
            question: "Pourquoi la conférence a-t-elle changé de salle?",
            options: [
                "À cause d'un problème de chauffage dans la salle principale",
                "Parce que le conférencier préfère le deuxième étage",
                "Parce qu'il y a beaucoup de personnes inscrites",
                "Pour permettre la diffusion en plein air"
            ],
            correct: 2,
            explanation: "L'annonce explique que le changement a lieu « en raison du grand nombre d'inscriptions »."
        },
        {
            id: 'l8',
            type: 'listening',
            level: 'NCLC 6',
            context: 'Annonce universitaire · Examens',
            audio: "Chers étudiants, veuillez noter que la remise du travail de session est reportée de vendredi à lundi midi afin de compenser la panne informatique survenue hier soir sur le portail étudiant. Cependant, la date de l'examen final reste inchangée : il aura bien lieu mercredi prochain à 14 heures au gymnase nord.",
            question: "Quel élément du calendrier universitaire n'a PAS changé?",
            options: [
                "La date limite de remise du travail de session",
                "Le lieu de connexion au portail étudiant",
                "La tenue de l'examen final mercredi prochain à 14 h",
                "La durée totale de la session d'automne"
            ],
            correct: 2,
            explanation: "Le message précise que « la date de l'examen final reste inchangée : il aura bien lieu mercredi prochain à 14 heures »."
        },
        {
            id: 'l9',
            type: 'listening',
            level: 'NCLC 6',
            context: 'Chronique radio · Alimentation locale',
            audio: "Cet automne, plusieurs marchés publics de l'Ontario et du Québec constatent une hausse de fréquentation de près de 20 %. Malgré l'inflation, de nombreux consommateurs affirment préférer acheter des légumes de saison directement aux producteurs locaux, estimant qu'ils se conservent mieux et qu'ils réduisent le gaspillage alimentaire à la maison.",
            question: "Quelle raison principale explique que ces clients choisissent les produits locaux malgré l'inflation?",
            options: [
                "Ils pensent que ces légumes se gardent mieux et limitent le gaspillage",
                "Les marchés publics sont ouverts 24 heures sur 24",
                "Le gouvernement rembourse 20 % des achats au marché",
                "Les supermarchés ne vendent plus de légumes d'automne"
            ],
            correct: 0,
            explanation: "Les consommateurs estiment que les légumes de saison se conservent mieux et réduisent le gaspillage alimentaire."
        },
        {
            id: 'l10',
            type: 'listening',
            level: 'NCLC 6',
            context: 'Appel téléphonique · Entretien d\'embauche',
            audio: "Bonjour, ici Julien Tremblay de l'équipe recrutement chez Boréal Tech. Suite à votre entrevue de mardi, nous aimerions beaucoup vous inviter à la deuxième étape du processus. Il s'agirait d'une courte étude de cas pratique d'une heure en visioconférence avec notre directrice technique. Pourriez-vous nous rappeler pour confirmer vos disponibilités jeudi ou vendredi?",
            question: "En quoi consiste la prochaine étape du recrutement?",
            options: [
                "Une visite des bureaux de Boréal Tech mardi prochain",
                "Une signature immédiate du contrat de travail",
                "Un test écrit de trois heures en personne",
                "Une étude de cas d'une heure en visioconférence avec la directrice technique"
            ],
            correct: 3,
            explanation: "Julien précise qu'il s'agit d'« une courte étude de cas pratique d'une heure en visioconférence avec notre directrice technique »."
        },
        {
            id: 'l11',
            type: 'listening',
            level: 'NCLC 7',
            context: 'Entrevue · Urbanisme et mobilité',
            audio: "Selon notre invitée, aménager davantage de pistes cyclables protégées ne profite pas seulement aux cyclistes. Dans les quartiers où la circulation automobile a été apaisée, les commerces de proximité ont enregistré une augmentation de la clientèle piétonne, tandis que le nombre de collisions impliquant des piétons a chuté de manière notable.",
            question: "Quelle conséquence inattendue pour les commerces locaux est évoquée?",
            options: [
                "Ils ont perdu la moitié de leurs livraisons matinales",
                "Ils ont vu augmenter le nombre de clients qui se déplacent à pied",
                "Ils ont dû déménager en banlieue",
                "Ils ont réduit leurs heures d'ouverture en été"
            ],
            correct: 1,
            explanation: "L'extrait indique que les commerces de proximité ont enregistré une augmentation de la clientèle piétonne."
        },
        {
            id: 'l12',
            type: 'listening',
            level: 'NCLC 7',
            context: 'Balado · Bénévolat communautaire',
            audio: "Beaucoup de nouveaux arrivants hésitent à faire du bénévolat au début, croyant que leur français n'est pas encore assez fluide. Pourtant, s'impliquer quelques heures par semaine dans un organisme communautaire permet justement de pratiquer la langue dans des situations authentiques, de bâtir un réseau professionnel local et de mieux comprendre les codes culturels du milieu de travail canadien.",
            question: "Quel message principal l'intervenant souhaite-t-il transmettre aux nouveaux arrivants?",
            options: [
                "Il faut attendre de parler parfaitement français avant de faire du bénévolat",
                "Le bénévolat remplace officiellement un examen de langue",
                "Le bénévolat est un excellent moyen concret de pratiquer le français et de s'intégrer",
                "Les organismes communautaires recrutent uniquement des francophones natifs"
            ],
            correct: 2,
            explanation: "L'intervenant encourage le bénévolat pour pratiquer dans des situations authentiques, bâtir un réseau et comprendre les codes culturels."
        }
    ],

    writingPrompts: [
        {
            id: 'w1',
            title: 'Courriel professionnel — Demande d\'aménagement',
            titleEn: 'Workplace Email — Schedule Adjustment Request',
            category: 'Milieu de travail · NCLC 5–6',
            categoryEn: 'Workplace · NCLC 5–6',
            targetWords: 170,
            prompt: "Vous travaillez dans une entreprise canadienne et vous souhaitez suivre un cours de perfectionnement en français deux soirs par semaine. Écrivez un courriel poli et structuré à votre gestionnaire pour expliquer votre projet, demander à terminer 30 minutes plus tôt les mardis et jeudis, et proposer comment vous compenserez ce temps.",
            promptEn: "You work at a Canadian company and want to take an evening French improvement course twice a week. Write a polite, structured email in French to your manager explaining your plan, requesting to finish 30 minutes early on Tuesdays and Thursdays, and proposing how you will make up the time.",
            checklist: [
                "Formule d'appel et salutation professionnelle (ex. Bonjour Madame / Monsieur…)",
                "Présentation claire de votre demande et de vos raisons",
                "Proposition concrète pour rattraper ou organiser votre horaire",
                "Formule de politesse finale (ex. Cordialement / Merci de votre compréhension)"
            ],
            checklistEn: [
                "Professional greeting in French (e.g., Bonjour Madame / Monsieur…)",
                "Clear explanation of your request and motivation",
                "Concrete plan for making up or organizing your work hours",
                "Polite closing formula (e.g., Cordialement / Merci de votre compréhension)"
            ],
            keywords: ['bonjour', 'cours', 'français', 'horaire', 'travail', 'mardi', 'jeudi', 'merci', 'cordialement', 'équipe', 'temps', 'demande']
        },
        {
            id: 'w2',
            title: 'Lettre à un ami — Installation dans une nouvelle ville',
            titleEn: 'Letter to a Friend — Settling into a New City',
            category: 'Vie quotidienne · NCLC 5',
            categoryEn: 'Daily Life · NCLC 5',
            targetWords: 170,
            prompt: "Vous venez de vous installer dans une nouvelle ville au Canada depuis quelques mois. Écrivez un message détaillé à un(e) ami(e) pour lui raconter votre nouveau quartier, votre travail ou vos études, une difficulté que vous avez surmontée, et vos projets pour les prochains mois.",
            promptEn: "You recently moved to a new city in Canada a few months ago. Write a detailed message in French to a friend describing your new neighbourhood, your job or studies, one challenge you overcame, and your plans for the coming months.",
            checklist: [
                "Salutation chaleureuse et nouvelles personnelles",
                "Description de votre logement, quartier ou quotidien",
                "Récit au passé d'un défi ou moment marquant",
                "Projets futurs et invitation à garder le contact"
            ],
            checklistEn: [
                "Warm greeting and personal update",
                "Description of your home, neighbourhood, or daily routine",
                "Past-tense story about a challenge or memorable moment",
                "Future plans and invitation to stay in touch"
            ],
            keywords: ['salut', 'cher', 'ville', 'quartier', 'travail', 'canada', 'logement', 'semaine', 'mois', 'projet', 'bientôt', 'nouvelles']
        },
        {
            id: 'w3',
            title: 'Opinion argumentée — Télétravail et vie de quartier',
            titleEn: 'Structured Opinion — Remote Work & Local Neighbourhoods',
            category: 'Société & Opinion · NCLC 6–7',
            categoryEn: 'Society & Opinion · NCLC 6–7',
            targetWords: 180,
            prompt: "Un journal local demande l'avis de ses lecteurs : « Le télétravail est-il bénéfique pour l'équilibre de vie et les quartiers résidentiels? » Rédigez une réponse structurée présentant votre point de vue avec au moins deux arguments développés, un exemple concret et une brève conclusion.",
            promptEn: "A local newspaper asks readers: 'Is remote work beneficial for work-life balance and residential neighbourhoods?' Write a structured response in French presenting your viewpoint with at least two developed arguments, one concrete example, and a brief conclusion.",
            checklist: [
                "Introduction claire qui pose votre position",
                "Deux arguments distincts reliés par des connecteurs logiques",
                "Un exemple concret tiré de la vie quotidienne ou professionnelle",
                "Conclusion synthétique qui résume votre avis"
            ],
            checklistEn: [
                "Clear introduction stating your position",
                "Two distinct arguments linked with French logical connectors",
                "One concrete example from daily or work life",
                "Concise conclusion summarizing your point of view"
            ],
            keywords: ['télétravail', 'bureau', 'transport', 'temps', 'équilibre', 'quartier', 'équipe', 'avantage', 'cependant', 'exemple', 'conclusion', 'avis']
        }
    ],

    speakingPrompts: [
        {
            id: 's1',
            title: 'Routine et équilibre de vie',
            titleEn: 'Daily Routine & Work-Life Balance',
            category: 'Vie quotidienne · NCLC 5',
            categoryEn: 'Daily Life · NCLC 5',
            targetSeconds: 60,
            prompt: "Décrivez une journée typique de votre semaine (travail, études, déplacements, loisirs) et expliquez ce que vous aimeriez améliorer dans votre organisation pour avoir un meilleur équilibre.",
            promptEn: "In French, describe a typical weekday (work, studies, commute, hobbies) and explain what you would like to improve in your schedule for better work-life balance.",
            hints: [
                "Commencez par situer votre rythme habituel (le matin, pendant la journée, le soir).",
                "Utilisez des marqueurs temporels : d'abord, ensuite, puis, enfin.",
                "Terminez avec un souhait au conditionnel : j'aimerais, je voudrais..."
            ],
            hintsEn: [
                "Start by outlining your usual pace (le matin, pendant la journée, le soir).",
                "Use French time markers: d'abord, ensuite, puis, enfin.",
                "Finish with a conditional wish: j'aimerais, je voudrais..."
            ]
        },
        {
            id: 's2',
            title: 'Conseiller un nouvel arrivant',
            titleEn: 'Advising a Newcomer to Canada',
            category: 'Expérience & Conseils · NCLC 5–6',
            categoryEn: 'Experience & Advice · NCLC 5–6',
            targetSeconds: 75,
            prompt: "Un ami arrive bientôt au Canada pour la première fois et vous demande vos meilleurs conseils pour réussir ses premiers mois (logement, hiver, intégration, pratique du français). Parlez-lui pendant au moins une minute.",
            promptEn: "A friend is moving to Canada for the first time and asks for your best advice for their first few months (housing, winter, settling in, practicing French). Speak in French for at least one minute.",
            hints: [
                "Donnez 2 ou 3 conseils pratiques précis avec des exemples.",
                "Utilisez des expressions de conseil : je te conseille de, il vaut mieux, n'hésite pas à...",
                "Mentionnez un défi réaliste et comment le surmonter."
            ],
            hintsEn: [
                "Give 2 or 3 practical tips with concrete examples.",
                "Use French advice phrases: je te conseille de, il vaut mieux, n'hésite pas à...",
                "Mention one realistic challenge and how to handle it."
            ]
        },
        {
            id: 's3',
            title: 'Donner et justifier son opinion',
            titleEn: 'Expressing & Justifying an Opinion',
            category: 'Argumentation · NCLC 6–7',
            categoryEn: 'Argumentation · NCLC 6–7',
            targetSeconds: 90,
            prompt: "Selon vous, faut-il privilégier les transports en commun ou la voiture dans les grandes villes canadiennes? Présentez votre opinion avec deux raisons précises et une nuance.",
            promptEn: "In French, discuss whether major Canadian cities should prioritize public transit or cars. Present your viewpoint with two clear reasons and one nuance.",
            hints: [
                "Annoncez clairement votre point de vue dès les premières secondes.",
                "Développez deux raisons (coût, environnement, circulation, hiver).",
                "Ajoutez une nuance avec « cependant », « toutefois » ou « par contre »."
            ],
            hintsEn: [
                "State your viewpoint clearly in the first few seconds.",
                "Develop two concrete reasons (cost, environment, traffic, winter).",
                "Add a nuance using « cependant », « toutefois », or « par contre »."
            ]
        }
    ]
};
