You are building a complete Figma design file for "ECE Properties," a Philippine 
real estate sales, reservation, ERP, CRM, and Business Intelligence platform. 
I've attached an HTML reference file that shows the visual style, color palette, 
typography, and component patterns already established for this system. Treat 
that HTML file as the visual source of truth for styling — match its colors, 
fonts, spacing, and component shapes exactly. Everything I describe below is the 
FUNCTIONAL and STRUCTURAL spec: which screens exist, what's on them, and how 
they connect. Where the HTML reference is silent on a new page (About Us, 
Contact, Admin console), extend its existing design language rather than 
inventing a new one.

SYSTEM OVERVIEW
- Platform: ECE Properties — property sales, reservation management, ERP, CRM, BI
- Currency: Philippine peso (₱)
- Roles: Customer / Property Buyer, Real Estate Agent, Admin/Staff, System Administrator
- Core principle: every top-level nav item is a real, clickable destination with 
  its own screen — no static/dead labels.
- Core user journey terminates at a Reservation Confirmation screen (the "success" 
  state), with the Customer Dashboard as the post-terminal landing point.

DESIGN SYSTEM FOUNDATIONS (build these FIRST, before any screens)
1. Color styles: primary, secondary, accent, success/pending/confirmed/cancelled 
   status colors, neutrals — extracted from the attached HTML.
2. Type styles: H1–H6, body, caption, button label — extracted from the attached HTML.
3. Spacing/grid: base spacing unit, container widths, responsive breakpoints 
   (desktop / tablet / mobile).
4. Two admin-vs-customer visual themes:
   - Customer-facing: warm, inviting imagery per the HTML reference
   - Admin/Staff console: darker, charcoal/navy "console" theme — visually distinct 
     from customer screens, not a reskinned version of them

COMPONENT LIBRARY (build as reusable components with variants — build before screens)
- Navbar — 3 component sets: Public (unauthenticated), Authenticated Customer, 
  Admin Sidebar Shell. Each with an "active tab" variant per nav item.
- Account dropdown menu (My Dashboard / My Profile / My Reservations / Logout)
- Notification bell icon with badge count
- "+ New Reservation" button — primary quick-action variant
- Reservation card (list view) — with status color coding: Pending, Confirmed, 
  Downpayment, Amortization, Fully Paid/Sold, Cancelled
- Cancel Reservation modal — with reason dropdown (Change of Mind, Found Better 
  Option, Financial Reasons, Other)
- Contact form component — with field validation states and success state
- FAQ accordion component
- Breadcrumb component
- Stat/milestone card (large numeric stat, e.g., "10+ Years")
- Admin "Back to Public Site" confirmation toast
- Buttons: primary, secondary, tertiary, in default/hover/active/disabled states
- Form inputs: text, dropdown, date, in default/focus/error states

PAGES & SCREENS TO BUILD

1. PUBLIC MARKETING SITE (unauthenticated)
   a. Home / Landing Page — default active nav state
   b. Property Catalog Page — filter panel + listing grid, filterable by 
      House/Lot type and measurements
   c. Property Detail Page — includes breadcrumb, e.g. "Home / Properties / 
      House and Lot / ECE-HL-001"
   d. About Us Page:
      - Hero banner: "Building Communities, Building Futures"
      - Two-column Company Story section (Our Story / Our Mission / Our Vision)
      - Milestones strip: 4 large stat cards (Years in Business, Completed 
        Projects, Happy Homeowners, Total Units Delivered)
      - Leadership/Team grid (photo placeholder, name, position)
      - "Our Projects" preview cards linking to filtered catalog views: 
        ECE Green Meadows, ECE Hillside Residences, ECE Garden Villas
      - Accreditation/partners logo strip (Pag-IBIG Fund, partner banks, 
        HLURB/DHSUD badge placeholder)
      - CTA footer band: "Ready to find your future home?" with Browse 
        Properties / Register Now buttons
   e. Contact Page:
      - Hero: "We're Here to Help"
      - Contact form card (Full Name, Email, Mobile Number, Subject dropdown 
        [General Inquiry, Property Inquiry, Reservation Support, Payment 
        Concern, Careers, Other], Message, Submit button)
      - Success state: inline banner "Thank you! Our team will respond within 
        24 hours."
      - Contact Info panel (side-by-side desktop / stacked mobile): head 
        office address, phone, email, hours, social icons
      - Branch/Project Site Offices card list (one per project, each with 
        address + map pin icon)
      - Full-width map placeholder with head office + branch pins
      - FAQ accordion (How do I reserve a property? / What financing options 
        are available? / How do I check my payment status?)
   f. Registration Wizard — Step 1 entry (multi-step, build steps in the 
      follow-up sequence below). Prototype the transition between each 
      Registration step using Smart Animate so the step change feels smooth 
      rather than an instant cut — match shared elements (progress indicator, 
      headers, buttons) across steps so Smart Animate interpolates them 
      correctly, and use an ease-in-out curve, ~250–350ms.
   g. Login Page (customer)
   h. Mobile hamburger drawer — all nav items stacked + Register/Login buttons 
      pinned at bottom

