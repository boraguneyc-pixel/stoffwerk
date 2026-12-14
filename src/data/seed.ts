import type { Category, DemoOrder, Product, SizeKey } from "@/types/shop";

export const CATEGORIES: Category[] = [
  "Outerwear",
  "Tops",
  "Knitwear",
  "Trousers",
  "Accessories",
];

export const ALL_SIZES: SizeKey[] = ["XS", "S", "M", "L", "XL", "OS"];

export const APPAREL_SIZES: SizeKey[] = ["XS", "S", "M", "L", "XL"];

export const FREE_SHIPPING_THRESHOLD = 120;
export const STANDARD_SHIPPING_COST = 6.9;
export const DEMO_PROMO_CODE = "DEMO10";
export const DEMO_PROMO_RATE = 0.1;

export const FICTIONAL_SEPA = {
  recipient: "STOFFWERK Studio Demo GmbH (Fictional)",
  iban: "DE00 0000 0000 0000 0000 00",
  bic: "DEMOXXFFXXX",
  bank: "Musterbank Zürich–Berlin (Demo Only)",
};

export interface StudioImagePreset {
  label: string;
  path: string;
}

export const STUDIO_IMAGE_PRESETS: StudioImagePreset[] = [
  { label: "280 GSM Heavy Boxy Tee", path: "/images/sw-boxy-tee.webp" },
  { label: "Raw Selvedge Chore Jacket", path: "/images/sw-chore-jacket.webp" },
  { label: "Double-Pleated Wool Trousers", path: "/images/sw-wool-trousers.webp" },
  { label: "Garment-Dyed Twill Overshirt", path: "/images/sw-overshirt.webp" },
  { label: "460 GSM Loopback Hoodie", path: "/images/sw-loopback-hoodie.webp" },
  { label: "Recycled Ripstop Parka", path: "/images/sw-ripstop-parka.webp" },
  { label: "Extra-Fine Merino Beanie", path: "/images/sw-merino-beanie.webp" },
  { label: "Fine-Gauge Merino Knit Polo", path: "/images/sw-knit-polo.webp" },
  { label: "Japanese Poplin Box Shirt", path: "/images/sw-poplin-shirt.webp" },
  { label: "540 GSM Canvas Studio Bag", path: "/images/sw-canvas-bag.webp" },
];

