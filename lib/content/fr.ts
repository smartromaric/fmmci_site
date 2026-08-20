/**
 * Le contenu français. C'est la référence : `Content = typeof fr`, et l'anglais
 * doit en avoir exactement la forme.
 *
 * Règle tenue d'un bout à l'autre : rien n'est inventé. Tous les faits
 * proviennent du site actuel (fmmci.net, page d'accueil) ou sont des
 * descriptions de domaine qui n'engagent aucune référence du groupe. Ce qui
 * manque est listé dans `gaps` et affiché sur la page concernée.
 */
import type { Article, Division, Product, Sector } from "@/lib/content/types";
import type {
  DivisionSlug,
  GroupSlug,
  SectorSlug,
  SentinelSlug,
  SupermapSlug,
} from "@/lib/routes";

const divisions: Record<DivisionSlug, Division> = {
  technologie: {
    name: "F&MMCI Technologie",
    line: "Données, systèmes, réseaux et cybersécurité.",
    kicker: "Division",
    title: "F&MMCI Technologie",
    lede: "La division qui porte les systèmes d'information du groupe : de la donnée brute jusqu'aux plateformes qui la surveillent.",
    offers: [
      "Data science et informatique décisionnelle",
      "Intégration et développement système",
      "Multimédia services",
      "TIC et cybersécurité",
      "SENTINEL — plateformes de sécurité et de surveillance",
    ],
    blocks: [
      {
        heading: "Cinq lignes de métier",
        body: "La division couvre la chaîne complète : produire la donnée, la faire circuler entre les systèmes, la protéger, puis en tirer une décision. Le pôle géospatial, SuperMap CI, en est issu et a pris son autonomie.",
      },
      {
        heading: "Ce que cela suppose",
        body: "Une intégration de systèmes se juge sur trois points : la maîtrise des interfaces existantes, la capacité à reprendre l'exploitation, et la sécurité du tout. Ce sont ces trois points qu'une consultation devrait mettre sur la table.",
      },
    ],
    gaps: [
      "Références de projets livrés — client, année, périmètre.",
      "Effectifs et compétences de la division.",
      "Certifications et partenariats éditeurs (hors Supergeo/SuperMap).",
      "Modalités d'exploitation : infogérance, astreinte, niveaux de service.",
    ],
  },
  equipement: {
    name: "F&MMCI Équipement",
    line: "Transformation et distribution de l'énergie électrique.",
    kicker: "Division",
    title: "F&MMCI Équipement",
    lede: "Le matériel qui tient un réseau électrique debout : transformer, réguler, distribuer.",
    offers: [
      "Transformateurs de distribution",
      "Transformateurs industriels",
      "Contrôleurs de tension automatiques",
      "Packages de sous-stations",
    ],
    blocks: [
      {
        heading: "Quatre familles de matériel",
        body: "Un transformateur de distribution abaisse la moyenne tension au niveau utilisable par un quartier ou un site. Un transformateur industriel répond aux contraintes d'un procédé précis. Un contrôleur de tension automatique corrige la dérive du réseau sans intervention. Un package de sous-station regroupe l'ensemble dans un poste livré prêt à raccorder.",
      },
      {
        heading: "Ce qui se décide en amont",
        body: "Sur ce type de matériel, tout se joue avant la commande : puissance, couplage, niveau d'isolement, régime de neutre, conditions climatiques d'installation. Une fiche produit ne remplace jamais une note de dimensionnement.",
      },
    ],
    gaps: [
      "Marques et constructeurs distribués.",
      "Gammes de puissance et de tension couvertes.",
      "Normes de référence appliquées (CEI, ANSI, autres).",
      "Délais d'approvisionnement, garantie, service après-vente et pièces.",
    ],
  },
  "supermap-ci": {
    name: "SuperMap CI",
    line: "Distribution exclusive des suites SIG Supergeo et SuperMap.",
    kicker: "Division",
    title: "SuperMap CI",
    lede: "F&MMCI est en partenariat exclusif avec Supergeo et SuperMap pour la commercialisation et la distribution de leurs suites logicielles en Côte d'Ivoire et en Afrique de l'Ouest.",
    offers: [
      "SuperMap iDesktop 11i",
      "SuperMap iServer 11i",
      "SuperMap iMobile",
      "SuperMap iManager et iPortal",
      "Plateforme de développement",
    ],
    blocks: [
      {
        heading: "Une suite, pas un logiciel",
        body: "Un système d'information géographique se déploie rarement d'un seul tenant : on produit la donnée au bureau, on la publie sur un serveur, on la collecte sur le terrain, on la partage dans un portail, et on administre l'ensemble. La suite couvre ces cinq moments.",
      },
      {
        heading: "Le rôle du distributeur",
        body: "L'exclusivité territoriale porte sur la commercialisation et la distribution. Les questions de licence, de version et de support éditeur se traitent donc ici, en Côte d'Ivoire, plutôt qu'à l'autre bout d'une chaîne de revente.",
      },
    ],
    gaps: [
      "Modèle de licence proposé localement et grilles tarifaires.",
      "Support technique : niveaux, langue, délais d'intervention.",
      "Formations et certifications proposées aux équipes clientes.",
      "Références de déploiements en Côte d'Ivoire.",
    ],
  },
  motors: {
    name: "F&MMCI Motors",
    line: "Véhicules électriques et transport intelligent.",
    kicker: "Division",
    title: "F&MMCI Motors",
    lede: "La mobilité électrique et les applications qui l'accompagnent.",
    offers: ["Distribution de véhicules électriques", "Transport intelligent et applications"],
    blocks: [
      {
        heading: "Deux métiers qui n'en font qu'un",
        body: "Un véhicule électrique n'est pas seulement un véhicule : c'est un point du réseau. Le distribuer suppose de traiter la recharge, l'entretien et le suivi de flotte au même titre que la vente. C'est la raison pour laquelle la distribution et les applications de transport sont portées par la même division.",
      },
      {
        heading: "Ce qu'un acheteur doit pouvoir vérifier",
        body: "Autonomie annoncée en conditions locales, disponibilité des pièces, réseau et puissance de recharge, prise en charge de la garantie constructeur. Aucune de ces réponses ne peut être donnée à la place du groupe.",
      },
    ],
    gaps: [
      "Marques et modèles distribués, avec homologation en Côte d'Ivoire.",
      "Réseau de recharge : points existants ou partenariats.",
      "Atelier, pièces détachées et prise en charge de la garantie.",
      "Applications de transport : nom, fonctions, état d'avancement.",
    ],
  },
  "immobilier-btp": {
    name: "Immobilier & BTP",
    line: "Patrimoine, infrastructures et construction.",
    kicker: "Division",
    title: "Immobilier & BTP",
    lede: "Bâtir, exploiter, valoriser — la division qui travaille sur le sol.",
    offers: [
      "Immobilier et gestion du patrimoine",
      "Infrastructures et construction",
      "Index Immobilier",
      "Hôtellerie et restauration",
    ],
    blocks: [
      {
        heading: "De la parcelle à l'exploitation",
        body: "La division couvre deux temps distincts : celui du chantier — infrastructures, construction — et celui qui suit, la gestion du patrimoine bâti. L'activité d'hôtellerie et de restauration relève de ce second temps.",
      },
      {
        heading: "Index Immobilier",
        body: "Le site actuel présente Index Immobilier comme une entrée à part entière de la division. Sa nature exacte — plateforme, catalogue, service — reste à préciser.",
      },
    ],
    gaps: [
      "Nature exacte d'Index Immobilier et adresse de la plateforme.",
      "Programmes immobiliers et chantiers de référence.",
      "Agréments, qualifications et assurances professionnelles.",
      "Établissements hôteliers exploités ou gérés.",
    ],
  },
  "ressources-energies": {
    name: "Ressources naturelles & énergies",
    line: "Ressources naturelles et production d'énergie.",
    kicker: "Division",
    title: "Ressources naturelles & énergies",
    lede: "La division amont : ce qu'on extrait, ce qu'on produit, ce qu'on raccorde.",
    offers: ["Ressources naturelles", "Énergies"],
    blocks: [
      {
        heading: "Deux volets déclarés",
        body: "Le site actuel nomme deux volets — ressources naturelles et énergies — sans en détailler le contenu. C'est la division la moins documentée du groupe, et celle dont le périmètre demande à être posé le plus clairement : négoce, exploitation, ingénierie et production d'énergie ne se plaident pas de la même façon.",
      },
    ],
    gaps: [
      "Périmètre réel : négoce, exploitation, ingénierie, production ?",
      "Filières concernées et zones géographiques.",
      "Titres, permis et autorisations détenus.",
      "Partenaires industriels et financiers.",
    ],
  },
};

