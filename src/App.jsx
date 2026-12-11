// import { useEffect } from "react";
// import api from "./api/axios";
// import { useAuth } from "../src/hooks/useAuth"
import { Routes, Route } from "react-router-dom";
import { ProtectedRoute } from "./components/ProtectedRoute";
import Login from "./pages/Login";
import { Dashboard } from "./pages/Dashboard";
import Register from "./pages/Register";

function App() {
  //  const { token, login, logout } = useAuth();

  return (
    <Routes>
      <Route path="login" element={<Login />} />
      <Route path="register" element={<Register/>} />
      <Route path="/" element={<ProtectedRoute> <Dashboard /></ProtectedRoute>} />
    </Routes>
  )
}
export default App;