import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Landing } from "./pages/Landing.jsx";
import { OsDashboard } from "./pages/OsDashboard.jsx";
import { DraftEditor } from "./pages/DraftEditor.jsx";
import { SampleOverview } from "./pages/SampleOverview.jsx";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/os" element={<OsDashboard />} />
        <Route path="/os/draft/:id/overview" element={<SampleOverview />} />
        <Route path="/os/draft/:id/:step" element={<DraftEditor />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
