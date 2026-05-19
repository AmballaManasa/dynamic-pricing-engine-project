import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "../pages/Login";
import MainLayout from "../layouts/MainLayout";
import Dashboard from "../pages/Dashboard";
import Simulator from "../pages/Simulator";
import RuleBuilder from "../pages/RuleBuilder";

export default function AppRoutes() {
  return (
    <BrowserRouter>

      <Routes>

        {/* Login Page */}
        <Route path="/" element={<Login />} />

        {/* Dashboard Pages */}
        <Route path="/dashboard" element={<MainLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="simulator" element={<Simulator />} />
          <Route path="rules" element={<RuleBuilder />} />
        </Route>

      </Routes>

    </BrowserRouter>
  );
}