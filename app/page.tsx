import Divisions from "@/components/sections/Divisions";
import Events from "@/components/sections/Events";
import Manifesto from "@/components/sections/Manifesto";
import Reach from "@/components/sections/Reach";
import Sectors from "@/components/sections/Sectors";
import Sentinel from "@/components/sections/Sentinel";
import Supermap from "@/components/sections/Supermap";
import Hero from "@/components/hero/Hero";
import TerritoryStage from "@/components/TerritoryStage";

/**
 * L'accueil est une expérience continue : une seule scène derrière, sept
 * sections qui déposent leur progression. C'est aussi pour ça que la bascule
 * FR/EN ne change pas d'URL — une navigation remettrait l'animation au début.
 */
export default function Home() {
  return (
    <>
      <TerritoryStage mode="story" />
      <main id="content">
        <Hero />
        <Manifesto />
        <Divisions />
        <Supermap />
        <Sentinel />
        <Sectors />
        <Events />
        <Reach />
      </main>
    </>
  );
}
