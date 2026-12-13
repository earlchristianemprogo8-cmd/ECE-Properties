import { useSyncExternalStore } from "react";
import { AGENTS, CUSTOMERS, PROPERTIES, Property, RESERVATIONS, Reservation } from "./mockData";

export interface CustomerRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  reservations: number;
  status: "Active" | "Inactive";
  joinDate: string;
}

export interface AgentRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  sales: number;
  activeLeads: number;
  revenue: number;
  status: "Active" | "Inactive";
}

export interface TransactionRecord {
  id: string;
  reference: string;
  reservationId: string;
  customerName: string;
  propertyCode: string;
  type: "Reservation Fee" | "Downpayment" | "Amortization" | "Full Payment";
  method: "Bank Transfer" | "GCash" | "Check" | "Cash";
  amount: number;
  date: string;
  status: "Verified" | "Pending";
}

export interface SalesDeal {
  id: string;
  title: string;
  customerName: string;
  propertyCode: string;
  agent: string;
  value: number;
  stage: "Inquiry" | "Site Visit" | "Reserved" | "Closed Won";
  updatedAt: string;
}

export interface CrmLead {
  id: string;
  name: string;
  email: string;
  phone: string;
  interest: string;
  assignedAgent: string;
  stage: "New" | "Contacted" | "Site Visit" | "Qualified" | "Converted";
  nextFollowUp: string;
  notes: string;
}

export interface AdminSettingsState {
  companyName: string;
  supportEmail: string;
  supportPhone: string;
  reservationFee: number;
  defaultDownpaymentPct: number;
  emailNotifications: boolean;
  autoAssignAgents: boolean;
  maintenanceMode: boolean;
}

export interface AdminState {
  properties: Property[];
  customers: CustomerRecord[];
  reservations: Reservation[];
  agents: AgentRecord[];
  transactions: TransactionRecord[];
  deals: SalesDeal[];
  leads: CrmLead[];
  settings: AdminSettingsState;
}

const STORAGE_KEY = "ece-admin-store-v1";
const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

function seedState(): AdminState {
  return {
    properties: PROPERTIES.map((p) => ({ ...p })),
    customers: CUSTOMERS.map((c) => ({ ...c, status: c.status as "Active" | "Inactive" })),
    reservations: RESERVATIONS.map((r) => ({ ...r })),
    agents: AGENTS.map((a) => ({ ...a, status: a.status as "Active" | "Inactive" })),
    transactions: [
      { id: "tx-001", reference: "TXN-2024-0812", reservationId: "ECE-RES-2024-001", customerName: "Maria Santos", propertyCode: "ECE-HL-001", type: "Reservation Fee", method: "Bank Transfer", amount: 50_000, date: "2024-03-15", status: "Verified" },
      { id: "tx-002", reference: "TXN-2024-0944", reservationId: "ECE-RES-2024-001", customerName: "Maria Santos", propertyCode: "ECE-HL-001", type: "Downpayment", method: "Check", amount: 950_000, date: "2024-04-15", status: "Verified" },
      { id: "tx-003", reference: "TXN-2024-1102", reservationId: "ECE-RES-2024-042", customerName: "Maria Santos", propertyCode: "ECE-HR-001", type: "Reservation Fee", method: "GCash", amount: 50_000, date: "2024-08-01", status: "Pending" },
    ],
    deals: [
      { id: "deal-001", title: "Casa Verde Type A — Santos", customerName: "Maria Santos", propertyCode: "ECE-HL-001", agent: "Carlos Reyes", value: 4_800_000, stage: "Closed Won", updatedAt: "2024-03-15" },
      { id: "deal-002", title: "Hillside Vista Unit 3 — Santos", customerName: "Maria Santos", propertyCode: "ECE-HR-001", agent: "Ana Santos", value: 6_500_000, stage: "Reserved", updatedAt: "2024-08-01" },
      { id: "deal-003", title: "Bacolod Bay Unit 8A — Mendoza", customerName: "Jose Mendoza", propertyCode: "ECE-CR-081", agent: "Maria dela Rosa", value: 5_800_000, stage: "Site Visit", updatedAt: "2026-12-10" },
      { id: "deal-004", title: "Lacson Business Hub — Corp", customerName: "Ana Reyes", propertyCode: "ECE-CB-001", agent: "Jose Castillo", value: 38_500_000, stage: "Inquiry", updatedAt: "2026-12-12" },
    ],
    leads: [
      { id: "lead-001", name: "Jose Mendoza", email: "jose@example.com", phone: "+63 918 234 5678", interest: "ECE Green Meadows · Lot 2", assignedAgent: "Carlos Reyes", stage: "Qualified", nextFollowUp: "2026-12-16", notes: "Requested 10-year in-house financing terms." },
      { id: "lead-002", name: "Rosa Garcia", email: "rosa@example.com", phone: "+63 921 567 8901", interest: "Bacolod Bay Residences · Studio", assignedAgent: "Maria dela Rosa", stage: "Site Visit", nextFollowUp: "2026-12-18", notes: "Scheduled Saturday morning viewing." },
      { id: "lead-003", name: "Marco Villanueva", email: "marco.v@example.com", phone: "+63 917 888 1122", interest: "Silay Commerce Center", assignedAgent: "Carlos Reyes", stage: "Contacted", nextFollowUp: "2026-12-15", notes: "Interested in 2 ground-floor shopfronts." },
      { id: "lead-004", name: "Elena Bautista", email: "elena.b@example.com", phone: "+63 919 333 7788", interest: "Garden Villa Model 1", assignedAgent: "Ana Santos", stage: "New", nextFollowUp: "2026-12-15", notes: "Submitted inquiry via contact page." },
    ],
    settings: {
      companyName: "ECE Properties",
      supportEmail: "info@eceproperties.ph",
      supportPhone: "+63 2 8123 4567",
      reservationFee: 50_000,
      defaultDownpaymentPct: 20,
      emailNotifications: true,
      autoAssignAgents: true,
      maintenanceMode: false,
    },
  };
}

