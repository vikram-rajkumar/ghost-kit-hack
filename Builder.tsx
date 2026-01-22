import React, { Component, useState, useEffect, useCallback, useRef } from 'react';
import { Upload, ArrowRight, Download, AlertCircle, RefreshCw, Cookie, User, Bot, Palette, Type } from 'lucide-react';
import { INITIAL_CONFIG, MenuRoot, SiteConfig, Product } from './types';
import { menuDB } from './services/db';
import { claudeService } from './services/claudeService';
import { generateZip } from './services/projectPackager';
import MenuRenderer from './components/MenuRenderer';
import { useNavigate } from 'react-router-dom';
import { analyzeMenuIntelligence, generateBrandIntelligence } from './utils/brandIntelligence';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class RendererErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(error: any): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error("Renderer Error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-red-500 p-8">
          <AlertCircle size={48} className="mb-4" />
          <h2 className="text-xl font-bold mb-2">Preview Crashed</h2>
          <p className="text-center mb-4">Configuration error occurred.</p>
          <button 
            onClick={() => this.setState({ hasError: false })}
            className="px-4 py-2 bg-red-100 rounded hover:bg-red-200 transition-colors"
          >
            Try Resetting
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const useMenuEngine = (config: SiteConfig) => {
  const [data, setData] = useState<MenuRoot | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fallbackMode, setFallbackMode] = useState(false);
  
  const prevFilterRef = useRef(JSON.stringify(config.filter));

  const loadData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setFallbackMode(false);
    try {
      const result = await menuDB.getFilteredMenu(config);
      if (result) {
        setData(result);
      } else {
        const full = await menuDB.getMenu();
        if (full) {
          setData(full);
          setFallbackMode(true);
        } else {
          setData(null);
        }
      }
    } catch (err) {
      console.error(err);
      setError("Failed to load menu data");
    } finally {
      if (!silent) setLoading(false);
    }
  }, [config]);

  useEffect(() => {
    const filterStr = JSON.stringify(config.filter);
    const filterChanged = prevFilterRef.current !== filterStr;
    
    if (!data || filterChanged) {
        prevFilterRef.current = filterStr;
        loadData(false);
    }
  }, [config.filter, loadData, data]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const menu = await menuDB.loadMenu(file);
      await loadData(true);
    } catch (err: any) {
      setError(err.message || "Upload failed");
    }
  };

  const updateProductDescription = async (productId: number, newDescription: string) => {
    console.log(`Update product ${productId}: ${newDescription}`);
  };

  return { data, loading, error, fallbackMode, handleFileUpload, updateProductDescription };
};

