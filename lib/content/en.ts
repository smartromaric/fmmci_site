/**
 * The English content. It is annotated `Content`, so TypeScript refuses to
 * compile if a single key — a division, a sector, a product — is missing.
 * French remains the reference: translate, never re-scope.
 */
import type { Content } from "@/lib/content/fr";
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
    line: "Data, systems, networks and cybersecurity.",
    kicker: "Division",
    title: "F&MMCI Technologie",
    lede: "The division that carries the group's information systems: from raw data all the way to the platforms that watch over it.",
    offers: [
      "Data science and business intelligence",
      "Systems integration and development",
      "Multimedia services",
      "ICT and cybersecurity",
      "SENTINEL — security and surveillance platforms",
    ],
    blocks: [
      {
        heading: "Five lines of work",
        body: "The division covers the full chain: produce the data, move it between systems, protect it, then turn it into a decision. The geospatial arm, SuperMap CI, grew out of it and now stands on its own.",
      },
      {
        heading: "What that requires",
        body: "A systems integration is judged on three points: command of the existing interfaces, the ability to take over day-to-day operation, and the security of the whole. Those are the three points a tender should put on the table.",
      },
    ],
    gaps: [
      "Delivered project references — client, year, scope.",
      "Headcount and skills within the division.",
      "Certifications and vendor partnerships (beyond Supergeo/SuperMap).",
      "Operating terms: managed services, on-call, service levels.",
    ],
  },
  equipement: {
    name: "F&MMCI Équipement",
    line: "Electrical power transformation and distribution.",
    kicker: "Division",
    title: "F&MMCI Équipement",
    lede: "The hardware that keeps an electrical network standing: transform, regulate, distribute.",
    offers: [
      "Distribution transformers",
      "Industrial transformers",
      "Automatic voltage controllers",
      "Substation packages",
    ],
    blocks: [
      {
        heading: "Four families of hardware",
        body: "A distribution transformer steps medium voltage down to a level a neighbourhood or a site can use. An industrial transformer answers the constraints of one specific process. An automatic voltage controller corrects network drift with no one on site. A substation package bundles the whole thing into a unit delivered ready to connect.",
      },
      {
        heading: "What is settled beforehand",
        body: "With this kind of hardware, everything is decided before the order: rating, vector group, insulation level, neutral earthing, installation climate. A product sheet never replaces a sizing note.",
      },
    ],
    gaps: [
      "Brands and manufacturers distributed.",
      "Power and voltage ranges covered.",
      "Reference standards applied (IEC, ANSI, others).",
      "Lead times, warranty, after-sales service and spare parts.",
    ],
  },
  "supermap-ci": {
    name: "SuperMap CI",
    line: "Exclusive distribution of the Supergeo and SuperMap GIS suites.",
    kicker: "Division",
    title: "SuperMap CI",
    lede: "F&MMCI holds an exclusive partnership with Supergeo and SuperMap for the marketing and distribution of their software suites in Côte d'Ivoire and West Africa.",
    offers: [
      "SuperMap iDesktop 11i",
      "SuperMap iServer 11i",
      "SuperMap iMobile",
      "SuperMap iManager and iPortal",
      "Development platform",
    ],
    blocks: [
      {
        heading: "A suite, not a single program",
        body: "A geographic information system is rarely deployed in one piece: data is produced at the desk, published on a server, collected in the field, shared through a portal, and administered as a whole. The suite covers those five moments.",
      },
      {
        heading: "What a distributor is for",
        body: "The territorial exclusivity covers marketing and distribution. Licensing, versioning and vendor support are therefore settled here, in Côte d'Ivoire, rather than at the far end of a reselling chain.",
      },
    ],
    gaps: [
      "Licensing model offered locally, and price lists.",
      "Technical support: tiers, language, response times.",
      "Training and certification offered to client teams.",
      "Deployment references in Côte d'Ivoire.",
    ],
  },
  motors: {
    name: "F&MMCI Motors",
    line: "Electric vehicles and intelligent transport.",
    kicker: "Division",
    title: "F&MMCI Motors",
    lede: "Electric mobility, and the applications that come with it.",
    offers: ["Electric vehicle distribution", "Intelligent transport and applications"],
    blocks: [
      {
        heading: "Two trades that are really one",
        body: "An electric vehicle is not merely a vehicle: it is a point on the grid. Distributing it means handling charging, servicing and fleet tracking on the same footing as the sale. That is why distribution and transport applications sit in the same division.",
      },
      {
        heading: "What a buyer must be able to check",
        body: "Stated range under local conditions, parts availability, charging network and power, handling of the manufacturer's warranty. None of those answers can be given on the group's behalf.",
      },
    ],
    gaps: [
      "Brands and models distributed, with type approval in Côte d'Ivoire.",
      "Charging network: existing points or partnerships.",
      "Workshop, spare parts and warranty handling.",
      "Transport applications: name, features, current status.",
    ],
  },
  "immobilier-btp": {
    name: "Real estate & construction",
    line: "Property, infrastructure and building.",
    kicker: "Division",
    title: "Real estate & construction",
    lede: "Build, operate, make valuable — the division that works on the ground itself.",
    offers: [
      "Real estate and property management",
      "Infrastructure and construction",
      "Index Immobilier",
      "Hospitality and catering",
    ],
    blocks: [
      {
        heading: "From the plot to the operation",
        body: "The division covers two distinct times: the site works — infrastructure, construction — and what follows, the management of the built estate. Hospitality and catering belong to that second time.",
      },
      {
        heading: "Index Immobilier",
        body: "The current site presents Index Immobilier as a standalone entry in the division. What it actually is — a platform, a catalogue, a service — remains to be stated.",
      },
    ],
    gaps: [
      "What Index Immobilier actually is, and where the platform lives.",
      "Property programmes and reference projects.",
      "Approvals, qualifications and professional insurance.",
      "Hotels operated or managed.",
    ],
  },
  "ressources-energies": {
    name: "Natural resources & energy",
    line: "Natural resources and energy production.",
    kicker: "Division",
    title: "Natural resources & energy",
    lede: "The upstream division: what is extracted, what is produced, what is connected.",
    offers: ["Natural resources", "Energy"],
    blocks: [
      {
        heading: "Two stated strands",
        body: "The current site names two strands — natural resources and energy — without detailing either. It is the least documented division of the group, and the one whose scope most needs to be stated plainly: trading, extraction, engineering and power generation are not pleaded the same way.",
      },
    ],
    gaps: [
      "Actual scope: trading, extraction, engineering, generation?",
      "Commodities concerned and geographic areas.",
      "Titles, permits and authorisations held.",
      "Industrial and financial partners.",
    ],
  },
};

