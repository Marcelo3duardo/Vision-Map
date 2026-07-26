import React, { useState } from 'react';
import Header from './components/Header';
import PatientForm from './components/PatientForm';
import VisionTestCanvas from './components/VisionTestCanvas';
import TestResults from './components/TestResults';
import TestHistory from './components/TestHistory';
import { saveTestResult } from './utils/storage';

export default function App() {
  const [activeTab, setActiveTab] = useState('new'); // 'new' | 'test' | 'results' | 'history'
  const [currentPatient, setCurrentPatient] = useState(null);
  const [activeTestResult, setActiveTestResult] = useState(null);
  const [historyVersion, setHistoryVersion] = useState(0);
  const [showFocusGuide, setShowFocusGuide] = useState(true); // Grayscale focus guide toggle

  const refreshHistory = () => {
    setHistoryVersion(prev => prev + 1);
  };

  // Start test callback
  const handleStartTest = (patientData) => {
    setCurrentPatient(patientData);
    setActiveTab('test');
  };

  // Complete test callback (automatically saves to history!)
  const handleCompleteTest = (testData) => {
    saveTestResult(testData);
    setActiveTestResult(testData);
    setActiveTab('results');
    refreshHistory();
  };

  // Select test from history
  const handleSelectHistoryTest = (testData) => {
    setActiveTestResult(testData);
    setActiveTab('results');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-['Plus_Jakarta_Sans',sans-serif]">
      {/* Show header unless in full-screen active test mode */}
      {activeTab !== 'test' && (
        <Header
          key={historyVersion}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          currentPatient={currentPatient}
          showFocusGuide={showFocusGuide}
          setShowFocusGuide={setShowFocusGuide}
        />
      )}

      <main className="flex-1">
        {/* NEW TEST FORM */}
        {activeTab === 'new' && (
          <PatientForm onStartTest={handleStartTest} />
        )}

        {/* FULL SCREEN CANVAS TEST */}
        {activeTab === 'test' && currentPatient && (
          <VisionTestCanvas
            patient={currentPatient}
            showFocusGuide={showFocusGuide}
            onCancel={() => setActiveTab('new')}
            onComplete={handleCompleteTest}
          />
        )}

        {/* TEST RESULTS REPORT */}
        {activeTab === 'results' && activeTestResult && (
          <TestResults
            testData={activeTestResult}
            onRestart={() => setActiveTab('new')}
            onViewHistory={() => setActiveTab('history')}
            onDeleteTest={() => {
              refreshHistory();
              setActiveTab('history');
            }}
          />
        )}

        {/* TEST HISTORY DASHBOARD */}
        {activeTab === 'history' && (
          <TestHistory
            onSelectTest={handleSelectHistoryTest}
            onStartNew={() => setActiveTab('new')}
            onHistoryChange={refreshHistory}
          />
        )}
      </main>
    </div>
  );
}
