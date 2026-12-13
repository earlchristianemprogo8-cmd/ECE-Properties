import { useSyncExternalStore } from "react";
import { PROPERTIES, formatPeso } from "./mockData";
import { lotById, modelById } from "./subdivisions";
import { condoUnitById } from "./condominiums";
import { galleryForModel } from "./modelGallery";

/** A conversation between one customer and the assigned agent about one specific house, lot or unit. */
export interface Chat_session {
  session_id: string;
  customer_id: string;
  customer_name: string;
  agent_name: string;
  subject_type: "house" | "lot" | "unit";
  subject_id: string;
  subject_label: string;
  project_name: string;
  property_id?: string;
  subject_price?: number;
  subject_url: string;
  created_at: string;
  updated_at: string;
}

export interface Chat_message {
  message_id: string;
  session_id: string;
  sender_role: "customer" | "agent";
  sender_name: string;
  body: string;
  topic?: string;
  created_at: string;
  read_by_customer: boolean;
  read_by_agent: boolean;
}

export interface ChatSubject {
  type: Chat_session["subject_type"];
  id: string;
  label: string;
  projectName: string;
  agentName: string;
  propertyId?: string;
  price?: number;
  /** Page that shows this house/lot/unit, used to return the customer and to link the agent. */
  url: string;
}

const SESSIONS_KEY = "ece-chat-sessions";
const MESSAGES_KEY = "ece-chat-messages";

interface ChatState { sessions: Chat_session[]; messages: Chat_message[]; typingSessionIds: string[] }

const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

function readList<T>(key: string): T[] {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(value) ? (value as T[]) : [];
  } catch {
    return [];
  }
}

function seed(): ChatState {
  const created = new Date(Date.now() - 1000 * 60 * 45).toISOString();
  const session: Chat_session = {
    session_id: "chat-demo-001",
    customer_id: "cust-002",
    customer_name: "Jose Mendoza",
    agent_name: "Carlos Reyes",
    subject_type: "lot",
    subject_id: "gm-b3-l2",
    subject_label: "ECE Green Meadows — Block 3 · Lot 2",
    project_name: "ECE Green Meadows",
    subject_price: 4_500_000,
    subject_url: "/properties/p001?tab=3d&lot=gm-b3-l2",
    created_at: created,
    updated_at: created,
  };
  const message: Chat_message = {
    message_id: "msg-demo-001",
    session_id: session.session_id,
    sender_role: "customer",
    sender_name: session.customer_name,
    body: "Hi! What payment terms are available for this lot, and is a 10-year in-house plan possible?",
    topic: "Price and payment terms",
    created_at: created,
    read_by_customer: true,
    read_by_agent: false,
  };
  return { sessions: [session], messages: [message], typingSessionIds: [] };
}

function load(): ChatState {
  if (typeof window === "undefined") return { sessions: [], messages: [], typingSessionIds: [] };
  if (localStorage.getItem(SESSIONS_KEY) === null) {
    const initial = seed();
    persist(initial);
    return initial;
  }
  return { sessions: readList<Chat_session>(SESSIONS_KEY), messages: readList<Chat_message>(MESSAGES_KEY), typingSessionIds: [] };
}

function persist(next: ChatState) {
  try {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(next.sessions));
    localStorage.setItem(MESSAGES_KEY, JSON.stringify(next.messages));
  } catch { /* storage unavailable */ }
}

let state: ChatState = load();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((fn) => fn());

function commit(next: ChatState) {
  state = next;
  persist(next);
  emit();
}

if (typeof window !== "undefined") {
  // Keep customer and agent views in sync across browser tabs.
  window.addEventListener("storage", (event) => {
    if (event.key === SESSIONS_KEY || event.key === MESSAGES_KEY) {
      state = { ...state, sessions: readList<Chat_session>(SESSIONS_KEY), messages: readList<Chat_message>(MESSAGES_KEY) };
      emit();
    }
  });
}

const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
export const useChatStore = () => useSyncExternalStore(subscribe, () => state, () => state);

export const findSession = (customerId: string, subjectId: string) =>
  state.sessions.find((session) => session.customer_id === customerId && session.subject_id === subjectId);

