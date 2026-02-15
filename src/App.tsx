import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { LandingPage } from './pages/LandingPage';
import { Dashboard, Profile } from './pages/AppPages';
import { Practice } from './pages/PracticePage';
import { Assessments } from './pages/AssessmentsPage';
import { Resources } from './pages/ResourcesPage';
import { TestChecklist } from './pages/TestChecklistPage';
import { Ship } from './pages/ShipPage';
import { Proof } from './pages/ProofPage';

function App() {
    return (
        <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route element={<Layout />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/practice" element={<Practice />} />
                <Route path="/assessments" element={<Assessments />} />
                <Route path="/resources" element={<Resources />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/prp/07-test" element={<TestChecklist />} />
                <Route path="/prp/08-ship" element={<Ship />} />
                <Route path="/prp/proof" element={<Proof />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}

export default App;
