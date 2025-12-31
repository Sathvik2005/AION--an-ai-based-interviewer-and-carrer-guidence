import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import PublicLayouts from "@/layouts/PublicLayouts";
import HomePage from "@/Routes/Home";
import AboutPage from "@/Routes/About";
import AuthenticationLayout from "@/layouts/AuthenticationLayout";
import SignInPage from "@/Routes/SignIn";
import SignUpPage from "@/Routes/SignUp";
import ProtectedRoutes from "./layouts/ProtectedRoutesLayout";
import MainLayouts from "./layouts/MainLayouts";
import { Generate } from "./components/Generate";
import { Dashboard } from "./Routes/Dashboard";
import { CreateEditPage } from "./Routes/CreateEditPage";
import { MockLoadPage } from "./Routes/MockLoadPage";
import { MockInterviewPage } from "./Routes/MockInterviewPage";
import { FeedBack } from "./Routes/FeedBack";
import ContactPage from "@/Routes/Contact";
import ServicesPage from "./Routes/Servives";
import ResumeAnalysisPage from "./Routes/ResumeAnalysisPage";
import CareerGuidancePage from "./Routes/CareerGuidancePage";
import ProfilePage from "./Routes/ProfilePage";
import InternIntelligencePage from "./Routes/InternIntelligencePage";
import ResourcesPage from "./Routes/ResourcesPage";
import { useState, useEffect } from "react";
import { IntroScreen } from "@/components/IntroScreen";

const App = () => {
  const [showIntro, setShowIntro] = useState(true);

  useEffect(() => {
    const hasSeenIntro = sessionStorage.getItem("hasSeenIntro");
    if (hasSeenIntro) {
      setShowIntro(false);
    }
  }, []);

  const handleIntroComplete = () => {
    sessionStorage.setItem("hasSeenIntro", "true");
    setShowIntro(false);
  };

  return (
    <>
      {showIntro && <IntroScreen onComplete={handleIntroComplete} />}
      <div className={showIntro ? "opacity-0" : "opacity-100 transition-opacity duration-1000"}>
        <Router>
          <Routes>
            {/* public routes */}
            <Route element={<PublicLayouts />}>
              <Route index element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/services" element={<ServicesPage />} />
            </Route>
            {/* Authentication layouts */}
            <Route element={<AuthenticationLayout />}>
              <Route path="/signin/*" element={<SignInPage />} />
              <Route path="/signup/*" element={<SignUpPage />} />
            </Route>
            {/* protected routes - those routes which are going to render only when the user is authenticated */}
            <Route
              element={
                <ProtectedRoutes>
                  <MainLayouts />
                </ProtectedRoutes>
              }
            >
              {/* All the protected routes will be here inside the mainlayout */}
              <Route path="/intern-intelligence" element={<InternIntelligencePage />} />
              <Route path="/resources" element={<ResourcesPage />} />
              <Route element={<Generate />} path="/generate">
                <Route index element={<Dashboard />}/>
                <Route path=":interviewId" element={<CreateEditPage />}/>
                <Route path="interview/:interviewId" element={<MockLoadPage />}/>
                <Route path="interview/:interviewId/start" element={<MockInterviewPage />}/>
                <Route path="feedback/:interviewId" element={<FeedBack/>}/>
              </Route>
              <Route path="/resume-analysis" element={<ResumeAnalysisPage />} />
              <Route path="/career-guidance" element={<CareerGuidancePage />} />
              <Route path="/profile" element={<ProfilePage />} />
            </Route>
          </Routes>
        </Router>
      </div>
    </>
  );
};

export default App;


