export const ShippingFee = 30;

// ── Types
export type PaymentMethod = "cash_on_delivery" | "online";
export type OnlineProvider =
  | "bkash"
  | "nagad"
  | "rocket"
  | "card"
  | "upay"
  | "cellfin";

export const ONLINE_PROVIDERS: {
  id: OnlineProvider;
  label: string;
  color: string;
}[] = [
  { id: "bkash", label: "bKash", color: "#e2136e" },
  { id: "nagad", label: "Nagad", color: "#f05a28" },
  { id: "rocket", label: "Rocket", color: "#8b22a7" },
  { id: "card", label: "Visa / MC", color: "#1a56db" },
  { id: "upay", label: "Upay", color: "#00b140" },
  { id: "cellfin", label: "CellFin", color: "#d62828" },
];