function loadState(): AdminState {
  if (typeof window === "undefined") return seedState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = seedState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<AdminState>;
    const fallback = seedState();
    return {
      properties: Array.isArray(parsed.properties) ? parsed.properties : fallback.properties,
      customers: Array.isArray(parsed.customers) ? parsed.customers : fallback.customers,
      reservations: Array.isArray(parsed.reservations) ? parsed.reservations : fallback.reservations,
      agents: Array.isArray(parsed.agents) ? parsed.agents : fallback.agents,
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : fallback.transactions,
      deals: Array.isArray(parsed.deals) ? parsed.deals : fallback.deals,
      leads: Array.isArray(parsed.leads) ? parsed.leads : fallback.leads,
      settings: parsed.settings ? { ...fallback.settings, ...parsed.settings } : fallback.settings,
    };
  } catch {
    return seedState();
  }
}

let state: AdminState = loadState();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((fn) => fn());

function commit(next: AdminState) {
  state = next;
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* storage unavailable */ }
  emit();
}

const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
export const useAdminStore = () => useSyncExternalStore(subscribe, () => state, () => state);

export function addProperty(input: { name: string; code: string; project: string; type: Property["type"]; price: number; area: number; lotArea?: number; bedrooms: number; bathrooms: number; locationCity: string }) {
  const newProp: Property = {
    id: uid("p"),
    code: input.code.trim().toUpperCase(),
    name: input.name.trim(),
    type: input.type,
    project: input.project,
    price: input.price,
    pricePerSqm: input.area > 0 ? Math.round(input.price / input.area) : undefined,
    area: input.area,
    lotArea: input.lotArea,
    bedrooms: input.bedrooms,
    bathrooms: input.bathrooms,
    status: "Available",
    image: input.type === "Condominium"
      ? "/assets/condominium/units/living-area.jpg"
      : input.type === "Commercial Building"
        ? "/assets/commercial/lacson-business-hub/exterior-front.jpg"
        : "/assets/models/model-b/exterior-front.jpg",
    description: `${input.name} in ${input.project}, ${input.locationCity}.`,
    features: ["24/7 security", "Utilities ready"],
    address: `${input.project}, ${input.locationCity}`,
    block: "Block 1",
    lotNumber: "Lot 1",
    houseModel: input.type,
    floors: input.type === "Condominium" ? 12 : 2,
    parkingSlots: 1,
    turnoverDate: "Q4 2026",
    titleType: input.type === "Condominium" ? "CCT" : "TCT",
    gallery: ["/assets/models/model-b/exterior-front.jpg"],
    blueprint: { storeys: 1, groundFloorRooms: ["Living", "Dining", "Kitchen", "T&B"], secondFloorRooms: [] },
    locationCity: input.locationCity,
    agent: { name: state.agents[0]?.name ?? "Carlos Reyes", phone: state.agents[0]?.phone ?? "+63 912 111 2222", email: state.agents[0]?.email ?? "carlos@eceproperties.ph" },
  };
  commit({ ...state, properties: [newProp, ...state.properties] });
  return newProp;
}

export function updateProperty(id: string, patch: Partial<Pick<Property, "name" | "price" | "status">>) {
  commit({
    ...state,
    properties: state.properties.map((p) => (p.id === id ? { ...p, ...patch } : p)),
  });
}

export function addCustomer(input: { name: string; email: string; phone: string }) {
  const customer: CustomerRecord = {
    id: uid("cust"),
    name: input.name.trim(),
    email: input.email.trim(),
    phone: input.phone.trim(),
    reservations: 0,
    status: "Active",
    joinDate: new Date().toISOString().slice(0, 10),
  };
  commit({ ...state, customers: [customer, ...state.customers] });
  return customer;
}

export function toggleCustomerStatus(id: string) {
  commit({
    ...state,
    customers: state.customers.map((c) => (c.id === id ? { ...c, status: c.status === "Active" ? "Inactive" : "Active" } : c)),
  });
}

