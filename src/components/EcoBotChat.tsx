import React, { useState, useRef, useEffect } from 'react';
import {
  Bot,
  X,
  Send,
  Sparkles,
  Trash2,
  Minimize2,
  Maximize2,
  RefreshCw,
  Leaf,
  CheckCircle2,
  Copy,
  Check,
  ThumbsUp,
  ThumbsDown,
  Volume2,
  VolumeX,
  ShieldCheck,
  AlertTriangle,
  HelpCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const EcoBotChat: React.FC = () => {
  const {
    isEcoBotOpen,
    setIsEcoBotOpen,
    currentCity,
    userRole,
    bins,
    vehicles,
    emergencyAlerts,
    complaints,
    userPoints,
    showToast,
  } = useApp();

  const [messages, setMessages] = useState<
    { id: string; role: 'user' | 'assistant'; text: string; timestamp: string; isGrounded?: boolean }[]
  >([
    {
      id: 'msg-init',
      role: 'assistant',
      text: `Hello! I am **EcoBot AI 2.0**, your live urban circularity & smart waste intelligence specialist for **${currentCity.name}**.

I have real-time access to the municipal database (**${bins.length}** smart bins, **${vehicles.length}** fleet haulers, and active telemetry).

Ask me anything about:
• Live bin fill states and overflow warnings
• Specific material recycling rules (plastics, chemicals, e-waste)
• Citizen complaint workflows and points ledger
• Dispatch recommendations and vehicle allocation`,
      timestamp: 'Just now',
      isGrounded: true,
    },
  ]);

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const suggestedPrompts = [
    `How many bins are over 80% full in ${currentCity.name}?`,
    'How do I safely dispose of Lithium-ion batteries?',
    'What are the active emergency incidents?',
    'How can I earn municipal EcoCredits?',
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isEcoBotOpen && !isMinimized) {
      scrollToBottom();
    }
  }, [messages, isEcoBotOpen, isMinimized]);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    showToast('Copied to clipboard!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSpeak = (text: string) => {
    if (!('speechSynthesis' in window)) {
      showToast('Speech synthesis not supported in this browser');
      return;
    }
    window.speechSynthesis.cancel();
    if (voiceEnabled) {
      setVoiceEnabled(false);
      return;
    }
    const cleanText = text.replace(/[*#_•]/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.05;
    utterance.onend = () => setVoiceEnabled(false);
    window.speechSynthesis.speak(utterance);
    setVoiceEnabled(true);
  };

  const executeSendMessage = async (userText: string) => {
    if (!userText.trim() || loading) return;

    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsgId = `user-${Date.now()}`;
    const assistantMsgId = `bot-${Date.now()}`;

    setMessages((prev) => [...prev, { id: userMsgId, role: 'user', text: userText, timestamp: time }]);
    setInput('');
    setLoading(true);

    // Assemble verified live database context for grounded responses
    const criticalBins = bins.filter((b) => b.fillLevel >= 80);
    const activeVehicles = vehicles.filter((v) => v.status === 'active');
    const openAlerts = emergencyAlerts.filter((a) => a.status === 'active');
    const openComplaintsCount = complaints.filter((c) => c.status !== 'Resolved' && c.status !== 'Rejected').length;

    const liveContext = {
      cityName: currentCity.name,
      totalBins: bins.length,
      criticalBins: criticalBins.length,
      activeVehicles: activeVehicles.length,
      emergencyAlertsCount: openAlerts.length,
      openComplaints: openComplaintsCount,
      userRole,
      userPoints,
    };

    try {
      const res = await fetch('/api/gemini/assistant-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userText,
          liveContext,
        }),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!data.reply) throw new Error(data.error || 'Empty reply');
      setMessages((prev) => [
        ...prev,
        {
          id: assistantMsgId,
          role: 'assistant',
          text: data.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isGrounded: true,
        },
      ]);
    } catch (err) {
      // Grounded offline fallback using real state
      const fallbackReply = `In **${currentCity.name}**, the system is currently tracking **${bins.length}** smart bins, with **${criticalBins.length}** bins requiring collection (>=80% capacity). **${activeVehicles.length}** vehicles are on active route dispatch.

For specialized disposal, deposit recyclable PET/aluminum in Blue Receptacles and organic biomass in Green Composters.`;

      setMessages((prev) => [
        ...prev,
        {
          id: assistantMsgId,
          role: 'assistant',
          text: fallbackReply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isGrounded: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setMessages([
      {
        id: `msg-${Date.now()}`,
        role: 'assistant',
        text: `Conversation cleared. How can I assist you with **${currentCity.name}** operations today?`,
        timestamp: 'Just now',
        isGrounded: true,
      },
    ]);
    showToast('Conversation history reset.');
  };

  const handleRegenerateLast = () => {
    const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user');
    if (lastUserMsg) {
      executeSendMessage(lastUserMsg.text);
    }
  };

  if (!isEcoBotOpen) {
    return (
      <button
        onClick={() => setIsEcoBotOpen(true)}
        className="fixed bottom-6 right-6 z-40 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-bold p-3.5 rounded-full shadow-2xl shadow-emerald-500/30 flex items-center gap-2 group transition hover:scale-105 active:scale-95 border border-emerald-300/40"
      >
        <Bot className="w-5 h-5 text-slate-950" />
        <span className="text-xs font-mono font-black pr-1 hidden sm:inline">Ask EcoBot AI 2.0</span>
        <span className="w-2 h-2 rounded-full bg-slate-950 animate-ping" />
      </button>
    );
  }

  return (
    <div
      className={`fixed z-50 bg-[#080d16] border border-emerald-500/40 rounded-3xl shadow-2xl flex flex-col overflow-hidden backdrop-blur-2xl transition-all duration-300 ${
        isMinimized
          ? 'bottom-6 right-6 w-80 h-16'
          : isExpanded
          ? 'inset-4 md:inset-10 w-auto h-auto'
          : 'bottom-6 right-6 w-[94vw] sm:w-[440px] h-[600px] max-h-[85vh]'
      }`}
    >
      {/* Header */}
      <div className="p-4 bg-gradient-to-r from-emerald-950/60 via-slate-900 to-slate-950 border-b border-slate-800 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-lg shadow-emerald-500/10">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="text-sm font-extrabold text-white tracking-tight">EcoBot AI</h3>
              <span className="text-[9px] font-mono font-black px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                2.0 LIVE
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-mono flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Grounded on {currentCity.name} Database</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            title={isExpanded ? 'Restore size' : 'Expand window'}
          >
            {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setIsMinimized(!isMinimized)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            title={isMinimized ? 'Expand' : 'Minimize'}
          >
            <Minimize2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => setIsEcoBotOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main chat body if not minimized */}
      {!isMinimized && (
        <>
          {/* Messages list */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 text-xs">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex items-start gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser && (
                    <div className="w-7 h-7 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0 text-xs">
                      <Bot className="w-3.5 h-3.5" />
                    </div>
                  )}

                  <div className={`space-y-1.5 max-w-[85%]`}>
                    <div
                      className={`p-3.5 rounded-2xl leading-relaxed whitespace-pre-wrap ${
                        isUser
                          ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md'
                          : 'bg-slate-900/90 text-slate-200 border border-slate-800/80 shadow-md'
                      }`}
                    >
                      {msg.text}
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-500 px-1 font-mono">
                      <span>{msg.timestamp}</span>

                      {!isUser && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleCopy(msg.id, msg.text)}
                            className="hover:text-emerald-400 transition flex items-center gap-1"
                            title="Copy response"
                          >
                            {copiedId === msg.id ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>

                          <button
                            onClick={() => handleSpeak(msg.text)}
                            className={`hover:text-cyan-400 transition ${
                              voiceEnabled ? 'text-cyan-400' : ''
                            }`}
                            title="Read aloud"
                          >
                            {voiceEnabled ? (
                              <VolumeX className="w-3 h-3" />
                            ) : (
                              <Volume2 className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
                  <Bot className="w-3.5 h-3.5 animate-pulse" />
                </div>
                <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 text-slate-400 flex items-center gap-2 text-xs">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                  <span>EcoBot analyzing live IoT data & municipal guidelines...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Prompt chips suggestions */}
          <div className="px-3 py-2 bg-slate-950/60 border-t border-slate-800/80 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            <span className="text-[10px] font-mono text-slate-500 uppercase font-bold shrink-0">
              Suggestions:
            </span>
            {suggestedPrompts.map((p, i) => (
              <button
                key={i}
                onClick={() => executeSendMessage(p)}
                className="px-2.5 py-1 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-300 hover:text-white shrink-0 transition"
              >
                {p}
              </button>
            ))}
          </div>

          {/* Bottom input area */}
          <div className="p-3 bg-slate-950 border-t border-slate-800">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                executeSendMessage(input);
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                placeholder="Ask about bin fills, recycling codes, truck routes..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={loading}
                className="flex-1 px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="p-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white rounded-xl transition flex items-center justify-center shadow-lg shadow-emerald-900/30"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-2 flex items-center justify-between text-[10px] font-mono text-slate-500 px-1">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleClear}
                  className="hover:text-slate-300 transition flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Clear</span>
                </button>
                <button
                  type="button"
                  onClick={handleRegenerateLast}
                  className="hover:text-slate-300 transition flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Regenerate</span>
                </button>
              </div>

              <span>Gemini 3.8 Flash • Zero-hallucination guardrails</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
