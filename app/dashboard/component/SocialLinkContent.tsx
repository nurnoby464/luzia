"use client";

import React, { useState, useEffect } from "react";
import {
  Facebook,
  Instagram,
  Twitter,
  Youtube,
  Linkedin,
  Globe,
  MessageCircle,
  Music2,
  Pencil,
  Check,
  X,
  Loader2,
} from "lucide-react";
import { useAppSelector, useAppDispatch } from "@/lib/redux/hook";
import { getMyCompanyInfo, selectCompany } from "@/lib/redux/slices/authSlice";
import { ICompanySocialMedia } from "@/lib/redux/types/auth.types";
import { BASE_URL, privateHeader } from "@/lib/redux/services/api";

// ── Types ─────────────────────────────────────────────────────────────────────

type PlatformKey =
  | "facebook"
  | "instagram"
  | "twitter"
  | "youtube"
  | "tiktok"
  | "linkedin"
  | "whatsapp"
  | "pinterest"
  | "website";

interface PlatformConfig {
  key: PlatformKey;
  label: string;
  icon: React.ReactNode;
  placeholder: string;
  color: string;
}

// ── Platform config ───────────────────────────────────────────────────────────

const PLATFORMS: PlatformConfig[] = [
  {
    key: "facebook",
    label: "Facebook",
    icon: <Facebook size={16} />,
    placeholder: "https://facebook.com/yourpage",
    color: "#1877F2",
  },
  {
    key: "instagram",
    label: "Instagram",
    icon: <Instagram size={16} />,
    placeholder: "https://instagram.com/yourhandle",
    color: "#E1306C",
  },
  {
    key: "twitter",
    label: "Twitter / X",
    icon: <Twitter size={16} />,
    placeholder: "https://twitter.com/yourhandle",
    color: "#1DA1F2",
  },
  {
    key: "youtube",
    label: "YouTube",
    icon: <Youtube size={16} />,
    placeholder: "https://youtube.com/@yourchannel",
    color: "#FF0000",
  },
  {
    key: "tiktok",
    label: "TikTok",
    icon: <Music2 size={16} />,
    placeholder: "https://tiktok.com/@yourhandle",
    color: "#010101",
  },
  {
    key: "linkedin",
    label: "LinkedIn",
    icon: <Linkedin size={16} />,
    placeholder: "https://linkedin.com/company/yourcompany",
    color: "#0A66C2",
  },
  {
    key: "whatsapp",
    label: "WhatsApp",
    icon: <MessageCircle size={16} />,
    placeholder: "https://wa.me/8801XXXXXXXXX",
    color: "#25D366",
  },
  {
    key: "pinterest",
    label: "Pinterest",
    icon: <Globe size={16} />,
    placeholder: "https://pinterest.com/yourprofile",
    color: "#E60023",
  },
  {
    key: "website",
    label: "Website",
    icon: <Globe size={16} />,
    placeholder: "https://yourwebsite.com",
    color: "#6366F1",
  },
];

// ── Row component ─────────────────────────────────────────────────────────────

interface PlatformRowProps {
  config: PlatformConfig;
  value: string | null | undefined;
  onChange: (key: PlatformKey, value: string) => void;
}

