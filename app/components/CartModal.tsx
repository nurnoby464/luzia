"use client";

import { useEffect, useState } from "react";
import { X, ShoppingBag, Trash2, Lock, Minus, Plus } from "lucide-react";
import { ICartItem, getCart, removeFromCart } from "@/lib/healper/cartItem";
import { ShippingFee } from "@/lib/Constant";
import { formatBDPrice } from "@/lib/healper/formatPrice";
import { useRouter } from "next/navigation";

// ── Color swatch map ─────────────────────────────────────────────────────────

const COLOR_MAP: Record<string, string> = {
  white: "#ffffff",
  black: "#1a1a1a",
  red: "#e74c3c",
  blue: "#3498db",
  green: "#27ae60",
  yellow: "#f1c40f",
  pink: "#e91e8c",
  navy: "#1a237e",
  brown: "#795548",
  gray: "#9e9e9e",
  grey: "#9e9e9e",
  orange: "#ff7043",
  purple: "#9c27b0",
  cream: "#f5f0e8",
  beige: "#d4b896",
};

const getSwatchColor = (color?: string): string => {
  if (!color) return "#c8c0b4";
  return COLOR_MAP[color.toLowerCase()] ?? "#c8c0b4";
};



// ── CartItem card ────────────────────────────────────────────────────────────

interface CartItemCardProps {
  item: ICartItem;
  onRemove: () => void;
  onIncrease: () => void;
  onDecrease: () => void;
}

