export type CartLine = {
  id: string;
  name: string;
  detail: string;
  price: number;
  quantity: number;
  /** Percentage off the line, 0 to 100. */
  discount: number;
};

export const MAX_QUANTITY = 99;

const clamp = (value: number, min: number, max: number) =>
  Number.isFinite(value) ? Math.min(max, Math.max(min, Math.round(value))) : min;

export const clampQuantity = (value: number) => clamp(value, 1, MAX_QUANTITY);
export const clampDiscount = (value: number) => clamp(value, 0, 100);

export const lineTotal = ({ price, quantity, discount }: CartLine) =>
  Math.round(price * quantity * (1 - discount / 100));

export const cartTotals = (lines: CartLine[]) => {
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const total = lines.reduce((sum, line) => sum + lineTotal(line), 0);
  return { subtotal, total, saved: subtotal - total };
};

export const formatTaka = (amount: number) => `Tk ${amount.toLocaleString("en-US")}`;
