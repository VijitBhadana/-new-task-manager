import { useState, useEffect } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/sonner";
import { NameEntryModal } from "@/components/NameEntryModal";
import { Dashboard } from "@/components/Dashboard";

function App() {
  const [userName, setUserName] = useState(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("taskmanager_username");
    if (stored) {
      setUserName(stored);
    }
    setLoaded(true);
  }, []);

  const handleNameSubmit = (name) => {
    localStorage.setItem("taskmanager_username", name);
    setUserName(name);
  };

  const handleNameChange = (name) => {
    localStorage.setItem("taskmanager_username", name);
    setUserName(name);
  };

  const handleBackToWelcome = () => {
    localStorage.removeItem("taskmanager_username");
    setUserName(null);
  };

  if (!loaded) return null;

  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              userName ? (
                <Dashboard
                  userName={userName}
                  onNameChange={handleNameChange}
                  onBackToWelcome={handleBackToWelcome}
                />
              ) : (
                <NameEntryModal onSubmit={handleNameSubmit} />
              )
            }
          />
        </Routes>
      </BrowserRouter>
      <Toaster position="bottom-right" richColors />
    </ThemeProvider>
  );
}

export default App;