function CartItemCard({
  item,
  onRemove,
  onIncrease,
  onDecrease,
}: CartItemCardProps) {
  const attrs = item.attributes ?? {};
  const swatchColor = getSwatchColor(attrs.color);
  const isWhite = attrs.color?.toLowerCase() === "white";

  return (
    <div className="flex gap-3 bg-white rounded-xl border border-stone-100 p-3">
      <div className="relative w-[68px] h-[84px] flex-shrink-0 rounded-lg bg-stone-100 flex items-center justify-center overflow-hidden">
        {item.image ? (
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <ShoppingBag size={24} className="text-stone-300" />
        )}
        {attrs.color && (
          <span
            className="absolute bottom-1.5 right-1.5 w-3 h-3 rounded-full border-2"
            style={{
              backgroundColor: swatchColor,
              borderColor: isWhite ? "#ccc" : "white",
            }}
          />
        )}
      </div>

      <div className="flex flex-col flex-1 justify-between min-w-0">
        <div className="flex justify-between items-start gap-2">
          <p className="text-sm font-medium text-stone-800 leading-snug truncate">
            {item.name}
          </p>
          <button
            onClick={onRemove}
            className="text-stone-300 hover:text-red-400 transition-colors flex-shrink-0"
            aria-label={`Remove ${item.name}`}
          >
            <Trash2 size={14} />
          </button>
        </div>

        {Object.keys(attrs).length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1">
            {Object.entries(attrs).map(([key, val]) => (
              <span
                key={key}
                className="text-[11px] text-stone-500 bg-stone-100 border border-stone-200 px-2 py-0.5 rounded-full"
              >
                {val}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center border border-stone-200 rounded-lg overflow-hidden">
            <button
              onClick={onDecrease}
              className="w-7 h-7 flex items-center justify-center text-stone-400 hover:bg-stone-50 transition-colors"
              aria-label="Decrease quantity"
            >
              <Minus size={12} />
            </button>
            <span className="w-7 text-center text-sm font-medium text-stone-700 border-x border-stone-200 h-7 leading-7">
              {item.quantity}
            </span>
            <button
              onClick={onIncrease}
              className="w-7 h-7 flex items-center justify-center text-stone-400 hover:bg-stone-50 transition-colors"
              aria-label="Increase quantity"
            >
              <Plus size={12} />
            </button>
          </div>
          <p className="text-sm font-semibold text-stone-800">
            {formatBDPrice(item.price * item.quantity)}
          </p>
        </div>
      </div>
    </div>
  );
}

// ── Empty state ──────────────────────────────────────────────────────────────

function EmptyCart() {
  return (
    <div className="flex flex-col items-center justify-center flex-1 gap-3 py-16 px-8 text-center">
      <div className="w-16 h-16 rounded-full bg-stone-100 flex items-center justify-center">
        <ShoppingBag size={28} className="text-stone-300" />
      </div>
      <p className="text-sm font-medium text-stone-600">Your cart is empty</p>
      <p className="text-xs text-stone-400 leading-relaxed">
        Add some items to get started. Your selections will appear here.
      </p>
    </div>
  );
}

// ── CartModal ────────────────────────────────────────────────────────────────

interface CartModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CART_KEY = "rupbaan_cart";

const updateQuantity = (
  id: string,
  variantId: string | undefined,
  delta: number,
  attributes?: Record<string, string>,
): void => {
  const cart = getCart();
  const updated = cart.map((item) => {
    const match =
      item._id === id &&
      item.variantId === variantId &&
      item.attributes &&
      attributes &&
      item.attributes.color === attributes.color &&
      item.attributes.size === attributes.size;
    if (!match) return item;
    console.log(match)
    return { ...item, quantity: Math.max(1, item.quantity + delta) };
  });
  localStorage.setItem(CART_KEY, JSON.stringify(updated));
};

export default function CartModal({ isOpen, onClose }: CartModalProps) {
  const [cart, setCart] = useState<ICartItem[]>([]);
  const router = useRouter()

  useEffect(() => {
    if (isOpen) setCart(getCart());
  }, [isOpen]);

  const handleRemove = (
    id: string,
    variantId: string | undefined,
    attributes?: Record<string, string>,
  ) => {
    removeFromCart(id, variantId, attributes);
    setCart(getCart()); // ← refresh state after removal
  };

  const handleQty = (
    id: string,
    variantId: string | undefined,
    delta: number,
    attributes?: Record<string, string>,
  ) => {
    updateQuantity(id, variantId, delta, attributes);
    setCart(getCart());
  };

  const subtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const totalItems = cart.reduce((sum, i) => sum + i.quantity, 0);
  const isEmpty = cart.length === 0;

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-black/30 z-40 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        className="fixed top-0 right-0 h-full w-[420px] max-w-full z-50 flex flex-col bg-[#faf9f7] border-l border-stone-100 shadow-xl animate-slide-in"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-stone-100">
          <div className="flex items-center gap-2.5">
            <ShoppingBag size={18} className="text-stone-400" />
            <h2 className="text-[15px] font-medium text-stone-800 tracking-tight">
              Your cart
            </h2>
            <span className="text-[11px] font-medium bg-stone-200 text-stone-500 px-2 py-0.5 rounded-full">
              {totalItems} {totalItems === 1 ? "item" : "items"}
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-stone-200 flex items-center justify-center text-stone-400 hover:bg-stone-100 transition-colors"
            aria-label="Close cart"
          >
            <X size={15} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-3">
          {isEmpty ? (
            <EmptyCart />
          ) : (
            cart.map((item, idx) => (
              <CartItemCard
                key={`${item._id}-${item.variantId ?? "no-variant"}-${idx}`}
                item={item}
                onRemove={() =>
                  handleRemove(item._id, item.variantId, item.attributes)
                }
                onIncrease={() => handleQty(item._id, item.variantId, 1,item.attributes)}
                onDecrease={() => handleQty(item._id, item.variantId, -1,item.attributes)}
              />
            ))
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-stone-100 px-6 py-5 flex flex-col gap-3 bg-[#faf9f7]">
          <div className="flex justify-between text-sm text-stone-500">
            <span>Subtotal</span>
            <span>{formatBDPrice(subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm text-stone-500">
            <span>Shipping</span>
            <span className="text-[11px] font-medium bg-green-50 text-green-800 border border-green-100 px-2 py-0.5 rounded-full">
              {formatBDPrice(ShippingFee)}
            </span>
          </div>
          <div className="h-px bg-stone-100" />
          <div className="flex justify-between text-[15px] font-semibold text-stone-800">
            <span>Total</span>
            <span>{formatBDPrice(subtotal)}</span>
          </div>
          <button
            disabled={isEmpty}
            onClick={()=> {router.push("/checkout");onClose()}}
            className="w-full py-3.5 rounded-xl bg-stone-900 text-stone-100 text-sm font-medium flex items-center justify-center gap-2 hover:bg-stone-800 active:scale-[0.99] transition-all disabled:opacity-40 disabled:cursor-not-allowed mt-1 cursor-pointer"
          >
            <Lock size={14} />
            Proceed to checkout
          </button>
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl border border-stone-200 text-stone-500 text-sm hover:bg-stone-50 transition-colors"
          >
            Continue shopping
          </button>
        </div>
      </div>
    </>
  );
}
