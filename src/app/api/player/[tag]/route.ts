import { NextResponse } from "next/server";
import axios from "axios";

const CLASH_API_TOKEN = process.env.CLASH_API_TOKEN;

// Map internal names to user-friendly names
function formatEquipmentName(name: string) {
  // Add spaces before capital letters and capitalize the first letter
  return name.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, str => str.toUpperCase());
}

function getKebabCase(str: string) {
  return str.toLowerCase().replace(/\s+/g, '-');
}

export async function GET(request: Request, context: { params: Promise<{ tag: string }> }) {
  const params = await context.params;
  const tag = params.tag;

  if (!tag) {
    return NextResponse.json({ error: "Player tag is required" }, { status: 400 });
  }

  // The tag from URL doesn't have #
  const formattedTag = encodeURIComponent(`#${tag}`);

  if (!CLASH_API_TOKEN) {
    console.error("CLASH_API_TOKEN is missing in env");
    return NextResponse.json({ error: "Server configuration error (missing token)" }, { status: 500 });
  }

  try {
    const res = await fetch(
      `https://api.clashofclans.com/v1/players/${formattedTag}`,
      {
        headers: {
          Authorization: `Bearer ${CLASH_API_TOKEN}`,
          Accept: "application/json",
        },
      }
    );

    const data = await res.json();
    
    if (!res.ok) {
      const status = res.status || 500;
      const fullTrace = data || "No response data available";
      const message = data?.reason === "notFound" 
        ? "Player not found" 
        : (data?.message || "Failed to fetch player data from API");
        
      return NextResponse.json({ error: message, details: fullTrace }, { status });
    }

    // Process the player's heroes and extract equipment
    const heroes = data.heroes?.filter((hero: any) => hero.village === "home") || [];
    
    // The Supercell API provides all unlocked equipment in `heroEquipment` array
    const allEquipment = data.heroEquipment?.filter((eq: any) => eq.village === "home") || [];
    const processedAllEquipment = allEquipment.map((eq: any) => {
      const formattedName = formatEquipmentName(eq.name);
      return {
        name: formattedName,
        internalName: eq.name,
        level: eq.level,
        maxLevel: eq.maxLevel,
        imageUrl: `/assets/images/equipment/${getKebabCase(formattedName)}.png`
      };
    });

    // Create an organized hero data structure
    const processedHeroes = heroes.map((hero: any) => {
      // Find active equipment (assigned)
      const activeEquipment = hero.equipment || [];
      const activeNames = activeEquipment.map((eq: any) => eq.name);

      return {
        name: hero.name,
        level: hero.level,
        maxLevel: hero.maxLevel,
        imageUrl: `/assets/images/heroes/${getKebabCase(hero.name)}.png`,
        activeEquipment: activeEquipment.map((eq: any) => {
          const formattedName = formatEquipmentName(eq.name);
          return {
            name: formattedName,
            internalName: eq.name,
            level: eq.level,
            maxLevel: eq.maxLevel,
            imageUrl: `/assets/images/equipment/${getKebabCase(formattedName)}.png`
          };
        }),
        // We will match the available equipment with heroes on the frontend by hard-coding
        // which equipment goes to which hero, or we can just send it all.
      };
    });

    return NextResponse.json({
      name: data.name,
      tag: data.tag,
      townHallLevel: data.townHallLevel,
      expLevel: data.expLevel,
      trophies: data.trophies,
      clan: data.clan ? { name: data.clan.name, badgeUrl: data.clan.badgeUrls.small } : null,
      heroes: processedHeroes,
      allEquipment: processedAllEquipment
    });

  } catch (error: any) {
    console.error("API Error:", error.response?.data || error.message);
    const status = error.response?.status || 500;
    const fullTrace = error.response?.data || error.message || String(error);
    const message = error.response?.data?.reason === "notFound" 
      ? "Player not found" 
      : (error.response?.data?.message || "Failed to fetch player data");
      
    return NextResponse.json({ error: message, details: fullTrace }, { status });
  }
}
