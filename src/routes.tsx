import { createBrowserRouter } from "react-router";
import PublicLayout from "./layouts/PublicLayout";
import AdminLayout from "./layouts/AdminLayout";

import Home from "./pages/public/Home";
import Properties from "./pages/public/Properties";
import PropertyDetail from "./pages/public/PropertyDetail";
import About from "./pages/public/About";
import Contact from "./pages/public/Contact";
import Login from "./pages/public/Login";
import Register from "./pages/public/Register";

import CustomerDashboard from "./pages/customer/Dashboard";
import MyReservations from "./pages/customer/MyReservations";
import ReservationDetail from "./pages/customer/ReservationDetail";
import Profile from "./pages/customer/Profile";
import ReservationWizard from "./pages/customer/ReservationWizard";

import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminInventory from "./pages/admin/AdminInventory";
import AdminCustomers from "./pages/admin/AdminCustomers";
import AdminReservations from "./pages/admin/AdminReservations";
import AdminAgents from "./pages/admin/AdminAgents";
import AdminReports from "./pages/admin/AdminReports";
import AdminInbox from "./pages/admin/AdminInbox";
import AdminSales from "./pages/admin/AdminSales";
import AdminTransactions from "./pages/admin/AdminTransactions";
import AdminCRM from "./pages/admin/AdminCRM";
import AdminSettings from "./pages/admin/AdminSettings";
import NotFound from "./pages/NotFound";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: PublicLayout,
    children: [
      { index: true, Component: Home },
      { path: "properties", Component: Properties },
      { path: "properties/:id", Component: PropertyDetail },
      { path: "about", Component: About },
      { path: "contact", Component: Contact },
      { path: "login", Component: Login },
      { path: "register", Component: Register },
      { path: "dashboard", Component: CustomerDashboard },
      { path: "reservations", Component: MyReservations },
      { path: "reservations/new", Component: ReservationWizard },
      { path: "reservations/:id", Component: ReservationDetail },
      { path: "profile", Component: Profile },
    ],
  },
  {
    path: "/admin/login",
    Component: AdminLogin,
  },
  {
    path: "/admin",
    Component: AdminLayout,
    children: [
      { index: true, Component: AdminDashboard },
      { path: "inventory", Component: AdminInventory },
      { path: "customers", Component: AdminCustomers },
      { path: "reservations", Component: AdminReservations },
      { path: "sales", Component: AdminSales },
      { path: "transactions", Component: AdminTransactions },
      { path: "agents", Component: AdminAgents },
      { path: "inbox", Component: AdminInbox },
      { path: "crm", Component: AdminCRM },
      { path: "reports", Component: AdminReports },
      { path: "settings", Component: AdminSettings },
    ],
  },
  {
    path: "*",
    Component: PublicLayout,
    children: [
      { path: "*", Component: NotFound },
    ],
  },
]);
