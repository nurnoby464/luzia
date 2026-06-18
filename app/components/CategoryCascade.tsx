"use client";

import { useEffect, useState } from "react";
import { useAppDispatch } from "@/lib/redux/hook";
import { getAllCategory } from "@/lib/redux/slices/categorySlice";
import { ICategory } from "@/lib/redux/types/category.type";

interface LevelState {
  categories: ICategory[];
  selectedId: string;
  selectedName: string; // ← track name separately — typed or selected
  search: string;
  showDropdown: boolean;
  loading: boolean;
}

interface Props {
  onChange: (
    leaf: ICategory | null,
    typedName?: string,
    chain?: LevelState[],
  ) => void;
}

const LEVEL_LABELS = ["Type", "Group", "Category", "Sub-category"];

const CategoryCascade = ({ onChange }: Props) => {
  const dispatch = useAppDispatch();

  const [levels, setLevels] = useState<LevelState[]>([
    {
      categories: [],
      selectedId: "",
      selectedName: "",
      search: "",
      showDropdown: false,
      loading: false,
    },
  ]);

  const fetchCategories = async (depth: number, parentId: string) => {
    setLevels((prev) => {
      const updated = [...prev];
      updated[depth] = { ...updated[depth], loading: true };
      return updated;
    });

    try {
      const result = await dispatch(
        getAllCategory({ parent_id: parentId }),
      ).unwrap();

      setLevels((prev) => {
        const updated = [...prev];
        updated[depth] = {
          ...updated[depth],
          categories: result.data ?? [],
          loading: false,
        };
        return updated;
      });
    } catch {
      setLevels((prev) => {
        const updated = [...prev];
        updated[depth] = { ...updated[depth], loading: false };
        return updated;
      });
    }
  };
  useEffect(() => {
    fetchCategories(0, "null");
  }, []);

  // selected from dropdown
  const handleSelect = (cat: ICategory, depth: number) => {
    setLevels((prev) => {
      const updated = prev.slice(0, depth + 1);
      updated[depth] = {
        ...updated[depth],
        selectedId: cat._id,
        selectedName: cat.name,
        search: cat.name, // ← keep value visible
        showDropdown: false,
      };
      return updated;
    });

    onChange(cat, undefined, levels);
  };

  // typed a new name (not from dropdown)
  const handleTyped = (depth: number, value: string) => {
    setLevels((prev) => {
      const updated = prev.slice(0, depth + 1); // clear deeper levels
      updated[depth] = {
        ...updated[depth],
        selectedId: "", // no id — it's new
        selectedName: value,
        search: value,
        showDropdown: true,
      };
      return updated;
    });

    // typed name — pass null for category, but pass the name
    onChange(null, undefined, levels);
  };

  // add sub-level
  const handleAddLevel = async (depth: number) => {
    const currentLevel = levels[depth];

    // works for both selected (has id) and typed (no id, but has name)
    if (!currentLevel.selectedName.trim()) return;

    let children: ICategory[] = [];

    if (currentLevel.selectedId) {
      const result = await dispatch(
        getAllCategory({ parent_id: currentLevel.selectedId }),
      ).unwrap();
      children = result.data ?? [];
    }
    // if typed new name — no children yet, just open empty sub level

    setLevels((prev) => [
      ...prev.slice(0, depth + 1),
      {
        categories: children,
        selectedId: "",
        selectedName: "",
        search: "",
        showDropdown: false,
        loading: false,
      },
    ]);
  };

  // remove level and all below
  const handleRemoveLevel = (depth: number) => {
    setLevels((prev) => prev.slice(0, depth));

    // restore leaf to parent level selection
    const parentLevel = levels[depth - 1];
    if (parentLevel?.selectedId) {
      const selected = parentLevel.categories.find(
        (c) => c._id === parentLevel.selectedId,
      );
      onChange(selected ?? null, parentLevel.selectedName);
    } else if (parentLevel?.selectedName) {
      onChange(null, parentLevel.selectedName);
    } else {
      onChange(null);
    }
  };

  const setShowDropdown = (depth: number, show: boolean) => {
    setLevels((prev) => {
      const updated = [...prev];
      updated[depth] = { ...updated[depth], showDropdown: show };
      return updated;
    });
  };

  return (
    <div className="flex flex-col gap-2">
      {levels.map((level, depth) => {
        const label = LEVEL_LABELS[depth] ?? `Level ${depth + 1}`;
        const isLastLevel = depth === levels.length - 1;
        const hasValue = !!level.selectedName.trim(); // typed or selected

        const filtered = level.categories.filter((c) =>
          c.name.toLowerCase().includes(level.search.toLowerCase()),
        );

        return (
          <div key={depth} className="flex flex-col gap-1">
            <label className="block text-xs font-medium text-gray-600">
              {label} *
            </label>

            <div className="flex gap-2 items-center">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={level.search}
                  onChange={(e) => {
                    handleTyped(depth, e.target.value);
                  }}
                  onFocus={() => {
                    // ← do NOT clear value on focus — just open dropdown
                    setShowDropdown(depth, true);
                  }}
                  onBlur={() =>
                    setTimeout(() => setShowDropdown(depth, false), 150)
                  }
                  placeholder={`Select or type ${label.toLowerCase()}`}
                  className="w-full border border-gray-300 text-gray-600 rounded-lg px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />

                {level.showDropdown && (
                  <div className="absolute z-20 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                    {level.loading ? (
                      <div className="px-3 py-2 text-gray-400 text-sm">
                        Loading...
                      </div>
                    ) : filtered.length > 0 ? (
                      filtered.map((cat) => (
                        <div
                          key={cat._id}
                          onMouseDown={() => handleSelect(cat, depth)}
                          className={`px-3 py-2 hover:bg-blue-50 cursor-pointer transition-colors ${
                            level.selectedId === cat._id
                              ? "bg-blue-50 font-medium"
                              : ""
                          }`}
                        >
                          <div className="text-sm text-gray-800">
                            {cat.name}
                          </div>
                          <div className="text-xs text-gray-400">
                            {cat.slug}
                          </div>
                        </div>
                      ))
                    ) : level.search ? (
                      // typed something not in DB — show as new
                      <div className="px-3 py-2 text-blue-600 text-sm">
                        + Create "{level.search}" as new {label.toLowerCase()}
                      </div>
                    ) : (
                      <div className="px-3 py-2 text-gray-500 text-sm">
                        No {label.toLowerCase()} found
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* + Sub — show when last level AND has any value (typed or selected) */}
              {isLastLevel && hasValue && (
                <button
                  type="button"
                  onClick={() => handleAddLevel(depth)}
                  className="px-2 py-2 text-xs bg-blue-50 text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-100 transition whitespace-nowrap"
                >
                  + Sub
                </button>
              )}

              {/* ✕ — only on levels after first */}
              {depth > 0 && (
                <button
                  type="button"
                  onClick={() => handleRemoveLevel(depth)}
                  className="px-2 py-2 text-xs bg-red-50 text-red-500 border border-red-200 rounded-lg hover:bg-red-100 transition"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default CategoryCascade;
