import { Suspense } from "react";
import CheckoutPage from "./components/CheckoutPage";

export default function Page() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#faf9f7] flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-stone-900" />
      </div>
    }>
      <CheckoutPage />
    </Suspense>
  );
}