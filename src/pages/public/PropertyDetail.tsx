import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import Breadcrumb from "../../components/Breadcrumb";
import CorridorMap from "../../components/CorridorMap";
import Modal from "../../components/Modal";
import Property3DView from "../../components/Property3DView";
import PropertyBlueprint from "../../components/PropertyBlueprint";
import StatusBadge from "../../components/StatusBadge";
import { useAuth } from "../../context/AuthContext";
import { PROPERTIES, formatPeso } from "../../data/mockData";
import { buildAutoReply } from "../../data/chat";
import { livePropertyStatus, lotForProperty, modelById, useReservationStore } from "../../data/subdivisions";
import Condo3DView from "../../components/Condo3DView";
import AskAgentButton from "../../components/AskAgentButton";
import CondoFloorExplorer from "../../components/CondoFloorExplorer";
import ModelGallerySection from "../../components/ModelGallerySection";

type DetailTab = "gallery" | "3d" | "blueprint" | "map" | "floors";

const requirements = [
  "Two valid government-issued IDs",
  "Proof of income or latest ITR",
  "Certificate of employment",
  "Proof of billing and residence",
  "Marriage certificate, if applicable",
];

function getStoredIds(key: string) {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export default function PropertyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const property = PROPERTIES.find((item) => item.id === id);
  const requestedTab = searchParams.get("tab");
  const resolvedTab: DetailTab = requestedTab === "3d" ? "3d" : requestedTab === "blueprint" ? "blueprint" : requestedTab === "map" ? "map" : requestedTab === "floors" ? "floors" : "gallery";
  const [activeTab, setActiveTab] = useState<DetailTab>(resolvedTab);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState("");
  const [chatMessages, setChatMessages] = useState<{ sender: "customer" | "agent"; text: string }[]>([]);
  const [scheduled, setScheduled] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => getStoredIds("ece-favorites"));
  const [compareIds, setCompareIds] = useState<string[]>(() => getStoredIds("ece-compare"));
  const [notice, setNotice] = useState("");
  const [downPayment, setDownPayment] = useState(20);
  const [term, setTerm] = useState(15);
  const [interest, setInterest] = useState(8);
  useReservationStore();

  useEffect(() => {
    setActiveTab(resolvedTab);
    setGalleryIndex(0);
    setLightboxOpen(false);
    setChatOpen(false);
    setScheduleOpen(false);
    setScheduled(false);
    setChatMessages([]);
    setNotice("");
  }, [id, resolvedTab]);

  const related = useMemo(() => {
    if (!property) return [];
    return PROPERTIES.filter((item) => item.id !== property.id && (item.project === property.project || item.type === property.type)).slice(0, 3);
  }, [property]);

  if (!property) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-20 text-center">
        <svg className="mx-auto mb-4 h-12 w-12 text-[var(--muted-foreground)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5V21H3Z" /><path d="M9 21v-6h6v6" /></svg>
        <h2 className="font-display text-2xl font-bold">Property Not Found</h2>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">This listing may have been removed or is temporarily unavailable.</p>
        <Link to="/properties" className="mt-4 inline-block text-sm font-semibold text-[var(--primary)] hover:underline">Back to Properties</Link>
      </div>
    );
  }

  const isHouseAndLot = property.type === "House and Lot";
  const isCondominium = property.type === "Condominium";
  const isCommercial = property.type === "Commercial Building";
  const subjectNoun = isCondominium ? "unit" : isCommercial ? "building" : "house";
  const propertyLot = lotForProperty(property.id);
  const propertyModel = modelById(propertyLot?.modelId ?? "A");
  const liveStatus = livePropertyStatus(property);
  const askSubject = {
    type: "house" as const,
    id: property.id,
    label: `${property.name} · ${property.block}, ${property.lotNumber}`,
    projectName: property.project,
    agentName: property.agent.name,
    propertyId: property.id,
    price: property.price,
    url: `/properties/${property.id}`,
  };
  const reservationFee = 50_000;
  const downPaymentAmount = property.price * (downPayment / 100);
  const financedBalance = Math.max(0, property.price - downPaymentAmount);
  const monthlyRate = interest / 100 / 12;
  const months = term * 12;
  const monthlyAmortization = monthlyRate === 0
    ? financedBalance / months
    : financedBalance * (monthlyRate * (1 + monthlyRate) ** months) / ((1 + monthlyRate) ** months - 1);
  const isFavorite = favoriteIds.includes(property.id);
  const isCompared = compareIds.includes(property.id);
  const comparedProperties = PROPERTIES.filter((item) => compareIds.includes(item.id));

  const persistIds = (key: string, next: string[], setter: (ids: string[]) => void) => {
    localStorage.setItem(key, JSON.stringify(next));
    setter(next);
  };

  const toggleFavorite = () => {
    const next = isFavorite ? favoriteIds.filter((item) => item !== property.id) : [...favoriteIds, property.id];
    persistIds("ece-favorites", next, setFavoriteIds);
    setNotice(isFavorite ? "Removed from favorites." : "Saved to favorites.");
  };

  const toggleCompare = () => {
    if (isCompared) {
      persistIds("ece-compare", compareIds.filter((item) => item !== property.id), setCompareIds);
      setNotice("Removed from comparison.");
      return;
    }
    if (compareIds.length >= 3) {
      setNotice("You can compare up to 3 properties.");
      return;
    }
    persistIds("ece-compare", [...compareIds, property.id], setCompareIds);
    setNotice("Added to comparison.");
  };

  const handleReserve = () => {
    const destination = `/reservations/new?property=${property.id}${propertyLot ? `&lot=${propertyLot.id}` : ""}`;
    navigate(user ? destination : `/login?redirect=${encodeURIComponent(destination)}`);
  };

  const share = async () => {
    const shareData = { title: property.name, text: `${property.name} — ${formatPeso(property.price)}`, url: window.location.href };
    try {
      if (navigator.share) await navigator.share(shareData);
      else {
        await navigator.clipboard.writeText(window.location.href);
        setNotice("Property link copied.");
      }
    } catch {
      setNotice("Share cancelled.");
    }
  };

  const sendMessage = (event: FormEvent) => {
    event.preventDefault();
    const message = chatMessage.trim();
    if (!message) return;
    setChatMessages((items) => [...items, { sender: "customer", text: message }]);
    setChatMessage("");
    window.setTimeout(() => {
      const reply = buildAutoReply(askSubject, message);
      setChatMessages((items) => [...items, { sender: "agent", text: reply }]);
    }, 650);
  };

  const tabs: { id: DetailTab; label: string }[] = [
    { id: "gallery", label: "Gallery" },
    ...(isHouseAndLot ? [{ id: "3d" as const, label: "3D Bird's-Eye View" }, { id: "blueprint" as const, label: "Blueprint" }] : []),
    ...(isCondominium ? [{ id: "3d" as const, label: "3D Floor View" }, { id: "floors" as const, label: "Floor Explorer" }] : []),
    { id: "map", label: "Map" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Breadcrumb crumbs={[{ label: "Home", to: "/" }, { label: "Properties", to: "/properties" }, { label: property.type, to: `/properties?type=${encodeURIComponent(property.type)}` }, { label: property.code }]} />

      <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="rounded bg-[var(--muted)] px-2 py-1 text-xs font-semibold text-[var(--muted-foreground)]">{property.code}</span>
            <StatusBadge status={liveStatus} size="sm" />
          </div>
          <h1 className="font-display text-3xl font-bold">{property.name}</h1>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-[var(--muted-foreground)]">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0Z" /><circle cx="12" cy="10" r="3" /></svg>
            {property.address}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={toggleFavorite} className={`rounded-lg border px-3 py-2 text-sm font-semibold ${isFavorite ? "border-[var(--primary)] bg-amber-50 text-[var(--primary)]" : "border-[var(--border)] bg-white"}`} aria-pressed={isFavorite}>
            {isFavorite ? "Saved" : "Save to Favorites"}
          </button>
          <button type="button" onClick={toggleCompare} className={`rounded-lg border px-3 py-2 text-sm font-semibold ${isCompared ? "border-[var(--accent)] bg-green-50 text-[var(--accent)]" : "border-[var(--border)] bg-white"}`} aria-pressed={isCompared}>
            {isCompared ? "In Compare" : `Compare (${compareIds.length}/3)`}
          </button>
          <button type="button" onClick={share} className="rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-sm font-semibold">Share</button>
        </div>
      </div>

      {notice && (
        <div className="mt-4 flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900" role="status">
          <span>{notice}</span><button type="button" onClick={() => setNotice("")} aria-label="Dismiss notification">Close</button>
        </div>
      )}

      <div className="mt-7 border-b border-[var(--border)]">
        <div className="flex gap-1 overflow-x-auto" role="tablist" aria-label="Property media and plans">
          {tabs.map((tab) => (
            <button key={tab.id} type="button" role="tab" aria-selected={activeTab === tab.id} onClick={() => setActiveTab(tab.id)} className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${activeTab === tab.id ? "border-[var(--primary)] text-[var(--primary)]" : "border-transparent text-[var(--muted-foreground)] hover:text-[var(--foreground)]"}`}>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <section className="mt-5" aria-live="polite">
        {activeTab === "gallery" && (
          <div>
            <button type="button" onClick={() => setLightboxOpen(true)} className="block h-72 w-full overflow-hidden rounded-xl bg-[var(--muted)] sm:h-[460px]" aria-label={`Open image gallery for ${property.name}`}>
              <img src={property.gallery[galleryIndex]} onError={(event) => { event.currentTarget.src = "/property-views/birds-eye.png"; }} alt={`${property.name} gallery view ${galleryIndex + 1}`} className="h-full w-full object-cover" />
            </button>
            <div className="mt-3 grid grid-cols-3 gap-3">
              {property.gallery.map((image, index) => (
                <button key={image} type="button" onClick={() => setGalleryIndex(index)} className={`h-20 overflow-hidden rounded-lg border-2 sm:h-28 ${galleryIndex === index ? "border-[var(--primary)]" : "border-transparent"}`} aria-label={`Show gallery image ${index + 1}`}>
                  <img src={image} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        )}
        {activeTab === "3d" && isHouseAndLot && <Property3DView property={property} onExit={() => setActiveTab("gallery")} />}
        {activeTab === "3d" && isCondominium && <Condo3DView property={property} />}
        {activeTab === "floors" && isCondominium && <CondoFloorExplorer property={property} />}
        {activeTab === "blueprint" && isHouseAndLot && (
          <PropertyBlueprint
            id={propertyLot?.id ?? property.id}
            code={property.code}
            title={`${property.name} · ${propertyModel.name}`}
            model={propertyModel}
            floorArea={property.area}
            lotArea={property.lotArea ?? 0}
            bedrooms={property.bedrooms}
            bathrooms={property.bathrooms}
          />
        )}
        {activeTab === "map" && <CorridorMap key={property.id} properties={[property]} focusId={property.id} />}
      </section>

      {isHouseAndLot && (
        <div className="mt-10">
          <ModelGallerySection
            modelId={propertyModel.id}
            lotArea={property.lotArea ?? 0}
            floorArea={property.area}
            bedrooms={property.bedrooms}
            bathrooms={property.bathrooms}
            parking={property.parkingSlots}
            price={property.price}
            action={<AskAgentButton subject={askSubject} />}
          />
        </div>
      )}

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-8">
          <section>
            <h2 className="font-display text-xl font-bold">Property Facts</h2>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ["Lot Area", `${property.lotArea ?? 0} sqm`],
                ["Floor Area", `${property.area} sqm`],
                [isCommercial ? "Building Type" : "House Model", property.houseModel],
                ["Floors", property.floors],
                isCommercial ? ["Commercial Units", property.commercialUnits ?? "—"] : ["Bedrooms", property.bedrooms],
                [isCommercial ? "Comfort Rooms" : "Bathrooms", property.bathrooms],
                ["Parking", `${property.parkingSlots} slot${property.parkingSlots === 1 ? "" : "s"}`],
                ["Title Type", property.titleType],
                ["Turnover", property.turnoverDate],
                ["Block & Lot", `${property.block}, ${property.lotNumber}`],
                ["Price / sqm", property.pricePerSqm ? formatPeso(property.pricePerSqm) : "—"],
                ["Availability", liveStatus],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl bg-[var(--secondary)] p-4"><p className="text-xs text-[var(--muted-foreground)]">{label}</p><p className="mt-1 text-sm font-semibold">{value}</p></div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold">Description</h2>
            <p className="mt-3 text-sm leading-7 text-[var(--muted-foreground)]">{property.description}</p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold">Features & Inclusions</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {property.features.map((feature) => <li key={feature} className="flex items-center gap-2 text-sm"><span className="flex h-5 w-5 flex-none items-center justify-center rounded-full bg-[#D1FAE5] text-xs font-bold text-[#065F46]">✓</span>{feature}</li>)}
            </ul>
          </section>

          <section className="rounded-xl border border-[var(--border)] bg-white p-5">
            <h2 className="font-display text-xl font-bold">Monthly Amortization Calculator</h2>
            <p className="mt-1 text-sm text-[var(--muted-foreground)]">Adjust the assumptions to estimate your monthly payment.</p>
            <div className="mt-5 grid gap-5 sm:grid-cols-3">
              <label className="text-sm font-semibold">Downpayment: {downPayment}%<input type="range" min="10" max="50" step="5" value={downPayment} onChange={(event) => setDownPayment(Number(event.target.value))} className="mt-3 w-full accent-[var(--primary)]" /></label>
              <label className="text-sm font-semibold">Term: {term} years<input type="range" min="5" max="25" step="5" value={term} onChange={(event) => setTerm(Number(event.target.value))} className="mt-3 w-full accent-[var(--primary)]" /></label>
              <label className="text-sm font-semibold">Interest: {interest}%<input type="range" min="4" max="12" step="1" value={interest} onChange={(event) => setInterest(Number(event.target.value))} className="mt-3 w-full accent-[var(--primary)]" /></label>
            </div>
            <div className="mt-5 grid gap-3 rounded-xl bg-[var(--secondary)] p-4 sm:grid-cols-3">
              <div><p className="text-xs text-[var(--muted-foreground)]">Downpayment</p><p className="font-semibold">{formatPeso(downPaymentAmount)}</p></div>
              <div><p className="text-xs text-[var(--muted-foreground)]">Financed balance</p><p className="font-semibold">{formatPeso(financedBalance)}</p></div>
              <div><p className="text-xs text-[var(--muted-foreground)]">Estimated monthly</p><p className="font-display text-xl font-bold text-[var(--primary)]">{formatPeso(monthlyAmortization)}</p></div>
            </div>
            <p className="mt-3 text-xs text-[var(--muted-foreground)]">Estimate only. Final terms remain subject to lender approval and applicable fees.</p>
          </section>

          <section className="grid gap-5 md:grid-cols-2">
            <div className="rounded-xl border border-[var(--border)] bg-white p-5">
              <h2 className="font-display text-lg font-bold">Financing Options</h2>
              <div className="mt-4 space-y-3">
                {[["Pag-IBIG", "Up to 30 years, subject to eligibility"], ["Bank Financing", "BDO, BPI, Metrobank and partner banks"], ["In-house", "Flexible developer-assisted payment terms"]].map(([title, detail]) => <div key={title} className="rounded-lg bg-[var(--secondary)] p-3"><p className="text-sm font-semibold">{title}</p><p className="mt-0.5 text-xs text-[var(--muted-foreground)]">{detail}</p></div>)}
              </div>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-white p-5">
              <h2 className="font-display text-lg font-bold">Requirements Checklist</h2>
              <div className="mt-4 space-y-2">
                {requirements.map((requirement) => <label key={requirement} className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-0.5 accent-[var(--primary)]" />{requirement}</label>)}
              </div>
            </div>
          </section>

          {comparedProperties.length > 0 && (
            <section>
              <div className="flex items-end justify-between gap-3"><div><h2 className="font-display text-xl font-bold">Compare Properties</h2><p className="text-sm text-[var(--muted-foreground)]">Up to 3 saved listings side by side.</p></div><button type="button" onClick={() => persistIds("ece-compare", [], setCompareIds)} className="text-xs font-semibold text-[var(--primary)]">Clear all</button></div>
              <div className="mt-4 overflow-x-auto">
                <div className="grid min-w-[650px] gap-3" style={{ gridTemplateColumns: `repeat(${comparedProperties.length}, minmax(200px, 1fr))` }}>
                  {comparedProperties.map((item) => <div key={item.id} className="rounded-xl border border-[var(--border)] bg-white p-4"><img src={item.image} alt={item.name} className="h-28 w-full rounded-lg object-cover" /><p className="mt-3 font-semibold">{item.name}</p><p className="font-display font-bold text-[var(--primary)]">{formatPeso(item.price)}</p><p className="mt-2 text-xs text-[var(--muted-foreground)]">{item.lotArea} sqm lot · {item.area} sqm floor</p><p className="text-xs text-[var(--muted-foreground)]">{item.bedrooms} bedrooms · {item.bathrooms} bathrooms</p><Link to={`/properties/${item.id}`} className="mt-3 block text-xs font-semibold text-[var(--primary)]">View Property</Link></div>)}
                </div>
              </div>
            </section>
          )}
        </div>

        <aside className="space-y-5">
          {(isHouseAndLot || isCondominium || isCommercial) && (
            <div className="rounded-xl border border-[var(--accent)]/30 bg-[#f3f7ef] p-5">
              <p className="font-display text-lg font-bold">Have a question before you reserve?</p>
              <p className="mt-1 text-sm text-[var(--muted-foreground)]">Message {property.agent.name} about price, payment terms, inclusions, financing, turnover or a site visit for this {subjectNoun}.</p>
              <AskAgentButton subject={askSubject} className="mt-3 w-full" label={`Ask the Agent about this ${subjectNoun}`} autoOpen={searchParams.get("ask") === property.id} />
            </div>
          )}
          <div className="rounded-xl border border-[var(--border)] bg-white p-6 shadow-sm lg:sticky lg:top-24">
            <p className="text-sm text-[var(--muted-foreground)]">Total Contract Price</p>
            <p className="mt-1 font-display text-3xl font-bold text-[var(--primary)]">{formatPeso(property.price)}</p>
            <div className="mt-5 space-y-2 border-y border-[var(--border)] py-4 text-sm">
              <div className="flex justify-between"><span className="text-[var(--muted-foreground)]">Reservation fee</span><strong>{formatPeso(reservationFee)}</strong></div>
              <div className="flex justify-between"><span className="text-[var(--muted-foreground)]">Downpayment ({downPayment}%)</span><strong>{formatPeso(downPaymentAmount)}</strong></div>
              <div className="flex justify-between"><span className="text-[var(--muted-foreground)]">Balance</span><strong>{formatPeso(financedBalance)}</strong></div>
              <div className="flex justify-between"><span className="text-[var(--muted-foreground)]">Est. monthly</span><strong>{formatPeso(monthlyAmortization)}</strong></div>
            </div>
            {liveStatus === "Available" ? <button type="button" onClick={handleReserve} className="mt-5 w-full rounded-lg bg-[var(--primary)] py-3 text-sm font-semibold text-white hover:opacity-90">Reserve Now</button> : <div className="mt-5 rounded-lg bg-[var(--muted)] py-3 text-center text-sm font-semibold text-[var(--muted-foreground)]">{liveStatus} — Not Available</div>}
            <Link to="/contact" className="mt-3 block w-full rounded-lg border border-[var(--border)] py-2.5 text-center text-sm font-semibold hover:bg-[var(--muted)]">Inquire About This Property</Link>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-white p-5">
            <p className="text-xs uppercase tracking-wide text-[var(--muted-foreground)]">Assigned property specialist</p>
            <div className="mt-3 flex items-center gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--primary)] font-bold text-white">{property.agent.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</div><div><p className="font-semibold">{property.agent.name}</p><a href={`tel:${property.agent.phone.replace(/\s/g, "")}`} className="text-xs text-[var(--muted-foreground)]">{property.agent.phone}</a></div></div>
            <div className="mt-4 grid grid-cols-2 gap-2"><button type="button" onClick={() => setChatOpen(true)} className="rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-white">Chat with Agent</button><button type="button" onClick={() => setScheduleOpen(true)} className="rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-semibold">Schedule a Visit</button></div>
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="font-display text-2xl font-bold">Similar Properties</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            {related.map((item) => <Link key={item.id} to={`/properties/${item.id}`} className="group overflow-hidden rounded-xl border border-[var(--border)] bg-white transition-all hover:-translate-y-1 hover:shadow-lg"><img src={item.image} alt={item.name} className="h-40 w-full object-cover transition-transform group-hover:scale-105" /><div className="p-4"><div className="flex items-center justify-between gap-2"><p className="text-xs text-[var(--muted-foreground)]">{item.code}</p><StatusBadge status={item.status} size="sm" /></div><h3 className="mt-2 font-semibold group-hover:text-[var(--primary)]">{item.name}</h3><p className="mt-2 font-display font-bold text-[var(--primary)]">{formatPeso(item.price)}</p></div></Link>)}
          </div>
        </section>
      )}

      <Modal open={lightboxOpen} onClose={() => setLightboxOpen(false)} title={`${property.name} — Gallery`} maxWidth="max-w-5xl">
        <div className="relative"><img src={property.gallery[galleryIndex]} alt={`${property.name} enlarged gallery view ${galleryIndex + 1}`} className="max-h-[70vh] w-full rounded-lg object-contain" /><button type="button" onClick={() => setGalleryIndex((galleryIndex - 1 + property.gallery.length) % property.gallery.length)} className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/65 px-3 py-2 text-white" aria-label="Previous image">Previous</button><button type="button" onClick={() => setGalleryIndex((galleryIndex + 1) % property.gallery.length)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/65 px-3 py-2 text-white" aria-label="Next image">Next</button></div>
      </Modal>

      <Modal open={chatOpen} onClose={() => setChatOpen(false)} title={`Chat with ${property.agent.name}`}>
        <div className="mb-4 h-52 space-y-3 overflow-y-auto rounded-lg bg-[var(--secondary)] p-3" aria-live="polite">
          <div className="max-w-[85%] rounded-lg bg-white p-3 text-sm">Hello. I can help with questions about {property.name}, financing, or scheduling a visit.</div>
          {chatMessages.map((message, index) => <div key={`${message.text}-${index}`} className={`max-w-[85%] rounded-lg p-3 text-sm ${message.sender === "customer" ? "ml-auto bg-[var(--primary)] text-white" : "bg-white"}`}>{message.text}</div>)}
        </div>
        <form onSubmit={sendMessage} className="flex gap-2"><label className="sr-only" htmlFor="agent-message">Message</label><input id="agent-message" value={chatMessage} onChange={(event) => setChatMessage(event.target.value)} placeholder="Type your question" className="min-w-0 flex-1 rounded-lg border border-[var(--border)] px-3 py-2 text-sm" /><button type="submit" className="rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-white">Send</button></form>
      </Modal>

      <Modal open={scheduleOpen} onClose={() => setScheduleOpen(false)} title="Schedule a Property Visit">
        {scheduled ? <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800" role="status">Your visit request was submitted. {property.agent.name} will confirm the schedule with you.</div> : <form onSubmit={(event) => { event.preventDefault(); setScheduled(true); }} className="space-y-4"><label className="block text-sm font-semibold">Preferred date<input required type="date" min={new Date().toISOString().split("T")[0]} className="mt-1 w-full rounded-lg border border-[var(--border)] px-3 py-2" /></label><label className="block text-sm font-semibold">Preferred time<select className="mt-1 w-full rounded-lg border border-[var(--border)] px-3 py-2"><option>9:00 AM</option><option>11:00 AM</option><option>2:00 PM</option><option>4:00 PM</option></select></label><label className="block text-sm font-semibold">Meeting type<select className="mt-1 w-full rounded-lg border border-[var(--border)] px-3 py-2"><option>On-site Visit</option><option>Office Meeting</option><option>Virtual Call</option></select></label><button type="submit" className="w-full rounded-lg bg-[var(--primary)] py-2.5 text-sm font-semibold text-white">Request Schedule</button></form>}
      </Modal>
    </div>
  );
}