export function createReservation(input: { propertyId: string; customerId: string; agentName: string; initialPayment: number }) {
  const prop = state.properties.find((p) => p.id === input.propertyId);
  const cust = state.customers.find((c) => c.id === input.customerId);
  if (!prop || !cust) return null;
  const reservationId = `ECE-RES-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 900) + 100)}`;
  const paid = Math.max(0, Math.min(prop.price, input.initialPayment));
  const res: Reservation = {
    id: uid("res"),
    reservationId,
    propertyId: prop.id,
    propertyCode: prop.code,
    propertyName: prop.name,
    propertyImage: prop.image,
    propertyProject: prop.project,
    customerId: cust.id,
    customerName: cust.name,
    status: paid > 0 ? "Confirmed" : "Pending",
    dateReserved: new Date().toISOString().slice(0, 10),
    totalPrice: prop.price,
    amountPaid: paid,
    balance: Math.max(0, prop.price - paid),
    agent: input.agentName,
  };
  const tx: TransactionRecord | null = paid > 0 ? {
    id: uid("tx"),
    reference: `TXN-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
    reservationId,
    customerName: cust.name,
    propertyCode: prop.code,
    type: "Reservation Fee",
    method: "Bank Transfer",
    amount: paid,
    date: res.dateReserved,
    status: "Verified",
  } : null;

  commit({
    ...state,
    reservations: [res, ...state.reservations],
    properties: state.properties.map((p) => (p.id === prop.id ? { ...p, status: "Reserved" } : p)),
    customers: state.customers.map((c) => (c.id === cust.id ? { ...c, reservations: c.reservations + 1 } : c)),
    transactions: tx ? [tx, ...state.transactions] : state.transactions,
  });
  return res;
}

export function updateReservationStatus(id: string, status: Reservation["status"]) {
  commit({
    ...state,
    reservations: state.reservations.map((r) => (r.id === id ? { ...r, status } : r)),
  });
}

export function recordReservationPayment(id: string, amount: number, method: TransactionRecord["method"], type: TransactionRecord["type"]) {
  const target = state.reservations.find((r) => r.id === id);
  if (!target || amount <= 0) return;
  const nextPaid = Math.min(target.totalPrice, target.amountPaid + amount);
  const nextBalance = Math.max(0, target.totalPrice - nextPaid);
  const nextStatus: Reservation["status"] = nextBalance === 0 ? "Fully Paid" : target.status === "Pending" ? "Downpayment" : target.status;
  const tx: TransactionRecord = {
    id: uid("tx"),
    reference: `TXN-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
    reservationId: target.reservationId,
    customerName: target.customerName,
    propertyCode: target.propertyCode,
    type,
    method,
    amount,
    date: new Date().toISOString().slice(0, 10),
    status: "Verified",
  };
  commit({
    ...state,
    reservations: state.reservations.map((r) => (r.id === id ? { ...r, amountPaid: nextPaid, balance: nextBalance, status: nextStatus } : r)),
    transactions: [tx, ...state.transactions],
  });
}

export function addAgent(input: { name: string; email: string; phone: string }) {
  const agent: AgentRecord = {
    id: uid("ag"),
    name: input.name.trim(),
    email: input.email.trim(),
    phone: input.phone.trim(),
    sales: 0,
    activeLeads: 0,
    revenue: 0,
    status: "Active",
  };
  commit({ ...state, agents: [agent, ...state.agents] });
  return agent;
}

export function toggleAgentStatus(id: string) {
  commit({
    ...state,
    agents: state.agents.map((a) => (a.id === id ? { ...a, status: a.status === "Active" ? "Inactive" : "Active" } : a)),
  });
}

export function assignAgentToReservation(reservationId: string, agentName: string) {
  commit({
    ...state,
    reservations: state.reservations.map((r) => (r.id === reservationId ? { ...r, agent: agentName } : r)),
  });
}

export function addSalesDeal(input: { title: string; customerName: string; propertyCode: string; agent: string; value: number; stage: SalesDeal["stage"] }) {
  const deal: SalesDeal = { id: uid("deal"), ...input, updatedAt: new Date().toISOString().slice(0, 10) };
  commit({ ...state, deals: [deal, ...state.deals] });
}

export function updateDealStage(id: string, stage: SalesDeal["stage"]) {
  commit({
    ...state,
    deals: state.deals.map((d) => (d.id === id ? { ...d, stage, updatedAt: new Date().toISOString().slice(0, 10) } : d)),
  });
}

export function verifyTransaction(id: string) {
  commit({
    ...state,
    transactions: state.transactions.map((t) => (t.id === id ? { ...t, status: "Verified" } : t)),
  });
}

export function addLead(input: { name: string; email: string; phone: string; interest: string; assignedAgent: string; notes: string }) {
  const lead: CrmLead = {
    id: uid("lead"),
    ...input,
    stage: "New",
    nextFollowUp: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10),
  };
  commit({ ...state, leads: [lead, ...state.leads] });
}

export function updateLeadStage(id: string, stage: CrmLead["stage"]) {
  commit({
    ...state,
    leads: state.leads.map((l) => (l.id === id ? { ...l, stage } : l)),
  });
}

export function updateSettings(next: AdminSettingsState) {
  commit({ ...state, settings: next });
}

export function resetAdminDemoData() {
  commit(seedState());
}
