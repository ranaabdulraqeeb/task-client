// import { useEffect } from "react";
// import api from "./api/axios";
import { Routes, Route } from "react-router-dom";
// import { useAuth } from "../src/hooks/useAuth"
import { ProtectedRoute } from "./components/ProtectedRoute";
import Login from "./pages/Login";

function App() {
  //  const { token, login, logout } = useAuth();

  return (
    <Routes>
      <Route path="login" element={<Login/>} />
      <Route path="/" element={<ProtectedRoute> <h1>Dashboard</h1></ProtectedRoute>} />
    </Routes>
  )
}
export default App;