import React, { useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import WorkspacePage from "./pages/WorkspacePage";
import AssessmentWorkflow from "./pages/AssessmentWorkflow";
import AssessmentsHistoryPage from "./pages/AssessmentsHistoryPage";
import ModelInsightsPage from "./pages/ModelInsightsPage";
import SettingsPage from "./pages/SettingsPage";
import ProfilePage from "./pages/ProfilePage";

function MainApp() {
  const { isAuthenticated } = useAuth();
  const [currentPage, setCurrentPage] = useState("landing");
  const [activeDemoProfile, setActiveDemoProfile] = useState(null);
  const [activeExistingAppId, setActiveExistingAppId] = useState(null);

  // Handle routing
  const navigateTo = (page, demoProfile = null, existingAppId = null) => {
    setActiveDemoProfile(demoProfile);
    setActiveExistingAppId(existingAppId);
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  // If user is authenticated and is on landing or login, redirect to workspace
  React.useEffect(() => {
    if (isAuthenticated && (currentPage === "landing" || currentPage === "login")) {
      setCurrentPage("workspace");
    } else if (!isAuthenticated && currentPage !== "landing" && currentPage !== "login" && currentPage !== "model-insights") {
      setCurrentPage("landing");
    }
  }, [isAuthenticated]);

  return (
    <div className="app-root">
      {isAuthenticated && (
        <Sidebar
          activeTab={currentPage}
          onTabChange={(tab) => {
            if (tab === "new-assessment") {
              navigateTo("new-assessment", null, null);
            } else {
              navigateTo(tab);
            }
          }}
        />
      )}

      <div className={`app-main-layout ${isAuthenticated ? "with-sidebar" : ""}`}>
        <Navbar onNavigate={navigateTo} currentPage={currentPage} />

        <main className="main-content">
          {currentPage === "landing" && (
            <LandingPage onNavigate={navigateTo} />
          )}

          {currentPage === "login" && (
            <LoginPage onNavigate={navigateTo} />
          )}

          {currentPage === "workspace" && (
            <WorkspacePage
              onStartAssessment={() => navigateTo("new-assessment", null, null)}
              onSelectDemoProfile={(demo) => navigateTo("new-assessment", demo, null)}
              onViewApplication={(id) => navigateTo("new-assessment", null, id)}
              onNavigate={navigateTo}
            />
          )}

          {currentPage === "new-assessment" && (
            <AssessmentWorkflow
              key={activeExistingAppId ? `existing-${activeExistingAppId}` : activeDemoProfile ? `demo-${activeDemoProfile.profile_id}` : "new"}
              initialDemoProfile={activeDemoProfile}
              existingAppId={activeExistingAppId}
              onFinish={() => navigateTo("assessments")}
            />
          )}

          {currentPage === "assessments" && (
            <AssessmentsHistoryPage
              onStartNew={() => navigateTo("new-assessment", null, null)}
              onReviewApplication={(id) => navigateTo("new-assessment", null, id)}
            />
          )}

          {currentPage === "model-insights" && (
            <ModelInsightsPage />
          )}

          {(currentPage === "profile" || currentPage === "my-profile") && (
            <ProfilePage onNavigate={navigateTo} />
          )}

          {currentPage === "settings" && (
            <SettingsPage onNavigate={navigateTo} />
          )}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
