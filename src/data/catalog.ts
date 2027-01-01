export type CategorySlug =
  | "all"
  | "plates"
  | "cups-glasses"
  | "cutlery"
  | "containers"
  | "tissue-papers"
  | "aluminum-foil"
  | "ice-cream-cups"
  | "wooden-sticks";

export interface Category {
  slug: Exclude<CategorySlug, "all">;
  name: string;
  shortDesc: string;
  productCount: number;
  image: string;
  startingPrice: number;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  description?: string;
  category: Exclude<CategorySlug, "all">;
  categoryLabel: string;
  image: string;
  retailPrice: number;
  retailUnit: string;
  wholesalePrice: number;
  wholesaleUnit: string;
  wholesaleMinCartons: number;
  stockStatus: "in-stock" | "low-stock";
  stockQty: number;
  badge?: string;
  isFeatured?: boolean;
  material: string;
  size: string;
}

export const CATEGORIES: Category[] = [
  {
    slug: "plates",
    name: "Disposable Plates",
    shortDesc: "Bagasse, foam & laminated dinner plates",
    productCount: 28,
    image: "/images/disposable-plates.jpg",
    startingPrice: 450,
  },
  {
    slug: "cups-glasses",
    name: "Cups & Glasses",
    shortDesc: "Paper tea cups & clear PET cold glasses",
    productCount: 34,
    image: "/images/paper-cups-glasses.jpg",
    startingPrice: 320,
  },
  {
    slug: "containers",
    name: "Food Containers",
    shortDesc: "Microwave boxes & foil takeaway pans",
    productCount: 31,
    image: "/images/food-containers.jpg",
    startingPrice: 680,
  },
  {
    slug: "cutlery",
    name: "Spoons & Forks",
    shortDesc: "Heavy-duty plastic & birch wooden cutlery",
    productCount: 22,
    image: "/images/cutlery-spoons-forks.jpg",
    startingPrice: 240,
  },
  {
    slug: "tissue-papers",
    name: "Tissue Papers",
    shortDesc: "Facial boxes, party napkins & kitchen rolls",
    productCount: 19,
    image: "/images/tissue-napkins.jpg",
    startingPrice: 280,
  },
  {
    slug: "aluminum-foil",
    name: "Aluminum Foil",
    shortDesc: "Commercial catering rolls & precut sheets",
    productCount: 14,
    image: "/images/aluminum-foil.jpg",
    startingPrice: 750,
  },
  {
    slug: "ice-cream-cups",
    name: "Ice Cream Cups",
    shortDesc: "Dessert bowls, dome lids & tasting spoons",
    productCount: 16,
    image: "/images/ice-cream-cups.jpg",
    startingPrice: 420,
  },
  {
    slug: "wooden-sticks",
    name: "Wooden Sticks & Toothpicks",
    shortDesc: "Skewers, stirrers, craft sticks & picks",
    productCount: 18,
    image: "/images/wooden-sticks-toothpicks.jpg",
    startingPrice: 180,
  },
];

