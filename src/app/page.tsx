"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Loader2 } from "lucide-react";

export default function Home() {
  const [tag, setTag] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tag) return;
    
    // Clean tag by removing the # if present
    const cleanTag = tag.startsWith("#") ? tag.substring(1) : tag;
    
    setLoading(true);
    router.push(`/player/${cleanTag}`);
  };

  return (
    <main className="flex-1 flex flex-col items-center justify-center p-6 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-brand-purple/40 via-brand-slate to-[#020617] h-[100dvh]">
      <div className="absolute inset-0 bg-brand-slate opacity-10 pointer-events-none"></div>
      
      <div className="z-10 w-full max-w-xl text-center space-y-8 glass p-10 rounded-3xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
           <div className="w-32 h-32 bg-brand-accent rounded-full blur-3xl"></div>
        </div>

        <div className="space-y-4">
          <h1 className="text-5xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-brand-accent via-purple-300 to-indigo-400">
            Clash Tracker
          </h1>
          <p className="text-slate-400 text-lg">
            Analytics for Hero Equipment and Player Stats
          </p>
        </div>

        <form onSubmit={handleSearch} className="relative mt-8 group flex items-center">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-accent transition-colors w-5 h-5 block" />
          <input
            type="text"
            placeholder="Enter Player Tag (e.g. #2PP)"
            value={tag}
            onChange={(e) => setTag(e.target.value.toUpperCase())}
            className="w-full bg-brand-slate/50 border border-slate-700 rounded-2xl py-4 pl-12 pr-12 text-lg text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-accent focus:border-transparent transition-all shadow-inner"
            required
            pattern="^#?[a-zA-Z0-9]+$"
            title="Player tag must contain alphanumeric characters, optionally starting with #"
          />
          <button
            type="submit"
            disabled={loading}
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-brand-accent hover:bg-brand-accent-hover text-white p-2 rounded-xl transition-colors disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin block" /> : <Search className="w-5 h-5 hidden sm:block" />}
            {!loading && <span className="sm:hidden block">Go</span>}
          </button>
        </form>
      </div>
      
      <div className="z-10 mt-12 flex space-x-6 text-sm text-slate-500">
        <span>Real-time API Data</span>
        <span>•</span>
        <span>Equipment Analysis</span>
      </div>
    </main>
  );
}