export const messagesFor = (messages: Chat_message[], sessionId: string) =>
  messages.filter((message) => message.session_id === sessionId).sort((a, b) => a.created_at.localeCompare(b.created_at));

export const unreadCount = (messages: Chat_message[], sessionId: string, viewer: "customer" | "agent") =>
  messages.filter((message) => message.session_id === sessionId && (viewer === "agent" ? message.sender_role === "customer" && !message.read_by_agent : message.sender_role === "agent" && !message.read_by_customer)).length;

export function buildAutoReply(subject: ChatSubject, body: string, topic?: string): string {
  const text = `${topic ?? ""} ${body}`.toLowerCase();
  const lot = subject.type === "lot" ? lotById(subject.id) : undefined;
  const unit = subject.type === "unit" ? condoUnitById(subject.id) : undefined;
  const prop = PROPERTIES.find((p) => p.id === (subject.propertyId ?? subject.id));
  const model = lot ? modelById(lot.modelId) : undefined;
  const price = subject.price ?? lot?.price ?? unit?.price ?? prop?.price;
  const priceText = price ? formatPeso(price) : "available upon request";

  if (/(price|payment|term|fee|downpayment|reserve|reservation|cost|how much)/.test(text)) {
    const dp = price ? formatPeso(Math.round(price * 0.2)) : "20% of the total price";
    return `Hi! For ${subject.label}, the Total Contract Price is ${priceText}. You can secure it with a ₱50,000 reservation fee (deductible from the total price). Standard terms are 20% downpayment (${dp}, payable in flexible monthly installments) and 80% balance via Pag-IBIG, bank financing, or in-house financing.`;
  }

  if (/(inclusion|finish|include|inside|tile|fence|kitchen|amenit)/.test(text)) {
    if (model) {
      const inclusions = galleryForModel(model.id).inclusions.slice(0, 4).join(", ");
      return `${model.name} (${model.style}) comes with: ${inclusions}. You can also check the House Model Gallery and 3D/Blueprint tabs for the full layout and list of inclusions.`;
    }
    if (prop?.features?.length) {
      return `${subject.label} includes: ${prop.features.slice(0, 4).join(", ")}. Let me know if you'd like details on a specific feature!`;
    }
    return `${subject.label} comes with complete standard finishes, perimeter security, and access to ${subject.projectName} community amenities.`;
  }

  if (/(size|area|sqm|bedroom|bathroom|feature|floor|lot|model|spec)/.test(text)) {
    if (lot && model) {
      return `${subject.label} features ${model.name} (${model.style}) on a ${lot.area} sqm lot with ${lot.floorArea} sqm floor area, ${lot.bedrooms} bedrooms, ${lot.bathrooms} bathrooms, and ${model.parking}-car parking. Price is ${priceText}.`;
    }
    if (unit) {
      return `Unit ${unit.label} is a ${unit.unitType} with ${unit.area} sqm floor area (${unit.bedrooms || "Studio"} BR, ${unit.bathrooms} T&B) on floor ${unit.floor} of ${subject.projectName}, priced at ${priceText}.`;
    }
    if (prop) {
      return `${prop.name} has ${prop.area > 0 ? `${prop.area} sqm floor area` : ""}${prop.lotArea ? `${prop.area > 0 ? " on a " : ""}${prop.lotArea} sqm lot` : ""}, ${prop.bedrooms} bedrooms, and ${prop.bathrooms} bathrooms.`;
    }
    return `${subject.label} in ${subject.projectName} is priced at ${priceText}. You can inspect the Floor Plan / 3D Viewer tabs for exact room dimensions.`;
  }

  if (/(financ|loan|pag-ibig|pagibig|bank|in-house|inhouse|amortization|monthly)/.test(text)) {
    return `We offer three financing options for ${subject.label}: (1) Pag-IBIG Fund (up to 30 years, subject to eligibility), (2) Bank Financing with BDO, BPI, or Metrobank, and (3) In-house Financing (up to 5–10 years, 0% interest promo on select terms). You can estimate your monthly payment using the Amortization Calculator on the property page.`;
  }

  if (/(turnover|ready|move-in|move in|completion|rfo|when)/.test(text)) {
    const turnover = prop?.turnoverDate ?? (subject.type === "unit" ? "Q2 2027" : "Q4 2026");
    return `The expected turnover for ${subject.label} is ${turnover}. Once your reservation and downpayment milestones are completed, our turnover team will schedule a pre-acceptance walkthrough with you.`;
  }

  if (/(visit|tour|tripping|schedule|view|see|appointment)/.test(text)) {
    return `We'd love to show you ${subject.label} in ${subject.projectName}! Site viewings are available Monday to Saturday, 8:00 AM – 5:00 PM. Just reply with your preferred date and time, or click "Schedule a Visit" on the property page.`;
  }

  if (/^(hi|hello|hey|good\s*(morning|afternoon|evening)|magandang)/.test(text.trim())) {
    return `Hello! I'm ${subject.agentName}'s assistant for ${subject.projectName}. How can I help you with ${subject.label} (${priceText})? Feel free to ask about pricing, payment terms, inclusions, financing, turnover, or scheduling a site visit.`;
  }

  return `Thanks for your message about ${subject.label} (${priceText})! ${subject.agentName} has received your inquiry and will follow up with any additional details. In the meantime, you can tap any quick topic below for instant answers on pricing, inclusions, financing, turnover, or site visits.`;
}