const sectors: Record<SectorSlug, Sector> = {
  telecoms: {
    name: "Télécoms",
    lede: "Les réseaux qui transportent la donnée, et les systèmes qui les surveillent.",
    blocks: [
      {
        heading: "Ce que le groupe peut y adresser",
        body: "Un opérateur achète rarement un produit isolé : il achète une alimentation fiable de ses sites, une supervision de son réseau et une lecture géographique de sa couverture.",
        bullets: [
          "Alimentation et sous-stations des sites techniques — F&MMCI Équipement",
          "Supervision, cybersécurité et intégration — F&MMCI Technologie",
          "Cartographie de couverture et planification — SuperMap CI",
        ],
      },
    ],
    gaps: ["Références clients dans le secteur, avec périmètre et année."],
  },
  energies: {
    name: "Énergies",
    lede: "De la production au comptage : transformer, réguler, distribuer.",
    blocks: [
      {
        heading: "Ce que le groupe peut y adresser",
        body: "C'est le secteur où deux divisions se rejoignent : le matériel de transformation d'un côté, la donnée d'exploitation de l'autre.",
        bullets: [
          "Transformateurs, régulateurs et packages de sous-stations — F&MMCI Équipement",
          "Périmètre amont : ressources et production — Ressources naturelles & énergies",
          "Cartographie du réseau et des postes — SuperMap CI",
        ],
      },
    ],
    gaps: ["Références clients dans le secteur, avec périmètre et année."],
  },
  "secteur-public": {
    name: "Secteur public",
    lede: "Les administrations et les collectivités — les premiers clients cités par le groupe.",
    blocks: [
      {
        heading: "Ce que le groupe peut y adresser",
        body: "Une administration qui s'équipe en géospatial achète d'abord une capacité interne : produire sa donnée, la publier, la partager entre services, la tenir à jour.",
        bullets: [
          "Suite SIG complète et formation des équipes — SuperMap CI",
          "Intégration aux systèmes existants et cybersécurité — F&MMCI Technologie",
          "Équipement électrique des sites publics — F&MMCI Équipement",
        ],
      },
    ],
    gaps: [
      "Marchés publics remportés et attestations de bonne exécution.",
      "Agréments et enregistrements administratifs.",
    ],
  },
  "industrie-manufacturiere": {
    name: "Industrie manufacturière",
    lede: "Alimenter le site, superviser le procédé, exploiter la donnée de production.",
    blocks: [
      {
        heading: "Ce que le groupe peut y adresser",
        body: "Un arrêt de production coûte plus cher que l'équipement qui l'aurait évité. C'est par là que la conversation commence.",
        bullets: [
          "Transformateurs industriels et régulation de tension — F&MMCI Équipement",
          "Informatique décisionnelle sur les données de production — F&MMCI Technologie",
          "Sécurité des sites — SENTINEL",
        ],
      },
    ],
    gaps: ["Références industrielles, avec type de site et puissance installée."],
  },
  "banque-et-finance": {
    name: "Banque et finance",
    lede: "Continuité de service, sécurité des systèmes, exploitation de la donnée.",
    blocks: [
      {
        heading: "Ce que le groupe peut y adresser",
        body: "Trois exigences se cumulent : ne jamais s'arrêter, ne jamais fuir, et savoir ce que disent ses propres données.",
        bullets: [
          "TIC et cybersécurité — F&MMCI Technologie",
          "Data science et informatique décisionnelle — F&MMCI Technologie",
          "Sécurité physique des agences — SENTINEL",
        ],
      },
    ],
    gaps: ["Références bancaires et conformité aux exigences du régulateur."],
  },
  sante: {
    name: "Santé",
    lede: "Systèmes d'information, équipement des sites, lecture géographique de l'offre de soins.",
    blocks: [
      {
        heading: "Ce que le groupe peut y adresser",
        body: "La carte est un outil de santé publique : savoir où sont les structures, à quelle distance, avec quelle capacité, change les décisions d'implantation.",
        bullets: [
          "Cartographie sanitaire et analyse d'accessibilité — SuperMap CI",
          "Intégration des systèmes d'information — F&MMCI Technologie",
          "Alimentation électrique secourue des sites — F&MMCI Équipement",
        ],
      },
    ],
    gaps: ["Références dans le secteur de la santé, publiques ou privées."],
  },
  automobile: {
    name: "Automobile",
    lede: "Distribution, électrification, gestion de flotte.",
    blocks: [
      {
        heading: "Ce que le groupe peut y adresser",
        body: "Le passage à l'électrique déplace la valeur du véhicule vers son infrastructure : recharge, suivi, entretien.",
        bullets: [
          "Distribution de véhicules électriques — F&MMCI Motors",
          "Applications de transport intelligent — F&MMCI Motors",
          "Raccordement et postes de recharge — F&MMCI Équipement",
        ],
      },
    ],
    gaps: ["Marques représentées et volumes distribués."],
  },
  education: {
    name: "Éducation",
    lede: "Équiper, outiller, et former aux outils géospatiaux.",
    blocks: [
      {
        heading: "Ce que le groupe peut y adresser",
        body: "Un établissement qui enseigne le géospatial a besoin de licences, de données d'exercice et de formateurs — les trois, pas l'un des trois.",
        bullets: [
          "Licences académiques et supports — SuperMap CI",
          "Plateformes et intégration — F&MMCI Technologie",
        ],
      },
    ],
    gaps: [
      "Programme académique : licences, tarifs, conventions avec les établissements.",
      "Formations dispensées et certifications délivrées.",
    ],
  },
  assurance: {
    name: "Assurance",
    lede: "Cartographier le risque, l'analyser, le suivre dans le temps.",
    blocks: [
      {
        heading: "Ce que le groupe peut y adresser",
        body: "Un risque qui n'est pas situé n'est pas mesuré. La donnée géographique est ici un outil de tarification autant qu'un outil de gestion.",
        bullets: [
          "Analyse spatiale du risque — SuperMap CI",
          "Informatique décisionnelle sur les portefeuilles — F&MMCI Technologie",
        ],
      },
    ],
    gaps: ["Références auprès de compagnies d'assurance."],
  },
  "aeronautique-et-defense": {
    name: "Aéronautique et défense",
    lede: "Surveillance, sécurité des emprises, technologies géospatiales.",
    blocks: [
      {
        heading: "Ce que le groupe peut y adresser",
        body: "Le site actuel rattache ce secteur au groupe et mentionne une participation à un salon de technologie spatiale à Berlin en 2023. Le reste du périmètre demande à être précisé.",
        bullets: [
          "Plateformes de sécurité et de surveillance — SENTINEL",
          "Imagerie et données géospatiales — SuperMap CI",
        ],
      },
    ],
    gaps: [
      "Périmètre exact : civil, souverain, ou les deux ?",
      "Habilitations, agréments et contraintes d'exportation applicables.",
      "Partenaires industriels du secteur.",
    ],
  },
  "infrastructure-et-transport": {
    name: "Infrastructure et transport",
    lede: "Construire, exploiter, fluidifier.",
    blocks: [
      {
        heading: "Ce que le groupe peut y adresser",
        body: "Trois divisions se croisent ici : celle qui bâtit, celle qui alimente, celle qui mesure.",
        bullets: [
          "Infrastructures et construction — Immobilier & BTP",
          "Transport intelligent et applications — F&MMCI Motors",
          "Référentiel géographique des réseaux — SuperMap CI",
        ],
      },
    ],
    gaps: ["Chantiers de référence et qualifications de l'entreprise."],
  },
  environnement: {
    name: "Environnement",
    lede: "Observer le territoire, suivre les ressources, documenter le changement.",
    blocks: [
      {
        heading: "Ce que le groupe peut y adresser",
        body: "Le suivi environnemental est un métier de séries : deux images à deux dates disent plus qu'un rapport. Encore faut-il un référentiel stable pour les comparer.",
        bullets: [
          "Télédétection et analyse multi-dates — SuperMap CI",
          "Suivi des ressources — Ressources naturelles & énergies",
        ],
      },
    ],
    gaps: ["Projets de suivi environnemental menés, et données sources utilisées."],
  },
  "services-conseils": {
    name: "Services-conseils",
    lede: "Le temps d'avant : cadrer, arbitrer, choisir.",
    blocks: [
      {
        heading: "Ce que le groupe peut y adresser",
        body: "La plupart des projets techniques échouent avant d'avoir commencé, sur un périmètre mal posé. Le conseil sert à écrire ce périmètre — pas à vendre la suite.",
        bullets: [
          "Cadrage et architecture technique",
          "Choix d'outillage géospatial",
          "Schéma directeur des systèmes d'information",
        ],
      },
    ],
    gaps: [
      "Offre de conseil formalisée : livrables, durée, mode de facturation.",
      "Consultants et références de missions.",
    ],
  },
};

