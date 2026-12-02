"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";

export default function HeroSearchBar({ categories = [] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (category) params.set("category", category);
    if (location.trim()) params.set("location", location.trim());
    const qs = params.toString();
    router.push(qs ? `/katalog?${qs}` : "/katalog");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl p-2.5 sm:p-3 shadow-lg border border-white/20 text-[#16222b]"
      aria-label="Pencarian cepat aset sewa"
    >
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
        {/* Keyword */}
        <div className="sm:col-span-5 relative">
          <label htmlFor="hero-search-keyword" className="sr-only">
            Cari nama atau kode aset
          </label>
          <svg
            className="w-4 h-4 text-[#5a6b78] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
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
            id="hero-search-keyword"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari gedung, aula, lahan..."
            className="w-full h-11 pl-9 pr-3 text-sm bg-[#f4f7f9] border border-transparent rounded-xl focus:bg-white focus:border-[#0e6b7a] focus:outline-none transition-colors placeholder:text-[#5a6b78]"
          />
        </div>

        {/* Category */}
        <div className="sm:col-span-3">
          <label htmlFor="hero-search-category" className="sr-only">
            Kategori aset
          </label>
          <select
            id="hero-search-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full h-11 px-3 text-sm bg-[#f4f7f9] border border-transparent rounded-xl focus:bg-white focus:border-[#0e6b7a] focus:outline-none transition-colors text-[#16222b]"
          >
            <option value="">Semua Kategori</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* Location */}
        <div className="sm:col-span-2">
          <label htmlFor="hero-search-location" className="sr-only">
            Lokasi kawasan
          </label>
          <input
            id="hero-search-location"
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Lokasi..."
            className="w-full h-11 px-3 text-sm bg-[#f4f7f9] border border-transparent rounded-xl focus:bg-white focus:border-[#0e6b7a] focus:outline-none transition-colors placeholder:text-[#5a6b78]"
          />
        </div>

        {/* Submit */}
        <div className="sm:col-span-2">
          <Button
            type="submit"
            variant="accent"
            size="md"
            className="w-full h-11 rounded-xl text-sm font-extrabold"
          >
            Cari Aset
          </Button>
        </div>
      </div>
    </form>
  );
}
