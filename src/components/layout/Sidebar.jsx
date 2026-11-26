
import React from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import mdlLogo from "../../assets/mdl-logo.png";

const MENUS = {
  commercialAdmin: [
    { to: "/app/commercial/admin", label: "Executive Logins" },
  ],

  commercialExecutive: [
    { to: "/app/commercial/executive", label: "Executive PO" },
  ],

  contractor: [
    
    { to: "/app/contractor/labour", label: "Contract Labour" },
    { to: "/app/contractor/pass", label: "Pass Applications" },
    { to: "/app/contractor/documents", label: "Firm & Documents" },
    { to: "/app/contractor/compliance", label: "Statutory Compliance" },
    { to: "/app/contractor/attendance", label: "Attendance" },
    { to: "/app/contractor/print-pass", label: "Print e-Pass" },
  ],

  deptAdmin: [
    { to: "/app/dept/admin", label: "Dept Admin Logins" },
  ],

  deptExecutive: [
  {
    to: '/app/dept/executive/recommendations',
    label: 'Pass Recommendations',
  },
  {
    to: '/app/dept/executive/recommended',
    label: 'Recommended Applications',
  },
  {
    to: '/app/dept/executive/attendance',
    label: 'Track Attendance',
  },
],

  safetyAdmin: [
    { to: "/app/safety/admin", label: "Safety Admin Logins" },
  ],

safetyExecutive: [
  {
    to: '/app/safety/executive/recommendations',
    label: 'Safety Recommendations',
  },
  {
    to: '/app/safety/executive/training',
    label: 'Training Records',
  },
  {
    to: '/app/safety/executive/recommended',
    label: 'Recommended Applications',
  },
],
  hrAdmin: [
    { to: "/app/hr/admin", label: "HR Admin Logins" },
  ],

hrExecutive: [
  {
    to: '/app/hr/executive/recommendations',
    label: 'Recommendations',
  },
  {
    to: '/app/hr/executive/recommended',
    label: 'Recommended Applications',
  },
  { to: '/app/hr/executive/attendance', 
    label: 'Attendance Records' 
  },
  { to: '/app/hr/executive/notifications', 
    label: 'Email / SMS Notifications' 
  },
],

 security: [
    { to: '/app/security/approvals', label: 'Final Approvals' },
    { to: '/app/security/passes', label: 'Pass Management' },
    { to: '/app/security/notifications', label: 'Notifications' },
    { to: '/app/security/access', label: 'Access Monitoring' },
    { to: '/app/security/incidents', label: 'Incident Reports' },
    { to: '/app/security/emergency', label: 'Emergency Muster Roll' },
  ],
};


export default function Sidebar() {
  const { user } = useAuth();

  const items = MENUS[user.roleKey] || [];

  return (
    <aside
      className="w-72 min-h-screen flex flex-col"
      style={{
        background: "#162f6a",
      }}
    >
      {/* Logo */}

      <div
        className="px-5 py-5"
        style={{
          borderBottom: "1px solid rgba(255,255,255,.12)",
        }}
      >
        <div className="flex items-center gap-3">

          <img
            src={mdlLogo}
            alt="MDL Logo"
            className="w-12 h-12 rounded-full bg-white p-1 object-contain"
          />

          <div>
            <h2 className="text-white text-lg font-bold">
              VPMS
            </h2>

            <p className="text-yellow-300 text-xs">
              Mazagon Dock Shipbuilders Ltd.
            </p>

            <p className="text-white/70 text-[11px]">
              Vendor Pass Management System
            </p>
          </div>

        </div>
      </div>

      {/* Dashboard */}

      <div className="px-5 mt-5 mb-2 text-white/50 text-xs uppercase">
        Dashboard
      </div>

      <NavLink
        to="/app/home"
        className={({ isActive }) =>
          `mx-3 rounded-md px-4 py-3 text-sm font-medium transition-all duration-200
          ${
            isActive
              ? "bg-[#5279d7] text-white"
              : "text-white hover:bg-[#5279d7]"
          }`
        }
      >
        Dashboard
      </NavLink>

      {/* Role */}

      <div className="px-5 mt-6 mb-2 text-white/50 text-xs uppercase">
        {user.role.group}
      </div>

      <nav className="flex-1 px-3 space-y-1">

        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `block rounded-md px-4 py-3 text-sm font-medium transition-all duration-200
              ${
                isActive
                  ? "bg-[#5279d7] text-white"
                  : "text-white hover:bg-[#5279d7]"
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}

      </nav>

      {/* Footer */}

      <div
        className="p-5"
        style={{
          borderTop: "1px solid rgba(255, 255, 255, 0.12)",
        }}
      >
        <div className="rounded-md bg-white/10 p-2">

          <p className="text-white font-semibold">
            Secure VPMS Portal
          </p>

          <p className="text-white/70 text-xs mt-2">
            Air-Gapped Intranet
            <br />
            CERT-In / STQC Audited
          </p>

        </div>
      </div>
    </aside>
  );
}