export const FEATURED_PRODUCTS: Product[] = [
  {
    id: "p-bagasse-plate-9",
    sku: "IC-PLT-09B",
    name: "9-Inch Sugarcane Bagasse Dinner Plates",
    category: "plates",
    categoryLabel: "Disposable Plates",
    image: "/images/disposable-plates.jpg",
    retailPrice: 650,
    retailUnit: "Pack of 50",
    wholesalePrice: 5800,
    wholesaleUnit: "Carton of 500",
    wholesaleMinCartons: 2,
    stockStatus: "in-stock",
    stockQty: 140,
    badge: "Best Seller",
    isFeatured: true,
    material: "Eco Bagasse Fiber",
    size: "9 inch Round",
  },
  {
    id: "p-kraft-cup-8oz",
    sku: "IC-CUP-08K",
    name: "8oz Double-Wall Kraft Paper Tea Cups",
    category: "cups-glasses",
    categoryLabel: "Cups & Glasses",
    image: "/images/paper-cups-glasses.jpg",
    retailPrice: 480,
    retailUnit: "Pack of 50",
    wholesalePrice: 4200,
    wholesaleUnit: "Carton of 500",
    wholesaleMinCartons: 2,
    stockStatus: "in-stock",
    stockQty: 210,
    badge: "Wholesale Hit",
    isFeatured: true,
    material: "Food-Grade Kraft",
    size: "8 oz / 240 ml",
  },
  {
    id: "p-meal-box-750",
    sku: "IC-CNT-750B",
    name: "750ml Microwave-Safe Black Meal Containers",
    category: "containers",
    categoryLabel: "Food Containers",
    image: "/images/food-containers.jpg",
    retailPrice: 950,
    retailUnit: "Pack of 50",
    wholesalePrice: 8400,
    wholesaleUnit: "Carton of 500",
    wholesaleMinCartons: 1,
    stockStatus: "in-stock",
    stockQty: 95,
    badge: "Popular",
    isFeatured: true,
    material: "BPA-Free PP + Clear Lid",
    size: "750 ml",
  },
  {
    id: "p-birch-cutlery-set",
    sku: "IC-CTL-100W",
    name: "Heavy-Duty Birch Wooden Spoon & Fork Set",
    category: "cutlery",
    categoryLabel: "Spoons & Forks",
    image: "/images/cutlery-spoons-forks.jpg",
    retailPrice: 390,
    retailUnit: "Pack of 100",
    wholesalePrice: 3400,
    wholesaleUnit: "Carton of 1,000",
    wholesaleMinCartons: 2,
    stockStatus: "in-stock",
    stockQty: 185,
    badge: "Eco Choice",
    isFeatured: true,
    material: "Natural Birch Wood",
    size: "160 mm",
  },
  {
    id: "p-dinner-napkins-100",
    sku: "IC-TIS-200W",
    name: "2-Ply Embossed White Dinner Napkins",
    category: "tissue-papers",
    categoryLabel: "Tissue Papers",
    image: "/images/tissue-napkins.jpg",
    retailPrice: 320,
    retailUnit: "Pack of 100",
    wholesalePrice: 2850,
    wholesaleUnit: "Bale of 10 Packs",
    wholesaleMinCartons: 2,
    stockStatus: "in-stock",
    stockQty: 320,
    isFeatured: true,
    material: "Virgin Soft Pulp",
    size: "33 × 33 cm",
  },
  {
    id: "p-aluminum-foil-300",
    sku: "IC-FOL-300H",
    name: "Heavy-Duty Catering Aluminum Foil Roll",
    category: "aluminum-foil",
    categoryLabel: "Aluminum Foil",
    image: "/images/aluminum-foil.jpg",
    retailPrice: 1250,
    retailUnit: "1 Roll (300m)",
    wholesalePrice: 6900,
    wholesaleUnit: "Carton of 6 Rolls",
    wholesaleMinCartons: 1,
    stockStatus: "low-stock",
    stockQty: 18,
    badge: "Low Stock",
    isFeatured: true,
    material: "Food-Grade Aluminum",
    size: "30 cm × 300 m",
  },
  {
    id: "p-icecream-cup-4oz",
    sku: "IC-ICR-04W",
    name: "4oz Paper Ice Cream Cups with Dome Lids",
    category: "ice-cream-cups",
    categoryLabel: "Ice Cream Cups",
    image: "/images/ice-cream-cups.jpg",
    retailPrice: 540,
    retailUnit: "Pack of 50",
    wholesalePrice: 4900,
    wholesaleUnit: "Carton of 500",
    wholesaleMinCartons: 2,
    stockStatus: "in-stock",
    stockQty: 112,
    isFeatured: true,
    material: "PE-Coated Paperboard",
    size: "4 oz / 120 ml",
  },
  {
    id: "p-bamboo-skewers-toothpicks",
    sku: "IC-WDN-500S",
    name: "Bamboo Skewers & Wrapped Toothpicks Bundle",
    category: "wooden-sticks",
    categoryLabel: "Wooden Sticks & Toothpicks",
    image: "/images/wooden-sticks-toothpicks.jpg",
    retailPrice: 280,
    retailUnit: "Combo Pack (500 pcs)",
    wholesalePrice: 2450,
    wholesaleUnit: "Box of 10 Packs",
    wholesaleMinCartons: 2,
    stockStatus: "in-stock",
    stockQty: 260,
    badge: "Save 12%",
    isFeatured: true,
    material: "Natural Bamboo",
    size: "Assorted Sizes",
  },
];

export const TRUST_PILLARS = [
  {
    title: "Wholesale & Retail Pricing",
    description: "Order a single pack for home events or full cartons for catering & restaurants.",
    icon: "package",
  },
  {
    title: "Same-Day Dispatch",
    description: "Orders placed before 3:00 PM ship the same day across major Pakistani cities.",
    icon: "truck",
  },
  {
    title: "100% Food-Grade Hygiene",
    description: "Sealed, certified disposable tableware safe for hot and cold meals.",
    icon: "shield",
  },
  {
    title: "Cash on Delivery & Easy Pay",
    description: "Pay via COD, Bank Transfer, JazzCash, or EasyPaisa with proper billing.",
    icon: "wallet",
  },
] as const;

export const TESTIMONIALS = [
  {
    quote:
      "Consistent quality on bagasse plates and 750ml meal boxes. Our catering team saves significantly with carton rates and gets timely delivery every week.",
    author: "Tariq Mehmood",
    role: "Owner, Royal Mehfil Catering",
    city: "Lahore",
  },
  {
    quote:
      "We switched all our takeaway cups and wooden cutlery to Imdadiya Center. Clean packaging, accurate counts, and fast WhatsApp quote confirmations.",
    author: "Ayesha Siddiqui",
    role: "Operations Manager, Chai & Co.",
    city: "Karachi",
  },
  {
    quote:
      "Very reliable for office pantry supplies — tissues, cups, aluminum foil, and stirrers all arrive neatly packed with proper PKR invoices.",
    author: "Kamran Qureshi",
    role: "Admin Lead, Crescent Tech",
    city: "Islamabad",
  },
];