const sectors: Record<SectorSlug, Sector> = {
  telecoms: {
    name: "Telecoms",
    lede: "The networks that carry data, and the systems that watch them.",
    blocks: [
      {
        heading: "What the group can address here",
        body: "An operator rarely buys a standalone product: it buys reliable power for its sites, supervision of its network, and a geographic reading of its coverage.",
        bullets: [
          "Power supply and substations for technical sites — F&MMCI Équipement",
          "Supervision, cybersecurity and integration — F&MMCI Technologie",
          "Coverage mapping and planning — SuperMap CI",
        ],
      },
    ],
    gaps: ["Client references in the sector, with scope and year."],
  },
  energies: {
    name: "Energy",
    lede: "From generation to metering: transform, regulate, distribute.",
    blocks: [
      {
        heading: "What the group can address here",
        body: "This is the sector where two divisions meet: transformation hardware on one side, operating data on the other.",
        bullets: [
          "Transformers, regulators and substation packages — F&MMCI Équipement",
          "Upstream scope: resources and generation — Natural resources & energy",
          "Mapping of the network and its substations — SuperMap CI",
        ],
      },
    ],
    gaps: ["Client references in the sector, with scope and year."],
  },
  "secteur-public": {
    name: "Public sector",
    lede: "Government and local authorities — the first clients the group names.",
    blocks: [
      {
        heading: "What the group can address here",
        body: "An administration equipping itself with geospatial tools is really buying an in-house capability: produce its own data, publish it, share it between departments, keep it current.",
        bullets: [
          "Full GIS suite and team training — SuperMap CI",
          "Integration with existing systems, and cybersecurity — F&MMCI Technologie",
          "Electrical equipment for public sites — F&MMCI Équipement",
        ],
      },
    ],
    gaps: [
      "Public contracts won, and completion certificates.",
      "Administrative approvals and registrations.",
    ],
  },
  "industrie-manufacturiere": {
    name: "Manufacturing",
    lede: "Power the site, supervise the process, use the production data.",
    blocks: [
      {
        heading: "What the group can address here",
        body: "A production stoppage costs more than the equipment that would have prevented it. That is where the conversation starts.",
        bullets: [
          "Industrial transformers and voltage regulation — F&MMCI Équipement",
          "Business intelligence on production data — F&MMCI Technologie",
          "Site security — SENTINEL",
        ],
      },
    ],
    gaps: ["Industrial references, with site type and installed power."],
  },
  "banque-et-finance": {
    name: "Banking and finance",
    lede: "Continuity of service, systems security, use of one's own data.",
    blocks: [
      {
        heading: "What the group can address here",
        body: "Three requirements stack up: never stop, never leak, and know what your own data is saying.",
        bullets: [
          "ICT and cybersecurity — F&MMCI Technologie",
          "Data science and business intelligence — F&MMCI Technologie",
          "Physical security of branches — SENTINEL",
        ],
      },
    ],
    gaps: ["Banking references, and compliance with the regulator's requirements."],
  },
  sante: {
    name: "Health",
    lede: "Information systems, site equipment, a geographic reading of care provision.",
    blocks: [
      {
        heading: "What the group can address here",
        body: "The map is a public health instrument: knowing where facilities are, how far away, with what capacity, changes siting decisions.",
        bullets: [
          "Health mapping and accessibility analysis — SuperMap CI",
          "Information systems integration — F&MMCI Technologie",
          "Backed-up power supply for sites — F&MMCI Équipement",
        ],
      },
    ],
    gaps: ["References in the health sector, public or private."],
  },
  automobile: {
    name: "Automotive",
    lede: "Distribution, electrification, fleet management.",
    blocks: [
      {
        heading: "What the group can address here",
        body: "The shift to electric moves the value from the vehicle to its infrastructure: charging, tracking, servicing.",
        bullets: [
          "Electric vehicle distribution — F&MMCI Motors",
          "Intelligent transport applications — F&MMCI Motors",
          "Grid connection and charging points — F&MMCI Équipement",
        ],
      },
    ],
    gaps: ["Brands represented and volumes distributed."],
  },
  education: {
    name: "Education",
    lede: "Equip, tool up, and teach the geospatial trade.",
    blocks: [
      {
        heading: "What the group can address here",
        body: "An institution teaching geospatial work needs licences, exercise data and instructors — all three, not one of the three.",
        bullets: [
          "Academic licences and course material — SuperMap CI",
          "Platforms and integration — F&MMCI Technologie",
        ],
      },
    ],
    gaps: [
      "Academic programme: licences, pricing, agreements with institutions.",
      "Training delivered and certifications awarded.",
    ],
  },
  assurance: {
    name: "Insurance",
    lede: "Map the risk, analyse it, follow it over time.",
    blocks: [
      {
        heading: "What the group can address here",
        body: "A risk that is not located is not measured. Geographic data is as much a pricing instrument here as a management one.",
        bullets: [
          "Spatial analysis of risk — SuperMap CI",
          "Business intelligence on portfolios — F&MMCI Technologie",
        ],
      },
    ],
    gaps: ["References with insurance companies."],
  },
  "aeronautique-et-defense": {
    name: "Aerospace and defence",
    lede: "Surveillance, site security, geospatial technologies.",
    blocks: [
      {
        heading: "What the group can address here",
        body: "The current site attaches this sector to the group and mentions attending a space technology event in Berlin in 2023. The rest of the scope remains to be stated.",
        bullets: [
          "Security and surveillance platforms — SENTINEL",
          "Imagery and geospatial data — SuperMap CI",
        ],
      },
    ],
    gaps: [
      "Exact scope: civil, sovereign, or both?",
      "Clearances, approvals and export controls that apply.",
      "Industrial partners in the sector.",
    ],
  },
  "infrastructure-et-transport": {
    name: "Infrastructure and transport",
    lede: "Build it, run it, keep it moving.",
    blocks: [
      {
        heading: "What the group can address here",
        body: "Three divisions cross here: the one that builds, the one that powers, the one that measures.",
        bullets: [
          "Infrastructure and construction — Real estate & construction",
          "Intelligent transport and applications — F&MMCI Motors",
          "Geographic reference layer for networks — SuperMap CI",
        ],
      },
    ],
    gaps: ["Reference projects and company qualifications."],
  },
  environnement: {
    name: "Environment",
    lede: "Observe the territory, track the resources, document the change.",
    blocks: [
      {
        heading: "What the group can address here",
        body: "Environmental monitoring is a business of series: two images at two dates say more than one report. Provided there is a stable reference layer to compare them against.",
        bullets: [
          "Remote sensing and multi-date analysis — SuperMap CI",
          "Resource monitoring — Natural resources & energy",
        ],
      },
    ],
    gaps: ["Environmental monitoring projects carried out, and source data used."],
  },
  "services-conseils": {
    name: "Advisory services",
    lede: "The time before: frame it, arbitrate, choose.",
    blocks: [
      {
        heading: "What the group can address here",
        body: "Most technical projects fail before they start, on a badly drawn scope. Advisory work exists to write that scope — not to sell what comes after.",
        bullets: [
          "Scoping and technical architecture",
          "Geospatial tooling choices",
          "Information systems master plan",
        ],
      },
    ],
    gaps: [
      "A formalised advisory offer: deliverables, duration, billing model.",
      "Consultants and assignment references.",
    ],
  },
};

