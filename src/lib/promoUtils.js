// Cart-wide discount (applies to subtotal)
export function calcDiscount(subtotal, promotion, items) {
  if (!promotion) return 0;
  if (promotion.type === "percent_off") {
    return Math.round(subtotal * (promotion.value / 100));
  }
  if (promotion.type === "fixed_discount") {
    return Math.min(promotion.value, subtotal);
  }
  if (promotion.type === "buy1take1") {
    if (!items || items.length < 2) return 0;
    return Math.min(...items.map(i => i.price));
  }
  return 0;
}

// Per-item discount for a single item type with given qty
export function calcItemDiscount(itemPrice, qty, promotion) {
  if (!promotion || qty <= 0) return 0;
  if (promotion.type === "percent_off") {
    return Math.round(itemPrice * qty * (promotion.value / 100));
  }
  if (promotion.type === "fixed_discount") {
    return Math.min(promotion.value, itemPrice) * qty;
  }
  if (promotion.type === "buy1take1") {
    return Math.floor(qty / 2) * itemPrice;
  }
  return 0;
}

// Total per-item discounts from expanded items array + map of itemId -> promo
export function calcAllItemDiscounts(expandedItems, itemPromoMap) {
  const grouped = {};
  expandedItems.forEach(item => {
    if (!grouped[item.id]) grouped[item.id] = { item, qty: 0 };
    grouped[item.id].qty++;
  });
  let total = 0;
  Object.values(grouped).forEach(({ item, qty }) => {
    const promo = itemPromoMap[item.id];
    if (promo) total += calcItemDiscount(item.price, qty, promo);
  });
  return total;
}

export function promoLabel(promotion) {
  if (!promotion) return "";
  if (promotion.type === "percent_off") return `${promotion.value}% OFF`;
  if (promotion.type === "fixed_discount") return `₱${promotion.value.toLocaleString()} OFF`;
  if (promotion.type === "buy1take1") return "Buy 1 Take 1";
  return promotion.badge_text || "";
}

export const PROMO_TYPES = [
  { value: "percent_off", label: "Percent Off", desc: "e.g. 50% off" },
  { value: "buy1take1", label: "Buy 1 Take 1", desc: "Every 2nd item free" },
  { value: "fixed_discount", label: "Fixed Discount", desc: "e.g. ₱500 off" },
];

export const PROMO_COLORS = ["orange", "red", "purple", "green", "blue"];