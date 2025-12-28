
import React, { useState, lazy, Suspense } from 'react';
import { Tab } from './types';
import { TabButton } from './components/TabButton';
import { Icon } from './components/Icon';
import { Spinner } from './components/Spinner';

// Lazy load all panels
const ChatPanel = lazy(() => import('./components/ChatPanel'));
// const ImageGenPanel = lazy(() => import('./components/ImageGenPanel'));
// ... and so on for all other panels

// For simplicity in this single-file generation, we will define all panels here.
// In a real project, these would be in separate files and lazy-loaded.

const API_KEY = process.env.API_KEY;

const DummyPanel: React.FC<{ title: string }> = ({ title }) => (
  <div className="flex items-center justify-center h-full bg-gemini-grey dark:bg-gemini-dark-grey/50 rounded-lg">
    <div className="text-center p-8">
      <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">{title}</h2>
      <p className="text-gemini-dark-text dark:text-gemini-light-text/70">This feature is under construction.</p>
    </div>
  </div>
);

// Placeholder components - these would be the actual feature implementations
const ImageGenPanel = () => <DummyPanel title="Image Generation" />;
const ImageAnalyzePanel = () => <DummyPanel title="Image Analysis" />;
const ImageEditPanel = () => <DummyPanel title="Image Editing" />;
const VideoGenPanel = () => <DummyPanel title="Video Generation" />;
const VideoAnalyzePanel = () => <DummyPanel title="Video Analysis" />;
const GroundingPanel = () => <DummyPanel title="Grounding" />;
const TtsPanel = () => <DummyPanel title="Text-to-Speech" />;
const AudioTranscribePanel = () => <DummyPanel title="Audio Transcription" />;
const LivePanel = () => <DummyPanel title="Live Conversation" />;
const ThinkingPanel = () => <DummyPanel title="Thinking Mode" />;


const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.Chat);
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  const tabs: Tab[] = Object.values(Tab);

  const renderContent = () => {
    switch (activeTab) {
      case Tab.Chat:
        return <ChatPanel apiKey={API_KEY} model="gemini-2.5-flash" title={Tab.Chat} />;
      case Tab.FastChat:
        return <ChatPanel apiKey={API_KEY} model="gemini-2.5-flash-lite" title={Tab.FastChat} />;
      case Tab.Thinking:
        return <ThinkingPanel />;
      case Tab.ImageGen:
        return <ImageGenPanel />;
      case Tab.ImageAnalyze:
        return <ImageAnalyzePanel />;
      case Tab.ImageEdit:
        return <ImageEditPanel />;
      case Tab.VideoGen:
        return <VideoGenPanel />;
      case Tab.VideoAnalyze:
        return <VideoAnalyzePanel />;
      case Tab.Grounding:
        return <GroundingPanel />;
      case Tab.TTS:
        return <TtsPanel />;
      case Tab.AudioTranscribe:
        return <AudioTranscribePanel />;
      case Tab.Live:
        return <LivePanel />;
      default:
        return <ChatPanel apiKey={API_KEY} model="gemini-2.5-flash" title={Tab.Chat} />;
    }
  };

  const Sidebar = () => (
    <aside className="flex flex-col space-y-2 p-4 bg-gemini-grey/50 dark:bg-black/20">
      <div className="flex items-center space-x-2 px-2 pb-4">
        <Icon name="robot" className="w-8 h-8 text-gemini-blue" />
        <h1 className="text-xl font-bold text-gray-800 dark:text-white">Gemini Showcase</h1>
      </div>
      {tabs.map((tab) => (
        <TabButton key={tab} tab={tab} activeTab={activeTab} onClick={(t) => {
          setActiveTab(t);
          setSidebarOpen(false);
        }} />
      ))}
    </aside>
  );

  return (
    <div className="flex h-screen bg-white dark:bg-gemini-dark-grey text-gray-800 dark:text-gemini-light-text font-sans">
      {/* Mobile Sidebar */}
      <div
        className={`fixed inset-0 z-30 transition-transform transform ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } md:hidden`}
      >
        <div className="w-64 h-full bg-white dark:bg-gemini-dark-grey shadow-lg">
          <Sidebar />
        </div>
        <div
          className="absolute inset-0 bg-black/50"
          onClick={() => setSidebarOpen(false)}
        ></div>
      </div>

      {/* Desktop Sidebar */}
      <div className="hidden md:flex md:w-64 md:flex-shrink-0">
        <Sidebar />
      </div>

      {/* Main Content */}
      <main className="flex-1 flex flex-col p-4 md:p-6 lg:p-8 overflow-hidden">
        <div className="flex items-center mb-4 md:hidden">
          <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-md hover:bg-gray-200 dark:hover:bg-white/10">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <h2 className="text-lg font-semibold ml-4">{activeTab}</h2>
        </div>
        <div className="flex-1 overflow-auto">
           <Suspense fallback={
            <div className="flex items-center justify-center h-full">
              <Spinner size="lg" />
            </div>
          }>
            {renderContent()}
          </Suspense>
        </div>
      </main>
    </div>
  );
};

export default App;