function PlatformRow({ config, value, onChange }: PlatformRowProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value || "");
  const hasValue = !!value;

  const handleEdit = () => {
    setDraft(value || "");
    setEditing(true);
  };

  const handleSave = () => {
    onChange(config.key, draft.trim());
    setEditing(false);
  };

  const handleCancel = () => {
    setDraft(value || "");
    setEditing(false);
  };

  const handleClear = () => {
    onChange(config.key, "");
  };

  return (
    <div className="group flex items-center gap-4 py-4 border-b border-gray-100 last:border-0 hover:bg-gray-50/50 transition-colors px-2 -mx-2 rounded-lg">
      {/* Platform icon */}
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 text-white shadow-sm transition-transform group-hover:scale-105"
        style={{ backgroundColor: config.color }}
      >
        {config.icon}
      </div>

      {/* Label */}
      <span className="w-28 flex-shrink-0 text-sm font-semibold text-gray-700">
        {config.label}
      </span>

      {/* Input / URL display */}
      {editing ? (
        <div className="flex-1 flex items-center gap-2">
          <input
            autoFocus
            type="url"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={config.placeholder}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSave();
              if (e.key === "Escape") handleCancel();
            }}
            className="flex-1 text-sm px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-800 placeholder:text-gray-300 bg-white transition-all"
          />
          <button
            onClick={handleSave}
            className="w-8 h-8 flex items-center justify-center rounded-xl bg-green-500 text-white hover:bg-green-600 transition-all hover:scale-105 shadow-sm"
          >
            <Check size={16} />
          </button>
          <button
            onClick={handleCancel}
            className="w-8 h-8 flex items-center justify-center rounded-xl bg-gray-200 text-gray-600 hover:bg-gray-300 transition-all hover:scale-105"
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-between gap-2">
          {hasValue ? (
            <a
              href={value as string}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-indigo-600 hover:text-indigo-800 hover:underline truncate max-w-md transition-colors font-medium"
            >
              {value}
            </a>
          ) : (
            <span className="text-sm text-gray-400 italic">Not connected</span>
          )}

          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={handleEdit}
              className="w-8 h-8 flex items-center justify-center rounded-xl text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-all"
              title="Edit"
            >
              <Pencil size={14} />
            </button>
            {hasValue && (
              <button
                onClick={handleClear}
                className="w-8 h-8 flex items-center justify-center rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all"
                title="Remove"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function SocialLinkContent() {
  const dispatch = useAppDispatch();
  const company = useAppSelector(selectCompany);

  const [links, setLinks] = useState<Record<PlatformKey, string>>({
    facebook: "",
    instagram: "",
    twitter: "",
    youtube: "",
    tiktok: "",
    linkedin: "",
    whatsapp: "",
    pinterest: "",
    website: "",
  });

  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">("idle");

  // Helper function to safely convert null/undefined to empty string
  const sanitizeSocialMedia = (socialMedia: ICompanySocialMedia): Record<PlatformKey, string> => {
    const defaultLinks: Record<PlatformKey, string> = {
      facebook: "",
      instagram: "",
      twitter: "",
      youtube: "",
      tiktok: "",
      linkedin: "",
      whatsapp: "",
      pinterest: "",
      website: "",
    };

    if (!socialMedia) return defaultLinks;

    // Convert null/undefined values to empty strings
    return Object.keys(defaultLinks).reduce((acc, key) => {
      const platformKey = key as PlatformKey;
      const value = socialMedia[platformKey];
      acc[platformKey] = value && typeof value === 'string' ? value : "";
      return acc;
    }, { ...defaultLinks });
  };

  // Sync from Redux on mount
  useEffect(() => {
    if (company?.social_media) {
      const sanitizedLinks = sanitizeSocialMedia(company.social_media);
      setLinks(sanitizedLinks);
    }
  }, [company?.social_media]);

  const handleChange = (key: PlatformKey, value: string) => {
    setLinks((prev) => ({ ...prev, [key]: value }));
    setSaveStatus("idle");
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveStatus("idle");

    try {
      const res = await fetch(`${BASE_URL}/company/social-media`, {
        method: "PATCH",
        headers: privateHeader(),
        credentials: "include",
        body: JSON.stringify({ social_media: links }),
      });

      if (!res.ok) throw new Error("Failed to save");

      const json = await res.json();

      // update Redux state
      if (json.data) {
        dispatch(getMyCompanyInfo());
      }

      setSaveStatus("success");
      setTimeout(() => setSaveStatus("idle"), 3000);
    } catch {
      setSaveStatus("error");
      setTimeout(() => setSaveStatus("idle"), 3000);
    } finally {
      setSaving(false);
    }
  };

  const filledCount = Object.values(links).filter(Boolean).length;
  const progressPercentage = (filledCount / PLATFORMS.length) * 100;

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-lg overflow-hidden">
      {/* Header */}
      <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Social Media Links</h2>
            <p className="text-sm text-gray-500 mt-1">
              Connect your social platforms to increase visibility
            </p>
          </div>

          {/* Save button */}
          <button
            onClick={handleSave}
            disabled={saving}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 shadow-sm
              ${saveStatus === "success"
                ? "bg-green-500 text-white hover:bg-green-600"
                : saveStatus === "error"
                ? "bg-red-500 text-white hover:bg-red-600"
                : "bg-indigo-600 text-white hover:bg-indigo-700"
              }
              disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105
            `}
          >
            {saving ? (
              <Loader2 size={16} className="animate-spin" />
            ) : saveStatus === "success" ? (
              <Check size={16} />
            ) : null}
            {saving
              ? "Saving..."
              : saveStatus === "success"
              ? "Saved!"
              : saveStatus === "error"
              ? "Failed - Retry"
              : "Save Changes"}
          </button>
        </div>

        {/* Progress bar */}
        <div className="mt-4">
          <div className="flex justify-between text-xs text-gray-500 mb-1.5">
            <span>Profile completion</span>
            <span className="font-semibold text-indigo-600">{filledCount}/{PLATFORMS.length}</span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Platform rows */}
      <div className="px-6 py-2 max-h-[500px] overflow-y-auto">
        {PLATFORMS.map((config) => (
          <PlatformRow
            key={config.key}
            config={config}
            value={links[config.key]}
            onChange={handleChange}
          />
        ))}
      </div>

      {/* Footer */}
      <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
        <p className="text-xs text-gray-500 text-center">
          🔗 Links will be displayed on your public profile. Make sure to use valid URLs starting with https://
        </p>
      </div>
    </div>
  );
}