const supermap: Record<SupermapSlug, Product> = {
  "idesktop-11i": {
    name: "SuperMap iDesktop 11i",
    line: "Le poste de production de la donnée.",
    kicker: "SuperMap CI",
    title: "SuperMap iDesktop 11i",
    lede: "Le logiciel de bureau de la suite : produire, éditer, analyser et mettre en carte.",
    blocks: [
      {
        heading: "À quoi il sert",
        body: "C'est le poste où la donnée naît et se corrige : saisie et nettoyage des géométries, construction des topologies, analyses spatiales, puis mise en page cartographique avant publication.",
      },
    ],
    gaps: [
      "Configuration requise et modules retenus pour le marché ivoirien.",
      "Modalités de licence et tarif local.",
    ],
  },
  "iserver-11i": {
    name: "SuperMap iServer 11i",
    line: "Le serveur qui publie et qui calcule.",
    kicker: "SuperMap CI",
    title: "SuperMap iServer 11i",
    lede: "La brique serveur : publier des services de cartes, de données, de 3D et d'analyse, consommables par n'importe quelle application.",
    blocks: [
      {
        heading: "À quoi il sert",
        body: "Publier une carte, c'est en faire un service que d'autres applications peuvent appeler. C'est aussi ce qui permet de déporter les calculs lourds du poste de travail vers le serveur.",
      },
    ],
    gaps: [
      "Standards d'interopérabilité effectivement activés dans la version distribuée.",
      "Dimensionnement recommandé et modèle de licence serveur.",
    ],
  },
  imobile: {
    name: "SuperMap iMobile",
    line: "La donnée collectée sur le terrain.",
    kicker: "SuperMap CI",
    title: "SuperMap iMobile",
    lede: "Le volet mobile : relever, vérifier et mettre à jour la donnée là où elle se trouve.",
    blocks: [
      {
        heading: "À quoi il sert",
        body: "Un référentiel géographique se périme vite. La collecte mobile est ce qui le tient à jour — à condition de fonctionner hors couverture réseau et de se synchroniser ensuite sans perte.",
      },
    ],
    gaps: [
      "Systèmes mobiles pris en charge et fonctionnement hors ligne.",
      "Compatibilité avec les récepteurs GNSS utilisés localement.",
    ],
  },
  "imanager-iportal": {
    name: "SuperMap iManager et iPortal",
    line: "Administrer d'un côté, partager de l'autre.",
    kicker: "SuperMap CI",
    title: "SuperMap iManager et iPortal",
    lede: "Deux compléments qui répondent à deux questions distinctes : qui exploite le système, et qui accède à ses ressources.",
    blocks: [
      {
        heading: "iManager",
        body: "Le volet exploitation : déployer les services, les surveiller, ajuster les ressources d'une infrastructure géospatiale.",
      },
      {
        heading: "iPortal",
        body: "Le volet partage : un point d'entrée où les ressources, les cartes et les applications sont catalogués, avec des droits par utilisateur et par groupe.",
      },
    ],
    gaps: ["Modes de déploiement retenus et intégration à l'annuaire du client."],
  },
  "dev-platform": {
    name: "Plateforme de développement",
    line: "De quoi construire sa propre application.",
    kicker: "SuperMap CI",
    title: "Plateforme de développement",
    lede: "Les kits de développement de la suite, pour les équipes qui veulent bâtir leur propre application au lieu d'en configurer une.",
    blocks: [
      {
        heading: "À quoi cela sert",
        body: "Un besoin métier finit toujours par déborder du cadre d'un logiciel standard. Les kits de développement permettent alors d'embarquer les fonctions géospatiales dans une application maison, plutôt que d'adapter le métier à l'outil.",
      },
    ],
    gaps: [
      "Kits effectivement distribués et langages couverts.",
      "Documentation, accompagnement et support aux équipes de développement.",
    ],
  },
};

