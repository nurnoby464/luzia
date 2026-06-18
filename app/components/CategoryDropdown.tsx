"use client";

import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ChevronDown, ChevronRight, FolderTree } from "lucide-react";

import { ICategory } from "@/lib/redux/types/category.type";
import { useAppDispatch } from "@/lib/redux/hook";
import {
  GetPublicCategoryTreeAPI,
} from "@/lib/redux/services/categoryService";

// ── Tree builder ──────────────────────────────────────────────────────────────

function buildTreeFromFlat(flat: ICategory[]): ICategory[] {
  const map: Record<string, ICategory> = {};
  const roots: ICategory[] = [];

  flat.forEach((cat) => {
    map[cat._id] = { ...cat, children: [] };
  });

  flat.forEach((cat) => {
    const parentId = cat.parentId ?? cat.parent_id; // ← support both
    if (parentId && map[parentId]) {
      map[parentId].children!.push(map[cat._id]);
    } else {
      roots.push(map[cat._id]);
    }
  });

  return roots;
}

// ── Build URL ─────────────────────────────────────────────────────────────────

function buildUrl(cat: ICategory, flatMap: Record<string, ICategory>): string {
  const parts: string[] = [cat.slug];
  let current = cat;

  while (current.parent_id && flatMap[current.parent_id]) {
    current = flatMap[current.parent_id];
    parts.unshift(current.slug);
  }

  return `/category-products/${parts.join("/")}?id=${cat._id}`;
}

// ── Single tree item (recursive) ──────────────────────────────────────────────

interface TreeItemProps {
  node: ICategory;
  flatMap: Record<string, ICategory>;
  depth: number;
  onNavigate: () => void;
}

function TreeItem({ node, flatMap, depth, onNavigate }: TreeItemProps) {
  const router = useRouter();
  const [expanded, setExpanded] = useState(depth === 0);
  const hasChildren = !!node.children && node.children.length > 0;

  const handleNavigate = () => {
    router.push(buildUrl(node, flatMap));
    onNavigate();
  };

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setExpanded((prev) => !prev);
  };

  return (
    <div>
      {/* Row */}
      <div
        className="flex items-center gap-2.5 px-3 py-2 mx-1.5 rounded-xl hover:bg-gray-50 transition-colors duration-150 group"
        style={{ paddingLeft: `${12 + depth * 20}px` }}
      >
        {/* Category icon / image */}
        <div className="flex-shrink-0 w-5 h-5 flex items-center justify-center">
          {node.image ? (
            <Image
              src={node.image}
              alt={node.name}
              width={20}
              height={20}
              className="rounded object-cover w-5 h-5"
            />
          ) : (
            <FolderTree className="w-3.5 h-3.5 text-gray-400" />
          )}
        </div>

        {/* Name — click to navigate */}
        <span
          onClick={handleNavigate}
          className="flex-1 text-sm text-gray-700 font-medium cursor-pointer hover:text-gray-900 transition-colors truncate"
        >
          {node.name}
        </span>

        {/* Expand toggle — only if has children */}
        {hasChildren && (
          <button
            onClick={handleToggle}
            className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-all duration-150"
            aria-label={expanded ? "Collapse" : "Expand"}
          >
            <ChevronRight
              size={13}
              className={`transition-transform duration-200 ${
                expanded ? "rotate-90" : ""
              }`}
            />
          </button>
        )}
      </div>

      {/* Children — slide in below */}
      {hasChildren && expanded && (
        <div className="border-l border-gray-200 ml-[22px]">
          {node.children!.map((child) => (
            <TreeItem
              key={child._id}
              node={child}
              flatMap={flatMap}
              depth={depth + 1}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main CategoryDropdown ─────────────────────────────────────────────────────

export default function CategoryDropdown() {
  const dispatch = useAppDispatch();
  // const categoryTree = useAppSelector(selectCategoryTree);
  // const category = useAppSelector(selectCategories);
  const [categoryTree, setCategoryTree] = useState<ICategory[]>([]);

  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadCategory = useCallback(async () => {
    try {
      const res = await GetPublicCategoryTreeAPI("");
      if (res.success) setCategoryTree(res.data);
    } catch (err) {
      console.error("loadCategory failed:", err); // ← real error here
    }
  }, []);

  useEffect(() => {
    loadCategory();
  }, [loadCategory]);

  const flatMap = useMemo(() => {
    const map: Record<string, ICategory> = {};
    categoryTree.forEach((cat) => {
      map[cat._id] = cat;
    });
    return map;
  }, [categoryTree]);

  const treeData = useMemo(
    () => buildTreeFromFlat(categoryTree),
    [categoryTree],
  );
  console.log("treeData", treeData);
  const handleMouseEnter = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setIsOpen(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    closeTimer.current = setTimeout(() => setIsOpen(false), 200);
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative inline-block"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Trigger button */}
      <button
        className="flex items-center gap-2 bg-[#ffffff]/40 text-[#f7efdf] font-medium text-sm md:text-base py-2 px-4 md:py-2.5 md:px-5 rounded-xl transition-all duration-200 ease-out shadow-md hover:shadow-lg hover:bg-[#ffffff]/50 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-[#275b4b]"
        aria-label="Categories menu"
        aria-expanded={isOpen}
        aria-haspopup="menu"
      >
        <span className="font-semibold bg-linear-to-r from-[#ffffff] to-[#f2fff2] bg-clip-text text-transparent">
          Categories
        </span>
        <ChevronDown
          size={14}
          className={`transition-transform text-white duration-300 ease-out ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown panel */}
      <div
        role="menu"
        className={`
          absolute top-full left-0 mt-2 w-60 z-50
          transition-all duration-300 ease-out origin-top
          ${
            isOpen
              ? "opacity-100 visible translate-y-0 scale-100 pointer-events-auto"
              : "opacity-0 invisible -translate-y-3 scale-95 pointer-events-none"
          }
        `}
      >
        <div className="bg-white/85 backdrop-blur-md rounded-xl py-2 shadow-xl shadow-black/30 border border-[#ea4d75]/10 max-h-[70vh] overflow-y-auto">
          {treeData.length === 0 ? (
            <p className="text-xs text-[#eafff4]/40 text-center py-4">
              No categories found
            </p>
          ) : (
            treeData.map((node) => (
              <TreeItem
                key={node._id}
                node={node}
                flatMap={flatMap}
                depth={0}
                onNavigate={() => setIsOpen(false)}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
