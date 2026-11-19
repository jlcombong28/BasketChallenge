import React, { useState } from "react";
import CinematicIntro from "@/components/CinematicIntro";
import PlayerIntro from "@/components/PlayerIntro";
import MissionBriefing from "@/components/MissionBriefing";

export default function Onboarding({ name, setName, onStart, budget = 5000, onSecretTap }) {
  const [scene, setScene] = useState("intro");

  if (scene === "intro") {
    return <CinematicIntro budget={budget} onComplete={() => setScene("player")} />;
  }

  if (scene === "player") {
    return (
      <PlayerIntro
        name={name}
        setName={setName}
        budget={budget}
        onSecretTap={onSecretTap}
        onNext={() => setScene("briefing")}
      />
    );
  }

  return (
    <MissionBriefing
      name={name}
      budget={budget}
      onSecretTap={onSecretTap}
      onStart={onStart}
    />
  );
}