2. NAVIGATION BEHAVIOR TO DESIGN AS PROTOTYPE FLOWS (not just static screens)
   - Public navbar: logo→Home, Home, Properties, About Us, Contact, Register 
     (prominent button style), Login (secondary button style)
   - On login, Register/Login are replaced by: Account avatar dropdown 
     (My Dashboard, My Profile, My Reservations, Logout), notification bell, 
     "New Reservation" quick-action button
   - Footer includes a small, low-emphasis "Staff / Admin Login" link — NOT a 
     public nav item
   - After Admin login: navbar is fully replaced by Admin Sidebar Shell 
     (Dashboard, Inventory, Customers, Reservations, Sales, Transactions, 
     Agents, CRM, Reports & Analytics, Settings) for the rest of that session
   - Admin topbar: role switcher showing staff name + role (Admin/Staff/System 
     Administrator) + "Back to Public Site" link (triggers confirmation toast: 
     "Returned to public view")
   - Every nav item needs a visible active/selected state (bold + underline or 
     accent pill)

3. AUTHENTICATED CUSTOMER AREA
   a. Customer Dashboard — header includes primary "+ New Reservation" button
   b. My Profile page
   c. My Reservations — LIST/GRID view (not single-record):
      - Each reservation card: property thumbnail, property code, reservation 
        ID, status badge, date reserved, amount paid/remaining balance, 
        "View Details" button
      - Filter/sort controls: Status, Date, Project
      - Empty state: illustration + "You haven't made a reservation yet" + 
        Browse Properties button
      - "+ New Reservation" button always visible, even with existing 
        reservations
   d. Reservation Detail page — includes Cancel Reservation action (opens 
      confirmation modal with reason dropdown); cancelled reservations shown 
      greyed out with Cancelled status, still visible in history

4. RESERVATION WIZARD (multi-step, build as a component flow)
   - Step 1: Property selection/confirmation
   - Step 2: Confirm Customer
     - Returning customer: skip re-entering personal details, show a summary 
       card + "Edit Profile" link; show a warning note if profile is 
       incomplete/expired (e.g., ID verification expired)
     - Show: "You currently have [N] active reservation(s)." with a small 
       collapsible list
   - Step 3: Payment
   - Step 4: Review
   - Terminal screen: Reservation Confirmation (Reservation ID + downloadable/
     printable slip) — this is the end of the core flow, not the Dashboard
   - Design the unauthenticated mid-flow branch: user hits Register/Login 
     mid-wizard, completes it, and is returned to the exact wizard step they 
     left off at

5. ADMIN / STAFF CONSOLE
   a. Admin Login screen — visually distinct from Customer Login (darker, 
      charcoal/navy console theme, not the warm customer imagery)
   b. Admin Dashboard (Sidebar Shell)
   c. Inventory
   d. Customers
   e. Reservations (admin view)
   f. Sales
   g. Transactions
   h. Agents
   i. CRM
   j. Reports & Analytics
   k. Settings
   (For each: at minimum a populated list/table view + one detail/drill-down 
   view. Task-specific end states like "Payment Recorded" or "Reservation 
   Status Updated" should be designed as confirmation states, not just toasts.)

END-TO-END PROTOTYPE CONNECTIONS TO WIRE UP IN FIGMA
Wire these as click-through connectors so the whole thing is presentable in 
Figma's presentation mode:

- Primary path: Home → Properties (filtered) → House Design Gallery → 
  Property Detail → Register (new) or Login (returning) → Reservation Wizard 
  (Property → Customer → Payment → Review) → Reservation Confirmation → 
  Customer Dashboard
- Repeat-reservation path: Customer Dashboard or My Reservations → 
  "+ New Reservation" → Property Catalog/Detail → Reservation Wizard → 
  Reservation Confirmation → back to My Reservations (now showing 2+ cards)
- About Us path: Home → About Us → CTA → Properties or Register
- Contact path: Home → Contact → Submit Inquiry → Confirmation banner → CTA 
  back to Properties/Home
- Admin path: Staff/Admin Login → Admin Dashboard → Inventory/CRM/Reservations/
  Sales/Reports → task-specific end state
- Mid-flow auth branch: Reservation Wizard (any step) → redirected to Register/
  Login if unauthenticated → returned to the same wizard step on success

CONSTRAINTS
- Use Auto Layout on every frame — no fixed-position hacks.
- Build components with variants (not duplicated frames) for anything that 
  repeats: nav states, reservation status badges, buttons, cards.
- Keep customer-facing and admin-facing screens in clearly separated Figma 
  pages/sections so the two visual themes don't bleed into each other.
- Match spacing, corner radius, and shadow style to the attached HTML 
  reference exactly — don't introduce a new default Figma style.
- Registration Wizard steps must transition via Smart Animate (not "instant" 
  or "dissolve") — keep matching layer names/positions across each step frame 
  so the animation interpolates cleanly.