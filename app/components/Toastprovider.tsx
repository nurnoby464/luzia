// app/components/ToastProvider.tsx
"use client"

import { Toaster } from "react-hot-toast"

export default function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      gutter={8}
      containerStyle={{
        top:   24,
        right: 24,
      }}
      toastOptions={{
        // global defaults — overridden per toast in toast.ts
        duration: 4000,
        style: {
          borderRadius: "10px",
          fontSize:     "13px",
          fontWeight:   "500",
          maxWidth:     "380px",
        },
      }}
    />
  )
}