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

export function promoLabel(promotion) {
  if (!promotion) return "";
  if (promotion.type === "percent_off") return `${promotion.value}% OFF`;
  if (promotion.type === "fixed_discount") return `₱${promotion.value.toLocaleString()} OFF`;
  if (promotion.type === "buy1take1") return "Buy 1 Take 1";
  return promotion.badge_text || "";
}

export const PROMO_TYPES = [
  { value: "percent_off", label: "Percent Off", desc: "e.g. 50% off total" },
  { value: "buy1take1", label: "Buy 1 Take 1", desc: "Cheapest item is free" },
  { value: "fixed_discount", label: "Fixed Discount", desc: "e.g. ₱500 off total" },
];

export const PROMO_COLORS = ["orange", "red", "purple", "green", "blue"];