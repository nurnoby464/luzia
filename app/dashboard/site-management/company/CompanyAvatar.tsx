import Image from "next/image";

interface Props {
  logo?: string;
  name: string;
  size?: "md" | "lg";
}

export default function CompanyAvatar({ logo, name, size = "md" }: Props) {
  const dim = size === "lg" ? "w-16 h-16 text-xl" : "w-12 h-12 text-base";
  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  if (logo) {
    return (
      <div className={`${dim} rounded-full border border-gray-200 overflow-hidden flex-shrink-0 bg-gray-50`}>
        <Image
          src={logo}
          alt={name}
          width={150} height={150}
          loading="eager"
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = "none";
          }}
        />
      </div>
    );
  }

  return (
    <div
      className={`${dim} rounded-full border border-gray-200 bg-gray-100 flex items-center justify-center flex-shrink-0 font-medium text-gray-600`}
    >
      {initials}
    </div>
  );
}