const group: Record<GroupSlug, Article> = {
  vision: {
    kicker: "Le groupe",
    title: "Notre vision",
    lede: "Cette page existe dans la navigation du site actuel, mais son contenu n'est pas accessible en ligne.",
    blocks: [
      {
        heading: "Pourquoi cette page est vide",
        body: "La refonte ne remplit pas les pages avec du texte plausible. Une vision d'entreprise n'est pas un exercice de style : elle engage la direction, et elle doit venir d'elle.",
      },
    ],
    gaps: [
      "Un paragraphe de vision, signé par la direction.",
      "L'horizon visé : trois ans, cinq ans, dix ans ?",
      "Le périmètre géographique visé au-delà de la Côte d'Ivoire.",
    ],
  },
  valeurs: {
    kicker: "Le groupe",
    title: "Nos valeurs",
    lede: "Cette page existe dans la navigation du site actuel, mais son contenu n'est pas accessible en ligne.",
    blocks: [
      {
        heading: "Ce qui rendrait cette page utile",
        body: "Une liste de valeurs se lit en trois secondes et ne convainc personne. Ce qui convainc, c'est une valeur suivie de la décision qu'elle a fait prendre. Trois valeurs adossées à trois décisions valent mieux que huit mots seuls.",
      },
    ],
    gaps: [
      "Trois à cinq valeurs, formulées par la direction.",
      "Pour chacune, une décision concrète qu'elle a orientée.",
      "Le cas échéant : charte éthique, code de conduite, engagements RSE.",
    ],
  },
  activites: {
    kicker: "Le groupe",
    title: "Qu'est-ce que nous faisons ?",
    lede: "F&MMCI fournit des produits de technologie, d'ingénierie et de science aux clients du gouvernement et aux entreprises de treize secteurs professionnels.",
    blocks: [
      {
        heading: "Le métier, tel que le groupe le décrit",
        body: "Télécoms, énergies, industrie manufacturière, sécurité nationale, banque et finance, santé, automobile, assurance, aéronautique et défense, hôtellerie et voyage, infrastructure et transport, environnement, éducation : le groupe se présente comme un fournisseur multisectoriel, et non comme un spécialiste d'un domaine unique.",
      },
      {
        heading: "Les partenariats",
        body: "F&MMCI travaille avec des sociétés internationales en Afrique et en Asie pour la mise en place de services professionnels fondés sur des technologies avancées. Le partenariat le plus explicite est l'exclusivité Supergeo et SuperMap pour la Côte d'Ivoire et l'Afrique de l'Ouest.",
      },
    ],
    gaps: [
      "Année de création et forme juridique du groupe.",
      "Liste des partenaires internationaux, au-delà de Supergeo et SuperMap.",
      "Filiales, participations et implantations.",
    ],
  },
  direction: {
    kicker: "Le groupe",
    title: "La direction",
    lede: "Cette page existe dans la navigation du site actuel, mais son contenu n'est pas accessible en ligne.",
    blocks: [
      {
        heading: "Une page qui se remplit avec des personnes réelles",
        body: "Aucun nom, aucune fonction et aucun portrait ne sera inventé ici. Une page direction sans personnes n'est pas une page à écrire : c'est une page à photographier.",
      },
    ],
    gaps: [
      "Noms, fonctions et parcours des membres de la direction.",
      "Portraits photographiques, avec droit d'usage.",
      "Organigramme du groupe et rattachement des divisions.",
    ],
  },
};

