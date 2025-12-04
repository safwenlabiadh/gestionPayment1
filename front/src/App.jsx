import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import ModernAuth from "./pages/ModernAuth";
import FormateurProfile from "./pages/FormateurProfile";
import CoordinateurProfile from "./pages/CoordinateurProfile";
import ComptableDashboard from "./pages/ComptableDashboard";


function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<ModernAuth />} />
        <Route path="/login/formateurProfile" element={<FormateurProfile />} />
        <Route path="/login/coordinateurProfile" element={<CoordinateurProfile />} />
        <Route path="/login/comptable" element={<ComptableDashboard />} />
      </Routes>
    </Router>
  );
}

export default App;
