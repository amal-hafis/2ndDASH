import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, Droplets, Trash2, Waves, AlertTriangle, 
  ChevronRight, Clock, Send, Target, Zap, 
  Activity, ShieldAlert, GitMerge, TrendingUp, TrendingDown,
  Timer, BrainCircuit, XCircle, Mountain, 
  Hammer, AlertOctagon, Map, Terminal, ToggleLeft, ToggleRight,
  RotateCcw, Volume2, VolumeX, ShieldCheck, History,
  CloudRain, Building, Sun, MessageSquare
} from 'lucide-react';

// Short alert beep (base64) for self-contained audio
const ALERT_AUDIO = "data:audio/wav;base64,UklGRlIAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YTEAAAAA/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A";
const API_BASE = "http://127.0.0.1:8001";

export default function App() {
  // --- STATE ---
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState('');
  const [simpleMode, setSimpleMode] = useState(false);
  const [mapHover, setMapHover] = useState(null);
  const [timeStep, setTimeStep] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const abortControllerRef = useRef(null);
  const audioRef = useRef(typeof Audio !== "undefined" ? new Audio(ALERT_AUDIO) : null);
  
  // 🔮 Advanced Simulator State
  const initialScenario = {
    rainfall: 150,
    waste: 60,
    capacity: 40,
    slope: 2.5,
    permeability: 30,
    structuralIntegrity: 70,
    chronicBlockageIndex: 80
  };
  const [scenario, setScenario] = useState(initialScenario);

  // 🧩 Decision Impact State
  const initialActions = { deployPumps: false, clearWaste: false, divertTraffic: false };
  const [actions, setActions] = useState(initialActions);

  // 📊 AI Intelligence & Memory State
  const [intelligence, setIntelligence] = useState(null);
  const [history, setHistory] = useState([]);
  const [liveWeather, setLiveWeather] = useState(null);
  const [delhiDerived, setDelhiDerived] = useState(null);
  const [delhiContext, setDelhiContext] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);

  // Initial Mock State (Upgraded)
  const initialMockState = {
    cityRiskScore: 78,
    systemMode: "CRISIS",
    timeToFailure: "35 mins",
    primaryFailure: "Geomorphological Stagnation",
    confidence: 84,
    uncertaintyReason: "Subsurface structural integrity data for Outer Ring Road is based on 6-month-old surveys.",
    trendAnalysis: "Risk is elevating non-linearly. Low permeability (30%) compounding 150mm rainfall stress.",
    reasoningTechnical: "The system is entering CRISIS mode. Geomorphological vectors are the primary failure point: low terrain slope (2.5°) combined with degraded structural integrity (70%) is causing rapid subsurface water accumulation, leading to surface stagnation in Dwarka and ITO.",
    simpleReasoning: "The city is facing a severe flooding risk. Because the ground in Dwarka is very flat and the drains have some damage, the heavy rain isn't draining away. Water is pooling up quickly, which will soon flood the roads.",
    failureChain: [
      "Low terrain slope",
      "Surface water stagnation",
      "Drain capacity exceeded",
      "Subsurface leakage",
      "Road subsidence"
    ],
    cascadingImpacts: [
      "🚗 Traffic gridlock on major arterials (>60m delay)",
      "🚑 Emergency response times severely degraded",
      "⚡ Localized power substation flooding risk"
    ],
    impactBreakdown: [
      { action: "Deploy Pumps", riskReduction: 15 },
      { action: "Clear Waste", riskReduction: 20 },
      { action: "Traffic Diversion", riskReduction: 5 }
    ],
    rootCauses: [
      "Low soil permeability (30%) forcing 70% of rainfall into immediate surface runoff."
    ],
    insights: [
      { title: "Terrain Risk", severity: "high", value: "Stagnation", desc: "Low slope (2.5°) preventing gravity runoff." },
      { title: "Structural Health", severity: "medium", value: "Vulnerable", desc: "Joint degradation detected in primary culverts." },
      { title: "Chronic Hotspots", severity: "critical", value: "Failing", desc: "Historically blocked zones exceeding capacity." }
    ],
    timeline: [
      { time: "0 mins", event: "Initial runoff overwhelms primary catchment basin.", level: "warning" },
      { time: "+15 mins", event: "Surface water pools in low-slope areas of Dwarka.", level: "warning" },
      { time: "+35 mins", event: "Subsurface drain joints leak, causing localized road subsidence.", level: "critical" },
      { time: "+60 mins", event: "Traffic gridlock triggers emergency response delays.", level: "collapse" }
    ],
    recommendations: [
      { action: "Deploy high-capacity autonomous pumps to low-slope stagnation zones.", location: "Sector 14, Dwarka", urgency: "CRITICAL" }
    ],
    critical_zones: ["Dwarka", "ITO"],
    zoneRisks: [
      { zone: "Dwarka", score: 88 },
      { zone: "ITO", score: 82 },
      { zone: "South Ex", score: 55 },
      { zone: "Rohini", score: 40 }
    ]
  };

  useEffect(() => {
    setIntelligence(initialMockState);
    setHistory([{ run: 0, score: 78, actions: "None", mode: "CRISIS" }]);
  }, []);

  useEffect(() => {
    // Auto-seed sliders from Delhi live open-source data on first load.
    handleLoadLiveWeather();
  }, []);

  // System Audio Cue Effect
  useEffect(() => {
    if (soundEnabled && intelligence && (intelligence.systemMode === "CRISIS" || intelligence.systemMode === "COLLAPSE")) {
      audioRef.current?.play().catch(() => {});
    }
    setTimeStep(0);
  }, [intelligence, soundEnabled]);

  // Cycle Loading Text
  useEffect(() => {
    let interval;
    if (loading) interval = setInterval(() => setLoadingStep((prev) => (prev + 1) % 4), 800);
    else setLoadingStep(0);
    return () => clearInterval(interval);
  }, [loading]);

  const loadingMessages = [
    "Analyzing Terrain Models...",
    "Calculating Runoff Dynamics...",
    "Simulating Cascading Failures...",
    "Generating AI Insights..."
  ];

  // --- HYBRID PHYSICS ENGINE ---
  const calculateBaseRisk = (currentScenario, currentActions) => {
    let base = (currentScenario.rainfall * 0.25) + 
               (currentScenario.waste * 0.15) + 
               ((100 - currentScenario.capacity) * 0.20) +
               ((100 - currentScenario.permeability) * 0.15) +
               ((100 - currentScenario.structuralIntegrity) * 0.10) +
               (currentScenario.chronicBlockageIndex * 0.15);
    
    if (currentScenario.slope <= 1.5) base += 15;
    else if (currentScenario.slope > 5) base -= 10;
    if (currentScenario.rainfall > 180) base *= 1.4;
    
    if (currentActions.deployPumps) base -= 15;
    if (currentActions.clearWaste) base -= 20;
    if (currentActions.divertTraffic) base -= 5;

    return Math.max(0, Math.min(100, Math.round(base)));
  };

  // --- BACKEND API INTEGRATION ---
  const postJSON = async (endpoint, body, signal) => {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal
    });
    if (!response.ok) {
      throw new Error(`Backend error ${response.status} on ${endpoint}`);
    }
    return response.json();
  };

  const getJSON = async (endpoint) => {
    const response = await fetch(`${API_BASE}${endpoint}`);
    if (!response.ok) {
      throw new Error(`Backend error ${response.status} on ${endpoint}`);
    }
    return response.json();
  };

  const buildIntelligenceFromBackend = (predictData, zoneRiskData, currentScenario, currentActions, liveContext = null) => {
    const risk = predictData.cityRiskScore ?? 0;
    const mode = predictData.systemMode ?? "NORMAL";
    const activeActions = Object.entries(currentActions)
      .filter(([_, isActive]) => isActive)
      .map(([key]) => key);

    const topZones = [...(zoneRiskData.zoneRisks || [])]
      .sort((a, b) => b.score - a.score)
      .slice(0, 2)
      .map((z) => z.zone);

    const dynamicFailure = currentScenario.slope <= 1.5
      ? "Geomorphological Stagnation"
      : currentScenario.capacity < 40
        ? "Drain Capacity Collapse"
        : "Hydrological Overload";

    const modeTime = mode === "COLLAPSE" ? "15 mins" : mode === "CRISIS" ? "35 mins" : mode === "STRESS" ? "70 mins" : "Stable";
    const liveAlerts = liveContext?.alerts || [];
    const liveTimeline = liveContext?.liveTimeline || [];
    const liveRecommendations = liveContext?.liveRecommendations || [];

    const refreshedInsights = [
      {
        title: "Drainage Overload",
        severity: (delhiDerived?.drainStressPercent || 0) > 65 ? "critical" : (delhiDerived?.drainStressPercent || 0) > 45 ? "high" : "medium",
        value: `${delhiDerived?.drainStressPercent ?? "--"}%`,
        desc: "Real-time drain stress inferred from Delhi rainfall probability and capacity pressure."
      },
      {
        title: "Terrain Risk",
        severity: (delhiDerived?.runoffRiskPercent || 0) > 65 ? "high" : "medium",
        value: `${delhiDerived?.runoffRiskPercent ?? "--"}%`,
        desc: "Runoff risk index combines permeability and expected rainfall accumulation."
      },
      {
        title: "Chronic Hotspots",
        severity: (delhiDerived?.blockageRiskPercent || 0) > 70 ? "critical" : "medium",
        value: `${delhiDerived?.blockageRiskPercent ?? "--"}%`,
        desc: "Blockage pressure score derived from observed rain rate and waste proxy signals."
      }
    ];

    return {
      ...initialMockState,
      cityRiskScore: risk,
      systemMode: mode,
      timeToFailure: modeTime,
      primaryFailure: dynamicFailure,
      confidence: delhiDerived?.compositeConfidence ?? Math.max(55, Math.min(95, 100 - Math.round(Math.abs(risk - 50) * 0.5))),
      uncertaintyReason: liveWeather
        ? `Live feed: AQI ${liveWeather.usAqi ?? "N/A"}, humidity ${liveWeather.humidity ?? "N/A"}%, rain probability ${liveWeather.maxPrecipProbabilityNext6H ?? "N/A"}%.`
        : initialMockState.uncertaintyReason,
      trendAnalysis: `Delhi feed suggests ${liveWeather?.totalRainNext24H ?? 0}mm next 24h, pressure index ${liveWeather?.urbanFloodPressureIndex ?? "--"}, model risk ${risk}/100.`,
      reasoningTechnical: `FastAPI evaluated runoff, drainage, permeability, structural integrity, blockage, and Delhi live telemetry. System is ${mode} with flood pressure index ${liveWeather?.urbanFloodPressureIndex ?? "--"}.`,
      simpleReasoning: `Delhi live data indicates rain and drainage stress are ${mode === "CRISIS" || mode === "COLLAPSE" ? "high" : "manageable"}, so the current risk is ${risk}.`,
      cascadingImpacts: liveAlerts.length ? liveAlerts.map((a) => `⚠ ${a.title}: ${a.desc}`) : initialMockState.cascadingImpacts,
      rootCauses: [
        `Drain stress: ${delhiDerived?.drainStressPercent ?? "--"}%`,
        `Runoff risk: ${delhiDerived?.runoffRiskPercent ?? "--"}%`,
        `AQI band: ${liveWeather?.airQualityBand ?? "UNKNOWN"}`
      ],
      insights: refreshedInsights,
      timeline: liveTimeline.length ? liveTimeline : initialMockState.timeline,
      recommendations: liveRecommendations.length
        ? liveRecommendations
        : [{
            action: activeActions.length ? `Prioritize active actions: ${activeActions.join(", ")}` : "Activate pumps and clear critical blockages immediately.",
            location: topZones[0] || "Primary basin sector",
            urgency: mode === "COLLAPSE" || mode === "CRISIS" ? "CRITICAL" : "MEDIUM"
          }],
      critical_zones: topZones.length ? topZones : initialMockState.critical_zones,
      zoneRisks: zoneRiskData.zoneRisks || initialMockState.zoneRisks
    };
  };

  const handleSimulate = async (e, overrideQuery = null) => {
    e?.preventDefault();
    if (abortControllerRef.current) abortControllerRef.current.abort();
    abortControllerRef.current = new AbortController();

    const activeQuery = overrideQuery !== null ? overrideQuery : query;
    if (overrideQuery !== null) setQuery(overrideQuery);

    setLoading(true);
    setError(null);

    let currentActions = { ...actions };
    const lowerQuery = activeQuery.toLowerCase();
    if (lowerQuery.includes("pump")) currentActions.deployPumps = true;
    if (lowerQuery.includes("waste") || lowerQuery.includes("clear")) currentActions.clearWaste = true;
    if (lowerQuery.includes("traffic") || lowerQuery.includes("divert")) currentActions.divertTraffic = true;
    if (JSON.stringify(currentActions) !== JSON.stringify(actions)) setActions(currentActions);

    const activeActionsStr = Object.entries(currentActions).filter(([_, isActive]) => isActive).map(([key]) => key).join(", ");
    const simulationInput = {
      ...scenario,
      userCommand: activeQuery || ""
    };

    try {
      const [predictData, zoneRiskData] = await Promise.all([
        postJSON('/predict', simulationInput, abortControllerRef.current.signal),
        postJSON('/zone-risks', simulationInput, abortControllerRef.current.signal)
      ]);

      const result = buildIntelligenceFromBackend(predictData, zoneRiskData, scenario, currentActions, delhiContext);
      setIntelligence(result);
      setHistory(prev => [...prev, { run: prev.length, score: result.cityRiskScore, actions: activeActionsStr || "None", mode: result.systemMode }].slice(-5));
      if (!overrideQuery) setQuery('');
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError("Backend connection failed. Ensure FastAPI is running on 127.0.0.1:8001.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setScenario(initialScenario);
    setActions(initialActions);
    setTimeStep(0);
    setQuery('');
  };

  const handleLoadLiveWeather = async () => {
    setWeatherLoading(true);
    setError(null);
    try {
      const delhi = await getJSON('/delhi/live-inputs');
      setLiveWeather(delhi.live);
      setDelhiDerived(delhi.derived || null);
      setDelhiContext({
        alerts: delhi.alerts || [],
        liveTimeline: delhi.liveTimeline || [],
        liveRecommendations: delhi.liveRecommendations || []
      });
      setScenario(prev => ({
        ...prev,
        ...delhi.scenarioSeed
      }));
    } catch (_err) {
      setError("Live weather fetch failed. Check backend and internet connection.");
    } finally {
      setWeatherLoading(false);
    }
  };

  const getAqiTone = (band) => {
    switch (band) {
      case "GOOD": return "text-emerald-700 bg-emerald-100 border-emerald-200";
      case "MODERATE": return "text-amber-700 bg-amber-100 border-amber-200";
      case "UNHEALTHY_SENSITIVE":
      case "UNHEALTHY": return "text-orange-700 bg-orange-100 border-orange-200";
      case "VERY_UNHEALTHY":
      case "HAZARDOUS": return "text-rose-700 bg-rose-100 border-rose-200";
      default: return "text-slate-700 bg-slate-100 border-slate-200";
    }
  };

  const handleMapClick = (zone) => {
    const formattedZone = zone.replace('_', ' ');
    handleSimulate(null, `Initiate deep scan and localized simulation for ${formattedZone}`);
  };

  // Semantic Helpers
  const getLabel = (val, type) => {
    if (type === 'rain') return val < 80 ? "Low" : val < 150 ? "Moderate" : val < 200 ? "High" : "Extreme";
    if (type === 'slope') return val < 1.5 ? "Stagnant" : val < 4 ? "Normal" : "Flash Runoff";
    if (type === 'perm') return val < 40 ? "Concrete" : val < 70 ? "Mixed" : "Porous";
    return "";
  };

  const getModeColor = (mode) => {
    switch(mode) {
      case 'NORMAL': return 'text-emerald-500 bg-emerald-50 border-emerald-200';
      case 'STRESS': return 'text-amber-500 bg-amber-50 border-amber-200';
      case 'CRISIS': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'COLLAPSE': return 'text-rose-600 bg-rose-50 border-rose-200';
      default: return 'text-slate-500 bg-slate-50 border-slate-200';
    }
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 80) return 'bg-indigo-500';
    if (confidence >= 50) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  const getPersonalityMessage = (mode) => {
    switch(mode) {
      case 'COLLAPSE': return "⚠ IMMEDIATE INTERVENTION REQUIRED. SYSTEM INTEGRITY FAILING.";
      case 'CRISIS': return "⚠ CRITICAL VULNERABILITIES DETECTED. DEPLOY MITIGATION.";
      case 'STRESS': return "ELEVATED STRESS DETECTED. MONITORING THRESHOLDS.";
      case 'NORMAL': return "SYSTEM STABLE. NO IMMEDIATE THREATS DETECTED.";
      default: return "SYSTEM ONLINE.";
    }
  };

  const iconMap = {
    "Terrain Risk": <Mountain size={14} className="text-emerald-600"/>,
    "Structural Health": <Hammer size={14} className="text-slate-600"/>,
    "Chronic Hotspots": <AlertOctagon size={14} className="text-rose-600"/>,
    "Drainage Overload": <Waves size={14} className="text-cyan-600"/>
  };

  const previousScore = history.length > 1 ? history[history.length - 2].score : null;
  const riskDelta = intelligence && previousScore !== null ? intelligence.cityRiskScore - previousScore : 0;

  if (!intelligence) return <div className="min-h-screen flex items-center justify-center bg-[#0f172a]"><div className="animate-pulse flex items-center gap-3 text-indigo-400 font-mono"><BrainCircuit size={24}/> INITIALIZING FLOOD_X CORE...</div></div>;

  return (
    <>
      <style dangerouslySetInnerHTML={{__html: `
        body { margin: 0; min-width: 320px; min-height: 100vh; }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        @keyframes pulse-slow {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.96; background-color: rgba(255, 237, 213, 0.4); }
        }
        .animate-pulse-slow { animation: pulse-slow 3.5s infinite; }
        .animate-pulse-fast { animation: pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
      `}} />

      <div className={`min-h-screen font-sans text-slate-900 selection:bg-indigo-100 selection:text-indigo-900 pb-16 transition-colors duration-1000 ${
        intelligence.systemMode === "COLLAPSE" ? "bg-rose-50 animate-pulse-slow" : 
        intelligence.systemMode === "CRISIS" ? "bg-orange-50 animate-pulse-slow" : 
        intelligence.systemMode === "STRESS" ? "bg-amber-50" : "bg-slate-50"
      }`}>
        
        {/* 🚨 SYSTEM HEALTH BAR */}
        <div className="w-full h-1.5 bg-slate-200">
          <div 
            className="h-full transition-all duration-1000 ease-out bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-600"
            style={{ width: `${intelligence.cityRiskScore}%` }}
          />
        </div>

        {/* 🚨 SYSTEM HEADER */}
        <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50 shadow-sm">
          <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2 font-black tracking-tighter text-lg text-slate-800">
                <ShieldCheck size={20} className="text-indigo-600"/> FloodX <span className="text-slate-300 font-light">|</span> Core
              </div>

              <div className={`px-3 py-1.5 rounded-lg border flex items-center gap-2 font-bold tracking-widest text-[10px] uppercase shadow-sm ${getModeColor(intelligence.systemMode)}`}>
                {intelligence.systemMode === 'COLLAPSE' ? <XCircle size={14} className="animate-ping"/> : <Activity size={14} />}
                SYS: {intelligence.systemMode}
              </div>
              
              {/* Live System Context */}
              <div className="hidden lg:flex items-center gap-5 text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-slate-100/50 px-4 py-1.5 rounded-lg border border-slate-200/50">
                <div className="flex items-center gap-1.5"><Map size={12} className="text-indigo-500"/> Focus: <span className="text-slate-800">{intelligence.critical_zones[0] || 'Clear'}</span></div>
                <div className="w-1 h-1 rounded-full bg-slate-300"></div>
                <div className="flex items-center gap-1.5"><AlertTriangle size={12} className="text-rose-500"/> Vector: <span className="text-slate-800 truncate max-w-[150px]">{intelligence.primaryFailure}</span></div>
                <div className="w-1 h-1 rounded-full bg-slate-300"></div>
                <div className="flex items-center gap-1.5"><Terminal size={12} className="text-emerald-500"/> Status: <span className={loading ? "text-indigo-600 animate-pulse" : "text-emerald-700"}>{loading ? "COMPUTING" : "ONLINE"}</span></div>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <button onClick={() => setSoundEnabled(!soundEnabled)} className="text-slate-400 hover:text-slate-600 transition-colors" title="Toggle System Alerts">
                {soundEnabled ? <Volume2 size={16}/> : <VolumeX size={16}/>}
              </button>

              <div className="flex items-center gap-4 border-l border-slate-200 pl-4">
                 <div className="text-right">
                    <div className="flex items-center justify-end gap-1.5 text-[9px] uppercase font-bold text-slate-400 tracking-widest mb-0.5">
                      Global Risk Score
                    </div>
                    <div className={`text-4xl font-black tracking-tighter leading-none transition-all duration-500 ${intelligence.cityRiskScore > 75 ? 'text-rose-600 drop-shadow-[0_0_8px_rgba(239,68,68,0.4)]' : intelligence.cityRiskScore > 50 ? 'text-orange-500' : 'text-emerald-600'}`}>
                      {intelligence.cityRiskScore}
                    </div>
                    {/* DYNAMIC CONFIDENCE BAR */}
                    <div className="w-full h-1 bg-slate-200 rounded mt-1 overflow-hidden" title={`AI Decision Confidence: ${intelligence.confidence}%`}>
                      <div className={`h-full transition-all duration-1000 ${getConfidenceColor(intelligence.confidence)}`} style={{ width: `${intelligence.confidence}%` }}></div>
                    </div>
                 </div>
              </div>
            </div>
          </div>
        </header>

        {/* MAIN GRID */}
        <main className="max-w-7xl mx-auto px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* ---------------- LEFT COLUMN: SIMULATOR & HISTORY ---------------- */}
          <div className="lg:col-span-3 space-y-4">
            
            {/* SIMULATION INPUTS */}
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                  <Droplets size={12} className="text-blue-500" /> Environment Env
                </h2>
                <button onClick={handleReset} className="text-[10px] font-bold text-slate-400 hover:text-indigo-600 flex items-center gap-1 transition-colors">
                  <RotateCcw size={10}/> Reset
                </button>
              </div>

              {/* Instant Presets */}
              <div className="flex gap-2 mb-4 overflow-x-auto pb-1 scrollbar-hide">
                <button onClick={handleLoadLiveWeather} disabled={weatherLoading} className="flex-shrink-0 flex items-center gap-1 text-[9px] font-bold uppercase bg-indigo-100 hover:bg-indigo-200 disabled:opacity-70 disabled:cursor-not-allowed text-indigo-700 px-2 py-1.5 rounded transition-colors">
                  <CloudRain size={10}/> {weatherLoading ? "Loading..." : "Delhi Live Sync"}
                </button>
                <button onClick={() => setScenario({...scenario, rainfall: 250, capacity: 20})} className="flex-shrink-0 flex items-center gap-1 text-[9px] font-bold uppercase bg-slate-100 hover:bg-slate-200 text-slate-600 px-2 py-1.5 rounded transition-colors">
                  <CloudRain size={10}/> Monsoon
                </button>
                <button onClick={() => setScenario({...scenario, permeability: 10, capacity: 50})} className="flex-shrink-0 flex items-center gap-1 text-[9px] font-bold uppercase bg-slate-100 hover:bg-slate-200 text-slate-600 px-2 py-1.5 rounded transition-colors">
                  <Building size={10}/> Concrete
                </button>
                <button onClick={() => setScenario({...scenario, rainfall: 0, capacity: 100})} className="flex-shrink-0 flex items-center gap-1 text-[9px] font-bold uppercase bg-slate-100 hover:bg-slate-200 text-slate-600 px-2 py-1.5 rounded transition-colors">
                  <Sun size={10}/> Clear
                </button>
              </div>

              {liveWeather && (
                <div className="mb-4 rounded-lg border border-indigo-100 bg-indigo-50 px-2.5 py-2 text-[10px] text-indigo-900">
                  <div className="font-bold uppercase tracking-wider mb-1">Delhi Open-Data Snapshot</div>
                  <div className="flex flex-wrap gap-x-3 gap-y-1">
                    <span>Temp: {liveWeather.temperatureC ?? "--"}C</span>
                    <span>Humidity: {liveWeather.humidity ?? "--"}%</span>
                    <span>Wind: {liveWeather.windSpeedKmh ?? "--"} km/h</span>
                    <span>Rain(1h): {liveWeather.rainMmLastHour ?? 0}mm</span>
                    <span>Rain chance(6h): {liveWeather.maxPrecipProbabilityNext6H ?? "--"}%</span>
                    <span>PM2.5: {liveWeather.pm25 ?? "--"}</span>
                    <span>US AQI: {liveWeather.usAqi ?? "--"}</span>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <span className={`inline-flex items-center rounded border px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider ${getAqiTone(liveWeather.airQualityBand)}`}>
                      Air: {liveWeather.airQualityBand || "UNKNOWN"}
                    </span>
                    <span className="text-[9px] font-bold uppercase tracking-wider text-indigo-700">
                      24H Rain: {liveWeather.totalRainNext24H ?? "--"}mm
                    </span>
                    <span className="text-[9px] font-bold uppercase tracking-wider text-indigo-700">
                      Temp Range: {liveWeather.tempMinNext24H ?? "--"}-{liveWeather.tempMaxNext24H ?? "--"}C
                    </span>
                  </div>
                </div>
              )}

              {liveWeather && delhiDerived && (
                <div className="mb-4 grid grid-cols-2 gap-2">
                  <div className="rounded-lg border border-slate-200 bg-white px-2.5 py-2">
                    <div className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Urban Flood Pressure</div>
                    <div className={`text-lg font-black ${liveWeather.urbanFloodPressureIndex > 75 ? 'text-rose-600' : liveWeather.urbanFloodPressureIndex > 50 ? 'text-orange-500' : 'text-emerald-600'}`}>
                      {liveWeather.urbanFloodPressureIndex}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white px-2.5 py-2">
                    <div className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Drain Stress</div>
                    <div className="text-lg font-black text-cyan-600">{delhiDerived.drainStressPercent}%</div>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white px-2.5 py-2">
                    <div className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Runoff Risk</div>
                    <div className="text-lg font-black text-amber-600">{delhiDerived.runoffRiskPercent}%</div>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white px-2.5 py-2">
                    <div className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Data Confidence</div>
                    <div className="text-lg font-black text-indigo-600">{delhiDerived.compositeConfidence}%</div>
                  </div>
                </div>
              )}

              {delhiContext?.alerts?.length > 0 && (
                <div className="mb-4 rounded-lg border border-slate-200 bg-white px-2.5 py-2">
                  <div className="text-[9px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">Delhi Ops Feed</div>
                  <div className="space-y-1.5">
                    {delhiContext.alerts.slice(0, 3).map((alert, idx) => (
                      <div key={idx} className="rounded border border-slate-100 bg-slate-50 px-2 py-1.5">
                        <div className="flex items-center justify-between mb-0.5">
                          <span className="text-[9px] font-bold uppercase tracking-wider text-slate-700">{alert.title}</span>
                          <span className={`text-[8px] font-bold uppercase px-1.5 py-0.5 rounded ${alert.level === "critical" ? "bg-rose-100 text-rose-700" : alert.level === "warning" ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"}`}>
                            {alert.level}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-600 leading-snug">{alert.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs mb-1 font-medium text-slate-600">
                    <span>Rainfall</span>
                    <span className="font-bold text-slate-800">{scenario.rainfall} mm <span className="text-blue-500 ml-1">({getLabel(scenario.rainfall, 'rain')})</span></span>
                  </div>
                  <input type="range" name="rainfall" min="0" max="300" value={scenario.rainfall} onChange={(e) => setScenario({ ...scenario, rainfall: parseFloat(e.target.value) })} className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-500" />
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1 font-medium text-slate-600">
                    <span>Drain Capacity</span>
                    <span className="font-bold text-slate-800">{scenario.capacity}%</span>
                  </div>
                  <input type="range" name="capacity" min="0" max="100" value={scenario.capacity} onChange={(e) => setScenario({ ...scenario, capacity: parseFloat(e.target.value) })} className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-cyan-500" />
                </div>
              </div>
            </div>

            {/* TERRAIN INTELLIGENCE */}
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200">
              <h2 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                <Map size={12} className="text-emerald-600" /> Terrain Matrix
              </h2>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs mb-1 font-medium text-slate-600">
                    <span>Slope Angle</span>
                    <span className="font-bold text-slate-800">{scenario.slope}° <span className="text-emerald-600 ml-1">({getLabel(scenario.slope, 'slope')})</span></span>
                  </div>
                  <input type="range" name="slope" min="0" max="10" step="0.5" value={scenario.slope} onChange={(e) => setScenario({ ...scenario, slope: parseFloat(e.target.value) })} className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-emerald-500" />
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1 font-medium text-slate-600">
                    <span>Soil Permeability</span>
                    <span className="font-bold text-slate-800">{scenario.permeability}% <span className="text-amber-600 ml-1">({getLabel(scenario.permeability, 'perm')})</span></span>
                  </div>
                  <input type="range" name="permeability" min="0" max="100" value={scenario.permeability} onChange={(e) => setScenario({ ...scenario, permeability: parseFloat(e.target.value) })} className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-amber-500" />
                </div>
              </div>
            </div>

            {/* MITIGATION ACTIONS */}
            <div className="bg-slate-900 rounded-2xl p-4 shadow-lg border border-slate-800 text-white relative overflow-hidden">
              <h2 className="text-[10px] font-bold uppercase tracking-widest mb-3 flex items-center gap-2 text-slate-400">
                <GitMerge size={12} className="text-indigo-400" /> Mitigation Protocol
              </h2>
              <div className="space-y-2.5 relative z-10">
                <button onClick={() => setActions(p => ({...p, deployPumps: !p.deployPumps}))} className={`w-full flex items-center justify-between p-2.5 rounded-lg border transition-all ${actions.deployPumps ? 'bg-indigo-600 border-indigo-500 shadow-inner' : 'bg-slate-800 border-slate-700 hover:bg-slate-700'}`}>
                  <span className="text-xs font-medium flex items-center gap-2"><Zap size={14}/> Deploy Pumps</span>
                  <div className={`w-3.5 h-3.5 rounded-full border-2 ${actions.deployPumps ? 'border-white bg-white' : 'border-slate-500'}`}></div>
                </button>
                <button onClick={() => setActions(p => ({...p, clearWaste: !p.clearWaste}))} className={`w-full flex items-center justify-between p-2.5 rounded-lg border transition-all ${actions.clearWaste ? 'bg-emerald-600 border-emerald-500 shadow-inner' : 'bg-slate-800 border-slate-700 hover:bg-slate-700'}`}>
                  <span className="text-xs font-medium flex items-center gap-2"><Trash2 size={14}/> Clear Waste</span>
                  <div className={`w-3.5 h-3.5 rounded-full border-2 ${actions.clearWaste ? 'border-white bg-white' : 'border-slate-500'}`}></div>
                </button>
              </div>

              <button 
                  onClick={handleSimulate} disabled={loading}
                  className="w-full mt-4 bg-white text-slate-900 hover:bg-slate-100 font-bold py-3 text-sm rounded-lg transition-all shadow-md flex justify-center items-center gap-2 disabled:opacity-90 disabled:cursor-not-allowed relative z-10"
                >
                  {loading ? (
                    <div className="flex items-center gap-2 font-mono text-[10px] text-indigo-700 tracking-wider">
                      <Activity size={14} className="animate-spin" /> {loadingMessages[loadingStep].toUpperCase()}
                    </div>
                  ) : (
                    <><Sparkles size={16} className="text-indigo-600" /> INIT SIMULATION</>
                  )}
              </button>
            </div>

            {/* HISTORY LOG */}
            {history.length > 1 && (
              <div className="bg-slate-100/50 rounded-xl p-3 border border-slate-200">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-[9px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5"><History size={10}/> State History</h3>
                  <button onClick={() => handleSimulate(null, "Explain exactly why the risk score changed compared to my last simulation run.")} className="text-[8px] font-bold uppercase tracking-wider text-indigo-600 hover:text-indigo-800 flex items-center gap-1">
                    <MessageSquare size={10}/> Explain Change
                  </button>
                </div>
                <div className="space-y-1.5">
                  {history.slice(-3).reverse().map((h, i) => (
                    <div key={i} className="flex items-center justify-between text-[10px] bg-white px-2 py-1.5 rounded shadow-sm border border-slate-100">
                      <span className="text-slate-500 font-mono">RUN_{h.run}</span>
                      <span className={`font-bold ${h.score > 75 ? 'text-rose-600' : h.score > 50 ? 'text-orange-500' : 'text-emerald-600'}`}>R:{h.score}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* ---------------- CENTER COLUMN: AI COMMAND & INSIGHTS ---------------- */}
          <div className="lg:col-span-6 space-y-4 flex flex-col">
            
            {/* AI ASSESSMENT PANEL */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 transition-all flex flex-col relative flex-1 overflow-hidden">
              
              {/* Header / Toggles */}
              <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                <div className="flex items-center gap-3">
                  <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
                    <BrainCircuit size={14} className="text-indigo-500"/> Core Assessment
                  </h3>
                  <span className={`text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded ${intelligence.systemMode === 'COLLAPSE' || intelligence.systemMode === 'CRISIS' ? 'bg-rose-100 text-rose-700 animate-pulse' : 'bg-slate-200 text-slate-600'}`}>
                    {getPersonalityMessage(intelligence.systemMode)}
                  </span>
                </div>
                <button onClick={() => setSimpleMode(!simpleMode)} className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-slate-500 hover:text-slate-800 transition-colors bg-white px-2 py-1.5 rounded border shadow-sm">
                   {simpleMode ? <ToggleRight size={14} className="text-indigo-600"/> : <ToggleLeft size={14}/>}
                   {simpleMode ? "Exec Summary" : "Tech Spec"}
                </button>
              </div>

              {error && (
                <div className="bg-rose-50 text-rose-700 px-4 py-2 text-xs font-medium flex items-center gap-2 border-b border-rose-100">
                  <AlertTriangle size={14} /> {error}
                </div>
              )}

              <div className={`p-6 transition-opacity duration-500 flex-1 overflow-y-auto ${loading ? 'opacity-40' : 'opacity-100'}`}>
                
                {/* Primary Recommendation Card */}
                {intelligence.recommendations?.length > 0 && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-5 shadow-sm">
                    <h4 className="text-[9px] font-bold uppercase tracking-widest text-emerald-700 mb-1.5 flex items-center gap-1.5">
                      <ShieldCheck size={12}/> Primary Directive
                    </h4>
                    <p className="text-sm font-bold text-slate-800 leading-snug">
                      {intelligence.recommendations[0].action}
                    </p>
                    <div className="flex items-center gap-3 text-[10px] font-bold text-emerald-800/70 mt-2 uppercase tracking-wider">
                      <span>📍 {intelligence.recommendations[0].location}</span>
                      <span className="flex items-center gap-1 text-rose-600 bg-rose-100 px-1.5 py-0.5 rounded">⚡ {intelligence.recommendations[0].urgency}</span>
                    </div>
                  </div>
                )}

                {/* Dynamic Reasoning & Uncertainty */}
                <div className="mb-6">
                  <p className="text-slate-700 text-[15px] leading-relaxed font-medium">
                    {simpleMode ? intelligence.simpleReasoning : intelligence.reasoningTechnical}
                  </p>
                  
                  {intelligence.uncertaintyReason && (
                    <div className="mt-4 text-[10px] text-slate-500 flex items-start gap-2 bg-slate-50 border border-slate-100/80 p-2.5 rounded-lg shadow-sm">
                      <AlertTriangle size={14} className="text-amber-500 shrink-0 mt-0.5" />
                      <span className="leading-snug">
                        <strong className="text-slate-600 tracking-wider uppercase mr-1">Uncertainty Factor:</strong> 
                        {intelligence.uncertaintyReason}
                      </span>
                    </div>
                  )}
                </div>

                {/* THE FAILURE CHAIN & CASCADING IMPACTS */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
                  <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4">
                    <h4 className="text-[9px] font-bold uppercase tracking-widest text-indigo-600 mb-2.5 flex items-center gap-1.5">
                      <GitMerge size={12}/> Predicted Failure Chain
                    </h4>
                    <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold text-slate-700">
                      {intelligence.failureChain.map((step, idx) => (
                        <React.Fragment key={idx}>
                          <span className="bg-white px-2 py-1 rounded border border-indigo-100 shadow-sm">{step}</span>
                          {idx < intelligence.failureChain.length - 1 && <ChevronRight size={10} className="text-indigo-300"/>}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>

                  {intelligence.cascadingImpacts?.length > 0 && (
                    <div className="bg-rose-50 border border-rose-100 rounded-xl p-4">
                      <h4 className="text-[9px] font-bold uppercase tracking-widest text-rose-600 mb-2.5 flex items-center gap-1.5">
                        <AlertTriangle size={12}/> Cascading Impact
                      </h4>
                      <ul className="text-[11px] font-medium text-slate-800 space-y-1.5">
                        {intelligence.cascadingImpacts.map((impact, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <span className="text-rose-400 mt-0.5">•</span> {impact}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* State Changes & Impact Breakdown */}
                <div className="grid grid-cols-2 gap-4">
                   <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 flex flex-col justify-center">
                      <h4 className="text-[9px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">State Trend</h4>
                      <p className="text-xs text-slate-700 font-medium leading-snug">{intelligence.trendAnalysis}</p>
                      
                      {riskDelta !== 0 && (
                        <div className="mt-3 flex items-center gap-2 text-[10px] font-bold uppercase text-slate-500">
                          Delta: 
                          <span className={`flex items-center gap-0.5 px-1.5 py-0.5 rounded ${riskDelta > 0 ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>
                            {riskDelta > 0 ? <TrendingUp size={10}/> : <TrendingDown size={10}/>} {Math.abs(riskDelta)} pts
                          </span>
                        </div>
                      )}
                   </div>
                   
                   {intelligence.impactBreakdown?.length > 0 && (
                     <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-white">
                        <h4 className="text-[9px] font-bold uppercase tracking-widest text-slate-400 mb-2">Action Impact Yield</h4>
                        <div className="space-y-1.5">
                          {intelligence.impactBreakdown.map((item, i) => (
                            <div key={i} className="flex justify-between items-center text-[11px]">
                              <span className="text-slate-300">{item.action}</span>
                              <span className="font-mono font-bold text-emerald-400">-{item.riskReduction}</span>
                            </div>
                          ))}
                        </div>
                     </div>
                   )}
                </div>
              </div>

              {/* Agentic Command Terminal */}
              <div className="p-4 bg-slate-900 border-t border-slate-800">
                <div className="flex justify-between items-end mb-2">
                  <div className="text-[9px] text-slate-400 font-bold uppercase tracking-widest flex items-center gap-2">
                     Suggested: <span className="text-indigo-400 cursor-pointer hover:text-white transition-colors" onClick={() => setQuery("Simulate extreme rainfall in Dwarka")}>"Simulate extreme rainfall"</span>
                  </div>
                </div>
                <form onSubmit={handleSimulate} className="flex items-center gap-2 bg-slate-800 p-1.5 rounded-xl border border-slate-700 focus-within:border-indigo-500 transition-colors shadow-inner">
                  <div className="flex items-center gap-1.5 pl-3 pr-2 text-[11px] font-mono font-bold text-indigo-400 select-none">
                    <Terminal size={12}/> twin@city:~#
                  </div>
                  <input 
                    type="text"
                    placeholder='Enter system override...'
                    className="flex-1 bg-transparent border-none outline-none text-white placeholder:text-slate-500 text-sm py-2 font-mono"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                  <button type="submit" disabled={loading} className="bg-indigo-600 text-white hover:bg-indigo-500 p-2.5 rounded-lg transition-all disabled:opacity-50 shrink-0">
                    <Send size={14} />
                  </button>
                </form>
              </div>
            </div>

            {/* INSIGHT CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {intelligence.insights.map((insight, idx) => {
                const bgColors = {
                  low: "bg-emerald-50 border-emerald-200 text-emerald-800",
                  medium: "bg-amber-50 border-amber-200 text-amber-800",
                  high: "bg-orange-50 border-orange-200 text-orange-800",
                  critical: "bg-rose-50 border-rose-200 text-rose-800"
                };
                return (
                  <div key={idx} className={`rounded-xl p-3 border bg-white ${bgColors[insight.severity]} shadow-sm hover:shadow-md transition-shadow`}>
                    <h3 className="text-[9px] font-bold uppercase tracking-widest opacity-80 mb-1 flex items-center gap-1.5">
                      {iconMap[insight.title]} {insight.title}
                    </h3>
                    <div className="text-base font-black mb-1 leading-none">{insight.value}</div>
                    <p className="text-[10px] opacity-80 leading-snug">{insight.desc}</p>
                  </div>
                );
              })}
            </div>
            
          </div>

          {/* ---------------- RIGHT COLUMN: MAP & TIMELINE ---------------- */}
          <div className="lg:col-span-3 space-y-4">

            {/* TIME-TO-FAILURE WIDGET */}
            <div className={`rounded-2xl p-4 border shadow-sm relative overflow-hidden ${intelligence.systemMode === 'COLLAPSE' ? 'bg-rose-600 border-rose-700 text-white shadow-rose-500/30' : intelligence.systemMode === 'CRISIS' ? 'bg-orange-500 border-orange-600 text-white shadow-orange-500/30' : 'bg-slate-900 border-slate-800 text-white'}`}>
               <div className="flex items-center justify-between mb-1">
                 <h3 className="text-[10px] font-bold uppercase tracking-widest opacity-80 flex items-center gap-1.5">
                   <Timer size={12}/> Est. Critical Failure
                 </h3>
                 {intelligence.systemMode !== 'NORMAL' && <div className="w-1.5 h-1.5 rounded-full bg-white animate-ping"></div>}
               </div>
               <div className={`text-3xl font-black tracking-tighter ${intelligence.systemMode === 'CRISIS' || intelligence.systemMode === 'COLLAPSE' ? 'animate-pulse' : ''}`}>
                 {intelligence.timeToFailure}
               </div>
            </div>
            
            {/* INTERACTIVE HEATMAP */}
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 relative group flex flex-col">
               <div className="flex justify-between items-center mb-3">
                 <h2 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                   Live Telemetry Map
                 </h2>
                 <span className="text-[8px] font-bold text-slate-400 uppercase bg-slate-100 px-1.5 py-0.5 rounded">Click to Scan</span>
               </div>
              
              <div className="relative w-full aspect-square bg-slate-50 rounded-xl border border-slate-200 overflow-hidden mb-3">
                <svg viewBox="0 0 100 100" className="w-full h-full" fill="none">
                  <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                    <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#e2e8f0" strokeWidth="0.5"/>
                  </pattern>
                  <rect width="100" height="100" fill="url(#grid)" />
                  <path d="M 70 0 Q 60 40 80 100" stroke="#bae6fd" strokeWidth="8" fill="none" strokeLinecap="round"/>

                  {['Rohini', 'Dwarka', 'ITO', 'South Ex'].map((zone, idx) => {
                    // Match visual zone to intelligence zone logic
                    const mappedZone = intelligence.zoneRisks?.find(z => z.zone === zone);
                    const isCritical = mappedZone ? mappedZone.score > 75 : false;
                    const isWarning = mappedZone ? (mappedZone.score > 50 && mappedZone.score <= 75) : false;
                    
                    const fillClass = isCritical ? 'fill-rose-500/70 stroke-rose-600 animate-pulse-fast' : 
                                      isWarning ? 'fill-amber-500/60 stroke-amber-600' : 
                                      'fill-emerald-400/50 stroke-emerald-500 hover:fill-emerald-400/80';

                    const paths = ["M 10 10 L 40 15 L 35 35 L 5 30 Z", "M 5 45 L 30 40 L 40 70 L 10 80 Z", "M 45 35 L 65 40 L 60 60 L 40 55 Z", "M 45 65 L 70 60 L 75 85 L 50 95 Z"];
                    const labels = [{x: 20, y: 25}, {x: 18, y: 60}, {x: 48, y: 50}, {x: 52, y: 78}];
                    
                    return (
                      <g key={zone} 
                         onClick={() => handleMapClick(zone)}
                         onMouseEnter={() => setMapHover({name: zone, critical: isCritical, warning: isWarning, score: mappedZone?.score || 0})}
                         onMouseLeave={() => setMapHover(null)}
                         className="cursor-crosshair outline-none"
                      >
                        <path d={paths[idx]} className={`transition-all duration-500 ${fillClass}`} strokeWidth="1"/>
                        <text x={labels[idx].x} y={labels[idx].y} fontSize="4" fill={isCritical ? "#fff" : "#1e293b"} className="font-bold pointer-events-none drop-shadow-sm">{zone}</text>
                      </g>
                    );
                  })}
                </svg>

                {/* Map Tooltip with Context */}
                {mapHover && (
                  <div className="absolute top-2 left-2 bg-white/95 backdrop-blur shadow-lg border border-slate-200 p-2.5 rounded text-xs z-20 pointer-events-none min-w-[120px]">
                    <div className="font-black text-slate-800 uppercase tracking-wider mb-1 flex justify-between items-center">
                      <div className="flex items-center gap-1"><Target size={10}/> {mapHover.name}</div>
                      <div className={`font-mono text-[10px] ${mapHover.critical ? 'text-rose-600' : mapHover.warning ? 'text-amber-600' : 'text-emerald-600'}`}>{mapHover.score}</div>
                    </div>
                    <div className="text-[9px] text-slate-600 font-medium leading-tight">
                      {mapHover.critical ? `Cause: ${intelligence.primaryFailure || 'Terrain vulnerability'}` : mapHover.warning ? 'Elevated local stress detected.' : 'Status: Nominal. Capacity available.'}
                    </div>
                  </div>
                )}
              </div>

              {/* Map Legend */}
              <div className="flex items-center justify-center gap-4 text-[9px] font-bold uppercase tracking-widest text-slate-500 mb-4">
                <span className="flex items-center gap-1"><div className="w-2 h-2 bg-rose-500 rounded-sm"></div> Critical</span>
                <span className="flex items-center gap-1"><div className="w-2 h-2 bg-amber-500 rounded-sm"></div> Warning</span>
                <span className="flex items-center gap-1"><div className="w-2 h-2 bg-emerald-400 rounded-sm"></div> Safe</span>
              </div>

              {/* Multi-Zone Comparison */}
              {intelligence.zoneRisks && (
                <div className="bg-slate-50 rounded-lg p-2 border border-slate-100">
                  <h4 className="text-[8px] font-bold uppercase text-slate-400 tracking-widest mb-1.5 px-1">Zone Diagnostics</h4>
                  <div className="space-y-1">
                    {intelligence.zoneRisks.sort((a,b) => b.score - a.score).map((z, i) => (
                      <div key={i} className="flex justify-between items-center text-[10px] px-2 py-1 bg-white rounded shadow-sm border border-slate-100">
                        <span className="font-medium text-slate-700">{z.zone}</span>
                        <span className={`font-bold font-mono ${z.score > 75 ? 'text-rose-600' : z.score > 50 ? 'text-amber-600' : 'text-emerald-600'}`}>{z.score}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* TIME EVOLUTION SCRUBBER & TIMELINE */}
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 flex flex-col h-[280px]">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                  <Clock size={12} className="text-indigo-500" /> Event Evolution
                </h2>
                <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                  {intelligence.timeline[timeStep]?.time}
                </span>
              </div>
              
              {/* Scrub Slider */}
              <div className="mb-4">
                <input 
                  type="range" 
                  min="0" 
                  max={intelligence.timeline.length - 1}
                  value={timeStep}
                  onChange={(e) => setTimeStep(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-500" 
                />
                <div className="flex justify-between text-[8px] font-bold text-slate-400 uppercase mt-1">
                  <span>Now</span>
                  <span>Future</span>
                </div>
              </div>

              {/* Highlighted Timeline Event */}
              <div className="flex-1 overflow-y-auto space-y-0 relative before:absolute before:inset-0 before:ml-2 before:h-full before:w-0.5 before:bg-slate-100 pr-1">
                {intelligence.timeline.map((item, idx) => {
                  const isActive = idx === timeStep;
                  return (
                    <div key={idx} className={`relative flex items-start gap-3 pb-3 last:pb-0 transition-all duration-300 ${isActive ? 'opacity-100 scale-100' : 'opacity-40 scale-95'}`}>
                      <div className={`w-4 h-4 rounded-full border-[3px] shadow-sm z-10 shrink-0 mt-0.5 transition-colors ${isActive ? 'border-indigo-100' : 'border-white'} ${item.level === 'collapse' ? 'bg-rose-500' : item.level === 'critical' ? 'bg-orange-500' : item.level === 'warning' ? 'bg-amber-400' : 'bg-emerald-400'}`}></div>
                      <div className={`flex-1 rounded-lg p-2.5 border transition-all ${isActive ? 'shadow-md border-indigo-200 bg-indigo-50/30' : 'shadow-sm border-slate-100 bg-slate-50'}`}>
                        <div className={`font-bold text-[10px] mb-0.5 ${isActive ? 'text-indigo-700' : 'text-slate-500'}`}>{item.time}</div>
                        <p className={`text-[11px] leading-snug ${isActive ? 'text-slate-800 font-medium' : 'text-slate-500'}`}>{item.event}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            
          </div>
        </main>
        
        {/* SYSTEM STATUS FOOTER */}
        <div className="fixed bottom-2 right-4 text-[9px] font-bold tracking-widest uppercase text-slate-400/80 z-50 pointer-events-none drop-shadow-sm">
          FloodX AI Core v1.0 • Live Simulation • Delhi Model
        </div>
      </div>
    </>
  );
}