import React from "react";
import { Shield, ShieldAlert, Star } from "lucide-react";

export interface Equipment {
  name: string;
  internalName: string;
  level: number;
  maxLevel: number;
  imageUrl?: string;
}

export interface Hero {
  name: string;
  level: number;
  maxLevel: number;
  imageUrl?: string;
  activeEquipment: Equipment[];
  availableEquipment: Equipment[];
}

interface HeroCardProps {
  hero: Hero;
}

export function HeroCard({ hero }: HeroCardProps) {
  const isMaxHeroLevel = hero.level === hero.maxLevel;

  return (
    <div className="glass rounded-2xl relative overflow-hidden transition-all hover:glass-active hover:-translate-y-1 flex flex-col h-full border border-white/10 group">
      {/* Background glow specific to HeroCard */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-brand-accent rounded-full blur-3xl opacity-20 group-hover:opacity-40 transition-opacity"></div>
      
      {/* Hero Image Section */}
      <div className="relative h-48 w-full bg-slate-900/50 flex items-center justify-center p-4 border-b border-white/5">
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent z-0"></div>
        {hero.imageUrl ? (
          <img 
            src={hero.imageUrl} 
            alt={hero.name} 
            className="h-full object-contain relative z-10 drop-shadow-2xl group-hover:scale-110 transition-transform duration-500"
            onError={(e) => {
              // Graceful fallback for missing official 3D renders
              (e.target as HTMLImageElement).style.display = 'none';
              (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
            }}
          />
        ) : null}
        
        {/* Fallback Text if image fails */}
        <div className={`text-xl font-bold text-slate-500 z-10 ${hero.imageUrl ? 'hidden' : ''}`}>
           {hero.name} Portrait
        </div>
        
        {/* Name overlay */}
        <div className="absolute bottom-3 left-4 right-4 z-20 flex justify-between items-end">
          <h3 className="text-xl font-bold text-white shadow-black drop-shadow-md leading-none">
            {hero.name}
          </h3>
          <div className={`flex items-center text-xs font-bold px-2 py-1 rounded-md shadow-md ${isMaxHeroLevel ? 'bg-yellow-500 text-yellow-950' : 'bg-slate-800 text-slate-300'}`}>
            <Star className="w-3 h-3 mr-1" />
            Lvl {hero.level}
          </div>
        </div>
      </div>

      <div className="flex-1 p-5 flex flex-col">
        {/* Active Equipment */}
        <div className="mb-4">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-emerald-400" />
            Active Equipment
          </h4>
          {hero.activeEquipment.length > 0 ? (
            <div className="grid grid-cols-2 gap-3">
              {hero.activeEquipment.map((eq) => (
                <EquipmentSquare key={eq.name} equipment={eq} isActive={true} />
              ))}
            </div>
          ) : (
            <div className="text-sm text-slate-500 italic px-2 py-3 bg-white/5 rounded-xl border border-white/5">
              No active equipment assigned.
            </div>
          )}
        </div>

        {/* Available Equipment */}
        {hero.availableEquipment.length > 0 && (
          <div className="pt-4 border-t border-white/5 mt-auto">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4" />
              Available
            </h4>
            <div className="flex flex-wrap gap-2 opacity-70 hover:opacity-100 transition-opacity">
              {hero.availableEquipment.map((eq) => (
                <EquipmentSquare key={eq.name} equipment={eq} isActive={false} small />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function EquipmentSquare({ equipment, isActive, small = false }: { equipment: Equipment; isActive: boolean; small?: boolean }) {
  const isMaxed = equipment.level === equipment.maxLevel;

  return (
    <div className={`relative group/eq ${small ? 'w-12 h-12 flex-shrink-0' : 'flex flex-col'} bg-slate-800/80 rounded-xl overflow-hidden border-2 ${isActive ? 'border-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.4)]' : 'border-slate-700'}`}>
      
      {/* Icon Area */}
      <div className={`${small ? 'absolute inset-0' : 'aspect-square w-full'} flex items-center justify-center bg-slate-900/60 p-1.5`}>
        {equipment.imageUrl ? (
          <img 
            src={equipment.imageUrl} 
            alt={equipment.name}
            className="w-full h-full object-contain filter drop-shadow-lg group-hover/eq:scale-110 transition-transform"
            title={`${equipment.name} (Lvl ${equipment.level})`}
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        ) : (
          <div className="text-[10px] text-center text-slate-500">{equipment.name}</div>
        )}
      </div>

      {/* Level Badge Overlay (Clash style) */}
      <div className={`absolute ${small ? 'bottom-0 right-0 text-[9px]' : 'bottom-0 right-0 text-xs'} font-bold px-1.5 py-0.5 rounded-tl-lg shadow-md ${isMaxed ? 'bg-yellow-400 text-yellow-950 font-black' : 'bg-[#eebb44] text-black border-t border-l border-[#ffeb99]'}`}>
        Lvl {equipment.level}
      </div>

      {/* Equipment Name Label (for Active) */}
      {!small && (
        <div className="p-2 text-center bg-slate-800 flex-1 flex items-center justify-center border-t border-slate-700/50">
          <span className="text-[11px] font-semibold text-slate-200 leading-tight">
            {equipment.name}
          </span>
        </div>
      )}
    </div>
  );
}