export const SEED_PRODUCTS: Product[] = [
  {
    id: "sw-boxy-tee",
    sku: "SW-01-CHK",
    name: {
      en: "280 GSM Heavy Boxy Tee",
      de: "280 GSM Schweres Boxy-Shirt",
    },
    category: "Tops",
    price: 65,
    gsm: 280,
    gsmLabel: "280 GSM",
    material: {
      en: "100% GOTS-Certified Organic Combed Cotton Jersey",
      de: "100 % GOTS-zertifizierte gekämmte Bio-Baumwolle (Jersey)",
    },
    materialShort: {
      en: "Organic Cotton",
      de: "Bio-Baumwolle",
    },
    fit: "Boxy",
    colorName: {
      en: "Chalk White",
      de: "Kreideweiß",
    },
    colorHex: "#ECE9E2",
    image: "/images/sw-boxy-tee.webp",
    description: {
      en: "Architectural dry-hand jersey knit in Portugal at 280 GSM. Cut with a structured dropped shoulder, slightly cropped body, and a dense 2.5 cm double-ribbed crew collar engineered to hold its geometry wash after wash.",
      de: "Architektonischer, griffiger Jersey mit 280 GSM aus portugiesischer Strickerei. Mit überschnittenen Schultern, leicht verkürzter Länge und einem dichten 2,5 cm Doppelripp-Kragen, der dauerhaft formstabil bleibt.",
    },
    care: {
      en: [
        "Machine wash cold at 30 °C inside out",
        "Reshape flat while damp; do not tumble dry",
        "Medium steam iron on reverse",
      ],
      de: [
        "Schonwäsche bei 30 °C auf links waschen",
        "Feucht in Form ziehen und liegend trocknen; nicht trocknergeeignet",
        "Auf mittlerer Stufe von links dämpfen",
      ],
    },
    origin: {
      en: "Knitted & sewn in Barcelos, Portugal",
      de: "Gestrickt & konfektioniert in Barcelos, Portugal",
    },
    sizes: ["XS", "S", "M", "L", "XL"],
    stockBySize: { XS: 4, S: 8, M: 11, L: 7, XL: 0 },
    featured: true,
    isNew: false,
    createdAt: "2026-09-12T10:00:00Z",
  },
  {
    id: "sw-chore-jacket",
    sku: "SW-02-IND",
    name: {
      en: "Raw Selvedge Chore Jacket",
      de: "Raw-Selvedge Arbeitsjacke",
    },
    category: "Outerwear",
    price: 245,
    gsm: 475,
    gsmLabel: "475 GSM · 14 oz",
    material: {
      en: "100% Unsanforized Japanese Shuttle-Loom Selvedge Cotton",
      de: "100 % japanische Shuttle-Loom Selvedge-Baumwolle (Raw)",
    },
    materialShort: {
      en: "Japanese Selvedge",
      de: "Japanischer Selvedge",
    },
    fit: "Relaxed",
    colorName: {
      en: "Workwear Indigo",
      de: "Workwear-Indigo",
    },
    colorHex: "#1D4E89",
    image: "/images/sw-chore-jacket.webp",
    description: {
      en: "Inspired by mid-century European draftsman coats. Woven on vintage shuttle looms in Okayama, featuring three squared mitered patch pockets, dark matte corozo-horn buttons, and clean tonal bar-tack reinforcements.",
      de: "Inspiriert von europäischen Werkstattsakkos der Mitte des 20. Jahrhunderts. Auf historischen Schützenwebstühlen in Okayama gewebt, mit drei geometrischen Aufsatztaschen, matten Hornknöpfen und tonalen Riegelstichen.",
    },
    care: {
      en: [
        "Air out between wears; spot clean when possible",
        "Cold hand soak separately — natural indigo will patina",
        "Hang dry away from direct heat",
      ],
      de: [
        "Nach dem Tragen auslüften; punktuell reinigen",
        "Kalt und separat von Hand einweichen — natürliches Indigo entwickelt Patina",
        "Hängend und abseits direkter Hitze trocknen",
      ],
    },
    origin: {
      en: "Japanese fabric (Okayama), tailored in Porto, Portugal",
      de: "Japanischer Stoff (Okayama), gefertigt in Porto, Portugal",
    },
    sizes: ["XS", "S", "M", "L", "XL"],
    stockBySize: { XS: 0, S: 3, M: 4, L: 2, XL: 1 },
    featured: true,
    isNew: true,
    createdAt: "2026-11-18T10:00:00Z",
  },
  {
    id: "sw-wool-trousers",
    sku: "SW-03-CHR",
    name: {
      en: "Double-Pleated Wool Trousers",
      de: "Bundfaltenhose aus Schurwolle",
    },
    category: "Trousers",
    price: 210,
    gsm: 310,
    gsmLabel: "310 GSM",
    material: {
      en: "100% Italian Virgin Wool Gabardine (Biella Mill)",
      de: "100 % italienische Schurwoll-Gabardine (Weberei Biella)",
    },
    materialShort: {
      en: "Italian Virgin Wool",
      de: "Italienische Schurwolle",
    },
    fit: "Tailored",
    colorName: {
      en: "Charcoal Slate",
      de: "Anthrazit-Schiefer",
    },
    colorHex: "#2E3033",
    image: "/images/sw-wool-trousers.webp",
    description: {
      en: "High-waisted architectural trouser with crisp double forward pleats, an extended beltless waist tab, and a fluid wide-tapered leg. Half-lined to the knee in breathable cupro for sharp drape throughout the day.",
      de: "Hochgeschnittene, architektonische Hose mit doppelter Bundfalte, verlängertem Bundriegel und fließend konischem Bein. Bis zum Knie mit atmungsaktivem Cupro gefüttert für einen präzisen Fall.",
    },
    care: {
      en: [
        "Dry clean only (gentle hydrocarbon cycle)",
        "Steam vertically to restore pressed crease",
        "Store hung from the cuffs on a trouser clamp",
      ],
      de: [
        "Nur professionelle Trockenreinigung (schonend)",
        "Vertikal abdämpfen, um die Bügelfalte zu erhalten",
        "Am Saum mit Hosenbügel aufhängen",
      ],
    },
    origin: {
      en: "Biella wool, tailored in Vilnius, Lithuania",
      de: "Wolle aus Biella, geschneidert in Vilnius, Litauen",
    },
    sizes: ["XS", "S", "M", "L", "XL"],
    stockBySize: { XS: 2, S: 5, M: 6, L: 3, XL: 0 },
    featured: true,
    isNew: false,
    createdAt: "2026-10-05T10:00:00Z",
  },
  {
    id: "sw-overshirt",
    sku: "SW-04-STN",
    name: {
      en: "Garment-Dyed Twill Overshirt",
      de: "Garment-Dyed Twill-Overshirt",
    },
    category: "Outerwear",
    price: 175,
    gsm: 340,
    gsmLabel: "340 GSM",
    material: {
      en: "100% Organic Cotton Steep Cavalry Twill",
      de: "100 % Bio-Baumwolle, schwerer Kavallerie-Twill",
    },
    materialShort: {
      en: "Cotton Cavalry Twill",
      de: "Baumwoll-Twill",
    },
    fit: "Boxy",
    colorName: {
      en: "Mineral Stone",
      de: "Mineralstein",
    },
    colorHex: "#8F8C83",
    image: "/images/sw-overshirt.webp",
    description: {
      en: "Mid-layer work overshirt garment-dyed in small mineral pigment baths for subtle seam highs and matte depth. Built with twin squared chest pockets, a straight hem with side vents, and matte tonal corozo buttons.",
      de: "Schweres Layering-Overshirt, im Stück in Mineralpigment-Bädern gefärbt für dezente Nahtkontraste. Mit zwei quadratischen Brusttaschen, geradem Saum mit Seitenschlitzen und matten Steinnussknöpfen.",
    },
    care: {
      en: [
        "Wash at 30 °C with similar muted tones",
        "Do not bleach or use optical brighteners",
        "Line dry in shade; warm iron if needed",
      ],
      de: [
        "Bei 30 °C mit ähnlichen gedeckten Farben waschen",
        "Nicht bleichen und keine optischen Aufheller verwenden",
        "Im Schatten trocknen; bei Bedarf warm bügeln",
      ],
    },
    origin: {
      en: "Woven & garment-dyed in Guimarães, Portugal",
      de: "Gewebt & stückgefärbt in Guimarães, Portugal",
    },
    sizes: ["XS", "S", "M", "L", "XL"],
    stockBySize: { XS: 3, S: 4, M: 5, L: 4, XL: 2 },
    featured: false,
    isNew: true,
    createdAt: "2026-11-26T10:00:00Z",
  },
  {
    id: "sw-loopback-hoodie",
    sku: "SW-05-INK",
    name: {
      en: "460 GSM Organic Loopback Hoodie",
      de: "460 GSM Bio-Loopback Hoodie",
    },
    category: "Tops",
    price: 155,
    gsm: 460,
    gsmLabel: "460 GSM",
    material: {
      en: "100% Organic Cotton Unbrushed French Terry",
      de: "100 % ungerauter Bio-Baumwoll-French-Terry",
    },
    materialShort: {
      en: "Loopback Terry",
      de: "Loopback-Terry",
    },
    fit: "Boxy",
    colorName: {
      en: "Washed Ink",
      de: "Gewaschenes Tiefschwarz",
    },
    colorHex: "#202224",
    image: "/images/sw-loopback-hoodie.webp",
    description: {
      en: "Substantial 460 GSM unbrushed loopback sweat fabric with crisp sculptural volume. Designed cleanly without drawstrings, pairing a self-lined double hood, gusseted side panels, and heavy 2x2 architectural rib trims.",
      de: "Substantieller, ungerauter 460 GSM Loopback-Sweat mit skulpturalem Stand. Reduziert ohne Kordelzug, mit doppellagiger Kapuze, seitlichen Ripp-Einsätzen und breiten 2x2-Bündchen.",
    },
    care: {
      en: [
        "Machine wash cold at 30 °C gentle cycle",
        "Dry flat to preserve shoulder structure",
        "Do not tumble dry or dry clean",
      ],
      de: [
        "Kalt bei 30 °C im Schonwaschgang waschen",
        "Liegend trocknen, um die Schulterform zu bewahren",
        "Nicht im Trockner trocknen oder chemisch reinigen",
      ],
    },
    origin: {
      en: "Knitted & sewn in Braga, Portugal",
      de: "Gestrickt & gefertigt in Braga, Portugal",
    },
    sizes: ["XS", "S", "M", "L", "XL"],
    stockBySize: { XS: 1, S: 0, M: 7, L: 5, XL: 3 },
    featured: true,
    isNew: false,
    createdAt: "2026-10-20T10:00:00Z",
  },
  {
    id: "sw-ripstop-parka",
    sku: "SW-06-OLI",
    name: {
      en: "Recycled Ripstop Technical Parka",
      de: "Recycelter Ripstop Funktionsparka",
    },
    category: "Outerwear",
    price: 320,
    gsm: 185,
    gsmLabel: "185 GSM · 3L",
    material: {
      en: "100% GRS Recycled Nylon Micro-Ripstop (PFC-Free DWR)",
      de: "100 % GRS-recyceltes Nylon Micro-Ripstop (PFC-freie Imprägnierung)",
    },
    materialShort: {
      en: "Recycled Ripstop",
      de: "Recyceltes Ripstop",
    },
    fit: "Relaxed",
    colorName: {
      en: "Graphite Olive",
      de: "Graphit-Oliv",
    },
    colorHex: "#3B423B",
    image: "/images/sw-ripstop-parka.webp",
    description: {
      en: "Weather-sealed 3-layer architectural shell engineered for northern European rain. Features fully taped internal seams, a concealed magnetic storm placket, structured peaked hood, and articulated raglan sleeves.",
      de: "Wetterfeste 3-Lagen-Architekturjacke für nordeuropäisches Regenwetter. Komplett verschweißte Innennähte, verdeckte Magnet-Sturmleiste, strukturierte Schirmkapuze und ergonomische Raglanärmel.",
    },
    care: {
      en: [
        "Gentle machine wash 30 °C with liquid tech detergent",
        "Do not use fabric softener",
        "Re-activate DWR coating with low-heat iron through a cloth",
      ],
      de: [
        "Schonwäsche bei 30 °C mit flüssigem Funktionswaschmittel",
        "Keinen Weichspüler verwenden",
        "Imprägnierung bei geringer Hitze über ein Tuch reaktivieren",
      ],
    },
    origin: {
      en: "Engineered shell sewn in Tallinn, Estonia",
      de: "Funktionsgewebe konfektioniert in Tallinn, Estland",
    },
    sizes: ["XS", "S", "M", "L", "XL"],
    stockBySize: { XS: 0, S: 2, M: 2, L: 1, XL: 0 },
    featured: true,
    isNew: true,
    createdAt: "2026-12-01T10:00:00Z",
  },
  {
    id: "sw-merino-beanie",
    sku: "SW-07-COB",
    name: {
      en: "Extra-Fine Merino Ribbed Beanie",
      de: "Rippstrick-Beanie aus Extrafeiner Merino",
    },
    category: "Accessories",
    price: 58,
    gsm: 380,
    gsmLabel: "5-GG · Merino",
    material: {
      en: "100% Extra-Fine Mulesing-Free Italian Merino Wool",
      de: "100 % extrafeine, mulesingfreie italienische Merinowolle",
    },
    materialShort: {
      en: "Extra-Fine Merino",
      de: "Extrafeine Merino",
    },
    fit: "One Size",
    colorName: {
      en: "Cobalt Indigo",
      de: "Kobalt-Indigo",
    },
    colorHex: "#1D4E89",
    image: "/images/sw-merino-beanie.webp",
    description: {
      en: "Dense 5-gauge fisherman rib knit with six-dart crown shaping for a clean architectural profile above the ear. Spun from soft 19.5-micron Tollegno merino yarn in signature STOFFWERK Cobalt Indigo.",
      de: "Dichter 5-Gauge-Fischerrippstrick mit sechsfacher Kronenabnahme für eine klare Passform. Gesponnen aus weichem 19,5-Mikron-Merinogarn von Tollegno im charakteristischen STOFFWERK Kobalt-Indigo.",
    },
    care: {
      en: [
        "Hand wash cold with wool detergent",
        "Press gently in a towel and dry flat",
        "Never wring or hang while wet",
      ],
      de: [
        "Kalt von Hand mit Wollwaschmittel waschen",
        "Sanft im Handtuch ausdrücken und liegend trocknen",
        "Nicht auswringen und nicht nass aufhängen",
      ],
    },
    origin: {
      en: "Spun & knitted in Biella, Italy",
      de: "Gesponnen & gestrickt in Biella, Italien",
    },
    sizes: ["OS"],
    stockBySize: { OS: 9 },
    featured: false,
    isNew: true,
    createdAt: "2026-11-29T10:00:00Z",
  },
  {
    id: "sw-knit-polo",
    sku: "SW-08-OAT",
    name: {
      en: "Fine-Gauge Merino Knit Polo",
      de: "Feinstrick-Polo aus Merinowolle",
    },
    category: "Knitwear",
    price: 165,
    gsm: 290,
    gsmLabel: "12-GG · 290 GSM",
    material: {
      en: "100% Extra-Fine Combed Merino Wool (12-Gauge)",
      de: "100 % extrafeine gekämmte Merinowolle (12-Gauge)",
    },
    materialShort: {
      en: "12-GG Merino",
      de: "12-GG Merino",
    },
    fit: "Relaxed",
    colorName: {
      en: "Oatmeal Melange",
      de: "Hafer-Melange",
    },
    colorHex: "#C9C0B0",
    image: "/images/sw-knit-polo.webp",
    description: {
      en: "Fully fashioned 12-gauge merino knit sweater with a clean buttonless open Johnny collar and tubular ribbed trim. Layers effortlessly under tailoring or stands alone over heavy pleated wool trousers.",
      de: "Vollständig in Form gestrickter 12-Gauge-Merinopullover mit offenem, knopflosem Johnny-Kragen und schlanken Schlauchbündchen. Ideal zum Layering unter Jacken oder solo zur Bundfaltenhose.",
    },
    care: {
      en: [
        "Cold wool wash cycle or gentle hand wash",
        "Dry flat away from radiators",
        "Store folded rather than on hangers",
      ],
      de: [
        "Kalter Wollwaschgang oder sanfte Handwäsche",
        "Liegend abseits von Heizkörpern trocknen",
        "Gefaltet statt hängend lagern",
      ],
    },
    origin: {
      en: "Knitted in Carpi, Italy",
      de: "Gestrickt in Carpi, Italien",
    },
    sizes: ["XS", "S", "M", "L", "XL"],
    stockBySize: { XS: 2, S: 4, M: 0, L: 4, XL: 2 },
    featured: true,
    isNew: false,
    createdAt: "2026-10-28T10:00:00Z",
  },
  {
    id: "sw-poplin-shirt",
    sku: "SW-09-ICE",
    name: {
      en: "Japanese Poplin Box Shirt",
      de: "Japanisches Popeline Box-Hemd",
    },
    category: "Tops",
    price: 145,
    gsm: 135,
    gsmLabel: "135 GSM",
    material: {
      en: "100% High-Density Japanese Long-Staple Cotton Poplin",
      de: "100 % hochdichte japanische Langstapel-Baumwollpopeline",
    },
    materialShort: {
      en: "Japanese Poplin",
      de: "Japanische Popeline",
    },
    fit: "Boxy",
    colorName: {
      en: "Crisp Ice Blue",
      de: "Klares Eisblau",
    },
    colorHex: "#B7CCE0",
    image: "/images/sw-poplin-shirt.webp",
    description: {
      en: "Crisp, paper-touch 135 GSM poplin woven in Shizuoka. Detailed with a minimalist French placket, genuine smoked mother-of-pearl buttons, single squared chest pocket, and clean single-needle 22-SPI side seams.",
      de: "Knackige 135 GSM Popeline mit trockenem Griff aus Shizuoka. Ausgestattet mit glatter französischer Knopfleiste, echten Perlmuttknöpfen, einer quadratischen Brusttasche und feinen Einnadel-Nähten.",
    },
    care: {
      en: [
        "Machine wash 30 °C gentle; unbutton collar before washing",
        "Hang damp on a wide wooden hanger",
        "Medium steam press for crisp gallery finish",
      ],
      de: [
        "Bei 30 °C im Schonwaschgang waschen; Kragen zuvor aufknöpfen",
        "Feucht auf einem breiten Holzbügel trocknen",
        "Mit mittlerem Dampf bügeln für glatte Optik",
      ],
    },
    origin: {
      en: "Japanese fabric (Shizuoka), sewn in Porto, Portugal",
      de: "Japanischer Stoff (Shizuoka), genäht in Porto, Portugal",
    },
    sizes: ["XS", "S", "M", "L", "XL"],
    stockBySize: { XS: 3, S: 6, M: 8, L: 5, XL: 2 },
    featured: false,
    isNew: true,
    createdAt: "2026-11-22T10:00:00Z",
  },
  {
    id: "sw-canvas-bag",
    sku: "SW-10-ECR",
    name: {
      en: "540 GSM Heavy Canvas Studio Bag",
      de: "540 GSM Schwerer Canvas Studio-Shopper",
    },
    category: "Accessories",
    price: 95,
    gsm: 540,
    gsmLabel: "540 GSM · 16 oz",
    material: {
      en: "100% Unbleached Organic Duck Canvas · Cotton Webbing",
      de: "100 % ungebleichter Bio-Duck-Canvas · Baumwoll-Gurtband",
    },
    materialShort: {
      en: "540 GSM Duck Canvas",
      de: "540 GSM Duck-Canvas",
    },
    fit: "One Size",
    colorName: {
      en: "Unbleached Ecru",
      de: "Ungebleichtes Ecru",
    },
    colorHex: "#DDD6C7",
    image: "/images/sw-canvas-bag.webp",
    description: {
      en: "Self-standing architectural carryall cut from raw 540 GSM organic duck canvas. Accommodates a 16-inch laptop and A3 studio portfolio flat, reinforced with matte black 38 mm cotton webbing handles and a fixed crossbody strap.",
      de: "Standfester Studio-Shopper aus rohem 540 GSM Bio-Duck-Canvas. Bietet Platz für einen 16-Zoll-Laptop und A3-Mappen, verstärkt mit mattschwarzem 38 mm Baumwoll-Gurtband und festem Schulterriemen.",
    },
    care: {
      en: [
        "Spot clean with cold water and mild neutral soap",
        "Do not machine wash or soak (preserves canvas stiffness)",
        "Brush gently with a soft garment brush",
      ],
      de: [
        "Mit kaltem Wasser und milder Neutralseife punktuell reinigen",
        "Nicht in der Maschine waschen (erhält die Standfestigkeit)",
        "Sanft mit einer weichen Kleiderbürste pflegen",
      ],
    },
    origin: {
      en: "Cut & stitched in Kraków, Poland",
      de: "Zugeschnitten & genäht in Krakau, Polen",
    },
    sizes: ["OS"],
    stockBySize: { OS: 6 },
    featured: false,
    isNew: false,
    createdAt: "2026-09-25T10:00:00Z",
  },
];

