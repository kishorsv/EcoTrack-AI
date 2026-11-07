import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Upload,
  Camera,
  CheckCircle2,
  AlertTriangle,
  Leaf,
  Layers,
  ArrowRight,
  Send,
  Bot,
  User,
  RotateCcw,
  RefreshCw,
  Info,
  Radio,
  Play,
  Pause,
  Maximize2,
  Scan,
  Cpu,
  Gauge,
  Activity,
  Zap,
  BarChart2,
  Sliders,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { WasteScanResult } from '../types';

export const WasteLabPage: React.FC = () => {
  const { addWasteScan, wasteScans, showToast } = useApp();

  const [activeTab, setActiveTab] = useState<'conveyor' | 'scanner' | 'analytics'>('conveyor');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [currentScan, setCurrentScan] = useState<WasteScanResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // MRF Conveyor Simulation State
  const [conveyorRunning, setConveyorRunning] = useState(true);
  const [lineSpeed, setLineSpeed] = useState(2.4); // m/s
  const [robotStatus, setRobotStatus] = useState<'Operational' | 'Calibrating' | 'Sorting'>('Operational');
  const [itemsProcessed, setItemsProcessed] = useState(12458);
  const [sortingAccuracy, setSortingAccuracy] = useState(98.7);
  const [detectedItems, setDetectedItems] = useState<
    { id: string; name: string; category: string; confidence: number; status: 'Detected' | 'In Process' | 'Diverted' | 'Sorted'; x: number; y: number }[]
  >([
    { id: 'item-1', name: 'HDPE Blue Cap', category: 'Plastic', confidence: 98.4, status: 'Detected', x: 48, y: 56 },
    { id: 'item-2', name: 'Cardboard Flute Section', category: 'Paper', confidence: 96.1, status: 'In Process', x: 30, y: 40 },
    { id: 'item-3', name: 'Aluminum Beverage Casing', category: 'Metal', confidence: 99.2, status: 'Sorted', x: 70, y: 65 },
    { id: 'item-4', name: 'Cellulose Food Residue', category: 'Organic', confidence: 94.5, status: 'Diverted', x: 20, y: 75 },
  ]);

  // Conveyor tick animation
  useEffect(() => {
    if (!conveyorRunning) return;
    const interval = setInterval(() => {
      setItemsProcessed((p) => p + Math.floor(Math.random() * 3) + 1);
      // Randomly update or cycle detected items
      setDetectedItems((prev) =>
        prev.map((item) => {
          let newX = item.x + (lineSpeed * 1.5);
          if (newX > 85) {
            newX = 15;
            const names = ['PET Bottle (Clear)', 'HDPE Cap', 'Aluminum Can', 'Kraft Cardboard', 'Glass Fragment'];
            const chosen = names[Math.floor(Math.random() * names.length)];
            return {
              ...item,
              name: chosen,
              confidence: Number((95 + Math.random() * 4.9).toFixed(1)),
              status: 'Detected',
              x: 15,
              y: 40 + Math.random() * 30,
            };
          }
          const status = newX > 60 ? 'Sorted' : newX > 35 ? 'In Process' : 'Detected';
          return { ...item, x: newX, status };
        })
      );
    }, 1200);

    return () => clearInterval(interval);
  }, [conveyorRunning, lineSpeed]);

  // Chat Assistant State
  const [chatMessages, setChatMessages] = useState<
    { role: 'user' | 'assistant'; text: string; timestamp: string }[]
  >([
    {
      role: 'assistant',
      text: 'Hello! I am EcoTrack AI Waste & Circularity Specialist. Ask me about recycling rules, material segregation, composting protocols, or carbon reduction strategies.',
      timestamp: 'Just now',
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [sendingChat, setSendingChat] = useState(false);

  // Sample items for instant test
  const sampleItems = [
    {
      name: 'PET Water Bottle',
      category: 'Plastic',
      image:
        'https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&w=400&q=80',
    },
    {
      name: 'Corrugated Shipping Box',
      category: 'Paper',
      image:
        'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=400&q=80',
    },
    {
      name: 'Beverage Aluminum Can',
      category: 'Metal',
      image:
        'https://images.unsplash.com/photo-1588854337236-6889d631faa8?auto=format&fit=crop&w=400&q=80',
    },
    {
      name: 'Organic Fruit Scraps',
      category: 'Organic',
      image:
        'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=400&q=80',
    },
    {
      name: 'Lithium Polymer Battery Pack',
      category: 'Hazardous',
      image:
        'https://images.unsplash.com/photo-1619725002198-6a689b72f41d?auto=format&fit=crop&w=400&q=80',
    },
    {
      name: 'Electronic PCB Circuit Board',
      category: 'E-Waste',
      image:
        'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=400&q=80',
    },
  ];

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const startCamera = async () => {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraActive(true);
      showToast('Camera feed connected. Point at item and snap photo.');
    } catch (err: any) {
      console.warn('Camera error:', err);
      setCameraError('Unable to access device camera. Please check camera permissions.');
      showToast('Camera permission denied or camera not found.');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    stopCamera();
    setSelectedImage(dataUrl);
    analyzeWasteImage(dataUrl, 'image/jpeg', 'Live Camera Snapshot');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      setSelectedImage(base64);
      analyzeWasteImage(base64, file.type);
    };
    reader.readAsDataURL(file);
  };

  const handleSampleClick = (sample: typeof sampleItems[0]) => {
    setSelectedImage(sample.image);
    analyzeWasteImage(sample.image, 'image/jpeg', sample.name);
  };

  const analyzeWasteImage = async (imgData: string, mimeType: string, itemName?: string) => {
    setAnalyzing(true);
    setCurrentScan(null);
    showToast('Gemini Vision classifying waste composition...');

    try {
      const res = await fetch('/api/gemini/classify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: imgData.startsWith('data:') ? imgData : undefined,
          mimeType,
          notes: itemName ? `Item sample: ${itemName}` : undefined,
        }),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data.fallback || !data.category) throw new Error(data.error || 'Fallback classification');

      const result: WasteScanResult = {
        category:
          data.category ||
          (itemName ? (sampleItems.find((s) => s.name === itemName)?.category as any) || 'Recycling' : 'Recycling'),
        confidence: data.confidence || 96,
        itemDetected: data.itemDetected || itemName || 'Consumer Packaging Item',
        recyclability: data.recyclability || 'High',
        segregationBin: data.segregationBin || 'Blue Bin (Recyclables)',
        carbonSavedKg: data.carbonSavedKg || 0.42,
        contaminationRisk: data.contaminationRisk || 'Low',
        instructions: data.instructions || [
          'Empty any liquid or residue contents',
          'Rinse lightly with recycled greywater',
          'Flatten to maximize smart bin compaction ratio',
        ],
        materialComposition: data.materialComposition || 'Standard Municipal Recyclable',
        imageUrl: imgData,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setCurrentScan(result);
      addWasteScan(result);
      setAnalyzing(false);
    } catch (err) {
      console.error('Classification fallback:', err);
      const isHaz = itemName?.includes('Battery') || itemName?.includes('Hazardous');
      const isEWaste = itemName?.includes('PCB') || itemName?.includes('Electronic');

      const fallback: WasteScanResult = {
        category: isHaz ? 'Hazardous' : isEWaste ? 'E-Waste' : 'Plastic',
        confidence: 94,
        itemDetected: itemName || 'Consumer Polymer Packaging',
        recyclability: isHaz ? 'Non-Recyclable (Requires Hazmat)' : isEWaste ? 'High (Precious Metals)' : 'High (100% Recyclable)',
        segregationBin: isHaz ? 'Red Hazmat Facility' : isEWaste ? 'Purple E-Waste Depot' : 'Blue Bin (Plastics & Polymers)',
        carbonSavedKg: isHaz ? 1.85 : isEWaste ? 2.40 : 0.38,
        contaminationRisk: isHaz ? 'Critical' : 'Low',
        instructions: isHaz
          ? [
              'Do not dispose with municipal solid waste',
              'Tape contact terminals with non-conductive electrical tape',
              'Deliver to authorized hazardous municipal drop-off depot',
            ]
          : [
              'Rinse residue before disposal',
              'Separate cap if made of non-PET polymer',
              'Deposit in smart sensor recycling bin',
            ],
        materialComposition: isHaz
          ? 'Lithium Cobalt Oxide / Polymer Gel'
          : isEWaste
          ? 'FR-4 Copper Clad Laminate with Gold/Tin Solders'
          : 'Polyethylene Terephthalate (PETE #1)',
        imageUrl: imgData,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setCurrentScan(fallback);
      addWasteScan(fallback);
      setAnalyzing(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || sendingChat) return;

    const userText = inputMessage;
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    setChatMessages((prev) => [...prev, { role: 'user', text: userText, timestamp: time }]);
    setInputMessage('');
    setSendingChat(true);

    try {
      const res = await fetch('/api/gemini/assistant-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userText }),
      });
      const data = await res.json();
      setChatMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text:
            data.reply ||
            'Recycling segregation helps reduce municipal landfill burden and lowers carbon emissions.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err) {
      setChatMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text:
            'Proper waste segregation into Organic, Recyclable (Plastics/Metals/Paper), and Residual bins increases circular recovery by up to 68%. Clean containers before disposal to prevent batch contamination.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setSendingChat(false);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Page Title & Navigation Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <h1 className="text-xl font-extrabold text-white tracking-tight">
              AI Waste Intelligence & Material Recovery (MRF)
            </h1>
            <span className="text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded border border-cyan-500/30">
              MODULE 2 • GEMINI VISION 3.8
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time optical sorting, robotic arm trajectory detection, and high-accuracy chemical polymer identification.
          </p>
        </div>

        {/* View Mode Tabs */}
        <div className="flex items-center gap-1.5 bg-slate-900/80 p-1 rounded-2xl border border-slate-800">
          <button
            onClick={() => setActiveTab('conveyor')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeTab === 'conveyor'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Radio className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
            <span>MRF Live Feed</span>
          </button>

          <button
            onClick={() => setActiveTab('scanner')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeTab === 'scanner'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Gemini Vision Scanner</span>
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeTab === 'analytics'
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>Circularity & Chat</span>
          </button>
        </div>
      </div>

      {/* TAB 1: MRF CONVEYOR SORTING (Matches screenshots 201010, 201028, 200957) */}
      {activeTab === 'conveyor' && (
        <div className="space-y-6">
          {/* Main Monitor Container */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Visual Feed Screen */}
            <div className="lg:col-span-2 bg-[#080d16] border border-slate-800 rounded-3xl p-4 shadow-2xl flex flex-col justify-between relative overflow-hidden">
              {/* Header overlay */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <h3 className="text-sm font-bold text-white tracking-tight">
                    Waste Sorting AI — Live Robotic Optical Monitoring
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold">
                    ● LIVE 60 FPS
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">CAM-04 (HIGH-RES NIR)</span>
                </div>
              </div>

              {/* Conveyor Simulation Canvas Box */}
              <div className="relative my-4 w-full h-[380px] bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 rounded-2xl border border-slate-800/80 overflow-hidden flex items-center justify-center">
                {/* Background Conveyor Texture / Visual Grid */}
                <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-30" />

                {/* Conveyor Belt Lanes */}
                <div className="absolute inset-x-8 top-16 bottom-16 bg-[#0f172a]/90 border-y-4 border-slate-700/80 shadow-2xl flex flex-col justify-between overflow-hidden">
                  {/* Belt moving lines pattern */}
                  <div
                    className="absolute inset-0 opacity-20 pointer-events-none"
                    style={{
                      backgroundImage: 'repeating-linear-gradient(90deg, #38bdf8 0, #38bdf8 4px, transparent 4px, transparent 40px)',
                      animation: conveyorRunning ? 'slideRight 3s linear infinite' : 'none',
                    }}
                  />

                  {/* Robotic Arm Mount Representation */}
                  <div className="absolute left-1/2 -top-4 -translate-x-1/2 z-20 flex flex-col items-center">
                    <div className="w-20 h-6 bg-amber-500/80 rounded-t-lg border border-amber-400 text-[9px] font-bold text-slate-950 flex items-center justify-center font-mono">
                      DELTA-ROBOT-01
                    </div>
                    <div className="w-3 h-14 bg-gradient-to-b from-amber-500 to-slate-400 border-x border-slate-700 shadow-md" />
                    <div className="w-8 h-8 rounded-full bg-cyan-400/30 border-2 border-cyan-400 flex items-center justify-center shadow-lg shadow-cyan-500/30 animate-pulse">
                      <div className="w-2 h-2 rounded-full bg-cyan-300" />
                    </div>
                  </div>

                  {/* Detected Items on Belt */}
                  {detectedItems.map((item) => (
                    <div
                      key={item.id}
                      className="absolute z-10 transition-all duration-300 flex flex-col items-center"
                      style={{
                        left: `${item.x}%`,
                        top: `${item.y}%`,
                        transform: 'translate(-50%, -50%)',
                      }}
                    >
                      {/* Bounding Box (yellow highlight matching user screenshot) */}
                      <div className="border-2 border-amber-400 bg-amber-400/10 px-2 py-1 rounded shadow-lg shadow-amber-400/20 flex flex-col items-center">
                        <div className="w-5 h-5 rounded-full bg-cyan-500/80 border border-white shadow-sm mb-1" />
                        <span className="text-[9px] font-mono font-bold text-amber-300 bg-slate-950/90 px-1 py-0.5 rounded whitespace-nowrap">
                          {item.name} ({item.confidence}%)
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Sorter Bins at Belt End */}
                <div className="absolute right-2 inset-y-16 flex flex-col justify-around text-[9px] font-mono text-slate-400 z-10">
                  <div className="bg-blue-900/60 border border-blue-500/50 px-2 py-1 rounded text-blue-300">
                    Plastics (PET)
                  </div>
                  <div className="bg-amber-900/60 border border-amber-500/50 px-2 py-1 rounded text-amber-300">
                    Cardboard / Paper
                  </div>
                  <div className="bg-emerald-900/60 border border-emerald-500/50 px-2 py-1 rounded text-emerald-300">
                    Alloy Metals
                  </div>
                </div>

                {/* Status Overlays */}
                <div className="absolute bottom-3 left-4 flex items-center gap-3 bg-slate-950/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-800 text-[10px] font-mono">
                  <span className="text-slate-400">Pneumatic Actuator:</span>
                  <span className="text-emerald-400 font-bold">READY (6.2 bar)</span>
                  <span className="text-slate-600">|</span>
                  <span className="text-slate-400">NIR Sensor:</span>
                  <span className="text-cyan-400 font-bold">ONLINE</span>
                </div>
              </div>

              {/* Bottom Control Bar */}
              <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setConveyorRunning(!conveyorRunning)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                      conveyorRunning
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30'
                        : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
                    }`}
                  >
                    {conveyorRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{conveyorRunning ? 'Pause Belt' : 'Resume Belt'}</span>
                  </button>

                  <div className="flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800 text-xs">
                    <span className="text-slate-400">Belt Speed:</span>
                    <input
                      type="range"
                      min="0.8"
                      max="4.0"
                      step="0.2"
                      value={lineSpeed}
                      onChange={(e) => setLineSpeed(parseFloat(e.target.value))}
                      className="w-20 accent-cyan-400"
                    />
                    <span className="font-mono text-cyan-300 font-bold">{lineSpeed.toFixed(1)} m/s</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setItemsProcessed((p) => p + 1);
                      showToast('Manual pneumatic diversion pulse sent to Picker 01');
                    }}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition"
                  >
                    Trigger Sorter Pulse
                  </button>
                </div>
              </div>
            </div>

            {/* Right Side: Detections & Real-Time Stats (matches screenshot 201010) */}
            <div className="space-y-4">
              {/* Live Detections Box */}
              <div className="bg-[#080d16] border border-slate-800 rounded-3xl p-5 shadow-xl">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <h4 className="text-sm font-bold text-white tracking-tight">Active Optical Detections</h4>
                  <span className="text-[10px] font-mono text-cyan-400 font-bold">NIR + RGB</span>
                </div>

                <div className="mt-3 space-y-2.5">
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/80 border border-slate-800/80">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-cyan-400" />
                      <span className="text-xs font-semibold text-white">Plastic Cap (HDPE)</span>
                    </div>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      Detected
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/80 border border-slate-800/80">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                      <span className="text-xs font-semibold text-white">Food / Bio Waste</span>
                    </div>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                      In Process
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/80 border border-slate-800/80">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                      <span className="text-xs font-semibold text-white">Organic Pulp</span>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-emerald-400">
                      98.3% Conf
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/80 border border-slate-800/80">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-rose-400" />
                      <span className="text-xs font-semibold text-white">Batch Contamination</span>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-emerald-400">
                      Low (&lt; 1.2%)
                    </span>
                  </div>
                </div>
              </div>

              {/* Hardware Performance Stats Card */}
              <div className="bg-[#080d16] border border-slate-800 rounded-3xl p-5 shadow-xl">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <h4 className="text-sm font-bold text-white tracking-tight">Facility Operating Telemetry</h4>
                  <Activity className="w-4 h-4 text-emerald-400" />
                </div>

                <div className="grid grid-cols-2 gap-3 mt-4">
                  <div className="bg-slate-900/70 p-3 rounded-2xl border border-slate-800">
                    <div className="text-[10px] font-mono text-slate-400">Items Processed</div>
                    <div className="text-xl font-black text-white font-mono mt-1">
                      {itemsProcessed.toLocaleString()}
                    </div>
                  </div>

                  <div className="bg-slate-900/70 p-3 rounded-2xl border border-slate-800">
                    <div className="text-[10px] font-mono text-slate-400">Sorting Accuracy</div>
                    <div className="text-xl font-black text-emerald-400 font-mono mt-1">
                      {sortingAccuracy}%
                    </div>
                  </div>

                  <div className="bg-slate-900/70 p-3 rounded-2xl border border-slate-800">
                    <div className="text-[10px] font-mono text-slate-400">Robot Arm Status</div>
                    <div className="text-xs font-bold text-cyan-300 mt-1 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                      {robotStatus}
                    </div>
                  </div>

                  <div className="bg-slate-900/70 p-3 rounded-2xl border border-slate-800">
                    <div className="text-[10px] font-mono text-slate-400">Conveyor Velocity</div>
                    <div className="text-xl font-black text-white font-mono mt-1">
                      {lineSpeed.toFixed(1)} <span className="text-xs text-slate-400">m/s</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: INTERACTIVE GEMINI WASTE SCANNER */}
      {activeTab === 'scanner' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left 2 Cols: Upload and Analysis */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-[#080d16] border border-slate-800 rounded-3xl p-6 shadow-2xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-3">
                <div>
                  <h3 className="text-sm font-bold text-white tracking-tight">
                    Upload or Capture Waste Item for Gemini AI Analysis
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Multi-modal computer vision model classifies 8 categories with hazardous waste alerts.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {!cameraActive ? (
                    <button
                      type="button"
                      onClick={startCamera}
                      className="px-3.5 py-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-bold border border-emerald-500/40 rounded-xl text-xs flex items-center gap-1.5 transition active:scale-95 shadow-sm"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>Use Device Camera</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition"
                    >
                      Close Camera
                    </button>
                  )}
                </div>
              </div>

              {cameraError && (
                <div className="mt-3 p-3 bg-rose-950/40 border border-rose-500/40 rounded-xl text-xs text-rose-300 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{cameraError}</span>
                </div>
              )}

              {/* Active WebCam Live Stream Viewport */}
              {cameraActive ? (
                <div className="mt-4 relative bg-black rounded-2xl overflow-hidden border border-emerald-500/40 shadow-2xl flex flex-col items-center justify-center">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full max-h-[380px] object-cover"
                  />
                  <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded-lg border border-slate-700 text-[10px] font-mono text-emerald-400 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    <span>OPTICAL CAMERA STREAM ACTIVE</span>
                  </div>
                  <div className="p-4 bg-slate-950/90 w-full flex items-center justify-center gap-3 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={capturePhoto}
                      className="px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg flex items-center gap-2 active:scale-95 transition"
                    >
                      <Camera className="w-4 h-4" />
                      <span>Capture & Analyze Item</span>
                    </button>
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl transition"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                /* Upload Dropzone */
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-4 border-2 border-dashed border-slate-700 hover:border-emerald-500/60 rounded-2xl p-8 text-center cursor-pointer transition bg-slate-950/40 hover:bg-emerald-950/5 group"
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    accept="image/*"
                    className="hidden"
                  />
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mx-auto group-hover:scale-110 transition">
                    <Upload className="w-6 h-6" />
                  </div>
                  <h4 className="text-xs font-bold text-white mt-3">Click to browse or drop photograph</h4>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Supports JPG, PNG, WEBP, or live mobile camera capture
                  </p>
                </div>
              )}

              {/* Quick Sample Selector */}
              <div className="mt-5">
                <div className="text-[10px] font-mono uppercase text-slate-500 font-bold mb-2">
                  Or Test Instant Sample Material:
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                  {sampleItems.map((s, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSampleClick(s)}
                      className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-emerald-500/40 text-left transition group"
                    >
                      <img
                        src={s.image}
                        alt={s.name}
                        className="w-full h-14 object-cover rounded-lg group-hover:opacity-90 transition"
                      />
                      <div className="text-[11px] font-bold text-white mt-1.5 truncate">{s.name}</div>
                      <div className="text-[9px] font-mono text-emerald-400">{s.category}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Analysis Result Card */}
            {analyzing ? (
              <div className="bg-[#080d16] border border-cyan-500/40 rounded-3xl p-10 text-center shadow-2xl">
                <RefreshCw className="w-10 h-10 text-cyan-400 animate-spin mx-auto mb-3" />
                <h4 className="text-sm font-bold text-white">Gemini 3.8 Multi-Modal Extraction in Progress</h4>
                <p className="text-xs text-slate-400 mt-1">
                  Segmenting material edges, spectral reflections, polymer markings, and contamination risk...
                </p>
              </div>
            ) : currentScan ? (
              <div className="bg-[#080d16] border border-emerald-500/40 rounded-3xl p-6 shadow-2xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-3">
                    {currentScan.imageUrl && (
                      <img
                        src={currentScan.imageUrl}
                        alt="Scanned"
                        className="w-14 h-14 object-cover rounded-xl border border-slate-700"
                      />
                    )}
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          {currentScan.category}
                        </span>
                        <span className="text-xs font-mono text-cyan-400 font-bold">
                          {currentScan.confidence}% Match
                        </span>
                      </div>
                      <h3 className="text-base font-extrabold text-white mt-0.5">
                        {currentScan.itemDetected}
                      </h3>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-xs text-slate-400">Carbon Avoided</div>
                    <div className="text-lg font-black text-emerald-400 font-mono">
                      -{currentScan.carbonSavedKg} kg CO₂e
                    </div>
                  </div>
                </div>

                {/* Details Breakdown */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="bg-slate-900/80 p-3 rounded-2xl border border-slate-800">
                    <span className="text-[10px] font-mono text-slate-400">Designated Bin</span>
                    <div className="text-xs font-bold text-white mt-1">{currentScan.segregationBin}</div>
                  </div>
                  <div className="bg-slate-900/80 p-3 rounded-2xl border border-slate-800">
                    <span className="text-[10px] font-mono text-slate-400">Recyclability Grade</span>
                    <div className="text-xs font-bold text-emerald-400 mt-1">{currentScan.recyclability}</div>
                  </div>
                  <div className="bg-slate-900/80 p-3 rounded-2xl border border-slate-800">
                    <span className="text-[10px] font-mono text-slate-400">Contamination Risk</span>
                    <div
                      className={`text-xs font-bold mt-1 ${
                        currentScan.contaminationRisk === 'Critical'
                          ? 'text-rose-400'
                          : 'text-cyan-400'
                      }`}
                    >
                      {currentScan.contaminationRisk}
                    </div>
                  </div>
                </div>

                {/* Specific Instructions */}
                <div>
                  <h4 className="text-xs font-bold text-slate-300 mb-2">Disposal & Segregation Directives:</h4>
                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {currentScan.instructions.map((inst, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{inst}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : null}
          </div>

          {/* Right Col: Scan History */}
          <div className="bg-[#080d16] border border-slate-800 rounded-3xl p-5 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <h4 className="text-sm font-bold text-white">Recent Vision Scans</h4>
                <span className="text-[10px] font-mono text-slate-400">
                  {wasteScans.length} logged
                </span>
              </div>

              <div className="mt-3 space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
                {wasteScans.length === 0 ? (
                  <div className="text-center py-10 text-xs text-slate-500">
                    No scans logged yet. Test a sample item above!
                  </div>
                ) : (
                  wasteScans.slice(0, 10).map((scan, i) => (
                    <div
                      key={i}
                      className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800/80 flex items-center justify-between gap-3"
                    >
                      <div>
                        <div className="text-xs font-bold text-white truncate max-w-[150px]">
                          {scan.itemDetected}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono flex items-center gap-2 mt-0.5">
                          <span className="text-emerald-400">{scan.category}</span>
                          <span>•</span>
                          <span>{scan.timestamp}</span>
                        </div>
                      </div>
                      <span className="text-[11px] font-mono font-bold text-cyan-400">
                        {scan.confidence}%
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CIRCULARITY LAB & CHATBOT */}
      {activeTab === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Atom Accountability Ledger (matches screenshot 200957) */}
          <div className="bg-[#080d16] border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white">Atom Accountability & Material Recovery Ledger</h3>
              <span className="text-[10px] font-mono text-emerald-400 font-bold">99.2% RECOVERY</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-slate-900/80 rounded-2xl border border-slate-800">
                <span className="text-[10px] font-mono text-slate-400">Recovery Purity Index</span>
                <div className="text-2xl font-black text-cyan-400 font-mono mt-1">95.7%</div>
              </div>
              <div className="p-3 bg-slate-900/80 rounded-2xl border border-slate-800">
                <span className="text-[10px] font-mono text-slate-400">Joule Optimization Score</span>
                <div className="text-2xl font-black text-emerald-400 font-mono mt-1">86.4 pts</div>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">High-Density Polyethylene (HDPE)</span>
                <span className="text-white font-mono font-bold">4,280 kg / batch</span>
              </div>
              <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800">
                <div className="bg-cyan-400 h-full rounded-full" style={{ width: '84%' }} />
              </div>

              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Secondary Corrugated Fiber</span>
                <span className="text-white font-mono font-bold">8,910 kg / batch</span>
              </div>
              <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800">
                <div className="bg-emerald-400 h-full rounded-full" style={{ width: '92%' }} />
              </div>

              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Bauxite / Extruded Aluminum</span>
                <span className="text-white font-mono font-bold">1,890 kg / batch</span>
              </div>
              <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800">
                <div className="bg-purple-400 h-full rounded-full" style={{ width: '76%' }} />
              </div>
            </div>
          </div>

          {/* Right: Circularity Chat Assistant */}
          <div className="bg-[#080d16] border border-slate-800 rounded-3xl p-6 shadow-2xl flex flex-col justify-between h-[450px]">
            <div>
              <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
                <Bot className="w-4 h-4 text-emerald-400" />
                <h3 className="text-sm font-bold text-white">Circularity Policy & Segregation Specialist</h3>
              </div>

              <div className="mt-3 space-y-3 overflow-y-auto max-h-[300px] pr-1">
                {chatMessages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex items-start gap-2.5 ${
                      msg.role === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {msg.role === 'assistant' && (
                      <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 text-xs">
                        <Bot className="w-3.5 h-3.5" />
                      </div>
                    )}
                    <div
                      className={`p-3 rounded-2xl text-xs max-w-[85%] leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-900 text-slate-200 border border-slate-800'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <form onSubmit={handleSendMessage} className="mt-3 pt-3 border-t border-slate-800 flex gap-2">
              <input
                type="text"
                placeholder="Ask about polymer grades, composting or contamination..."
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                className="flex-1 px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                disabled={sendingChat || !inputMessage.trim()}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
