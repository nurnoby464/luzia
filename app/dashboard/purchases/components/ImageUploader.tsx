"use client";

import Image from "next/image";
import { uploadImageToCloudinary } from "@/lib/healper/cloudinary";
import { toast } from "@/lib/healper/toast";

interface Props {
  previews: string[];
  uploading: boolean;
  onUploaded: (urls: string[], previews: string[]) => void;
  onRemove: (index: number) => void;
  onUploadingChange: (uploading: boolean) => void;
}

export default function ImageUploader({
  previews,
  uploading,
  onUploaded,
  onRemove,
  onUploadingChange,
}: Props) {
  console.log(previews)
  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const uploadedUrls: string[] = [];
    const previewUrls: string[] = [];

    for (const file of files) {
      if (!file.type.startsWith("image/")) {
        toast.error(`${file.name} is not an image`);
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} exceeds 5MB limit`);
        continue;
      }

      try {
        previewUrls.push(URL.createObjectURL(file));
        onUploadingChange(true);
        const res = await uploadImageToCloudinary(file, {
          folder: "rupbaan/product",
        });
        uploadedUrls.push(res.secure_url);
      } catch {
        toast.error(`Failed to upload ${file.name}`);
      } finally {
        onUploadingChange(false);
      }
    }
    e.target.value = "";
    if (uploadedUrls.length > 0) {
      onUploaded(uploadedUrls, previewUrls);
    }
  };

  return (
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-1">
        Product Images <span className="text-red-400">*</span>{" "}
        <span className="text-gray-400 font-normal">(max 5MB each)</span>
      </label>
      <div className="border-2 border-dashed border-gray-200 rounded-xl p-4 hover:border-[#317c69]/40 transition-colors">
        {previews && previews.length <=0 && (
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleChange}
            className="w-full text-sm text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#317c69]/10 file:text-[#317c69] hover:file:bg-[#317c69]/20 transition"
          />
        )}

        {previews.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {previews.map((preview, idx) => (
              <div key={idx} className="relative group">
                <Image
                  loading="lazy"
                  src={preview}
                  width={64}
                  height={64}
                  alt={`Preview ${idx + 1}`}
                  className="w-14 h-14 object-cover rounded-lg border border-gray-200"
                />
                <button
                  type="button"
                  onClick={() => onRemove(idx)}
                  className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-[10px] hover:bg-red-600 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        <p
          className={`text-xs mt-2 ${uploading ? "text-[#317c69] animate-pulse" : "text-gray-400"}`}
        >
          {uploading
            ? "Uploading image..."
            : "First image will be used as primary."}
        </p>
      </div>
    </div>
  );
}
