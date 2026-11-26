import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext.jsx";

import Layout from "./components/layout/Layout.jsx";

import Login from "./pages/Login.jsx";
import Home from "./pages/Home.jsx";

import CommercialAdmin from "./modules/commercial/CommercialAdmin.jsx";
import CommercialExecutive from "./modules/commercial/CommercialExecutive.jsx";

import Contractor from "./modules/contractor/Contractor.jsx";

import DeptAdmin from "./modules/deptAwarding/DeptAdmin.jsx";
import DeptExecutive from "./modules/deptAwarding/DeptExecutive.jsx";

import HRAdmin from "./modules/hr/HRAdmin.jsx";
import HRExecutive from "./modules/hr/HRExecutive.jsx";

import SafetyAdmin from "./modules/safety/SafetyAdmin.jsx";
import SafetyExecutive from "./modules/safety/SafetyExecutive.jsx";

import Security from "./modules/security/Security.jsx";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>

          {/* Login */}
          <Route path="/login" element={<Login />} />

          {/* Main Layout */}
          <Route path="/app" element={<Layout />}>

            <Route path="home" element={<Home />} />

            {/* Commercial */}
            <Route
              path="commercial/admin"
              element={<CommercialAdmin />}
            />

            <Route
              path="commercial/executive"
              element={<CommercialExecutive />}
            />

            {/* Contractor */}
            <Route
              path="contractor/documents"
              element={<Contractor page="documents" />}
            />

            <Route
              path="contractor/labour"
              element={<Contractor page="labour" />}
            />

            <Route
              path="contractor/pass"
              element={<Contractor page="pass" />}
            />

            <Route
              path="contractor/compliance"
              element={<Contractor page="compliance" />}
            />

            <Route
              path="contractor/attendance"
              element={<Contractor page="attendance" />}
            />

            <Route
              path="contractor/print-pass"
              element={<Contractor page="print-pass" />}
            />

            {/* Department */}
           
            <Route
              path="dept/admin"
              element={<DeptAdmin />}
            />

            {/* Pass Recommendations */}
            <Route
              path="dept/executive/recommendations"
              element={<DeptExecutive page="recommendations" />}
            />

            {/* Recommended Applications */}
            <Route
              path="dept/executive/recommended"
              element={<DeptExecutive page="recommended" />}
            />

            {/* Track Attendance */}
            <Route
              path="dept/executive/attendance"
              element={<DeptExecutive page="dept-attendance" />}
            />
                        

            {/* HR */}
            <Route
              path="hr/admin"
              element={<HRAdmin />}
            />

            <Route
              path="hr/executive/recommendations"
              element={<HRExecutive page="recommendations" />}
            />

            <Route
              path="hr/executive/recommended"
              element={<HRExecutive page="recommended" />}
            />

            <Route
              path="hr/executive/attendance"
              element={<HRExecutive page="attendance" />}
            />

            <Route
              path="hr/executive/notifications"
              element={<HRExecutive page="notifications" />}
            />

           {/* Safety */}
<Route
  path="safety/admin"
  element={<SafetyAdmin />}
/>

<Route
  path="safety/executive/recommendations"
  element={<SafetyExecutive page="recommendations" />}
/>

<Route
  path="safety/executive/training"
  element={<SafetyExecutive page="training" />}
/>

<Route
  path="safety/executive/recommended"
  element={<SafetyExecutive page="recommended" />}
/>

            {/* Security */}
            <Route
              path="security"
              element={<Security />}
            />

               {/* Security Module */}
          <Route path="security" element={<Security />} />
          <Route
            path="security/approvals"
            element={<Security page="approvals" />}
          />
          <Route
            path="security/passes"
            element={<Security page="passes" />}
          />
          <Route
            path="security/notifications"
            element={<Security page="notifications" />}
          />
          <Route
            path="security/access"
            element={<Security page="access" />}
          />
          <Route
            path="security/incidents"
            element={<Security page="incidents" />}
          />
          <Route
            path="security/emergency"
            element={<Security page="emergency" />}
          />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/login" replace />} />

          {/* Redirects */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}