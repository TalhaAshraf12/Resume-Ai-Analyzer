import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import HomePage from "./pages/HomePage";
import ResultsPage from "./pages/ResultsPage";
import HistoryPage from "./pages/HistoryPage";
import { ResumeProvider } from "./utils/ResumeContext";

export default function App() {
  return (
    <ResumeProvider>
      <div className="min-h-screen" style={{ background: "var(--ink-950)" }}>
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/results" element={<ResultsPage />} />
          <Route path="/history" element={<HistoryPage />} />
        </Routes>
      </div>
    </ResumeProvider>
  );
}
