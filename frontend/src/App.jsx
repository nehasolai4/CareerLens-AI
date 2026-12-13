/*import { useEffect, useState } from "react";

function App() {
  const [backendStatus, setBackendStatus] = useState("Checking...");

  useEffect(() => {
    fetch("http://127.0.0.1:8000/health")
      .then((response) => response.json())
      .then((data) => {
        setBackendStatus(data.status);
      })
      .catch((error) => {
        console.error("Backend connection failed:", error);
        setBackendStatus("Disconnected");
      });
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center">
      <h1 className="text-4xl font-bold text-white">
        CareerLens AI
      </h1>

      <p className="mt-4 text-lg text-white">
        Backend Status: {backendStatus}
      </p>
    </div>
  );
}

export default App;*/


import { AuthProvider, useAuth } from "./context/AuthContext";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";

function AppContent() {
    const { session, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
                Loading CareerLens...
            </div>
        );
    }

    return session ? <Dashboard /> : <Auth />;
}

function App() {
    return (
        <AuthProvider>
            <AppContent />
        </AuthProvider>
    );
}

export default App;
