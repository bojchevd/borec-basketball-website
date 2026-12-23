// Fan shop catalog. Used by the /shop page, the order form and /api/order
// (prices are checked on the server from this list, not taken from the browser).
export interface ShopProduct {
  id: string;
  name: string;
  subtitle: string;
  /** Price in MKD, or null for "price on request" */
  price: number | null;
  /** false = shown in the shop but can't be ordered */
  available?: boolean;
  sizes?: readonly string[];
  image: string | null;
  imageAlt?: string;
  tag?: string;
}

const APPAREL_SIZES = ["S", "M", "L", "XL", "XXL"] as const;

export const SHOP_PRODUCTS: ShopProduct[] = [
  {
    id: "hangtime-hoodie",
    name: "«HANG TIME» дуксер",
    subtitle: "Црвен дуксер · Borec Ball Club, Since 2009",
    price: 1300,
    sizes: APPAREL_SIZES,
    image: "/merch/hangtime.jpg",
    imageAlt: "/merch/hangtime_wear.jpg",
    tag: "Нов",
  },
  {
    id: "fadeaway-hoodie",
    name: "«Fadeaway» дуксер",
    subtitle: "Црвен дуксер со Борец брендирање",
    price: 1300,
    sizes: APPAREL_SIZES,
    image: "/merch/hoodie.jpg",
    imageAlt: "/merch/hoodie_alt.jpg",
  },
  {
    id: "clean-thermos",
    name: "«Clean» термос",
    subtitle: "Бел тренинг термос",
    price: 600,
    image: "/merch/termos.jpg",
    imageAlt: "/merch/termos_alt.jpg",
  },
  {
    id: "timeout-mug",
    name: "«Timeout» шолја",
    subtitle: "Класична шолја за кафе",
    price: 300,
    image: "/merch/mug.jpg",
    imageAlt: "/merch/mug_alt.jpg",
  },
  {
    id: "jersey-home",
    name: "Домашен дрес",
    subtitle: "Официјален натпреварувачки дрес — домашен",
    price: null,
    available: false,
    sizes: APPAREL_SIZES,
    image: "/merch/jersey_home.png",
    tag: "Нов",
  },
  {
    id: "jersey-away",
    name: "Гостински дрес",
    subtitle: "Официјален натпреварувачки дрес — гостински",
    price: null,
    available: false,
    sizes: APPAREL_SIZES,
    image: "/merch/jersey_away.png",
    tag: "Нов",
  },
];

export const MAX_QTY = 10;
export const MAX_LINES = 10;

export const isOrderable = (p: ShopProduct) => p.available !== false;

export const ORDERABLE_PRODUCTS = SHOP_PRODUCTS.filter(isOrderable);

export const formatPrice = (p: ShopProduct) =>
  !isOrderable(p)
    ? "НЕДОСТАПНО"
    : p.price === null
      ? "Побарај цена"
      : `${p.price.toLocaleString("de-DE")} ден.`;
