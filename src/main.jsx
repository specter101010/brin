import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import App from "./App";
import Dashboard from "./pages/Dashboard";
import Brin from "./pages/brin";


import DataTable from "./pages/DataTablePage"; // ✅ Tambah ini
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<App />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/data" element={<DataTable />} /> 
      <Route path="/brin" element={<Brin/>} /> 
    </Routes>
  </BrowserRouter>
);