export function sendCustomerMessage(customer: { id: string; name: string }, subject: ChatSubject, body: string, topic?: string) {
  const now = new Date().toISOString();
  let session = findSession(customer.id, subject.id);
  const sessions = [...state.sessions];
  if (!session) {
    session = {
      session_id: uid("chat"),
      customer_id: customer.id,
      customer_name: customer.name,
      agent_name: subject.agentName,
      subject_type: subject.type,
      subject_id: subject.id,
      subject_label: subject.label,
      project_name: subject.projectName,
      property_id: subject.propertyId,
      subject_price: subject.price,
      subject_url: subject.url,
      created_at: now,
      updated_at: now,
    };
    sessions.push(session);
  }
  const sessionId = session.session_id;
  const message: Chat_message = { message_id: uid("msg"), session_id: sessionId, sender_role: "customer", sender_name: customer.name, body, topic, created_at: now, read_by_customer: true, read_by_agent: false };
  commit({
    sessions: sessions.map((item) => (item.session_id === sessionId ? { ...item, updated_at: now } : item)),
    messages: [...state.messages, message],
    typingSessionIds: state.typingSessionIds.includes(sessionId) ? state.typingSessionIds : [...state.typingSessionIds, sessionId],
  });

  if (typeof window !== "undefined") {
    const replyText = buildAutoReply(subject, body, topic);
    window.setTimeout(() => {
      const replyTime = new Date().toISOString();
      const autoMessage: Chat_message = {
        message_id: uid("msg"),
        session_id: sessionId,
        sender_role: "agent",
        sender_name: `${subject.agentName} (Auto-reply)`,
        body: replyText,
        created_at: replyTime,
        read_by_customer: false,
        read_by_agent: true,
      };
      commit({
        sessions: state.sessions.map((item) => (item.session_id === sessionId ? { ...item, updated_at: replyTime } : item)),
        messages: [...state.messages, autoMessage],
        typingSessionIds: state.typingSessionIds.filter((id) => id !== sessionId),
      });
    }, 750);
  }

  return sessionId;
}

export function sendAgentReply(sessionId: string, agentName: string, body: string) {
  const now = new Date().toISOString();
  const message: Chat_message = { message_id: uid("msg"), session_id: sessionId, sender_role: "agent", sender_name: agentName, body, created_at: now, read_by_customer: false, read_by_agent: true };
  commit({
    sessions: state.sessions.map((item) => (item.session_id === sessionId ? { ...item, updated_at: now } : item)),
    messages: [...state.messages, message],
    typingSessionIds: state.typingSessionIds.filter((id) => id !== sessionId),
  });
}

export function markSessionRead(sessionId: string, viewer: "customer" | "agent") {
  if (!unreadCount(state.messages, sessionId, viewer)) return;
  commit({
    sessions: state.sessions,
    messages: state.messages.map((message) => {
      if (message.session_id !== sessionId) return message;
      return viewer === "agent" ? { ...message, read_by_agent: true } : { ...message, read_by_customer: true };
    }),
    typingSessionIds: state.typingSessionIds,
  });
}
