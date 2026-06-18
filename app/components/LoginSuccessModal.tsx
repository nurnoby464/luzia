// app/components/LoginSuccessModal.tsx
"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

interface Props {
  isOpen: boolean
  userName: string
  onClose: () => void
  redirectTo?: string
}

export default function LoginSuccessModal({
  isOpen,
  userName,
  onClose,
  redirectTo = "/",
}: Props) {
  const router = useRouter()

  // auto close and redirect after 2.5s
  useEffect(() => {
    if (!isOpen) return
    const timer = setTimeout(() => {
      onClose()
      router.push(redirectTo)
    }, 2500)
    return () => clearTimeout(timer)
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      style={{ animation: "backdropIn 0.2s ease" }}
    >
      <div
        className="bg-white rounded-2xl px-9 py-10 w-80 text-center"
        style={{ animation: "modalIn 0.3s cubic-bezier(0.34,1.56,0.64,1)" }}
      >
        {/* check circle */}
        <div
          className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-5"
          style={{ animation: "circlePop 0.35s cubic-bezier(0.34,1.56,0.64,1) 0.1s both" }}
        >
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <polyline
              points="6,17 13,24 26,10"
              stroke="#16a34a"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{
                strokeDasharray: 60,
                strokeDashoffset: 0,
                animation: "checkDraw 0.4s ease 0.35s both",
              }}
            />
          </svg>
        </div>

        <p className="text-lg font-medium text-gray-900 mb-2">Login successful</p>
        <p className="text-sm text-gray-400 mb-7">Welcome back, {userName}</p>

        {/* <button
          onClick={() => { onClose(); router.push(redirectTo) }}
          className="w-full py-2.5 bg-black text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition cursor-pointer"
        >
          Continue
        </button> */}
      </div>
    </div>
  )
}