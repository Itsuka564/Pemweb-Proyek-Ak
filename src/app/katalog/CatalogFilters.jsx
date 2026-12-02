"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import Button from "@/components/ui/Button";

export default function CatalogFilters({ categories = [] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [categoryId, setCategoryId] = useState(searchParams.get("category") || "");
  const [location, setLocation] = useState(searchParams.get("location") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "default");

  const pushFilters = (next = {}) => {
    const s = next.search !== undefined ? next.search : search;
    const c = next.category !== undefined ? next.category : categoryId;
    const l = next.location !== undefined ? next.location : location;
    const o = next.sort !== undefined ? next.sort : sort;

    const params = new URLSearchParams();
    if (s.trim()) params.set("search", s.trim());
    if (c) params.set("category", c);
    if (l.trim()) params.set("location", l.trim());
    if (o && o !== "default") params.set("sort", o);

    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `/katalog?${qs}` : "/katalog");
    });
  };

  const handleFilter = (e) => {
    e?.preventDefault();
    pushFilters();
  };

  const handleCategoryChip = (id) => {
    setCategoryId(id);
    pushFilters({ category: id });
  };

  const handleSortChange = (val) => {
    setSort(val);
    pushFilters({ sort: val });
  };

  const handleReset = () => {
    setSearch("");
    setCategoryId("");
    setLocation("");
    setSort("default");
    startTransition(() => {
      router.push("/katalog");
    });
  };

  const hasActiveFilters = Boolean(search || categoryId || location || (sort && sort !== "default"));

  return (
    <div className="bg-white border border-[#d9e1e7] rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
      {/* Search, Location, & Sort Row */}
      <form
        onSubmit={handleFilter}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5 items-end"
      >
        {/* Search */}
        <div className="lg:col-span-4">
          <label
            htmlFor="catalog-search"
            className="block text-xs font-bold text-[#16222b] mb-1.5"
          >
            Cari Nama atau Kode Aset
          </label>
          <div className="relative">
            <svg
              className="w-4 h-4 text-[#5a6b78] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              id="catalog-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Contoh: Gedung Pertemuan, AST-01..."
              className="w-full h-11 pl-10 pr-3.5 text-sm text-[#16222b] bg-[#f4f7f9] border border-[#d9e1e7] rounded-xl focus:bg-white focus:outline-none focus:border-[#0e6b7a] focus:ring-2 focus:ring-[#0e6b7a]/15 transition-colors"
            />
          </div>
        </div>

        {/* Location */}
        <div className="lg:col-span-3">
          <label
            htmlFor="catalog-location"
            className="block text-xs font-bold text-[#16222b] mb-1.5"
          >
            Lokasi Kawasan
          </label>
          <input
            id="catalog-location"
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Area, gedung, atau jalan..."
            className="w-full h-11 px-3.5 text-sm text-[#16222b] bg-[#f4f7f9] border border-[#d9e1e7] rounded-xl focus:bg-white focus:outline-none focus:border-[#0e6b7a] focus:ring-2 focus:ring-[#0e6b7a]/15 transition-colors"
          />
        </div>

        {/* Sort */}
        <div className="lg:col-span-3">
          <label
            htmlFor="catalog-sort"
            className="block text-xs font-bold text-[#16222b] mb-1.5"
          >
            Urutkan
          </label>
          <select
            id="catalog-sort"
            value={sort}
            onChange={(e) => handleSortChange(e.target.value)}
            className="w-full h-11 px-3.5 text-sm text-[#16222b] bg-[#f4f7f9] border border-[#d9e1e7] rounded-xl focus:bg-white focus:outline-none focus:border-[#0e6b7a] focus:ring-2 focus:ring-[#0e6b7a]/15 transition-colors"
          >
            <option value="default">Urutan Bawaan</option>
            <option value="price_asc">Tarif Terendah ke Tertinggi</option>
            <option value="price_desc">Tarif Tertinggi ke Terendah</option>
            <option value="area_desc">Luas Area Terbesar</option>
            <option value="name_asc">Nama Aset (A–Z)</option>
          </select>
        </div>

        {/* Actions */}
        <div className="lg:col-span-2 flex items-center gap-2">
          <Button
            type="submit"
            variant="accent"
            size="md"
            className="flex-1 h-11 rounded-xl text-xs sm:text-sm font-extrabold"
            loading={isPending}
          >
            Terapkan
          </Button>
          {hasActiveFilters && (
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={handleReset}
              className="h-11 rounded-xl text-xs px-3.5"
            >
              Reset
            </Button>
          )}
        </div>
      </form>

      {/* Category Filter Chips */}
      {categories.length > 0 && (
        <div className="pt-4 border-t border-[#e9eff3] flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-[#5a6b78] mr-1">Kategori:</span>
          <button
            type="button"
            onClick={() => handleCategoryChip("")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
              !categoryId
                ? "bg-[#0a4a56] text-white border-[#0a4a56]"
                : "bg-[#f4f7f9] text-[#16222b] border-[#d9e1e7] hover:border-[#0e6b7a]"
            }`}
          >
            Semua Kategori
          </button>
          {categories.map((cat) => {
            const active = categoryId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChip(cat.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? "bg-[#0a4a56] text-white border-[#0a4a56]"
                    : "bg-[#f4f7f9] text-[#16222b] border-[#d9e1e7] hover:border-[#0e6b7a]"
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
