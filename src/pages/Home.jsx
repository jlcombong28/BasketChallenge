import React, { useState } from "react";
import QRModal from "@/components/QRModal";
import Onboarding from "@/components/Onboarding";
import BudgetChallenge from "@/components/BudgetChallenge";

export default function Home() {
  const [name, setName] = useState("");
  const [started, setStarted] = useState(false);

  if (started) {
    return <BudgetChallenge name={name} onExit={() => setStarted(false)} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 via-rose-50 to-white flex flex-col">
      <QRModal />
      <Onboarding
        name={name}
        setName={setName}
        onStart={() => name.trim() && setStarted(true)}
      />
    </div>
  );
}