export default function Builder() {
  const navigate = useNavigate();
  const [config, setConfig] = useState<SiteConfig>(INITIAL_CONFIG);
  const [messages, setMessages] = useState<Array<{role: string, text: string}>>([
    { role: 'bot', text: "Upload your menu JSON to get started. I can help you customize colors, layout, fonts, and more!" }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isAiThinking, setIsAiThinking] = useState(false);
  const { data, loading, error, fallbackMode, handleFileUpload, updateProductDescription } = useMenuEngine(config);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Brand Intelligence States
  const [showBrandPanel, setShowBrandPanel] = useState(false);
  const [menuAnalysis, setMenuAnalysis] = useState<any>(null);
  const [brandIntelligence, setBrandIntelligence] = useState<any>(null);
  const [selectedPalette, setSelectedPalette] = useState(0);
  const [selectedTypography, setSelectedTypography] = useState(0);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Analyze menu when data changes
  useEffect(() => {
    if (data) {
      const analysis = analyzeMenuIntelligence(data, null);
      setMenuAnalysis(analysis);
      
      const intelligence = generateBrandIntelligence(analysis);
      setBrandIntelligence(intelligence);
    }
  }, [data]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isAiThinking) return;

    const userMsg = chatInput;
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setChatInput('');
    setIsAiThinking(true);

    try {
      const newConfig = await claudeService.interpretUserIntent(userMsg, config);
      setConfig(newConfig);
      setMessages(prev => [...prev, { role: 'bot', text: "Configuration updated based on your request." }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'bot', text: "Sorry, I had trouble with that. Could you try rephrasing?" }]);
    } finally {
      setIsAiThinking(false);
    }
  };

  const handleReset = () => {
    setConfig(INITIAL_CONFIG);
    setMessages(prev => [...prev, { role: 'bot', text: "Configuration reset to default." }]);
  };

  const handleExport = async () => {
    if (!data) return;
    try {
        await generateZip(config, data);
    } catch (e) {
        console.error("Export failed", e);
    }
  };

  const applyColorPalette = (palette: any) => {
    setConfig(prev => ({
      ...prev,
      theme: {
        ...prev.theme,
        primaryColor: palette.primary,
        backgroundColor: palette.bg,
        textColor: palette.text,
        cardBackgroundColor: palette.bg,
        navBackgroundColor: palette.bg
      }
    }));
    setMessages(prev => [...prev, { role: 'bot', text: `Applied "${palette.name}" color palette.` }]);
  };

  const applyTypography = (typography: any) => {
    setConfig(prev => ({
      ...prev,
      theme: {
        ...prev.theme,
        fontFamily: typography.heading.font,
        fontUrl: typography.heading.url
      }
    }));
    setMessages(prev => [...prev, { role: 'bot', text: `Applied "${typography.name}" typography.` }]);
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-sans">
      {/* Left Panel: Builder Controls + Chat */}
      <aside className="w-96 flex flex-col bg-white border-r border-gray-200 shadow-lg z-10 flex-shrink-0">
        <header className="p-4 border-b bg-purple-600 text-white flex justify-between items-center">
          <h1 className="text-xl font-bold flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
            <Cookie size={24} /> Ghost Kit
          </h1>
          <button onClick={() => navigate('/')} className="text-xs bg-purple-700 px-2 py-1 rounded hover:bg-purple-800">Exit</button>
        </header>

        {/* Upload Section */}
        <div className="p-4 border-b bg-gray-50">
          <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <Upload className="w-8 h-8 mb-2 text-gray-400" />
              <p className="text-sm text-gray-500 font-semibold">Click to upload Menu JSON</p>
            </div>
            <input type="file" className="hidden" accept=".json" onChange={handleFileUpload} />
          </label>
          {error && <div className="mt-2 text-xs text-red-500 font-bold flex items-center gap-1"><AlertCircle size={12}/> {error}</div>}
        </div>

        {/* Menu Analysis Card */}
        {menuAnalysis && (
          <div className="p-4 border-b bg-blue-50">
            <h3 className="text-sm font-semibold mb-2 text-gray-700">Menu Intelligence</h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-gray-600">Items:</span>
                <span className="ml-1 font-bold">{menuAnalysis.itemCount}</span>
              </div>
              <div>
                <span className="text-gray-600">Avg Price:</span>
                <span className="ml-1 font-bold">${menuAnalysis.avgPrice.toFixed(2)}</span>
              </div>
              <div className="col-span-2">
                <span className="text-gray-600">Positioning:</span>
                <span className="ml-1 font-bold text-purple-600">{menuAnalysis.pricePositioning}</span>
              </div>
            </div>
            <button
              onClick={() => setShowBrandPanel(!showBrandPanel)}
              className="mt-2 w-full text-xs bg-purple-600 text-white px-3 py-2 rounded hover:bg-purple-700 transition-colors"
            >
              {showBrandPanel ? 'Hide' : 'Show'} Brand Tools
            </button>
          </div>
        )}

        {/* Chat History */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-purple-100 text-purple-600' : 'bg-green-100 text-green-600'}`}>
                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div className={`p-3 rounded-lg text-sm max-w-[80%] ${msg.role === 'user' ? 'bg-purple-600 text-white rounded-tr-none' : 'bg-white border shadow-sm rounded-tl-none text-gray-700'}`}>
                {msg.text}
              </div>
            </div>
          ))}
          {isAiThinking && (
             <div className="flex gap-3">
                 <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center"><Bot size={16} /></div>
                 <div className="p-3 bg-white border shadow-sm rounded-lg rounded-tl-none text-gray-500 text-sm italic">
                   Thinking...
                 </div>
             </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input */}
        <div className="p-4 border-t bg-white">
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <input 
              type="text" 
              className="flex-1 border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="Ask me anything..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              disabled={isAiThinking}
            />
            <button 
              type="submit" 
              disabled={isAiThinking || !chatInput.trim()}
              className="bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ArrowRight size={16} />
            </button>
          </form>
          <div className="flex gap-2 mt-2">
            <button onClick={handleReset} className="flex-1 text-xs bg-gray-100 px-2 py-1 rounded hover:bg-gray-200"><RefreshCw size={12} className="inline mr-1" />Reset</button>
            <button onClick={handleExport} disabled={!data} className="flex-1 text-xs bg-green-600 text-white px-2 py-1 rounded hover:bg-green-700 disabled:opacity-50"><Download size={12} className="inline mr-1" />Export</button>
          </div>
        </div>
      </aside>

      {/* Center: Live Preview */}
      <main className="flex-1 flex flex-col bg-white overflow-hidden">
        <header className="h-16 border-b bg-white flex items-center justify-between px-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-700">Live Preview</h2>
          <div className="text-sm text-gray-500">
            {loading && "Loading..."}
            {fallbackMode && <span className="text-amber-600 font-medium">Showing all items (no filters matched)</span>}
          </div>
        </header>

        <div className="flex-1 overflow-auto bg-gray-100">
          <RendererErrorBoundary>
            {data ? (
              <MenuRenderer config={config} categories={data.categories} />
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-gray-400">
                <Upload size={64} className="mb-4" />
                <p className="text-lg">Upload a menu to see preview</p>
              </div>
            )}
          </RendererErrorBoundary>
        </div>
      </main>

      {/* Right Panel: Brand Intelligence Tools */}
      {showBrandPanel && brandIntelligence && (
        <aside className="w-80 bg-white border-l border-gray-200 overflow-y-auto shadow-lg">
          <div className="p-4 border-b bg-gradient-to-r from-purple-600 to-blue-600 text-white">
            <h3 className="font-bold text-lg flex items-center gap-2">
              <Palette size={20} />
              Brand Tools
            </h3>
            <p className="text-xs mt-1 opacity-90">Data-driven recommendations</p>
          </div>

          {/* Brand Names */}
          <div className="p-4 border-b">
            <h4 className="text-sm font-semibold mb-3 text-gray-700">Brand Name Suggestions</h4>
            {brandIntelligence.nameStrategies.map((strategy: any, i: number) => (
              <div key={i} className="mb-3">
                <div className="text-xs text-gray-500 mb-1">{strategy.type}</div>
                {strategy.names.map((name: string, j: number) => (
                  <div key={j} className="text-sm bg-gray-50 p-2 rounded mb-1 hover:bg-gray-100 cursor-pointer transition-colors">
                    {name}
                  </div>
                ))}
              </div>
            ))}
          </div>

          {/* Color Palettes */}
          <div className="p-4 border-b">
            <h4 className="text-sm font-semibold mb-3 text-gray-700 flex items-center gap-2">
              <Palette size={16} />
              Color Palettes
            </h4>
            {brandIntelligence.colorPalettes.map((palette: any, i: number) => (
              <div 
                key={i}
                onClick={() => { setSelectedPalette(i); applyColorPalette(palette); }}
                className={`p-3 mb-2 rounded cursor-pointer transition-all ${selectedPalette === i ? 'bg-purple-50 border-2 border-purple-500' : 'bg-gray-50 border border-gray-200 hover:bg-gray-100'}`}
              >
                <div className="text-sm font-semibold mb-2">{palette.name}</div>
                <div className="flex gap-2 mb-2">
                  <div style={{ width: '32px', height: '32px', background: palette.primary, borderRadius: '4px' }} />
                  <div style={{ width: '32px', height: '32px', background: palette.secondary, borderRadius: '4px' }} />
                  <div style={{ width: '32px', height: '32px', background: palette.accent, borderRadius: '4px' }} />
                </div>
                <div className="text-xs text-gray-600">{palette.reasoning}</div>
              </div>
            ))}
          </div>

          {/* Typography */}
          <div className="p-4 border-b">
            <h4 className="text-sm font-semibold mb-3 text-gray-700 flex items-center gap-2">
              <Type size={16} />
              Typography Pairs
            </h4>
            {brandIntelligence.typographyPairs.map((typo: any, i: number) => (
              <div 
                key={i}
                onClick={() => { setSelectedTypography(i); applyTypography(typo); }}
                className={`p-3 mb-2 rounded cursor-pointer transition-all ${selectedTypography === i ? 'bg-purple-50 border-2 border-purple-500' : 'bg-gray-50 border border-gray-200 hover:bg-gray-100'}`}
              >
                <div className="text-sm font-semibold mb-1">{typo.name}</div>
                <div className="text-xs text-gray-600 mb-1">
                  Heading: {typo.heading.font}<br />
                  Body: {typo.body.font}
                </div>
                <div className="text-xs text-gray-500 italic">{typo.personality}</div>
              </div>
            ))}
          </div>

          {/* Taglines */}
          <div className="p-4">
            <h4 className="text-sm font-semibold mb-3 text-gray-700">Tagline Options</h4>
            {brandIntelligence.taglineSuggestions.map((tag: any, i: number) => (
              <div key={i} className="p-3 mb-2 bg-gray-50 rounded">
                <div className="text-sm font-semibold mb-1">{tag.text}</div>
                <div className="text-xs text-gray-600">{tag.reasoning}</div>
              </div>
            ))}
          </div>
        </aside>
      )}
    </div>
  );
}
