"use client";

import { useAppSelector } from "@/lib/redux/hook";
import { selectCompany } from "@/lib/redux/slices/authSlice";
import React, { useMemo } from "react";
import {
    FaFacebookF,
    FaInstagram,
    FaTiktok,
    FaYoutube,
    FaTwitter,
    FaLinkedinIn,
    FaWhatsapp,
    FaPinterest,
    FaGlobe,
} from "react-icons/fa";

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

type SocialConfig = {
    key: PlatformKey;
    icon: React.ReactNode;
    color: string;
    label: string;
};

const SOCIAL_CONFIGS: SocialConfig[] = [
    { key: "facebook", icon: <FaFacebookF />, color: "#1877F2", label: "Facebook" },
    { key: "instagram", icon: <FaInstagram />, color: "#E4405F", label: "Instagram" },
    { key: "twitter", icon: <FaTwitter />, color: "#1DA1F2", label: "Twitter" },
    { key: "youtube", icon: <FaYoutube />, color: "#FF0000", label: "YouTube" },
    { key: "tiktok", icon: <FaTiktok />, color: "#000000", label: "TikTok" },
    { key: "linkedin", icon: <FaLinkedinIn />, color: "#0A66C2", label: "LinkedIn" },
    { key: "whatsapp", icon: <FaWhatsapp />, color: "#25D366", label: "WhatsApp" },
    { key: "pinterest", icon: <FaPinterest />, color: "#E60023", label: "Pinterest" },
    { key: "website", icon: <FaGlobe />, color: "#6366F1", label: "Website" },
];

const SocialBar: React.FC = () => {
    const company = useAppSelector(selectCompany);
    
    // Filter social media links that have valid URLs (not null, undefined, or empty string)
    const activeSocials = useMemo(() => {
        const socialMedia = company?.social_media;
        
        if (!socialMedia) return [];
        
        return SOCIAL_CONFIGS
            .map(config => {
                const url = socialMedia[config.key];
                // Check if URL exists and is a valid string (not null, undefined, or empty)
                const hasValidUrl = url && typeof url === 'string' && url.trim() !== '';
                
                if (hasValidUrl) {
                    return {
                        ...config,
                        href: url,
                    };
                }
                return null;
            })
            .filter((item): item is NonNullable<typeof item> => item !== null);
    }, [company?.social_media]);
    
    // Don't render anything if no social links exist
    if (activeSocials.length === 0) {
        return null;
    }
    
    return (
        <div className="fixed right-4 top-1/2 -translate-y-1/2 z-50 flex flex-col gap-3">
            {activeSocials.map((social) => (
                <a
                    key={social.key}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="
                        group
                        flex items-center justify-center
                        w-10 h-10
                        bg-white
                        rounded-full
                        shadow-lg
                        hover:shadow-xl
                        hover:scale-110
                        transition-all
                        duration-300
                        relative
                    "
                    style={{
                        boxShadow: `0 0 15px ${social.color}40`,
                    }}
                    title={social.label}
                >
                    <span 
                        className="text-xl transition-colors duration-300"
                        style={{ color: social.color }}
                    >
                        {social.icon}
                    </span>
                    
                    {/* Tooltip on hover */}
                    <span className="
                        absolute right-full mr-3
                        px-2 py-1
                        bg-gray-900 text-white text-xs
                        rounded-md
                        whitespace-nowrap
                        opacity-0 group-hover:opacity-100
                        pointer-events-none
                        transition-opacity
                        duration-200
                    ">
                        {social.label}
                    </span>
                </a>
            ))}
        </div>
    );
};

export default SocialBar;