const supermap: Record<SupermapSlug, Product> = {
  "idesktop-11i": {
    name: "SuperMap iDesktop 11i",
    line: "The bench where data is made.",
    kicker: "SuperMap CI",
    title: "SuperMap iDesktop 11i",
    lede: "The desktop program of the suite: produce, edit, analyse and lay out maps.",
    blocks: [
      {
        heading: "What it is for",
        body: "This is where data is born and corrected: capturing and cleaning geometry, building topology, running spatial analysis, then laying out the map before publication.",
      },
    ],
    gaps: [
      "System requirements and the modules selected for the Ivorian market.",
      "Licensing terms and local pricing.",
    ],
  },
  "iserver-11i": {
    name: "SuperMap iServer 11i",
    line: "The server that publishes, and computes.",
    kicker: "SuperMap CI",
    title: "SuperMap iServer 11i",
    lede: "The server tier: publish map, data, 3D and analysis services that any application can consume.",
    blocks: [
      {
        heading: "What it is for",
        body: "Publishing a map turns it into a service other applications can call. It is also what moves heavy computation off the workstation and onto the server.",
      },
    ],
    gaps: [
      "Interoperability standards actually enabled in the distributed build.",
      "Recommended sizing and the server licensing model.",
    ],
  },
  imobile: {
    name: "SuperMap iMobile",
    line: "Data collected where it lives.",
    kicker: "SuperMap CI",
    title: "SuperMap iMobile",
    lede: "The mobile side: survey, verify and update data in the field.",
    blocks: [
      {
        heading: "What it is for",
        body: "A geographic reference layer goes stale fast. Mobile collection is what keeps it current — provided it works with no network coverage and syncs afterwards without loss.",
      },
    ],
    gaps: [
      "Mobile platforms supported, and offline behaviour.",
      "Compatibility with the GNSS receivers used locally.",
    ],
  },
  "imanager-iportal": {
    name: "SuperMap iManager and iPortal",
    line: "Administer on one side, share on the other.",
    kicker: "SuperMap CI",
    title: "SuperMap iManager and iPortal",
    lede: "Two companions answering two distinct questions: who runs the system, and who reaches its resources.",
    blocks: [
      {
        heading: "iManager",
        body: "The operations side: deploy the services, monitor them, adjust the resources of a geospatial infrastructure.",
      },
      {
        heading: "iPortal",
        body: "The sharing side: one entry point where resources, maps and applications are catalogued, with rights set per user and per group.",
      },
    ],
    gaps: ["Deployment modes chosen, and integration with the client's directory."],
  },
  "dev-platform": {
    name: "Development platform",
    line: "What you need to build your own application.",
    kicker: "SuperMap CI",
    title: "Development platform",
    lede: "The suite's development kits, for teams that would rather build their own application than configure someone else's.",
    blocks: [
      {
        heading: "What it is for",
        body: "A business requirement always ends up outgrowing an off-the-shelf program. Development kits let you carry the geospatial functions into an in-house application, instead of bending the business to the tool.",
      },
    ],
    gaps: [
      "Kits actually distributed, and languages covered.",
      "Documentation, onboarding and support for development teams.",
    ],
  },
};

