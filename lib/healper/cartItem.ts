export interface ICartItem {
  _id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;

  variantId: string;
  attributes?: Record<string, string>;
}

const CART_KEY = "rupbaan_cart";
export const addToCart = (item: ICartItem) => {
  const cart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");

  const existingItemIndex = cart.findIndex(
    (cartItem: ICartItem) =>
      cartItem._id === item._id &&
      cartItem.name === item.name &&
      cartItem.variantId === item.variantId &&
      cartItem.attributes &&
      item.attributes &&
      cartItem.attributes.color === item.attributes.color &&
      cartItem.attributes.size === item.attributes.size,
  );
  console.log(existingItemIndex);
  if (existingItemIndex >= 0) {
    cart[existingItemIndex].quantity += item.quantity;
  } else {
    cart.push(item);
  }
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  window.dispatchEvent(new Event("cart-updated"))
};

export const getCart = (): ICartItem[] => {
  return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
};

export const removeFromCart = (
  id: string,
  variantId: string | undefined,
  attributes?: Record<string, string>,
) => {
  const cart = getCart();
  const updated = cart.filter(
    (c) =>
      !(
        c._id === id &&
        c.variantId === variantId &&
        attributes &&
        c.attributes &&
        c.attributes.color === attributes.color &&
        c.attributes.size === attributes.size
      ),
  );
  localStorage.setItem(CART_KEY, JSON.stringify(updated));
};

export const clearCart = () => {
  localStorage.removeItem(CART_KEY);
  window.dispatchEvent(new Event("cart-updated")); // 👈 same event you already use
};