const sentinelPlatforms: Record<SentinelSlug, Article> = {
  "plateforme-de-securite": {
    kicker: "SENTINEL",
    title: "Plateforme de sécurité",
    lede: "L'une des deux plateformes SENTINEL nommées par le site actuel. Sa description fonctionnelle n'y figure pas.",
    blocks: [
      {
        heading: "Ce qui manque, et pourquoi ça compte",
        body: "Sur un produit de sécurité, l'imprécision se paie deux fois : elle empêche l'acheteur de comparer, et elle expose le vendeur. Une page produit doit dire ce que la plateforme protège, contre quoi, et comment elle s'intègre à l'existant.",
      },
    ],
    gaps: [
      "Nature de la plateforme : contrôle d'accès, vidéoprotection, sécurité des systèmes d'information ?",
      "Composants matériels et logiciels, et éditeur d'origine.",
      "Modes de déploiement : sur site, hébergé, hybride.",
      "Références et conformité réglementaire applicable.",
    ],
  },
  "plateforme-de-surveillance": {
    kicker: "SENTINEL",
    title: "Plateforme de surveillance",
    lede: "La seconde plateforme SENTINEL nommée par le site actuel. Sa description fonctionnelle n'y figure pas non plus.",
    blocks: [
      {
        heading: "Ce qui manque, et pourquoi ça compte",
        body: "Surveiller un site, un réseau ou un territoire ne mobilise ni les mêmes capteurs, ni les mêmes obligations légales. Tant que l'objet surveillé n'est pas nommé, la page ne peut rien affirmer.",
      },
    ],
    gaps: [
      "Objet de la surveillance : site, réseau, flotte, territoire ?",
      "Capteurs et sources de données exploités.",
      "Traitement des données personnelles et base légale.",
      "Supervision : centre d'exploitation, astreinte, niveaux de service.",
    ],
  },
};