const group: Record<GroupSlug, Article> = {
  vision: {
    kicker: "The group",
    title: "Our vision",
    lede: "This page exists in the current site's navigation, but its content is not reachable online.",
    blocks: [
      {
        heading: "Why this page is empty",
        body: "This rebuild does not fill pages with plausible text. A company vision is not a writing exercise: it commits the leadership, and it has to come from them.",
      },
    ],
    gaps: [
      "A vision statement, signed off by the leadership.",
      "The horizon it aims at: three years, five, ten?",
      "The geographic scope aimed at beyond Côte d'Ivoire.",
    ],
  },
  valeurs: {
    kicker: "The group",
    title: "Our values",
    lede: "This page exists in the current site's navigation, but its content is not reachable online.",
    blocks: [
      {
        heading: "What would make this page worth reading",
        body: "A list of values reads in three seconds and convinces no one. What convinces is a value followed by the decision it drove. Three values backed by three decisions beat eight bare words.",
      },
    ],
    gaps: [
      "Three to five values, worded by the leadership.",
      "For each one, a concrete decision it shaped.",
      "Where they exist: code of ethics, code of conduct, sustainability commitments.",
    ],
  },
  activites: {
    kicker: "The group",
    title: "What do we do?",
    lede: "F&MMCI supplies technology, engineering and scientific products to government clients and to businesses across thirteen professional sectors.",
    blocks: [
      {
        heading: "The business, as the group states it",
        body: "Telecoms, energy, manufacturing, national security, banking and finance, health, automotive, insurance, aerospace and defence, hospitality and travel, infrastructure and transport, environment, education: the group presents itself as a multi-sector supplier, not as a specialist in one field.",
      },
      {
        heading: "The partnerships",
        body: "F&MMCI works with international companies in Africa and Asia to deliver professional services built on advanced technologies. The most explicit of those is the Supergeo and SuperMap exclusivity for Côte d'Ivoire and West Africa.",
      },
    ],
    gaps: [
      "Year of incorporation and legal form of the group.",
      "List of international partners, beyond Supergeo and SuperMap.",
      "Subsidiaries, shareholdings and locations.",
    ],
  },
  direction: {
    kicker: "The group",
    title: "Leadership",
    lede: "This page exists in the current site's navigation, but its content is not reachable online.",
    blocks: [
      {
        heading: "A page filled with real people",
        body: "No name, no title and no portrait will be invented here. A leadership page without people is not a page to write: it is a page to photograph.",
      },
    ],
    gaps: [
      "Names, titles and backgrounds of the leadership team.",
      "Portrait photographs, with usage rights.",
      "Group org chart and reporting lines for the divisions.",
    ],
  },
};