export const SEED_ORDERS: DemoOrder[] = [
  {
    id: "SW-DEMO-1042",
    createdAt: "2026-12-10T14:22:00Z",
    customerName: "Clara Lindner (Sample Demo)",
    customerCity: "Berlin",
    items: [
      {
        productId: "sw-chore-jacket",
        sku: "SW-02-IND",
        name: {
          en: "Raw Selvedge Chore Jacket",
          de: "Raw-Selvedge Arbeitsjacke",
        },
        size: "M",
        colorName: { en: "Workwear Indigo", de: "Workwear-Indigo" },
        colorHex: "#1D4E89",
        unitPrice: 245,
        quantity: 1,
        image: "/images/sw-chore-jacket.webp",
      },
      {
        productId: "sw-merino-beanie",
        sku: "SW-07-COB",
        name: {
          en: "Extra-Fine Merino Ribbed Beanie",
          de: "Rippstrick-Beanie aus Extrafeiner Merino",
        },
        size: "OS",
        colorName: { en: "Cobalt Indigo", de: "Kobalt-Indigo" },
        colorHex: "#1D4E89",
        unitPrice: 58,
        quantity: 1,
        image: "/images/sw-merino-beanie.webp",
      },
    ],
    subtotal: 303,
    promoCode: "DEMO10",
    discountAmount: 30.3,
    shippingCost: 0,
    total: 272.7,
    paymentMethod: "sepa",
    locale: "de",
  },
];

export interface SizeGuideRow {
  size: SizeKey;
  chest: string;
  length: string;
  shoulder: string;
}

export const TOPS_SIZE_GUIDE: SizeGuideRow[] = [
  { size: "XS", chest: "54", length: "66", shoulder: "48" },
  { size: "S", chest: "57", length: "68", shoulder: "50" },
  { size: "M", chest: "60", length: "70", shoulder: "52" },
  { size: "L", chest: "63", length: "72", shoulder: "54" },
  { size: "XL", chest: "66", length: "74", shoulder: "56" },
];

export interface TrouserGuideRow {
  size: SizeKey;
  waist: string;
  rise: string;
  inseam: string;
  hem: string;
}

export const TROUSER_SIZE_GUIDE: TrouserGuideRow[] = [
  { size: "XS", waist: "74", rise: "31", inseam: "76", hem: "22.5" },
  { size: "S", waist: "79", rise: "32", inseam: "77", hem: "23.0" },
  { size: "M", waist: "84", rise: "33", inseam: "78", hem: "23.5" },
  { size: "L", waist: "89", rise: "34", inseam: "79", hem: "24.0" },
  { size: "XL", waist: "94", rise: "35", inseam: "80", hem: "24.5" },
];
