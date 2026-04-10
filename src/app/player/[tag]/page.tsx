"use client";

import { useEffect, useState, use } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Trophy, Crosshair, Map } from "lucide-react";
import { HeroCard, Hero } from "@/components/HeroCard";

const heroEquipmentMap: Record<string, string[]> = {
  "Barbarian King": ["Barbarian Puppet", "Rage Vial", "Earthquake Boots", "Vampstache", "Giant Gauntlet", "Spiky Ball", "Snake Bracelet", "Stick Horse"],
  "Archer Queen": ["Archer Puppet", "Invisibility Vial", "Giant Arrow", "Healer Puppet", "Frozen Arrow", "Magic Mirror", "Action Figure"],
  "Grand Warden": ["Eternal Tome", "Life Gem", "Rage Gem", "Healing Tome", "Fireball", "Lavaloon Puppet", "Heroic Torch"],
  "Royal Champion": ["Royal Gem", "Seeking Shield", "Haste Vial", "Hog Rider Puppet", "Rocket Spear", "Electro Boots", "Frost Flake"],
  "Minion Prince": ["Dark Orb", "Henchmen Puppet", "Metal Pants", "Noble Iron", "Dark Crown", "Meteor Staff"],
  "Dragon Duke": ["Fire Heart", "Flame Blower", "Stun Blaster", "Rocket Backpack"]
};

export default function PlayerDashboard({ params }: { params: Promise<{ tag: string }> }) {
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const resolvedParams = use(params);
  const tag = resolvedParams.tag;

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const response = await axios.get(`/api/player/${tag}`);
        const result = response.data;

        // Process available equipment by matching with heroEquipmentMap
        if (result.heroes && result.allEquipment) {
          result.heroes = result.heroes.map((hero: any) => {
            const possibleEq = heroEquipmentMap[hero.name] || [];
            const activeEqNames = new Set(hero.activeEquipment.map((eq: any) => eq.name));
            
            // Find from allEquipment those that belong to this hero and are NOT active
            const availableEquipment = result.allEquipment.filter((eq: any) => {
              return possibleEq.includes(eq.name) && !activeEqNames.has(eq.name);
            });

            return {
              ...hero,
              availableEquipment
            };
          });
        }

        setData(result);
      } catch (err: any) {
        setError(err.response?.data?.error || "Failed to load player data");
      } finally {
        setLoading(false);
      }
    }
    
    fetchData();
  }, [tag]);

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[100dvh]">
        <Loader2 className="w-12 h-12 text-brand-accent animate-spin mb-4" />
        <p className="text-slate-400">Fetching Player Data...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 min-h-[100dvh]">
        <div className="glass p-8 rounded-3xl max-w-md w-full text-center space-y-6">
          <div className="mx-auto w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mb-4">
            <span className="text-red-500 text-3xl">!</span>
          </div>
          <h2 className="text-2xl font-bold text-white">Error Loading Profile</h2>
          <p className="text-slate-400">{error || "Player not found."}</p>
          <button 
            onClick={() => router.push('/')}
            className="w-full bg-brand-slate hover:bg-slate-800 text-white py-3 rounded-xl transition-colors border border-slate-700"
          >
            Back to Search
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-brand-purple/20 via-background to-background min-h-[100dvh] pb-20">
      {/* Header section */}
      <header className="sticky top-0 z-50 glass border-b border-white/5 px-6 py-4 flex items-center justify-between">
        <button 
          onClick={() => router.push('/')}
          className="flex items-center text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          <span className="hidden sm:inline">Search</span>
        </button>
        <div className="text-center">
          <h1 className="text-xl font-bold text-white tracking-tight">{data.name}</h1>
          <p className="text-brand-accent text-sm font-medium">{data.tag}</p>
        </div>
        <div className="w-20"></div> {/* Spacer for flex balance */}
      </header>

      <main className="max-w-6xl mx-auto px-6 mt-8 space-y-8">
        
        {/* Profile Summary Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass p-6 rounded-2xl flex items-center gap-4 border-t-2 border-t-purple-500">
            <div className="p-3 bg-purple-500/10 rounded-xl">
              <Map className="w-8 h-8 text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-slate-400 font-medium">Town Hall</p>
              <p className="text-3xl font-black text-white">{data.townHallLevel}</p>
            </div>
          </div>
          
          <div className="glass p-6 rounded-2xl flex items-center gap-4 border-t-2 border-t-blue-500">
            <div className="p-3 bg-blue-500/10 rounded-xl">
              <Trophy className="w-8 h-8 text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-slate-400 font-medium">Trophies</p>
              <p className="text-3xl font-black text-white">{data.trophies}</p>
            </div>
          </div>

          <div className="glass p-6 rounded-2xl flex items-center gap-4 border-t-2 border-t-green-500">
            <div className="p-3 bg-green-500/10 rounded-xl">
              <Crosshair className="w-8 h-8 text-green-400" />
            </div>
            <div>
              <p className="text-sm text-slate-400 font-medium">Exp Level</p>
              <p className="text-3xl font-black text-white">{data.expLevel}</p>
            </div>
          </div>
        </section>

        {/* Heroes Section */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
            <span className="w-2 h-8 bg-brand-accent rounded-full inline-block"></span>
            Hero Equipment Analytics
          </h2>
          
          {data.heroes && data.heroes.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {data.heroes.map((hero: Hero) => (
                <HeroCard key={hero.name} hero={hero} />
              ))}
            </div>
          ) : (
            <div className="glass py-12 text-center rounded-2xl">
              <p className="text-slate-400">No heroes found for this player.</p>
            </div>
          )}
        </section>

      </main>
    </div>
  );
}