const sentinelPlatforms: Record<SentinelSlug, Article> = {
  "plateforme-de-securite": {
    kicker: "SENTINEL",
    title: "Security platform",
    lede: "One of the two SENTINEL platforms named by the current site. Its functional description does not appear there.",
    blocks: [
      {
        heading: "What is missing, and why it matters",
        body: "On a security product, vagueness costs twice: it stops the buyer comparing, and it exposes the seller. A product page has to say what the platform protects, against what, and how it fits the existing setup.",
      },
    ],
    gaps: [
      "What the platform is: access control, video protection, information systems security?",
      "Hardware and software components, and the originating vendor.",
      "Deployment modes: on premises, hosted, hybrid.",
      "References and the regulatory compliance that applies.",
    ],
  },
  "plateforme-de-surveillance": {
    kicker: "SENTINEL",
    title: "Surveillance platform",
    lede: "The second SENTINEL platform named by the current site. Its functional description does not appear there either.",
    blocks: [
      {
        heading: "What is missing, and why it matters",
        body: "Watching a site, a network or a territory calls on neither the same sensors nor the same legal duties. Until the object under watch is named, the page cannot assert anything.",
      },
    ],
    gaps: [
      "What is being watched: a site, a network, a fleet, a territory?",
      "Sensors and data sources used.",
      "Personal data processing, and its legal basis.",
      "Monitoring: operations centre, on-call, service levels.",
    ],
  },
};

