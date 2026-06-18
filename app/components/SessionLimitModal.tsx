"use client";

import { useAppDispatch, useAppSelector } from "@/lib/redux/hook";
import {
  clearSessionError,
  deleteSession,
  selectAuthLoading,
  selectSessions,
  selectUser,
} from "@/lib/redux/slices/authSlice";
import { useEffect, useState } from "react";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

// parse user_agent into a readable device name
const parseDevice = (ua: string): string => {
  if (ua.includes("PostmanRuntime")) return "Postman";
  if (ua.includes("iPhone")) return "iPhone";
  if (ua.includes("Android")) return "Android";
  if (ua.includes("Chrome")) return "Chrome on Windows";
  if (ua.includes("Firefox")) return "Firefox";
  if (ua.includes("Safari")) return "Safari";
  return "Unknown device";
};

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

// device icon — monitor or mobile
const DeviceIcon = ({ ua }: { ua: string }) => {
  const isMobile = ua.includes("iPhone") || ua.includes("Android");
  return isMobile ? (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <rect
        x="2"
        y="1"
        width="10"
        height="16"
        rx="2"
        stroke="#888"
        strokeWidth="1.2"
      />
      <circle cx="7" cy="14" r="0.8" fill="#888" />
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <rect
        x="1"
        y="3"
        width="16"
        height="11"
        rx="2"
        stroke="#888"
        strokeWidth="1.2"
      />
      <line
        x1="6"
        y1="14"
        x2="12"
        y2="14"
        stroke="#888"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <line
        x1="9"
        y1="14"
        x2="9"
        y2="17"
        stroke="#888"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
};

export default function SessionLimitModal({ isOpen, onClose }: Props) {
  const dispatch = useAppDispatch();
  const sessions = useAppSelector(selectSessions);
  const loading = useAppSelector(selectAuthLoading);


  const handleRemove = (sessionId: string, userId: string) => {
    dispatch(deleteSession({ sessionId, userId }));
    handleClose()
  };

  const handleClose = () => {
    dispatch(clearSessionError());
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
      <div
        className="bg-white rounded-2xl w-full max-w-sm overflow-hidden"
        style={{ animation: "modalIn 0.3s cubic-bezier(0.34,1.2,0.64,1)" }}
      >
        {/* header */}
        <div className="px-6 pt-6 pb-4 border-b border-gray-100">
          <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center mb-3">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path
                d="M10 2L18 17H2L10 2Z"
                stroke="#f59e0b"
                strokeWidth="1.5"
                strokeLinejoin="round"
                fill="#fff8ed"
              />
              <line
                x1="10"
                y1="8"
                x2="10"
                y2="12"
                stroke="#f59e0b"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <circle cx="10" cy="14.5" r="0.75" fill="#f59e0b" />
            </svg>
          </div>
          <p className="text-base font-medium text-gray-900 mb-1">
            Session limit reached
          </p>
          <p className="text-sm text-gray-400 leading-relaxed">
            Remove a session to continue logging in.
          </p>
        </div>

        {/* session list */}
        <div className="px-4 py-3 flex flex-col gap-2 max-h-64 overflow-y-auto">
          {sessions.map((session) => (
            <div
              key={session.sessionId}
              className="flex items-center gap-3 border border-gray-100 rounded-xl px-3 py-3"
            >
              <div className="w-9 h-9 rounded-lg bg-gray-50 flex items-center justify-center flex-shrink-0">
                <DeviceIcon ua={session.user_agent} />
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">
                  {parseDevice(session.user_agent)}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  IP: {session.ip} · {formatDate(session.createdAt)}
                </p>
              </div>

              <button
                onClick={() => handleRemove(session.sessionId, session.userId)}
                disabled={loading}
                className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-500
                           hover:bg-red-50 hover:border-red-200 hover:text-red-600
                           transition disabled:opacity-50 cursor-pointer"
              >
                Remove
              </button>
            </div>
          ))}
        </div>

        {/* footer */}
        <div className="px-4 pb-5 pt-2">
          <button
            onClick={handleClose}
            className="w-full py-2.5 border border-gray-200 rounded-xl text-sm text-gray-500
                       hover:bg-gray-50 transition cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
