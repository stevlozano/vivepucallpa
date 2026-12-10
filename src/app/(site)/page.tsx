import Hero from "@/components/Hero";
import { Marquee, CityExplore, Questions, Guide, MapPreview, People, Directory, Plans, Events, Network, Closing } from "@/components/Sections";
import { list } from "@/lib/db";
import { dbMapPoints } from "@/lib/mapServer";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [marcas, eventos, points] = await Promise.all([list("marcas"), list("eventos"), dbMapPoints()]);
  return (
    <main>
      <Hero />
      <Marquee />
      <CityExplore />
      <Questions />
      <Guide />
      <MapPreview points={points} />
      <People />
      <Directory items={marcas} />
      <Plans />
      <Events items={eventos} />
      <Network />
      <Closing />
    </main>
  );
}
