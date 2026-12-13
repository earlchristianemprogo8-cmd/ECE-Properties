import { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router";
import { PROPERTIES, formatPeso } from "../../data/mockData";
import { useAuth } from "../../context/AuthContext";
import Property3DView from "../../components/Property3DView";
import { liveLotStatus, livePropertyStatus, lotById, lotForProperty, lotToProperty, reserveKeys, useReservationStore } from "../../data/subdivisions";
import Condo3DView from "../../components/Condo3DView";
import { condoUnitById, condoUnitToProperty, liveUnitStatus } from "../../data/condominiums";

const STEPS = ["Property", "Customer Info", "Payment", "Review"];
const PAYMENT_SCHEMES = [
  { id: "spot", label: "Spot Cash", desc: "Pay full amount upfront. No interest." },
  { id: "inhouse", label: "In-house Financing", desc: "Up to 5 years. 0% interest for 2 years." },
  { id: "pagibig", label: "Pag-IBIG Fund", desc: "Government housing loan. Up to 30 years." },
  { id: "bank", label: "Bank Financing", desc: "BDO, BPI, or Metrobank. Market rates." },
];

export default function ReservationWizard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialPropId = searchParams.get("property") ?? "";
  const initialLotId = searchParams.get("lot");
  useReservationStore();
  const initialLot = lotById(initialLotId);
  const initialProperty = initialLot && liveLotStatus(initialLot) === "Available"
    ? lotToProperty(initialLot)
    : (() => {
      const found = PROPERTIES.find((property) => property.id === initialPropId);
      return found && livePropertyStatus(found) === "Available" ? { ...found, status: livePropertyStatus(found), lotId: lotForProperty(found.id)?.id } : null;
    })();

  const [step, setStep] = useState(0);
  const initialUnit = condoUnitById(searchParams.get("unit"));
  const initialUnitProperty = initialUnit && liveUnitStatus(initialUnit) === "Available" ? condoUnitToProperty(initialUnit) : null;
  const [selectedProperty, setSelectedProperty] = useState(initialUnitProperty ?? initialProperty);
  const [paymentScheme, setPaymentScheme] = useState("inhouse");
  const [loading, setLoading] = useState(false);
  const [show3D, setShow3D] = useState(false);
  const [confirmationId, setConfirmationId] = useState(`ECE-RES-2024-${Math.floor(Math.random() * 900) + 100}`);

  const availableProps = PROPERTIES.filter((property) => livePropertyStatus(property) === "Available").map((property) => ({ ...property, status: livePropertyStatus(property), lotId: lotForProperty(property.id)?.id }));

  const handleNext = async () => {
    if (step < 3) setStep(step + 1);
    else {
      setLoading(true);
      await new Promise((r) => setTimeout(r, 1200));
      if (selectedProperty) reserveKeys([selectedProperty.id, selectedProperty.lotId ?? ""].filter(Boolean));
      setLoading(false);
      setStep(4);
    }
  };

  // Confirmation screen
  if (step === 4) {
    return (
      <div className="max-w-lg mx-auto px-6 py-16 text-center">
        <div className="w-20 h-20 mx-auto rounded-full bg-[#D1FAE5] flex items-center justify-center text-3xl mb-6">✓</div>
        <h1 className="font-display text-3xl font-bold mb-2">Reservation Confirmed!</h1>
        <p className="text-[var(--muted-foreground)] text-sm mb-1">Your reservation has been successfully submitted.</p>
        <div className="bg-white border border-[var(--border)] rounded-xl p-5 my-6 text-left space-y-2.5 text-sm">
          <div className="flex justify-between"><span className="text-[var(--muted-foreground)]">Reservation ID</span><strong className="text-[var(--primary)]">{confirmationId}</strong></div>
          {selectedProperty && <div className="flex justify-between"><span className="text-[var(--muted-foreground)]">Property</span><strong>{selectedProperty.name}</strong></div>}
          {selectedProperty && <div className="flex justify-between"><span className="text-[var(--muted-foreground)]">Total Price</span><strong>{formatPeso(selectedProperty.price)}</strong></div>}
          <div className="flex justify-between"><span className="text-[var(--muted-foreground)]">Reservation Fee</span><strong>₱50,000</strong></div>
          <div className="flex justify-between"><span className="text-[var(--muted-foreground)]">Date</span><strong>{new Date().toLocaleDateString("en-PH", { year: "numeric", month: "long", day: "numeric" })}</strong></div>
          <div className="flex justify-between"><span className="text-[var(--muted-foreground)]">Status</span><strong className="text-[#059669]">Confirmed</strong></div>
        </div>
        <div className="flex flex-wrap gap-3 justify-center">
          <button onClick={() => window.print()} className="px-5 py-2.5 border border-[var(--border)] text-sm font-medium rounded-lg hover:bg-[var(--muted)] transition-colors">Print Slip</button>
          <Link to="/reservations" className="px-5 py-2.5 bg-[var(--primary)] text-white text-sm font-semibold rounded-lg hover:opacity-90 transition-opacity">View My Reservations</Link>
          <button
            type="button"
            onClick={() => {
              setSelectedProperty(null);
              setPaymentScheme("inhouse");
              setShow3D(false);
              setConfirmationId(`ECE-RES-2024-${Math.floor(Math.random() * 900) + 100}`);
              setStep(0);
              navigate("/reservations/new", { replace: true });
            }}
            className="px-5 py-2.5 border border-[var(--primary)] text-[var(--primary)] text-sm font-semibold rounded-lg hover:bg-amber-50 transition-colors"
          >
            Create Another Reservation
          </button>
        </div>
        <Link to="/dashboard" className="mt-4 text-sm text-[var(--primary)] hover:underline inline-block">← Back to Dashboard</Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <div className="mb-8">
        <h1 className="font-display text-2xl font-bold mb-5">New Reservation</h1>
        {/* Progress */}
        <div className="flex items-center">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center flex-1 last:flex-none">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${i < step ? "bg-[var(--accent)] text-white" : i === step ? "bg-[var(--primary)] text-white ring-4 ring-amber-100" : "bg-[var(--muted)] text-[var(--muted-foreground)]"}`}>
                {i < step ? "✓" : i + 1}
              </div>
              <span className={`text-xs ml-1.5 hidden sm:block font-medium ${i === step ? "text-[var(--primary)]" : "text-[var(--muted-foreground)]"}`}>{s}</span>
              {i < STEPS.length - 1 && <div className={`flex-1 h-0.5 mx-2 transition-colors duration-300 ${i < step ? "bg-[var(--accent)]" : "bg-[var(--border)]"}`} />}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white border border-[var(--border)] rounded-xl p-6">
        {/* Step 0: Property Selection */}
        {step === 0 && (
          <div>
            <h2 className="font-display text-lg font-semibold mb-4">Select a Property</h2>
            {selectedProperty && (
              <div className="flex items-center gap-3 p-3 bg-[#D1FAE5] border border-[#059669] rounded-xl mb-4">
                <span className="text-green-600">✓</span>
                <div>
                  <p className="text-sm font-semibold text-[#065F46]">{selectedProperty.name} selected</p>
                  <p className="text-xs text-[#065F46]">{formatPeso(selectedProperty.price)}</p>
                </div>
                <div className="ml-auto flex flex-col items-end gap-1">
                  {(selectedProperty.type === "House and Lot" || selectedProperty.type === "Condominium") && <button type="button" onClick={() => setShow3D(!show3D)} className="text-xs font-semibold text-[#065F46] hover:underline">{show3D ? "Hide 3D View" : selectedProperty.type === "Condominium" ? "3D Floor View" : "3D Bird's-Eye View"}</button>}
                  <button type="button" onClick={() => { setSelectedProperty(null); setShow3D(false); }} className="text-xs text-[#065F46] hover:underline">Change</button>
                </div>
              </div>
            )}
            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
              {availableProps.map((p) => (
                <label key={p.id} className={`flex items-center gap-4 p-3 rounded-xl border cursor-pointer transition-all ${selectedProperty?.id === p.id ? "border-[var(--primary)] bg-amber-50" : "border-[var(--border)] hover:bg-[var(--muted)]"}`}>
                  <input type="radio" name="property" checked={selectedProperty?.id === p.id} onChange={() => setSelectedProperty(p)} className="sr-only" />
                  <div className="w-16 h-14 rounded-lg overflow-hidden bg-[var(--muted)] flex-shrink-0">
                    <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm">{p.name}</p>
                    <p className="text-xs text-[var(--muted-foreground)]">{p.project} · {p.code}</p>
                    <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
                      {p.bedrooms > 0 ? `${p.bedrooms}BR · ` : ""}{p.lotArea ?? p.area}sqm
                      {p.pricePerSqm ? ` · ${formatPeso(p.pricePerSqm)}/sqm` : ""}
                    </p>
                  </div>
                  <p className="font-display font-bold text-[var(--primary)] text-sm flex-shrink-0">{formatPeso(p.price)}</p>
                </label>
              ))}
            </div>
            {show3D && selectedProperty?.type === "House and Lot" && (
              <div className="mt-4">
                <Property3DView property={selectedProperty} compact onSelect={setSelectedProperty} />
              </div>
            )}
            {show3D && selectedProperty?.type === "Condominium" && (
              <div className="mt-4">
                <Condo3DView property={selectedProperty} compact onSelect={setSelectedProperty} />
              </div>
            )}
          </div>
        )}

        {/* Step 1: Customer Info */}
        {step === 1 && (
          <div>
            <h2 className="font-display text-lg font-semibold mb-2">Confirm Customer Information</h2>
            <p className="text-sm text-[var(--muted-foreground)] mb-4">Please verify your details. <Link to="/profile" className="text-[var(--primary)] hover:underline">Edit Profile</Link> to update.</p>
            {user && (user.activeReservations ?? 0) > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-4 text-sm text-amber-800">
                ⚠ You currently have <strong>{user.activeReservations} active reservation(s)</strong>.
              </div>
            )}
            <div className="bg-[var(--secondary)] rounded-xl p-4 space-y-3 text-sm">
              {[
                { label: "Full Name", value: user?.name },
                { label: "Email", value: user?.email },
                { label: "Mobile", value: user?.phone },
                { label: "Address", value: user?.address },
                { label: "ID Status", value: user?.idVerified ? "✓ Verified" : "⚠ Not Verified" },
              ].map((item) => (
                <div key={item.label} className="flex justify-between">
                  <span className="text-[var(--muted-foreground)]">{item.label}</span>
                  <span className="font-medium">{item.value ?? "—"}</span>
                </div>
              ))}
            </div>
            {!user?.idVerified && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
                ⚠ Your ID has not been verified. Please <Link to="/profile" className="font-semibold underline">upload your ID</Link> before proceeding.
              </div>
            )}
          </div>
        )}

        {/* Step 2: Payment */}
        {step === 2 && (
          <div>
            <h2 className="font-display text-lg font-semibold mb-4">Select Payment Scheme</h2>
            <div className="space-y-3 mb-5">
              {PAYMENT_SCHEMES.map((scheme) => (
                <label key={scheme.id} className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${paymentScheme === scheme.id ? "border-[var(--primary)] bg-amber-50" : "border-[var(--border)] hover:bg-[var(--muted)]"}`}>
                  <input type="radio" name="payment" value={scheme.id} checked={paymentScheme === scheme.id} onChange={() => setPaymentScheme(scheme.id)} className="mt-0.5" />
                  <div>
                    <p className="font-semibold text-sm">{scheme.label}</p>
                    <p className="text-xs text-[var(--muted-foreground)] mt-0.5">{scheme.desc}</p>
                  </div>
                </label>
              ))}
            </div>
            <div className="bg-[var(--secondary)] rounded-xl p-4 space-y-2 text-sm">
              <div className="flex justify-between font-semibold">
                <span>Reservation Fee (due now)</span>
                <span className="text-[var(--primary)]">₱50,000</span>
              </div>
              {selectedProperty && (
                <div className="flex justify-between text-[var(--muted-foreground)]">
                  <span>Remaining Balance</span>
                  <span>{formatPeso(selectedProperty.price - 50000)}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step 3: Review */}
        {step === 3 && (
          <div>
            <h2 className="font-display text-lg font-semibold mb-4">Review Your Reservation</h2>
            <div className="space-y-3 text-sm mb-5">
              {selectedProperty && (
                <div className="flex gap-4 p-4 bg-[var(--secondary)] rounded-xl">
                  <div className="w-20 h-16 rounded-lg overflow-hidden flex-shrink-0">
                    <img src={selectedProperty.image} alt={selectedProperty.name} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <p className="font-semibold">{selectedProperty.name}</p>
                    <p className="text-xs text-[var(--muted-foreground)]">{selectedProperty.project} · {selectedProperty.code}</p>
                    <p className="font-display font-bold text-[var(--primary)] mt-1">{formatPeso(selectedProperty.price)}</p>
                  </div>
                </div>
              )}
              <div className="p-4 bg-[var(--secondary)] rounded-xl space-y-2">
                {[
                  { label: "Customer", value: user?.name },
                  { label: "Payment Scheme", value: PAYMENT_SCHEMES.find((s) => s.id === paymentScheme)?.label },
                  { label: "Reservation Fee", value: "₱50,000" },
                  { label: "Agent", value: "To be assigned" },
                ].map((item) => (
                  <div key={item.label} className="flex justify-between">
                    <span className="text-[var(--muted-foreground)]">{item.label}</span>
                    <span className="font-medium">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
            <p className="text-xs text-[var(--muted-foreground)] mb-4 leading-relaxed">By clicking "Confirm Reservation", you agree to ECE Properties' terms and conditions. The ₱50,000 reservation fee is non-refundable unless required by law.</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 mt-6 pt-5 border-t border-[var(--border)]">
          {step > 0 && (
            <button onClick={() => setStep(step - 1)} className="px-5 py-2.5 border border-[var(--border)] text-sm font-medium rounded-lg hover:bg-[var(--muted)] transition-colors">← Back</button>
          )}
          <button onClick={handleNext} disabled={(step === 0 && !selectedProperty) || loading}
            className="flex-1 py-2.5 bg-[var(--primary)] text-white font-semibold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 text-sm">
            {loading ? "Processing..." : step === 3 ? "Confirm Reservation" : "Continue →"}
          </button>
        </div>
      </div>
    </div>
  );
}
