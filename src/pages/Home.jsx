import React, { useState } from "react";
import QRModal from "@/components/QRModal";
import Onboarding from "@/components/Onboarding";
import ShoppingPage from "@/components/ShoppingPage";
import CheckoutPage from "@/components/CheckoutPage";
import CheckoutResult from "@/components/CheckoutResult";

export default function Home() {
  const [step, setStep] = useState("onboarding");
  const [name, setName] = useState("");
  const [selectedItems, setSelectedItems] = useState([]);
  const [promo, setPromo] = useState(null);

  if (step === "shopping") {
    return (
      <ShoppingPage
        name={name}
        onExit={() => setStep("onboarding")}
        onCheckout={(items, collectedPromo) => {
          setSelectedItems(items);
          setPromo(collectedPromo);
          setStep("checkout");
        }}
      />
    );
  }

  if (step === "checkout") {
    return (
      <CheckoutPage
        name={name}
        items={selectedItems}
        promotion={promo}
        onBack={() => setStep("shopping")}
        onPlaceOrder={() => setStep("result")}
      />
    );
  }

  if (step === "result") {
    return (
      <CheckoutResult
        name={name}
        items={selectedItems}
        promotion={promo}
        onContinue={() => {
          setSelectedItems([]);
          setPromo(null);
          setStep("shopping");
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 via-rose-50 to-white flex flex-col">
      <QRModal />
      <Onboarding
        name={name}
        setName={setName}
        onStart={() => name.trim() && setStep("shopping")}
      />
    </div>
  );
}