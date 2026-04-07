import { useEffect, useState } from "react";
import { useParams, Navigate } from "react-router-dom";
import { StepNav } from "../components/os/StepNav.jsx";
import { OsTopBar } from "../components/os/OsTopBar.jsx";
import { FitStep } from "../components/os/steps/FitStep.jsx";
import { FabricStep } from "../components/os/steps/FabricStep.jsx";
import { ColourwayStep } from "../components/os/steps/ColourwayStep.jsx";
import { NecklabelStep } from "../components/os/steps/NecklabelStep.jsx";
import { CarelabelStep } from "../components/os/steps/CarelabelStep.jsx";
import { EmbellishmentStep } from "../components/os/steps/EmbellishmentStep.jsx";
import { FinishingsStep } from "../components/os/steps/FinishingsStep.jsx";
import { QuantityStep } from "../components/os/steps/QuantityStep.jsx";
import { PackagingStep } from "../components/os/steps/PackagingStep.jsx";
import { DeliveryStep } from "../components/os/steps/DeliveryStep.jsx";
import { api } from "../utils/api.js";

export function DraftEditor() {
  const { id, step } = useParams();
  const [draft, setDraft] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .getDraft(id)
      .then(setDraft)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-100">
        <p className="text-sm text-neutral-400">Loading draft...</p>
      </div>
    );
  }

  if (!draft) {
    return <Navigate to="/os" replace />;
  }

  const stepContent = () => {
    switch (step) {
      case "fit":
        return <FitStep draft={draft} onSaved={setDraft} />;
      case "fabric":
        return <FabricStep draft={draft} onSaved={setDraft} />;
      case "colourway":
        return <ColourwayStep draft={draft} onSaved={setDraft} />;
      case "necklabel":
        return <NecklabelStep draft={draft} onSaved={setDraft} />;
      case "carelabel":
        return <CarelabelStep draft={draft} onSaved={setDraft} />;
      case "embellishment":
        return <EmbellishmentStep draft={draft} onSaved={setDraft} />;
      case "finishings":
        return <FinishingsStep draft={draft} onSaved={setDraft} />;
      case "quantity":
        return <QuantityStep draft={draft} onSaved={setDraft} />;
      case "packaging":
        return <PackagingStep draft={draft} onSaved={setDraft} />;
      case "delivery":
        return <DeliveryStep draft={draft} onSaved={setDraft} />;
      default:
        return (
          <div className="flex flex-1 items-center justify-center">
            <p className="text-neutral-400">
              <span className="font-semibold capitalize">{step}</span> is coming
              soon.
            </p>
          </div>
        );
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-neutral-100">
      <header className="sticky top-0 z-40 bg-white shadow-[0_1px_0_0_rgba(0,0,0,0.06),0_4px_14px_-6px_rgba(0,0,0,0.08)]">
        <OsTopBar backLabel="My orders" backTo="/os" />
        <StepNav draftId={id} currentStep={step} />
      </header>
      <main className="flex flex-1 flex-col">{stepContent()}</main>
    </div>
  );
}