export const fr = {
  meta: {
    title: "F&MMCI — Technologie, ingénierie et science, Côte d'Ivoire",
    description:
      "F&MMCI fournit des produits de technologie, d'ingénierie et de science aux clients du gouvernement et aux entreprises de treize secteurs professionnels, en Côte d'Ivoire et en Afrique de l'Ouest.",
  },

  ui: {
    skip: "Aller au contenu",
    menu: "Menu",
    close: "Fermer",
    openMenu: "Ouvrir le menu",
    scroll: "Faites défiler",
    back: "Retour",
    home: "Accueil",
    readMore: "En savoir plus",
    theme: "Basculer le thème",
    themeDark: "Sombre",
    themeLight: "Clair",
    locale: "Langue",
    localeName: "Français",
    offers: "Lignes de métier",
    related: "À voir aussi",
    allDivisions: "Toutes les divisions",
    allSectors: "Tous les secteurs",
    sceneLabel: "Scène : le territoire ivoirien en couches",
    sceneCaption: "Districts de Côte d'Ivoire",
    reducedMotion: "Animation réduite : la scène est affichée dans un état fixe.",
  },

  gaps: {
    title: "À fournir par le groupe",
    lede: "Ces informations n'existent nulle part sur le site actuel. Elles ne seront pas inventées : ce bloc disparaît dès qu'elles sont fournies.",
    footnote: "Bloc de chantier — visible en préproduction, à retirer avant mise en ligne.",
  },

  nav: {
    groupe: "Groupe",
    divisions: "Divisions",
    secteurs: "Secteurs",
    supermap: "SuperMap CI",
    sentinel: "SENTINEL",
    contact: "Contact",
  },

  home: {
    hero: {
      kicker: "Groupe F&MMCI · Côte d'Ivoire & Afrique de l'Ouest",
      baseline:
        "Des produits de technologie, d'ingénierie et de science, pour l'État et pour l'industrie.",
      legal: "Fournisseur & Multiservices Maroc Côte d'Ivoire",
    },

    manifesto: {
      kicker: "Le groupe",
      title: "Six divisions, un seul interlocuteur.",
      body: [
        "F&MMCI fournit des produits de technologie, d'ingénierie et de science aux clients du gouvernement et aux entreprises de treize secteurs professionnels — des télécoms à la santé, de l'énergie à l'aéronautique.",
        "Le groupe travaille en partenariat avec des sociétés internationales en Afrique et en Asie pour la mise en place de services professionnels fondés sur des technologies avancées.",
      ],
      marks: [
        { value: "6", label: "divisions" },
        { value: "13", label: "secteurs professionnels" },
        {
          value: "1",
          label: "partenariat exclusif",
          note: "Supergeo et SuperMap, pour la Côte d'Ivoire et l'Afrique de l'Ouest",
        },
      ],
    },

    divisions: {
      kicker: "Nos divisions",
      title: "Ce que le groupe sait faire",
      lede: "Six métiers distincts, une même exigence d'ingénierie. Chacun a son catalogue, ses partenaires et ses interlocuteurs.",
      hint: "Chaque division allume sa lecture du territoire.",
      motifs: {
        technologie: "Signal",
        equipement: "Maillage",
        "supermap-ci": "Couches",
        motors: "Flux",
        "immobilier-btp": "Élévation",
        "ressources-energies": "Ressources",
      } as Record<DivisionSlug, string>,
    },

    supermap: {
      kicker: "SuperMap CI",
      title: "Le territoire, couche par couche",
      lede: "F&MMCI est en partenariat exclusif avec Supergeo et SuperMap pour la commercialisation et la distribution des suites iDesktop, iServer, iMobile, iManager et iPortal en Côte d'Ivoire et en Afrique de l'Ouest.",
      body: "Un système d'information géographique n'empile pas des images : il empile des couches interrogeables. C'est ce que montre la scène — quatorze districts réels, séparés en quatre plans.",
      cta: "Voir la suite logicielle",
    },

    sentinel: {
      kicker: "F&MMCI Technologie",
      title: "SENTINEL",
      lede: "Deux plateformes portées par la division Technologie : l'une de sécurité, l'autre de surveillance.",
      body: "Le site actuel les nomme sans les décrire. Cette refonte les nomme aussi — et dit ce qu'il manque pour en faire des pages produit.",
      cta: "Voir SENTINEL",
    },

    sectors: {
      kicker: "Secteurs professionnels",
      title: "Treize secteurs, une seule porte d'entrée",
      lede: "Le groupe ne se présente pas comme le spécialiste d'un domaine, mais comme un fournisseur multisectoriel. Voici les treize secteurs qu'il déclare servir.",
    },

    events: {
      kicker: "Nos évènements",
      title: "Là où le groupe se déplace",
      lede: "Un seul déplacement est documenté sur le site actuel. Il est repris ici tel quel, sans être complété.",
      items: [
        {
          date: "2 — 5 février 2023",
          place: "Berlin, Allemagne",
          body: "F&MMCI a participé à un événement de technologie spatiale.",
        },
      ],
      gaps: [
        "Nom exact du salon de Berlin, et nature de la participation (visite, stand, intervention).",
        "Déplacements et salons depuis 2023.",
        "Photographies, avec droit d'usage.",
      ],
    },

    reach: {
      kicker: "Afrique · Asie",
      title: "Un ancrage ivoirien, des partenaires sur deux continents",
      body: "Le groupe opère depuis la Côte d'Ivoire et s'appuie sur des partenariats en Afrique et en Asie. C'est de là que vient son catalogue : d'une chaîne courte entre un constructeur, un éditeur et le terrain.",
      cta: "Écrire au groupe",
    },
  },

  divisions,
  sectors,
  supermap,
  group,

  sentinel: {
    index: {
      kicker: "F&MMCI Technologie",
      title: "SENTINEL",
      lede: "SENTINEL regroupe deux plateformes nommées par le site actuel : une plateforme de sécurité et une plateforme de surveillance.",
      blocks: [
        {
          heading: "Deux plateformes, deux métiers",
          body: "La sécurité protège un périmètre : elle empêche. La surveillance observe un objet dans la durée : elle documente. Confondre les deux dans une même promesse est le meilleur moyen de ne convaincre sur ni l'une ni l'autre.",
        },
      ],
      gaps: [
        "Origine de SENTINEL : développement interne du groupe, ou solution éditeur intégrée ?",
        "Marque déposée ou nom d'usage ?",
      ],
    } as Article,
    platforms: sentinelPlatforms,
  },

  contact: {
    kicker: "Contact",
    title: "Écrire au groupe",
    lede: "Décrivez votre besoin en quelques lignes. Précisez la division concernée si vous la connaissez — cela fait gagner un aller-retour.",
    form: {
      name: "Nom",
      organisation: "Organisation",
      email: "Adresse e-mail",
      subject: "Division ou sujet",
      message: "Votre demande",
      submit: "Envoyer",
      sending: "Envoi…",
      required: "Ce champ est nécessaire.",
      invalidEmail: "Cette adresse e-mail n'a pas une forme valide.",
      success: "Message transmis. Une réponse vous parviendra à l'adresse indiquée.",
      error: "L'envoi a échoué. Réessayez, ou passez par les liens ci-contre.",
      /** État honnête : la réception n'est pas branchée. */
      notConfigured:
        "La réception des messages n'est pas encore branchée sur ce site. Rien n'a été envoyé — et rien ne prétendra le contraire tant que la boîte de destination n'est pas configurée.",
      notConfiguredHint:
        "En attendant, la page LinkedIn du groupe est le canal vérifiable. Les coordonnées directes doivent être fournies par le groupe.",
    },
    channels: {
      title: "Canaux vérifiables",
      lede: "Ces comptes sont ceux liés depuis le site actuel. Aucune adresse postale, aucun téléphone et aucune adresse e-mail n'y figurent : la page contact du site renvoie une erreur.",
    },
    gaps: [
      "Adresse du siège, et adresses des implantations.",
      "Numéro de téléphone standard et horaires d'ouverture.",
      "Adresse e-mail générale, et adresses par division.",
      "Boîte de réception ou webhook pour le formulaire de ce site.",
      "Mentions légales : forme juridique, capital, numéro d'immatriculation, directeur de publication.",
    ],
  },

  footer: {
    tagline: "Technologie, ingénierie et science — Côte d'Ivoire & Afrique de l'Ouest",
    company: "La compagnie",
    divisions: "Nos divisions",
    sectors: "Secteurs professionnels",
    follow: "Suivez-nous",
    legal: "Mentions légales",
    legalPending: "Mentions légales à fournir",
    rights: "Tous droits réservés.",
    attribution:
      "Limites administratives : geoBoundaries (gbOpen CIV ADM1) — World Bank Group / OCHA Côte d'Ivoire, CC BY 4.0.",
    sourceNote:
      "Contenu repris de fmmci.net. Les blocs « à fournir » signalent ce que le site actuel ne documente pas.",
  },
};

/**
 * La forme de référence. L'anglais est annoté `Content` : TypeScript refuse
 * alors toute clé manquante, y compris une division ou un secteur oublié —
 * c'est pour ça que les contenus sont indexés par identifiant et non listés
 * dans un tableau.
 */
export type Content = typeof fr;
