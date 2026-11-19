import React, { useState } from "react";
import QRModal from "@/components/QRModal";
import Onboarding from "@/components/Onboarding";
import ShoppingPage from "@/components/ShoppingPage";
import CheckoutPage from "@/components/CheckoutPage";
import CheckoutResult from "@/components/CheckoutResult";
import AdminPortal from "@/components/AdminPortal";
import { useBudget } from "@/lib/budget";

export default function Home() {
  const { budget, reload } = useBudget();
  const [adminOpen, setAdminOpen] = useState(false);
  const [step, setStep] = useState("onboarding");
  const [name, setName] = useState("");
  const [quantities, setQuantities] = useState({});
  const [selectedItems, setSelectedItems] = useState([]);
  const [promo, setPromo] = useState(null);
  const [itemPromos, setItemPromos] = useState([]);
  const [startTime, setStartTime] = useState(null);

  if (step === "shopping") {
    return (
      <ShoppingPage
        name={name}
        budget={budget}
        quantities={quantities}
        setQuantities={setQuantities}
        onExit={() => setStep("onboarding")}
        onCheckout={(items, collectedPromo, perItemPromos) => {
          setSelectedItems(items);
          setPromo(collectedPromo);
          setItemPromos(perItemPromos);
          setStep("checkout");
        }}
      />
    );
  }

  if (step === "checkout") {
    return (
      <CheckoutPage
        name={name}
        budget={budget}
        items={selectedItems}
        promotion={promo}
        itemPromos={itemPromos}
        startTime={startTime}
        onBack={() => setStep("shopping")}
        onPlaceOrder={() => setStep("result")}
      />
    );
  }

  if (step === "result") {
    return (
      <CheckoutResult
        name={name}
        budget={budget}
        items={selectedItems}
        promotion={promo}
        itemPromos={itemPromos}
        onContinue={() => {
          setSelectedItems([]);
          setPromo(null);
          setItemPromos([]);
          setStep("shopping");
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <QRModal />
      <Onboarding
        name={name}
        setName={setName}
        budget={budget}
        onSecretTap={() => setAdminOpen(true)}
        onStart={() => { if (name.trim()) { setStartTime(Date.now()); setStep("shopping"); } }}
      />
      {adminOpen && (
        <AdminPortal
          budget={budget}
          onClose={() => setAdminOpen(false)}
          onBudgetChange={() => reload()}
        />
      )}
    </div>
  );
}