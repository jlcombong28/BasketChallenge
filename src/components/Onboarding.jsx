import React, { useState } from "react";
import CinematicIntro from "@/components/CinematicIntro";
import PlayerIntro from "@/components/PlayerIntro";
import MissionBriefing from "@/components/MissionBriefing";

export default function Onboarding({ name, setName, onStart }) {
  const [scene, setScene] = useState("intro");

  if (scene === "intro") {
    return <CinematicIntro onComplete={() => setScene("player")} />;
  }

  if (scene === "player") {
    return <PlayerIntro name={name} setName={setName} onNext={() => setScene("briefing")} />;
  }

  return <MissionBriefing name={name} onStart={onStart} />;
}