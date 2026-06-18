"use client";

import { useState, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hook";
import { getMe, selectCompany, selectUser } from "@/lib/redux/slices/authSlice";
import { clearCart, getCart, ICartItem } from "@/lib/healper/cartItem";
import {
  MapPin,
  Phone,
  Mail,
  User,
  ChevronRight,
  ShoppingBag,
  Tag,
  Truck,
  Shield,
  CheckCircle2,
  ArrowLeft,
  Loader2,
  Banknote,
  Smartphone,
  Info,
  Copy,
  Package,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { OnlineProvider, PaymentMethod, ShippingFee } from "@/lib/Constant";
import { formatBDPrice } from "@/lib/healper/formatPrice";
import { createOrder } from "@/lib/redux/slices/orderSlice";
import { useSearchParams } from "next/navigation";
import DefaultCompanyLogo from "@/app/components/DefaultCompanyLogo";

interface CustomerForm {
  name: string;
  phone: string;
  email: string;
}

interface DeliveryForm {
  name: string;
  phone: string;
  address: string;
  city: string;
  zip: string;
}

const ONLINE_PROVIDERS: { id: OnlineProvider; label: string; color: string }[] =
  [
    { id: "bkash", label: "bKash", color: "#e2136e" },
    { id: "nagad", label: "Nagad", color: "#f05a28" },
    { id: "rocket", label: "Rocket", color: "#8b22a7" },
    { id: "card", label: "Card", color: "#1a56db" },
    { id: "upay", label: "Upay", color: "#00b140" },
    { id: "cellfin", label: "CellFin", color: "#d62828" },
  ];

// ── Step Bar ──────────────────────────────────────────────────────────────────

const STEPS = ["Customer", "Delivery", "Review"];

function StepBar({ current }: { current: number }) {
  return (
    <div className="flex items-center justify-center gap-0 mb-10">
      {STEPS.map((s, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <div key={s} className="flex items-center">
            <div className="flex flex-col items-center gap-1.5">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold border-2 transition-all duration-300
                ${done ? "bg-stone-900 border-stone-900 text-white" : ""}
                ${active ? "bg-white border-stone-900 text-stone-900" : ""}
                ${!done && !active ? "bg-white border-stone-200 text-stone-400" : ""}
              `}
              >
                {done ? <CheckCircle2 size={14} /> : i + 1}
              </div>
              <span
                className={`text-[11px] font-medium tracking-wide
                ${active ? "text-stone-800" : done ? "text-stone-500" : "text-stone-300"}
              `}
              >
                {s}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={`w-14 sm:w-20 h-px mx-1 mb-5 transition-all duration-500
                ${done ? "bg-stone-900" : "bg-stone-200"}
              `}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── Field ─────────────────────────────────────────────────────────────────────

interface FieldProps {
  label: string;
  icon: React.ReactNode;
  id: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
  error?: string;
  readOnly?: boolean;
  hint?: string;
}

function Field({
  label,
  icon,
  id,
  type = "text",
  value,
  onChange,
  placeholder,
  required,
  error,
  readOnly,
  hint,
}: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-[11px] font-semibold text-stone-500 tracking-widest uppercase flex items-center gap-1.5"
      >
        {icon} {label}
        {required && <span className="text-rose-400">*</span>}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        readOnly={readOnly}
        className={`w-full px-4 py-3 rounded-xl text-sm text-stone-800 placeholder:text-stone-300 outline-none transition-all border
          ${
            readOnly
              ? "bg-stone-50 border-stone-100 text-stone-400 cursor-not-allowed select-none"
              : error
                ? "bg-rose-50/40 border-rose-200 focus:border-rose-400 focus:shadow-[0_0_0_3px_rgba(244,63,94,0.08)]"
                : "bg-stone-50 border-stone-200 focus:bg-white focus:border-stone-900 focus:shadow-[0_0_0_3px_rgba(0,0,0,0.06)]"
          }
        `}
      />
      {error && <p className="text-[11px] text-rose-500">{error}</p>}
      {hint && !error && <p className="text-[11px] text-stone-400">{hint}</p>}
    </div>
  );
}

// ── Section Header ────────────────────────────────────────────────────────────

function SectionHeader({
  step,
  current,
  done,
  title,
  summary,
  onClick,
}: {
  step: number;
  current: number;
  done: boolean;
  title: string;
  summary?: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      disabled={!done && step !== current}
      className="w-full flex items-center justify-between px-6 py-4  border-b border-stone-100 group disabled:cursor-default"
    >
      <div className="flex items-center gap-3">
        <div
          className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold transition-colors
          ${step <= current ? "bg-stone-900 text-white" : "bg-stone-100 text-stone-400"}
        `}
        >
          {done && step < current ? <CheckCircle2 size={13} /> : step}
        </div>
        <span className="text-sm font-semibold text-stone-800">{title}</span>
      </div>
      <div className="flex items-center gap-2">
        {done && step < current && summary}
        {done && step < current && (
          <span className="text-[11px] text-stone-400 flex items-center gap-0.5 group-hover:text-stone-600 transition-colors">
            Edit <ChevronRight size={11} />
          </span>
        )}
      </div>
    </button>
  );
}

// ── Order Summary ─────────────────────────────────────────────────────────────

function OrderSummary({
  cart,
  subtotal,
  couponDiscount,
}: {
  cart: ICartItem[];
  subtotal: number;
  couponDiscount: number;
}) {
  const total = subtotal - couponDiscount;
  return (
    <div className="bg-white rounded-2xl border border-stone-100 overflow-hidden">
      <div className="px-5 py-4 border-b border-stone-100 flex items-center gap-2">
        <ShoppingBag size={15} className="text-stone-400" />
        <h3 className="text-sm font-semibold text-stone-800">
          Order summary
          <span className="ml-2 text-xs font-normal text-stone-400">
            ({cart.reduce((s, i) => s + i.quantity, 0)} items)
          </span>
        </h3>
      </div>

      <div className="divide-y divide-stone-50 max-h-60 overflow-y-auto">
        {cart.map((item, idx) => (
          <div
            key={`${item._id}-${item.variantId ?? ""}-${idx}`}
            className="flex gap-3 px-5 py-3"
          >
            <div className="w-11 h-14 flex-shrink-0 rounded-lg bg-stone-100 overflow-hidden">
              {item.image ? (
                <Image
                  src={item.image}
                  alt={item.name}
                  width={50}
                  height={50}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <ShoppingBag size={14} className="text-stone-300" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-stone-700 truncate">
                {item.name}
              </p>
              {item.attributes && (
                <div className="flex flex-wrap gap-1 mt-0.5">
                  {Object.values(item.attributes).map((v, vi) => (
                    <span
                      key={vi}
                      className="text-[10px] text-stone-400 bg-stone-50 border border-stone-100 px-1.5 py-px rounded-full"
                    >
                      {v}
                    </span>
                  ))}
                </div>
              )}
              <p className="text-[11px] text-stone-400 mt-0.5">
                {formatBDPrice(item.price)} × {item.quantity}
              </p>
            </div>
            <p className="text-xs font-semibold text-stone-700 whitespace-nowrap">
              {formatBDPrice(item.price * item.quantity)}
            </p>
          </div>
        ))}
      </div>

      <div className="px-5 py-4 border-t border-stone-100 space-y-2.5">
        <div className="flex justify-between text-xs text-stone-500">
          <span>Subtotal</span>
          <span>{formatBDPrice(subtotal)}</span>
        </div>
        {couponDiscount > 0 && (
          <div className="flex justify-between text-xs text-emerald-600">
            <span>Coupon discount</span>
            <span>− {formatBDPrice(couponDiscount)}</span>
          </div>
        )}
        <div className="flex justify-between text-xs text-stone-500">
          <span>Shipping</span>
          <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">
            {formatBDPrice(ShippingFee)}
          </span>
        </div>
        <div className="h-px bg-stone-100" />
        <div className="flex justify-between text-sm font-bold text-stone-900">
          <span>Total</span>
          <span>{formatBDPrice(total)}</span>
        </div>
      </div>

      {/* <div className="px-5 py-3 bg-stone-50 border-t border-stone-100 flex justify-around">
        {[
          { icon: <Truck size={13} />,        label: "Free delivery" },
          { icon: <Shield size={13} />,        label: "Secure" },
          { icon: <CheckCircle2 size={13} />,  label: "Easy returns" },
        ].map(({ icon, label }) => (
          <div key={label} className="flex flex-col items-center gap-1 text-stone-400">
            {icon}
            <span className="text-[10px] font-medium">{label}</span>
          </div>
        ))}
      </div> */}
    </div>
  );
}

// ── Success ───────────────────────────────────────────────────────────────────

function SuccessScreen({ orderId }: { orderId: string }) {
  return (
    <div className="min-h-screen bg-[#faf9f7] flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 size={40} className="text-emerald-600" />
        </div>
        <h1 className="text-2xl font-bold text-stone-900 mb-2">
          Order confirmed!
        </h1>
        <p className="text-stone-500 text-sm mb-1">{`Thank you. We'll contact you shortly.`}</p>
        <p className="text-xs text-stone-400 mb-8">
          Order ID: <span className="font-mono text-stone-600">{orderId}</span>
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 bg-stone-900 text-white text-sm font-medium px-6 py-3 rounded-xl hover:bg-stone-800 transition-colors"
        >
          Continue shopping
        </Link>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function CheckoutPage() {
  const user = useAppSelector(selectUser);

  const [cart, setCart] = useState<ICartItem[]>([]);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const company = useAppSelector(selectCompany);

  // Customer
  const [customer, setCustomer] = useState<CustomerForm>({
    name: "",
    phone: "",
    email: "",
  });

  // Delivery
  const [sameAsCustomer, setSameAsCustomer] = useState(false);
  const [delivery, setDelivery] = useState<DeliveryForm>({
    name: "",
    phone: "",
    address: "",
    city: "",
    zip: "",
  });

  // Note
  const [note, setNote] = useState("");

  // Payment
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("cash_on_delivery");
  const [onlineProvider, setOnlineProvider] = useState<OnlineProvider | null>(
    null,
  );

  // Coupon
  const [coupon, setCoupon] = useState("");
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponError, setCouponError] = useState("");

  const searchParams = useSearchParams();
  const isBuyNow = searchParams.get("mode") === "buyNow";

  // redux

  const dispatch = useAppDispatch();
  // Prefill from Redux
  useEffect(() => {
    if (isBuyNow) {
      const raw = localStorage.getItem("buyNow");
      if (raw) setCart([JSON.parse(raw)]);
    } else {
      setCart(getCart());
    }
    if (user) {
      setCustomer({
        name: user.name ?? "",
        phone: user.phone ?? "",
        email: user.email ?? "",
      });
    }
  }, [user, isBuyNow]);

  // Sync delivery name+phone when checkbox toggled
  useEffect(() => {
    if (sameAsCustomer) {
      setDelivery((prev) => ({
        ...prev,
        name: customer.name,
        phone: customer.phone,
      }));
    }
  }, [sameAsCustomer, customer.name, customer.phone]);

  const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const total = subtotal - couponDiscount;
  const isEmpty = cart.length === 0;

  // ── Validation
  const validateCustomer = () => {
    const e: Record<string, string> = {};
    if (!customer.name.trim()) e.cName = "Name is required";
    if (!customer.phone.trim()) e.cPhone = "Phone is required";
    else if (!/^01[3-9]\d{8}$/.test(customer.phone.trim()))
      e.cPhone = "Enter a valid BD mobile number";
    setErrors((p) => ({ ...p, ...e }));
    return Object.keys(e).length === 0;
  };

  const validateDelivery = () => {
    const e: Record<string, string> = {};
    if (!delivery.name.trim()) e.dName = "Recipient name is required";
    if (!delivery.phone.trim()) e.dPhone = "Recipient phone is required";
    else if (!/^01[3-9]\d{8}$/.test(delivery.phone.trim()))
      e.dPhone = "Enter a valid BD mobile number";
    if (!delivery.address.trim()) e.dAddress = "Address is required";
    if (!delivery.city.trim()) e.dCity = "City is required";
    setErrors((p) => ({ ...p, ...e }));
    return Object.keys(e).length === 0;
  };

  const applyCoupon = () => {
    setCouponError("");
    if (coupon.toUpperCase() === "RUPBAAN10") {
      setCouponDiscount(Math.round(subtotal * 0.1));
    } else {
      setCouponError("Invalid or expired coupon code");
      setCouponDiscount(0);
    }
  };

  const handlePlaceOrder = async () => {
    setLoading(true);
    try {
      const payload = {
        userId: user?._id ?? null,
        name: customer.name.trim(),
        phone: customer.phone.trim(),
        email: customer.email.trim() || null,
        shipping_address: {
          name: delivery.name.trim(),
          phone: delivery.phone.trim(),
          address: delivery.address.trim(),
          city: delivery.city.trim(),
          zip: delivery.zip.trim() || null,
          sameAsCustomer,
        },
        note: note.trim() || undefined,
        payment_method: paymentMethod,
        onlineProvider: onlineProvider ?? undefined,
        items: cart.map((i) => ({
          product_id: i._id,
          variant_id: i.variantId,
          name: i.name,
          quantity: i.quantity,
          // attributes: i.attributes,
        })),
      };
      const res = await dispatch(createOrder(payload)).unwrap();

      //   const res = await fetch(`${API_BASE}/orders`, {
      //     method:  "POST",
      //     headers: {
      //       "Content-Type": "application/json",
      //       "x-company-id": COMPANY_ID,
      //     },
      //     body: JSON.stringify(payload),
      //   });
      if (res.success) {
        await dispatch(getMe());
      }
      if (!res.success) throw new Error("Order failed");
      if (isBuyNow) {
        localStorage.removeItem("buyNow");
      } else {
        localStorage.removeItem("rupbaan_cart");
        clearCart();
      }

      setOrderId(res.data._id ?? "N/A");
      clearCart();
    } catch {
      setErrors((p) => ({
        ...p,
        submit: "Something went wrong. Please try again.",
      }));
    } finally {
      setLoading(false);
    }
  };

  // ── Guards
  if (orderId) return <SuccessScreen orderId={orderId} />;

  if (isEmpty)
    return (
      <div className="min-h-screen bg-[#faf9f7] flex items-center justify-center px-4">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-stone-100 flex items-center justify-center mx-auto mb-4">
            <ShoppingBag size={28} className="text-stone-300" />
          </div>
          <p className="text-stone-600 font-medium mb-1">Your cart is empty</p>
          <p className="text-stone-400 text-sm mb-6">
            Add some items before checking out.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-stone-700 border border-stone-200 px-5 py-2.5 rounded-xl hover:bg-stone-50 transition"
          >
            <ArrowLeft size={14} /> Back to shop
          </Link>
        </div>
      </div>
    );

  return (
    <div className="min-h-screen mt-3 bg-[#faf9f7]">
      {/* Top bar */}
      <div className="sticky top-0 z-20 bg-[#faf9f7]/80 backdrop-blur-md border-b border-stone-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-stone-500 hover:text-stone-800 transition-colors text-sm"
          >
            <ArrowLeft size={15} />
            <span className="hidden sm:inline">Back to shop</span>
          </Link>
          <div className="flex items-center gap-2">
            <div className="relative w-20 h-20 md:w-24 md:h-24">
              {company?.logo ? (
                <Image
                  src={company.logo}
                  alt={company.company_name}
                  width={32}
                  height={32}
                  loading="eager"
                  className="rounded-full w-8 h-8 object-cover"
                />
              ) : (
                <DefaultCompanyLogo />
              )}
            </div>
            <span className="font-semibold text-stone-800 text-sm tracking-tight">
              Rupbaan
            </span>
          </div>
          <div className="w-20 sm:w-24" />
        </div>
      </div>

      {/* Main */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 text-center mb-1 tracking-tight">
          Checkout
        </h1>
        <p className="text-center text-stone-400 text-sm mb-8">
          Complete your order in just a few steps
        </p>

        <StepBar current={step - 1} />

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 items-start">
          {/* ── Left col ── */}
          <div className="space-y-4">
            {/* ── STEP 1: Customer Info ── */}
            <div
              className={`bg-white rounded-2xl border overflow-hidden transition-opacity duration-300
              ${step >= 1 ? "border-stone-100 opacity-100" : "opacity-40 pointer-events-none"}
            `}
            >
              <SectionHeader
                step={1}
                current={step}
                done={step > 1}
                title="Customer information"
                summary={
                  <span className="text-xs text-stone-500 hidden sm:block">
                    {customer.name} · {customer.phone}
                  </span>
                }
                onClick={() => step > 1 && setStep(1)}
              />

              {step === 1 && (
                <div className="px-6 py-5 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field
                      id="cname"
                      label="Full name"
                      icon={<User size={10} />}
                      value={customer.name}
                      onChange={(v) => setCustomer((p) => ({ ...p, name: v }))}
                      placeholder="e.g. Rahim Uddin"
                      required
                      error={errors.cName}
                    />
                    <Field
                      id="cphone"
                      label="Phone"
                      icon={<Phone size={10} />}
                      type="tel"
                      value={customer.phone}
                      onChange={(v) => setCustomer((p) => ({ ...p, phone: v }))}
                      placeholder="01XXXXXXXXX"
                      required
                      error={errors.cPhone}
                      hint="We'll call you if there's an issue with your order"
                    />
                  </div>
                  <Field
                    id="cemail"
                    label="Email"
                    icon={<Mail size={10} />}
                    type="email"
                    value={customer.email}
                    onChange={(v) => setCustomer((p) => ({ ...p, email: v }))}
                    placeholder="optional — for order confirmation"
                  />

                  <button
                    onClick={() => {
                      if (validateCustomer()) setStep(2);
                    }}
                    className="w-full py-3.5 rounded-xl bg-stone-900 text-white text-sm font-semibold hover:bg-stone-800 active:scale-[0.99] transition-all flex items-center justify-center gap-2 mt-2"
                  >
                    Continue to delivery <ChevronRight size={15} />
                  </button>
                </div>
              )}
            </div>

            {/* ── STEP 2: Delivery Info ── */}
            <div
              className={`bg-white rounded-2xl border overflow-hidden transition-all duration-300
              ${step >= 2 ? "border-stone-100 opacity-100" : "border-stone-100 opacity-40 pointer-events-none"}
            `}
            >
              <SectionHeader
                step={2}
                current={step}
                done={step > 2}
                title="Delivery information"
                summary={
                  <span className="text-xs text-stone-500 hidden sm:block truncate max-w-[180px]">
                    {delivery.name} · {delivery.city}
                  </span>
                }
                onClick={() => step > 2 && setStep(2)}
              />

              {step === 2 && (
                <div className="px-6 py-5 space-y-4">
                  {/* Same-as-customer toggle */}
                  <button
                    onClick={() => setSameAsCustomer((p) => !p)}
                    className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl border-2 transition-all text-left
                      ${
                        sameAsCustomer
                          ? "border-stone-900 bg-stone-50"
                          : "border-stone-200 bg-white hover:border-stone-300"
                      }
                    `}
                  >
                    {/* checkbox */}
                    <div
                      className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-all
                      ${sameAsCustomer ? "bg-stone-900 border-stone-900" : "border-stone-300 bg-white"}
                    `}
                    >
                      {sameAsCustomer && (
                        <svg
                          width="10"
                          height="8"
                          viewBox="0 0 10 8"
                          fill="none"
                        >
                          <path
                            d="M1 4L3.5 6.5L9 1"
                            stroke="white"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                    </div>
                    <Copy
                      size={14}
                      className={
                        sameAsCustomer ? "text-stone-600" : "text-stone-400"
                      }
                    />
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-sm font-medium ${sameAsCustomer ? "text-stone-900" : "text-stone-600"}`}
                      >
                        Same as customer info
                      </p>
                      <p className="text-[11px] text-stone-400 truncate">
                        Deliver to {customer.name || "me"} ·{" "}
                        {customer.phone || "same contact"}
                      </p>
                    </div>
                    {sameAsCustomer && (
                      <span className="text-[10px] font-medium text-stone-500 bg-stone-200 px-2 py-0.5 rounded-full flex-shrink-0">
                        Auto-filled
                      </span>
                    )}
                  </button>

                  {/* Divider */}
                  {!sameAsCustomer && (
                    <div className="flex items-center gap-3">
                      <div className="h-px flex-1 bg-stone-100" />
                      <span className="text-[11px] text-stone-400 font-medium">
                        Recipient details
                      </span>
                      <div className="h-px flex-1 bg-stone-100" />
                    </div>
                  )}

                  {/* Name + Phone — read-only when same */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field
                      id="dname"
                      label="Recipient name"
                      icon={<User size={10} />}
                      value={delivery.name}
                      onChange={(v) =>
                        !sameAsCustomer &&
                        setDelivery((p) => ({ ...p, name: v }))
                      }
                      placeholder="Who will receive the order?"
                      required
                      error={errors.dName}
                      readOnly={sameAsCustomer}
                    />
                    <Field
                      id="dphone"
                      label="Recipient phone"
                      icon={<Phone size={10} />}
                      type="tel"
                      value={delivery.phone}
                      onChange={(v) =>
                        !sameAsCustomer &&
                        setDelivery((p) => ({ ...p, phone: v }))
                      }
                      placeholder="01XXXXXXXXX"
                      required
                      error={errors.dPhone}
                      readOnly={sameAsCustomer}
                    />
                  </div>

                  {/* Address */}
                  <Field
                    id="daddress"
                    label="Street address"
                    icon={<MapPin size={10} />}
                    value={delivery.address}
                    onChange={(v) => setDelivery((p) => ({ ...p, address: v }))}
                    placeholder="House no, road, area"
                    required
                    error={errors.dAddress}
                  />

                  {/* City + ZIP */}
                  <div className="grid grid-cols-2 gap-4">
                    <Field
                      id="dcity"
                      label="City / District"
                      icon={<MapPin size={10} />}
                      value={delivery.city}
                      onChange={(v) => setDelivery((p) => ({ ...p, city: v }))}
                      placeholder="e.g. Dhaka"
                      required
                      error={errors.dCity}
                    />
                    <Field
                      id="dzip"
                      label="ZIP code"
                      icon={<Package size={10} />}
                      value={delivery.zip}
                      onChange={(v) => setDelivery((p) => ({ ...p, zip: v }))}
                      placeholder="optional"
                    />
                  </div>

                  {/* Note */}
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="note"
                      className="text-[11px] font-semibold text-stone-500 tracking-widest uppercase"
                    >
                      Order note{" "}
                      <span className="normal-case font-normal text-stone-400">
                        (optional)
                      </span>
                    </label>
                    <textarea
                      id="note"
                      rows={3}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Gift message, delivery instructions, special requests…"
                      className="w-full px-4 py-3 rounded-xl bg-stone-50 border border-stone-200 text-sm text-stone-800 placeholder:text-stone-300 outline-none resize-none focus:bg-white focus:border-stone-900 focus:shadow-[0_0_0_3px_rgba(0,0,0,0.06)] transition-all"
                    />
                  </div>

                  <button
                    onClick={() => {
                      if (validateDelivery()) setStep(3);
                    }}
                    className="w-full py-3.5 rounded-xl bg-stone-900 text-white text-sm font-semibold hover:bg-stone-800 active:scale-[0.99] transition-all flex items-center justify-center gap-2 mt-2"
                  >
                    Continue to review <ChevronRight size={15} />
                  </button>
                </div>
              )}

              {/* Collapsed delivery preview */}
              {step > 2 && delivery.name && (
                <div className="px-6 py-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-stone-500">
                  <span className="flex items-center gap-1.5">
                    <User size={10} />
                    {delivery.name}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Phone size={10} />
                    {delivery.phone}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin size={10} />
                    {delivery.address}, {delivery.city}
                    {delivery.zip ? ` - ${delivery.zip}` : ""}
                  </span>
                </div>
              )}
            </div>

            {/* ── STEP 3: Review & Pay ── */}
            <div
              className={`bg-white rounded-2xl border overflow-hidden transition-all duration-300
              ${step >= 3 ? "border-stone-100 opacity-100" : "border-stone-100 opacity-40 pointer-events-none"}
            `}
            >
              <div className="flex items-center gap-3 px-6 py-4 border-b border-stone-100">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold
                  ${step >= 3 ? "bg-stone-900 text-white" : "bg-stone-100 text-stone-400"}
                `}
                >
                  3
                </div>
                <span className="text-sm font-semibold text-stone-800">
                  Review & place order
                </span>
              </div>

              {step === 3 && (
                <div className="px-6 py-5 space-y-5">
                  {/* Delivery summary */}
                  <div className="rounded-xl border border-stone-100 overflow-hidden">
                    <div className="px-4 py-2.5 bg-stone-50 border-b border-stone-100 flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-stone-500 tracking-widest uppercase">
                        Delivering to
                      </span>
                      <button
                        onClick={() => setStep(2)}
                        className="text-[11px] text-stone-400 hover:text-stone-700 transition-colors flex items-center gap-0.5"
                      >
                        Edit <ChevronRight size={10} />
                      </button>
                    </div>
                    <div className="px-4 py-3 grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-6 text-xs text-stone-600">
                      <span className="flex items-center gap-2">
                        <User size={11} className="text-stone-400" />
                        {delivery.name}
                      </span>
                      <span className="flex items-center gap-2">
                        <Phone size={11} className="text-stone-400" />
                        {delivery.phone}
                      </span>
                      <span className="flex items-center gap-2 sm:col-span-2">
                        <MapPin
                          size={11}
                          className="text-stone-400 flex-shrink-0"
                        />
                        {delivery.address}, {delivery.city}
                        {delivery.zip ? ` - ${delivery.zip}` : ""}
                      </span>
                      {sameAsCustomer && (
                        <span className="sm:col-span-2 flex items-center gap-1.5 text-[11px] text-stone-400">
                          <Copy size={10} /> Same as customer info
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Coupon */}
                  {/* <div>
                    <label className="text-[11px] font-semibold text-stone-500 tracking-widest uppercase flex items-center gap-1.5 mb-2">
                      <Tag size={10} /> Coupon code
                    </label>
                    <div className="flex gap-2">
                      <input
                        value={coupon}
                        onChange={(e) => setCoupon(e.target.value)}
                        placeholder="Enter coupon code"
                        className="flex-1 px-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm text-stone-800 placeholder:text-stone-300 outline-none focus:bg-white focus:border-stone-900 transition-all"
                      />
                      <button
                        onClick={applyCoupon}
                        className="px-4 py-2.5 rounded-xl border border-stone-200 text-stone-700 text-sm font-medium hover:bg-stone-50 transition-colors whitespace-nowrap"
                      >
                        Apply
                      </button>
                    </div>
                    {couponError && <p className="text-[11px] text-rose-500 mt-1.5">{couponError}</p>}
                    {couponDiscount > 0 && (
                      <p className="text-[11px] text-emerald-600 mt-1.5 font-medium">
                        ✓ {formatBDPrice(couponDiscount)} discount applied
                      </p>
                    )}
                  </div> */}

                  {/* Payment method */}
                  <div>
                    <p className="text-[11px] font-semibold text-stone-500 tracking-widest uppercase mb-3">
                      Payment method
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      {/* COD */}
                      <button
                        onClick={() => {
                          setPaymentMethod("cash_on_delivery");
                          setOnlineProvider(null);
                        }}
                        className={`flex flex-col gap-2.5 p-4 rounded-xl border-2 text-left transition-all
                          ${
                            paymentMethod === "cash_on_delivery"
                              ? "border-stone-900 bg-stone-50"
                              : "border-stone-200 bg-white hover:border-stone-300"
                          }
                        `}
                      >
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all
                            ${paymentMethod === "cash_on_delivery" ? "border-stone-900" : "border-stone-300"}`}
                          >
                            {paymentMethod === "cash_on_delivery" && (
                              <div className="w-2 h-2 rounded-full bg-stone-900" />
                            )}
                          </div>
                          <div className="w-8 h-8 rounded-lg bg-stone-100 flex items-center justify-center">
                            <Banknote size={15} className="text-stone-600" />
                          </div>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-stone-800">
                            Cash on delivery
                          </p>
                          <p className="text-[11px] text-stone-400 mt-0.5">
                            Pay when you receive
                          </p>
                        </div>
                      </button>

                      {/* Online */}
                      <button
                        onClick={() => setPaymentMethod("online")}
                        className={`flex flex-col gap-2.5 p-4 rounded-xl border-2 text-left transition-all relative
                          ${
                            paymentMethod === "online"
                              ? "border-stone-900 bg-stone-50"
                              : "border-stone-200 bg-white hover:border-stone-300"
                          }
                        `}
                      >
                        <span className="absolute top-2.5 right-2.5 text-[10px] font-medium text-blue-700 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-full">
                          Instant
                        </span>
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all
                            ${paymentMethod === "online" ? "border-stone-900" : "border-stone-300"}`}
                          >
                            {paymentMethod === "online" && (
                              <div className="w-2 h-2 rounded-full bg-stone-900" />
                            )}
                          </div>
                          <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
                            <Smartphone size={15} className="text-blue-600" />
                          </div>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-stone-800">
                            Online payment
                          </p>
                          <p className="text-[11px] text-stone-400 mt-0.5">
                            bKash, Nagad & more
                          </p>
                        </div>
                      </button>
                    </div>

                    {/* COD note */}
                    {paymentMethod === "cash_on_delivery" && (
                      <div className="mt-3 flex items-start gap-2.5 px-4 py-3 bg-stone-50 rounded-xl border border-stone-100">
                        <Info
                          size={13}
                          className="text-stone-400 mt-0.5 flex-shrink-0"
                        />
                        <p className="text-xs text-stone-500 leading-relaxed">
                          Our delivery person will collect payment at your door.
                          Keep exact change ready if possible.
                        </p>
                      </div>
                    )}

                    {/* Online providers */}
                    {paymentMethod === "online" && (
                      <div className="mt-3 space-y-3">
                        <p className="text-xs text-stone-500">
                          Select your payment provider:
                        </p>
                        <div className="grid grid-cols-3 gap-2">
                          {ONLINE_PROVIDERS.map((p) => (
                            <button
                              key={p.id}
                              onClick={() => setOnlineProvider(p.id)}
                              className={`flex flex-col items-center gap-2 py-3 px-2 rounded-xl border-2 transition-all
                                ${
                                  onlineProvider === p.id
                                    ? "border-stone-900"
                                    : "border-stone-200 hover:border-stone-300"
                                }
                              `}
                            >
                              <div
                                className="w-12 h-7 rounded flex items-center justify-center text-white text-[10px] font-bold"
                                style={{ backgroundColor: p.color }}
                              >
                                {p.label}
                              </div>
                              <span className="text-[11px] text-stone-500">
                                {p.label}
                              </span>
                            </button>
                          ))}
                        </div>

                        {onlineProvider && (
                          <div className="flex items-center gap-2 px-3 py-2.5 bg-stone-50 rounded-xl border border-stone-100">
                            <CheckCircle2
                              size={13}
                              className="text-emerald-500 flex-shrink-0"
                            />
                            <p className="text-xs text-stone-500">
                              <span className="font-medium text-stone-800">
                                {
                                  ONLINE_PROVIDERS.find(
                                    (p) => p.id === onlineProvider,
                                  )?.label
                                }
                              </span>{" "}
                              {`   selected — you'll be redirected after confirmation.`}
                            </p>
                          </div>
                        )}

                        <div className="flex items-start gap-2 px-3 py-2.5 bg-amber-50 border border-amber-100 rounded-xl">
                          <Info
                            size={12}
                            className="text-amber-500 mt-0.5 flex-shrink-0"
                          />
                          <p className="text-[11px] text-amber-700 leading-relaxed">
                            Online payment coming soon. Orders will be processed
                            as cash on delivery for now.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Submit error */}
                  {errors.submit && (
                    <p className="text-sm text-rose-500 text-center py-1">
                      {errors.submit}
                    </p>
                  )}

                  {/* Place order */}
                  <button
                    onClick={handlePlaceOrder}
                    disabled={
                      loading || (paymentMethod === "online" && !onlineProvider)
                    }
                    className="w-full py-4 rounded-xl bg-stone-900 text-white text-sm font-bold hover:bg-stone-800 active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed mt-1"
                  >
                    {loading ? (
                      <>
                        <Loader2 size={15} className="animate-spin" /> Placing
                        order…
                      </>
                    ) : paymentMethod === "online" && onlineProvider ? (
                      <>
                        <Smartphone size={15} />
                        Continue to{" "}
                        {
                          ONLINE_PROVIDERS.find((p) => p.id === onlineProvider)
                            ?.label
                        }{" "}
                        · {formatBDPrice(total)}
                      </>
                    ) : (
                      <>
                        <Shield size={15} /> Place order ·{" "}
                        {formatBDPrice(total)}
                      </>
                    )}
                  </button>

                  <p className="text-center text-[11px] text-stone-400">
                    By placing your order you agree to our{" "}
                    <a
                      href="#"
                      className="underline underline-offset-2 hover:text-stone-600 transition-colors"
                    >
                      Terms & Conditions
                    </a>
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* ── Right: Order Summary ── */}
          <div className="lg:sticky lg:top-24">
            <OrderSummary
              cart={cart}
              subtotal={subtotal}
              couponDiscount={couponDiscount}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