export const en: Content = {
  meta: {
    title: "F&MMCI — Technology, engineering and science, Côte d'Ivoire",
    description:
      "F&MMCI supplies technology, engineering and scientific products to government clients and to businesses across thirteen professional sectors, in Côte d'Ivoire and West Africa.",
  },

  ui: {
    skip: "Skip to content",
    menu: "Menu",
    close: "Close",
    openMenu: "Open menu",
    scroll: "Scroll",
    back: "Back",
    home: "Home",
    readMore: "Read more",
    theme: "Switch theme",
    themeDark: "Dark",
    themeLight: "Light",
    locale: "Language",
    localeName: "English",
    offers: "Lines of work",
    related: "See also",
    allDivisions: "All divisions",
    allSectors: "All sectors",
    sceneLabel: "Scene: the Ivorian territory, layer by layer",
    sceneCaption: "Districts of Côte d'Ivoire",
    reducedMotion: "Reduced motion: the scene is shown in a fixed state.",
  },

  gaps: {
    title: "To be supplied by the group",
    lede: "None of this exists anywhere on the current site. It will not be invented: this block disappears the moment it is supplied.",
    footnote: "Working block — visible in staging, to be removed before going live.",
  },

  nav: {
    groupe: "Group",
    divisions: "Divisions",
    secteurs: "Sectors",
    supermap: "SuperMap CI",
    sentinel: "SENTINEL",
    contact: "Contact",
  },

  home: {
    hero: {
      kicker: "F&MMCI Group · Côte d'Ivoire & West Africa",
      baseline:
        "Technology, engineering and scientific products, for the state and for industry.",
      legal: "Fournisseur & Multiservices Maroc Côte d'Ivoire",
    },

    manifesto: {
      kicker: "The group",
      title: "Six divisions, one point of contact.",
      body: [
        "F&MMCI supplies technology, engineering and scientific products to government clients and to businesses across thirteen professional sectors — from telecoms to health, from energy to aerospace.",
        "The group works in partnership with international companies in Africa and Asia to deliver professional services built on advanced technologies.",
      ],
      marks: [
        { value: "6", label: "divisions" },
        { value: "13", label: "professional sectors" },
        {
          value: "1",
          label: "exclusive partnership",
          note: "Supergeo and SuperMap, for Côte d'Ivoire and West Africa",
        },
      ],
    },

    divisions: {
      kicker: "Our divisions",
      title: "What the group knows how to do",
      lede: "Six distinct trades, one standard of engineering. Each has its own catalogue, partners and people.",
      hint: "Each division lights up its own reading of the territory.",
      motifs: {
        technologie: "Signal",
        equipement: "Mesh",
        "supermap-ci": "Layers",
        motors: "Flows",
        "immobilier-btp": "Elevation",
        "ressources-energies": "Resources",
      } as Record<DivisionSlug, string>,
    },

    supermap: {
      kicker: "SuperMap CI",
      title: "The territory, layer by layer",
      lede: "F&MMCI holds an exclusive partnership with Supergeo and SuperMap for the marketing and distribution of the iDesktop, iServer, iMobile, iManager and iPortal suites in Côte d'Ivoire and West Africa.",
      body: "A geographic information system does not stack images: it stacks layers you can query. That is what the scene shows — fourteen real districts, split across four planes.",
      cta: "See the software suite",
    },

    sentinel: {
      kicker: "F&MMCI Technologie",
      title: "SENTINEL",
      lede: "Two platforms carried by the Technologie division: one for security, one for surveillance.",
      body: "The current site names them without describing them. This rebuild names them too — and states what is missing to turn them into product pages.",
      cta: "See SENTINEL",
    },

    sectors: {
      kicker: "Professional sectors",
      title: "Thirteen sectors, one way in",
      lede: "The group does not present itself as the specialist of one field, but as a multi-sector supplier. These are the thirteen sectors it states it serves.",
    },

    events: {
      kicker: "Events",
      title: "Where the group travels",
      lede: "One trip is documented on the current site. It is carried over here as it stands, and not padded out.",
      items: [
        {
          date: "2 — 5 February 2023",
          place: "Berlin, Germany",
          body: "F&MMCI attended a space technology event.",
        },
      ],
      gaps: [
        "Exact name of the Berlin event, and the nature of the participation (visit, stand, talk).",
        "Trips and trade shows since 2023.",
        "Photographs, with usage rights.",
      ],
    },

    reach: {
      kicker: "Africa · Asia",
      title: "Ivorian roots, partners on two continents",
      body: "The group operates from Côte d'Ivoire and leans on partnerships in Africa and Asia. That is where its catalogue comes from: a short chain between a manufacturer, a software vendor and the ground.",
      cta: "Write to the group",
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
      lede: "SENTINEL gathers the two platforms named by the current site: a security platform and a surveillance platform.",
      blocks: [
        {
          heading: "Two platforms, two trades",
          body: "Security guards a perimeter: it prevents. Surveillance observes something over time: it documents. Folding both into one promise is the surest way to convince on neither.",
        },
      ],
      gaps: [
        "Where SENTINEL comes from: built in-house, or an integrated vendor solution?",
        "A registered trademark, or a working name?",
      ],
    } as Article,
    platforms: sentinelPlatforms,
  },

  contact: {
    kicker: "Contact",
    title: "Write to the group",
    lede: "Describe what you need in a few lines. Name the division if you know it — it saves a round trip.",
    form: {
      name: "Name",
      organisation: "Organisation",
      email: "Email address",
      subject: "Division or subject",
      message: "Your request",
      submit: "Send",
      sending: "Sending…",
      required: "This field is needed.",
      invalidEmail: "That email address is not in a valid form.",
      success: "Message sent. A reply will reach the address you gave.",
      error: "Sending failed. Try again, or use the links opposite.",
      notConfigured:
        "Message delivery is not wired up on this site yet. Nothing was sent — and nothing will pretend otherwise until a destination inbox is configured.",
      notConfiguredHint:
        "In the meantime, the group's LinkedIn page is the verifiable channel. Direct contact details have to come from the group.",
    },
    channels: {
      title: "Verifiable channels",
      lede: "These accounts are the ones linked from the current site. No postal address, no phone number and no email address appear on it: its contact page returns an error.",
    },
    gaps: [
      "Head office address, and the addresses of other locations.",
      "Switchboard number and opening hours.",
      "A general email address, and one per division.",
      "An inbox or webhook for this site's contact form.",
      "Legal notice: legal form, share capital, registration number, publication director.",
    ],
  },

  footer: {
    tagline: "Technology, engineering and science — Côte d'Ivoire & West Africa",
    company: "The company",
    divisions: "Our divisions",
    sectors: "Professional sectors",
    follow: "Follow us",
    legal: "Legal notice",
    legalPending: "Legal notice to be supplied",
    rights: "All rights reserved.",
    attribution:
      "Administrative boundaries: geoBoundaries (gbOpen CIV ADM1) — World Bank Group / OCHA Côte d'Ivoire, CC BY 4.0.",
    sourceNote:
      "Content carried over from fmmci.net. The “to be supplied” blocks flag what the current site does not document.",
  },
};
