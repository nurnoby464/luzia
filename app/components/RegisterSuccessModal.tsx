"use client"

interface Props {
  isOpen:  boolean
  onClose: () => void
}

export default function RegisterSuccessModal({ isOpen, onClose }: Props) {
  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
      style={{ animation: "backdropIn 0.2s ease" }}
    >
      <div
        className="bg-white rounded-2xl w-full max-w-sm px-8 py-9 text-center"
        style={{ animation: "modalIn 0.35s cubic-bezier(0.34,1.4,0.64,1)" }}
      >
        {/* icon */}
        <div
          className="w-17 h-17 rounded-full flex items-center justify-center mx-auto mb-5"
          style={{
            width: 68, height: 68,
            background: "linear-gradient(135deg, #f0fdf4, #dcfce7)",
            boxShadow: "0 0 0 8px #f0fdf4",
            animation: "circlePop 0.4s cubic-bezier(0.34,1.56,0.64,1) 0.1s both",
          }}
        >
          <svg width="34" height="34" viewBox="0 0 34 34" fill="none">
            <polyline
              points="7,18 14,25 27,11"
              stroke="#16a34a"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{
                strokeDasharray: 60,
                strokeDashoffset: 0,
                animation: "checkDraw 0.45s ease 0.4s both",
              }}
            />
          </svg>
        </div>

        {/* text */}
        <p
          className="text-lg font-semibold text-gray-900 mb-2"
          style={{ animation: "fadeUp 0.3s ease 0.3s both" }}
        >
          Registration successful!
        </p>
        <p
          className="text-sm text-gray-400 leading-relaxed mb-6"
          style={{ animation: "fadeUp 0.3s ease 0.4s both" }}
        >
          Your account has been created. You can now log in with your credentials.
        </p>

        {/* divider */}
        {/* <div
          className="flex items-center gap-3 mb-5"
          style={{ animation: "fadeUp 0.3s ease 0.45s both" }}
        >
          <div className="flex-1 h-px bg-gray-100" />
          <span className="text-xs text-gray-300 tracking-widest">NEXT STEPS</span>
          <div className="flex-1 h-px bg-gray-100" />
        </div> */}

        {/* steps */}
        {/* <div
          className="flex flex-col gap-2 mb-7"
          style={{ animation: "fadeUp 0.3s ease 0.5s both" }}
        >
          <div className="flex items-center gap-3 bg-gray-50 rounded-xl px-3 py-2.5 text-left">
            <div className="w-5 h-5 rounded-full bg-black text-white text-xs font-semibold flex items-center justify-center flex-shrink-0">
              1
            </div>
            <p className="text-xs text-gray-500">Check your email for a verification link</p>
          </div>
          <div className="flex items-center gap-3 bg-gray-50 rounded-xl px-3 py-2.5 text-left">
            <div className="w-5 h-5 rounded-full bg-black text-white text-xs font-semibold flex items-center justify-center flex-shrink-0">
              2
            </div>
            <p className="text-xs text-gray-500">Log in using your email and password</p>
          </div>
        </div> */}

        {/* button */}
        <button
          onClick={onClose}
          className="w-full py-3 bg-black text-white text-sm font-medium rounded-xl hover:bg-gray-800 transition cursor-pointer"
          style={{ animation: "fadeUp 0.3s ease 0.55s both" }}
        >
          Go to Login
        </button>
      </div>
    </div>
  )
}