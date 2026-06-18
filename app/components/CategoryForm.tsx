"use client";

import { useAppSelector } from "@/lib/redux/hook";
import { selectToken } from "@/lib/redux/slices/authSlice";
import { ChangeEvent, FormEvent, useEffect, useState } from "react";

interface ICategory {
  _id: string;
  name: string;
  depth: number;
}

interface IFormData {
  name: string;
  parent_id: string;
}

export default function CategoryForm() {
  const [categories, setCategories] = useState<ICategory[]>([]);
  const [loading, setLoading] = useState(false);
  const token = useAppSelector(selectToken)

  const [formData, setFormData] = useState<IFormData>({
    name: "",
    parent_id: "",
  });

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch(
          "http://localhost:5000/api/v1/category?page=1&limit=100",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await res.json();

        setCategories(data?.data || []);
      } catch (error) {
        console.error(error);
      }
    };

    fetchCategories();
  }, []);

  // Handle change
  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Submit
 const handleSubmit = async (e: FormEvent) => {
  e.preventDefault();

  try {
    setLoading(true);

    const body: Record<string, unknown> = {
      name: formData.name,
    };

    // only send if selected
    if (formData.parent_id) {
      body.parent_id = formData.parent_id;
    }

    const res = await fetch(
      "http://localhost:5000/api/v1/category",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      }
    );

    const data = await res.json();

    console.log(data);
  } catch (error) {
    console.error(error);
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="min-h-screen bg-[#0f0f0f] p-6 text-white">
      <div className="mx-auto max-w-xl rounded-2xl border border-white/10 bg-[#181818] p-6">
        <h2 className="mb-6 text-3xl font-bold">
          Create Category
        </h2>

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >
          {/* Name */}
          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Category Name
            </label>

            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Example: Saree"
              className="w-full rounded-xl border border-white/10 bg-[#242424] px-4 py-3 outline-none"
              required
            />
          </div>

          {/* Parent */}
          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Parent Category
            </label>

            <select
              name="parent_id"
              value={formData.parent_id}
              onChange={handleChange}
              className="w-full rounded-xl border border-white/10 bg-[#242424] px-4 py-3 outline-none"
            >
              <option value="">
                Root Category
              </option>

              {categories.map((category) => (
                <option
                  key={category._id}
                  value={category._id}
                >
                  {"—".repeat(category.depth)}{" "}
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-white py-3 font-medium text-black"
          >
            {loading
              ? "Creating..."
              : "Create Category"}
          </button>
        </form>
      </div>
    </div>
  );
}