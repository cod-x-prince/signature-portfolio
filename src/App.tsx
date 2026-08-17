import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { SignatureLoader } from './components/SignatureLoader';
import { ContextualCursor } from './components/ContextualCursor';
import { AsciiCursor } from './components/AsciiCursor';
import { FloatingNavigation } from './components/FloatingNavigation';
import { PageTransition } from './components/PageTransition';
import { ScrollToTop } from './components/ScrollToTop';

import { Home } from './pages/Home';
import { WorkPage } from './pages/WorkPage';
import { MethodPage } from './pages/MethodPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';

export const App: React.FC = () => {
  const [isLoaderFinished, setIsLoaderFinished] = useState(false);
  const [isSiteEntered, setIsSiteEntered] = useState(false);

  return (
    <BrowserRouter>
      {/* Route Navigation Scroll Reset (Phase 7) */}
      <ScrollToTop />

      {/* Signature Loader Reveal */}
      {!isLoaderFinished && (
        <SignatureLoader
          onHandoffComplete={() => setIsSiteEntered(true)}
          onComplete={() => setIsLoaderFinished(true)}
        />
      )}

      <div className="relative min-h-screen w-full bg-charcoal text-off-white selection:bg-off-white selection:text-charcoal">
        {/* Contextual Cursor (Guarded against coarse pointers) */}
        <ContextualCursor />

        {/* Global Editorial Ascii Cursor Trail */}
        <AsciiCursor
          color="#f0eee9"
          cellSize={34}
          fontSize={14}
          spread={16}
          persistence={0.65}
          enableFade={true}
        />

        {/* Minimal Floating Brand Mark & Menu Overlay */}
        <FloatingNavigation />

        {/* React Router Route Tree + AnimatePresence Route Transition Orchestration */}
        <main className="w-full">
          <Routes>
            <Route
              path="/"
              element={
                <PageTransition>
                  <Home
                    isSiteEntered={isSiteEntered}
                    isLoaderFinished={isLoaderFinished}
                  />
                </PageTransition>
              }
            />
            <Route
              path="/work"
              element={
                <PageTransition>
                  <WorkPage />
                </PageTransition>
              }
            />
            <Route
              path="/method"
              element={
                <PageTransition>
                  <MethodPage />
                </PageTransition>
              }
            />
            <Route
              path="/about"
              element={
                <PageTransition>
                  <AboutPage />
                </PageTransition>
              }
            />
            <Route
              path="/contact"
              element={
                <PageTransition>
                  <ContactPage />
                </PageTransition>
              }
            />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
};

export default App;
