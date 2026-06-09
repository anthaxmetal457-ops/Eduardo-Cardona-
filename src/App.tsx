/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { 
  motion, 
  AnimatePresence 
} from "motion/react";
import { 
  Compass, 
  Cpu, 
  BookOpen, 
  Users, 
  Layers, 
  Home, 
  Heart, 
  Search, 
  Moon, 
  Sun, 
  ArrowRight, 
  ChevronRight, 
  Sparkles, 
  Share2, 
  LogOut, 
  MapPin, 
  RotateCcw, 
  PenTool, 
  HelpCircle, 
  Activity, 
  Database, 
  Wifi, 
  WifiOff,
  CornerDownRight,
  User,
  Filter,
  CheckCircle2,
  X
} from "lucide-react";

import { PILARES_ROCAS, AI_TOOLS_CATALOG } from "./data";
import { DecimaItem, AITool, PilarROCAS, DiagnosticAssessment } from "./types";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("inicio");
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [lowDataMode, setLowDataMode] = useState<boolean>(false);
  
  // Search & Filter state
  const [showSearchModal, setShowSearchModal] = useState<boolean>(false);
  const [globalSearchQuery, setGlobalSearchQuery] = useState<string>("");
  const [searchFilterType, setSearchFilterType] = useState<string>("all"); // all, tools, decimas, pillars

  // Decimas section states
  const [decimas, setDecimas] = useState<DecimaItem[]>([]);
  const [decimasLoading, setDecimasLoading] = useState<boolean>(false);
  const [selectedPillar, setSelectedPillar] = useState<string>("Relevancia");
  
  const [extraContext, setExtraContext] = useState<string>("");
  const [authorName, setAuthorName] = useState<string>("");
  const [aiGenerating, setAiGenerating] = useState<boolean>(false);
  
  // The actively generated decima
  const [currentDraftTitle, setCurrentDraftTitle] = useState<string>("");
  const [currentDraftContent, setCurrentDraftContent] = useState<string>("");
  const [currentDraftExplanation, setCurrentDraftExplanation] = useState<string>("");
  const [hasDraft, setHasDraft] = useState<boolean>(false);

  // Decimas wall list filters
  const [wallSearchQuery, setWallSearchQuery] = useState<string>("");
  const [wallPillarFilter, setWallPillarFilter] = useState<string>("Todo");

  // Interactive Diagnostic state (ROCAS assessment)
  const [showDiagnostic, setShowDiagnostic] = useState<boolean>(false);
  const [diagnostic, setDiagnostic] = useState<DiagnosticAssessment>({
    currentStep: 0,
    answers: {},
    isCompleted: false
  });

  // Category selection under tools tab
  const [toolCategoryFilter, setToolCategoryFilter] = useState<string>("Todo");
  const [toolSearchQuery, setToolSearchQuery] = useState<string>("");

  // Simulated active user
  const [userLogged, setUserLogged] = useState<boolean>(true);
  const [userEmail, setUserEmail] = useState<string>("anthaxmetal457@gmail.com");

  // Notifications
  const [toastMessage, setToastMessage] = useState<string>("");
  const [toastType, setToastType] = useState<"success" | "info">("success");

  // Trigger custom toast alert
  const triggerToast = (msg: string, type: "success" | "info" = "success") => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => {
      setToastMessage("");
    }, 4500);
  };

  // Sync with system preferences & dark mode class on html
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  // Load shared decimas from REST express server (FS base)
  const fetchDecimas = async () => {
    setDecimasLoading(true);
    try {
      const response = await fetch("/api/shared-decimas");
      const resData = await response.json();
      if (resData.success && resData.data) {
        setDecimas(resData.data);
      }
    } catch (error) {
      console.error("Error fetching decimas from backend server:", error);
    } finally {
      setDecimasLoading(false);
    }
  };

  useEffect(() => {
    fetchDecimas();
  }, []);

  // Post new decima to server
  const handlePublishDecima = async () => {
    if (!currentDraftTitle.trim() || !currentDraftContent.trim()) {
      triggerToast("Por favor genera o escribe una décima completa antes de publicar.", "info");
      return;
    }

    try {
      const authorToPost = authorName.trim() || "Docente Anónimo (Udenar)";
      const response = await fetch("/api/share-decima", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: currentDraftTitle,
          author: authorToPost,
          content: currentDraftContent,
          pillar: selectedPillar,
          topic: selectedPillar
        })
      });

      const resData = await response.json();
      if (resData.success) {
        triggerToast("¡Décima publicada exitosamente en el Muro Público de la Universidad de Nariño!", "success");
        // Reset inputs
        setCurrentDraftTitle("");
        setCurrentDraftContent("");
        setCurrentDraftExplanation("");
        setHasDraft(false);
        setExtraContext("");
        // Reload list
        fetchDecimas();
        // Scroll to public wall
        setTimeout(() => {
          const wallElement = document.getElementById("muro-publico");
          if (wallElement) {
            wallElement.scrollIntoView({ behavior: "smooth" });
          }
        }, 100);
      } else {
        triggerToast("Error al publicar: " + resData.error, "info");
      }
    } catch (err) {
      console.error("Error publishing decima:", err);
      triggerToast("No se pudo conectar con el servidor para publicar.", "info");
    }
  };

  // Trigger like request on server
  const handleLikeDecima = async (id: string) => {
    try {
      const response = await fetch("/api/like-decima", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
      });
      const resData = await response.json();
      if (resData.success) {
        setDecimas(prev => prev.map(d => d.id === id ? { ...d, likes: resData.likes } : d));
        triggerToast("¡Iniciativa apoyada con éxito!", "success");
      }
    } catch (err) {
      console.error("Error liking item:", err);
    }
  };

  // Invoke server-side Gemini API
  const handleGenerateWithAI = async () => {
    setAiGenerating(true);
    triggerToast("Invocando a la IA de Gemini para componer una décima...", "info");
    try {
      const response = await fetch("/api/generate-decima", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pillar: selectedPillar,
          contextExtra: extraContext,
          customAuthor: authorName
        })
      });

      const resData = await response.json();
      if (resData.success && resData.data) {
        const payload = resData.data;
        setCurrentDraftTitle(payload.title || `Décima de ${selectedPillar}`);
        setCurrentDraftContent(payload.content || "");
        setCurrentDraftExplanation(payload.explanation || "");
        setHasDraft(true);
        triggerToast("¡La IA de Gemini ha compuesto una décima espinela con éxito!", "success");
      } else {
        triggerToast("La IA no pudo procesar la décima: " + (resData.error || "Llave de API no provista"), "info");
      }
    } catch (err) {
      console.error("Error calling generate decima:", err);
      triggerToast("La llamada a Gemini falló. Verifique su conexión y API_KEY.", "info");
    } finally {
      setAiGenerating(false);
    }
  };

  // Diagnostic Wizard questions
  const diagnosticQuestions = [
    {
      pillar: "Relevancia",
      question: "¿En qué medida sus asignaturas integran referentes físicos, históricos o bioclimáticos propios de Nariño (como el volcán Galeras, Pasto, tulpas andinas, etc.)?"
    },
    {
      pillar: "Objetivos",
      question: "¿Qué tanto incentiva el pensamiento complejo y sistémico frente al mero resultado formal o la automatización superficial de renders?"
    },
    {
      pillar: "Co-creación",
      question: "¿Qué tan incorporados tiene los hábitos colaborativos digitales (Behance, GitHub, Moodle 4.x) para que los alumnos editen colaborativamente?"
    },
    {
      pillar: "Accesibilidad",
      question: "¿Utiliza formatos híbridos livianos y asíncronos pensando en los alumnos de bajos recursos o con conectividad intermitente en áreas rurales?"
    },
    {
      pillar: "Sostenibilidad",
      question: "¿Establece pautas éticas para el uso de IA y vela por no sobrecargar digitalmente sus propias horas de andamiaje y la de sus estudiantes?"
    }
  ];

  const handleDiagnosticAnswer = (score: number) => {
    const currentPillar = diagnosticQuestions[diagnostic.currentStep].pillar;
    const nextAnswers = { ...diagnostic.answers, [currentPillar]: score };
    
    if (diagnostic.currentStep < diagnosticQuestions.length - 1) {
      setDiagnostic({
        ...diagnostic,
        currentStep: diagnostic.currentStep + 1,
        answers: nextAnswers
      });
    } else {
      setDiagnostic({
        ...diagnostic,
        answers: nextAnswers,
        isCompleted: true
      });
      triggerToast("¡Diagnóstico completado! Su perfil de madurez académica ha sido actualizado.", "success");
    }
  };

  const restartDiagnostic = () => {
    setDiagnostic({
      currentStep: 0,
      answers: {},
      isCompleted: false
    });
    setShowDiagnostic(true);
  };

  // Global search filtering logic across multiple tabs / items
  const getGlobalSearchResults = () => {
    if (!globalSearchQuery.trim()) return [];
    
    const query = globalSearchQuery.toLowerCase();
    const results: Array<{ id: string; type: string; title: string; subtitle: string; tab: string }> = [];

    // Search pillars
    PILARES_ROCAS.forEach(p => {
      if (p.name.toLowerCase().includes(query) || p.description.toLowerCase().includes(query)) {
        results.push({
          id: p.id,
          type: "Pilar ROCAS",
          title: `ROCAS: ${p.name}`,
          subtitle: p.description,
          tab: "rocas"
        });
      }
    });

    // Search tools
    AI_TOOLS_CATALOG.forEach(t => {
      if (t.name.toLowerCase().includes(query) || t.description.toLowerCase().includes(query) || t.rocasTag.toLowerCase().includes(query)) {
        results.push({
          id: t.id,
          type: "Herramienta de IA",
          title: t.name,
          subtitle: t.description,
          tab: "herramientas"
        });
      }
    });

    // Search decimas
    decimas.forEach(d => {
      if (d.title.toLowerCase().includes(query) || d.content.toLowerCase().includes(query) || d.author.toLowerCase().includes(query)) {
        results.push({
          id: d.id,
          type: "Décima Compartida",
          title: `Décima: ${d.title}`,
          subtitle: `Por ${d.author} (${d.pillar})`,
          tab: "decimas"
        });
      }
    });

    return results;
  };

  const filteredTools = AI_TOOLS_CATALOG.filter(t => {
    const matchesCategory = toolCategoryFilter === "Todo" || t.category === toolCategoryFilter;
    const matchesSearch = t.name.toLowerCase().includes(toolSearchQuery.toLowerCase()) ||
                          t.description.toLowerCase().includes(toolSearchQuery.toLowerCase()) ||
                          t.rocasTag.toLowerCase().includes(toolSearchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const filteredDecimas = decimas.filter(d => {
    const matchesPillar = wallPillarFilter === "Todo" || d.pillar === wallPillarFilter;
    const matchesSearch = d.title.toLowerCase().includes(wallSearchQuery.toLowerCase()) ||
                          d.content.toLowerCase().includes(wallSearchQuery.toLowerCase()) ||
                          d.author.toLowerCase().includes(wallSearchQuery.toLowerCase());
    return matchesPillar && matchesSearch;
  });

  // Simple average of answers if completed
  const calculateMadurezScore = () => {
    const vals = Object.values(diagnostic.answers) as number[];
    if (vals.length === 0) return 68; // Default baseline in screenshot
    const avg = vals.reduce((a: number, b: number) => a + b, 0) / vals.length;
    return Math.round((avg / 5) * 100);
  };

  return (
    <div className={`min-h-screen bg-surface text-on-surface font-sans transition-colors duration-300 ${darkMode ? "dark" : ""}`}>
      
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-16 left-1/2 -translate-x-1/2 z-50 px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 backdrop-blur-md max-w-md border ${
              toastType === "success" 
                ? "bg-primary/95 text-white border-primary-container" 
                : "bg-secondary text-white border-secondary-container"
            }`}
          >
            <Sparkles className="w-5 h-5 shrink-0 text-secondary-container animate-pulse" />
            <p className="text-sm font-semibold">{toastMessage}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global Header Navigation - Fixed on top */}
      <header className="sticky top-0 z-40 bg-surface/85 dark:bg-surface-container-low/95 backdrop-blur-md border-b border-outline-variant h-16 transition-colors duration-300">
        <div className="max-w-7xl mx-auto h-full px-4 flex justify-between items-center">
          
          {/* Logo & Institution Brand */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => { setActiveTab("inicio"); setShowDiagnostic(false); }}>
            <div className="p-1.5 bg-primary rounded-lg text-white dark:bg-primary-container dark:text-on-primary-container shadow-inner">
              <Compass className="w-6 h-6 rotate-45" />
            </div>
            <div>
              <h1 className="font-display font-semibold text-lg text-primary dark:text-primary leading-none">Taller Arkhé</h1>
              <span className="text-[10px] tracking-widest font-mono text-secondary dark:text-on-secondary-container uppercase">Udenar Docente</span>
            </div>
          </div>

          {/* Quick Search trigger & Accessibility Toggles */}
          <div className="flex items-center gap-1.5 md:gap-4">
            
            {/* Quick Search Action Bar Button */}
            <button 
              id="search-trigger"
              onClick={() => setShowSearchModal(true)}
              className="p-2 text-on-surface-variant hover:text-primary hover:bg-surface-container-high rounded-full transition-colors relative flex items-center gap-2"
              title="Búsqueda rápida"
            >
              <Search className="w-5 h-5" />
              <span className="hidden md:inline font-mono text-xs text-outline bg-surface-container border border-outline-variant px-1.5 py-0.5 rounded">Buscar...</span>
            </button>

            {/* Low Data Mode Alert indicator */}
            <div 
              onClick={() => {
                setLowDataMode(!lowDataMode);
                triggerToast(lowDataMode ? "Modo de datos normales restablecido." : "Modo datos bajos activado: imágenes reducidas en opacidad.", "info");
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full cursor-pointer border transition-all text-xs font-mono font-semibold ${
                lowDataMode 
                  ? "bg-secondary text-white border-secondary-container" 
                  : "bg-surface-container border-outline-variant text-on-surface-variant hover:border-outline"
              }`}
            >
              {lowDataMode ? <WifiOff className="w-3.5 h-3.5" /> : <Wifi className="w-3.5 h-3.5" />}
              <span className="hidden md:inline text-[9px] uppercase tracking-wider">{lowDataMode ? "DATOS BAJOS (ON)" : "DATOS NORMALES"}</span>
              <div className={`w-6 h-3 rounded-full relative transition-colors bg-outline-variant ${lowDataMode ? "bg-white" : ""}`}>
                <div className={`absolute top-0.5 w-2 h-2 rounded-full transition-transform bg-primary ${lowDataMode ? "translate-x-3.5 bg-secondary-container" : "translate-x-0.5"}`} />
              </div>
            </div>

            {/* High Contrast Mode Switcher (Dark Mode Toggle) */}
            <button 
              onClick={() => {
                setDarkMode(!darkMode);
                triggerToast(darkMode ? "Modo claro activado" : "Modo oscuro activado para accesibilidad", "info");
              }}
              className="p-2 text-on-surface-variant hover:bg-surface-container hover:text-primary rounded-full transition-colors border border-outline-variant dark:border-outline"
              title="Modo Oscuro / Accesibilidad"
            >
              {darkMode ? <Sun className="w-5 h-5 text-secondary-container animate-spin-slow" /> : <Moon className="w-5 h-5 text-secondary" />}
            </button>

            {/* Simulated mini avatar */}
            <div className="hidden lg:flex items-center gap-2 pl-2 border-l border-outline-variant h-6">
              <User className="w-4 h-4 text-on-surface-variant" />
              <span className="font-mono text-xs text-on-surface-variant truncate max-w-[120px]">{userEmail}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Structural Area - Fluid Grid with 80px side padding in desktop */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 py-8 pb-32 items-stretch grid grid-cols-1">
        
        {/* Banner notifying connectivity restriction */}
        {lowDataMode && (
          <div className="mb-6 bg-secondary-container/30 border-l-4 border-secondary text-on-secondary-container p-4 rounded-r-xl flex items-center justify-between text-sm animate-pulse">
            <div className="flex items-center gap-3">
              <WifiOff className="w-5 h-5 text-secondary" />
              <p>
                <strong>Modo de conectividad intermitente activo (Sur Global)</strong>: Priorizando velocidad, texto plano y andamiaje asíncrono.
              </p>
            </div>
            <button onClick={() => setLowDataMode(false)} className="text-secondary font-bold hover:underline text-xs">Desactivar</button>
          </div>
        )}

        {/* Dynamic Route views with smooth slide transitions */}
        <AnimatePresence mode="wait">
          {activeTab === "inicio" && (
            <motion.div 
              key="inicio" 
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-12 andean-pattern"
            >
              {/* Title Section */}
              <section className="space-y-3">
                <h2 className="font-display font-bold text-4xl text-primary tracking-tight md:text-5xl">
                  Formación Docente: IA en Arquitectura
                </h2>
                <p className="max-w-3xl text-lg text-on-surface-variant font-sans tracking-wide">
                  Gestión pedagógica y herramientas de andamiaje dinámico para la Facultad de Arquitectura - Universidad de Nariño.
                </p>
              </section>

              {/* Hero: ROCAS Diagnostic Progress Card */}
              <section>
                <div className="bg-primary-container text-white rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-xl border border-primary">
                  {/* Andean Pattern overlay */}
                  <div className="absolute inset-0 bg-repeat bg-[size:32px_32px] opacity-10 pointer-events-none andean-pattern" />
                  
                  <div className="relative z-10 grid md:grid-cols-2 gap-8 items-center">
                    <div className="space-y-6">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="bg-secondary text-white font-mono text-xs px-2.5 py-1 rounded">DIAGNÓSTICO</span>
                        <span className="text-on-primary-container font-mono text-xs">FRAMEWORK ROCAS</span>
                      </div>
                      
                      <h3 className="font-display font-semibold text-3xl text-white">Estado de Madurez Académica</h3>
                      
                      <div className="space-y-4">
                        <div className="flex justify-between font-mono text-xs text-on-primary-container">
                          <span>Progreso Docente Promedio</span>
                          <span className="text-secondary-container font-semibold">{calculateMadurezScore()}%</span>
                        </div>
                        {/* Interactive dynamic Progress bar */}
                        <div className="w-full bg-primary h-2 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${calculateMadurezScore()}%` }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                            className="bg-secondary-container h-full rounded-full"
                          />
                        </div>
                        
                        <div className="flex flex-wrap gap-2 pt-2">
                          <span className="bg-primary hover:bg-surface-container/10 border border-secondary/40 text-secondary-container font-mono text-[10px] px-3 py-1 rounded-full">Relevancia</span>
                          <span className="bg-primary hover:bg-surface-container/10 border border-on-primary-container/40 text-on-primary-container font-mono text-[10px] px-3 py-1 rounded-full">Objetividad</span>
                          <span className="bg-primary hover:bg-surface-container/10 border border-on-primary-container/40 text-on-primary-container font-mono text-[10px] px-3 py-1 rounded-full">Consistencia</span>
                        </div>
                      </div>

                      <button 
                        onClick={() => {
                          setShowDiagnostic(true);
                          setActiveTab("rocas");
                        }}
                        className="mt-4 bg-secondary hover:bg-secondary-container text-white hover:text-on-secondary-container font-semibold px-6 py-3 rounded-xl transition-all shadow-md active:scale-95 duration-200 flex items-center gap-2"
                      >
                        {diagnostic.isCompleted ? "Ver Resultados del Diagnóstico" : "Continuar Diagnóstico"}
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Vellum Blueprint Mock Frame */}
                    <div className="relative h-64 md:h-80 bg-primary border border-outline/30 rounded-2xl overflow-hidden shadow-inner flex items-center justify-center">
                      <div className="absolute inset-0 z-0 opacity-45 mix-blend-luminosity grayscale">
                        <img 
                          alt="Blueprint drawing" 
                          src="https://lh3.googleusercontent.com/aida-public/AB6AXuAfYxqBuXwYPNdiRxDd57Sr94uDOZc1cnmL3yh-YS42-OzZ2HqywQb-1PmnRKtJ_pwOGQigprVI0hBkNK_6-6Cxud2BofP6vYJntxRL3HtOg1bm6pPUds7lkXY4N8vh2iEWMl7MJJ3ktX18p5Ni13KPrrJOx0bymgWF9PCu4ID6hdhnegitSsyLtdmuEKyjQLcCUBU6JiXrdwy9z9UUE0xbOhWtpnClsXZ0ZTR_pXBVsrgfpDRi8uUMtTmxccu_WDjGXu9K76hkx3A" 
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-opacity duration-300"
                          style={{ opacity: lowDataMode ? 0.25 : 1 }}
                        />
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-l from-primary-container via-transparent to-primary-container opacity-90" />
                      
                      {/* Metaphor box overlay overlay */}
                      <div className="relative z-10 p-6 text-center max-w-[280px]">
                        <Cpu className="w-10 h-10 text-secondary-container mx-auto mb-3 animate-pulse" />
                        <span className="font-mono text-[10px] uppercase tracking-widest text-on-primary-container">Ecosistema Híbrido</span>
                        <p className="text-xs text-on-primary-container italic mt-2">
                          Evaluando el impacto de redes y asistentes inteligentes en el aula de diseño andino.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Main Menu Bento Grid - Screen 1 */}
              <section className="space-y-6">
                <h4 className="font-display font-semibold text-xl text-primary dark:text-primary">Ejes de Navegación del Programa</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  {/* Featured: Diagnóstico ROCAS */}
                  <div 
                    onClick={() => { setActiveTab("rocas"); }}
                    className="md:col-span-2 cursor-pointer bg-surface-container-lowest dark:bg-surface-container-low border-l-4 border-secondary p-6 rounded-2xl shadow-sm hover:shadow-lg transition-all group duration-300"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-3 bg-secondary-container dark:bg-secondary-container/20 rounded-xl text-on-secondary-container">
                        <Compass className="w-6 h-6" />
                      </div>
                      <ChevronRight className="w-5 h-5 text-outline group-hover:translate-x-2 transition-transform" />
                    </div>
                    <h5 className="font-display font-semibold text-lg text-primary dark:text-primary mb-2">Diagnóstico ROCAS</h5>
                    <p className="text-sm text-on-surface-variant leading-relaxed mb-6">
                      Evaluación estructural de planes de estudio y competencias digitales en arquitectura. Desarrolle un andamiaje adaptativo para su curso.
                    </p>
                    <div className="grid grid-cols-2 gap-4 border-t border-outline-variant pt-4">
                      <div className="flex items-center gap-2 font-mono text-xs text-on-surface-variant">
                        <CheckCircle2 className="w-4 h-4 text-secondary" />
                        <span>12 Módulos</span>
                      </div>
                      <div className="flex items-center gap-2 font-mono text-xs text-on-surface-variant">
                        <Activity className="w-4 h-4 text-on-primary-container" />
                        <span>Análisis en vivo</span>
                      </div>
                    </div>
                  </div>

                  {/* Andamiaje Dinámico */}
                  <div 
                    onClick={() => { setActiveTab("andamiaje"); }}
                    className="cursor-pointer bg-surface-container-lowest dark:bg-surface-container-low border-l-4 border-primary-container p-6 rounded-2xl shadow-sm hover:shadow-lg transition-all group duration-300"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-3 bg-primary-container text-on-primary-container rounded-xl">
                        <Layers className="w-6 h-6" />
                      </div>
                      <ChevronRight className="w-5 h-5 text-outline group-hover:translate-x-2 transition-transform" />
                    </div>
                    <h5 className="font-display font-semibold text-lg text-primary dark:text-primary mb-2">Andamiaje Dinámico</h5>
                    <p className="text-sm text-on-surface-variant leading-relaxed">
                      Soporte modular para el desarrollo de contenidos pedagógicos asistidos por IA. Métricas de contención y guías asíncronas para el docente.
                    </p>
                  </div>

                  {/* Analítica de Redes */}
                  <div 
                    onClick={() => { setActiveTab("herramientas"); }}
                    className="cursor-pointer bg-surface-container-lowest dark:bg-surface-container-low border-l-4 border-tertiary-container p-6 rounded-2xl shadow-sm hover:shadow-lg transition-all group duration-300"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-3 bg-tertiary-container text-on-tertiary-container rounded-xl">
                        <Users className="w-6 h-6" />
                      </div>
                      <ChevronRight className="w-5 h-5 text-outline group-hover:translate-x-2 transition-transform" />
                    </div>
                    <h5 className="font-display font-semibold text-lg text-primary dark:text-primary mb-2">Analítica de Redes</h5>
                    <p className="text-sm text-on-surface-variant leading-relaxed">
                      Visualización de interacciones y nodos de aprendizaje en el ecosistema docente. Transformamos el consumo de redes en producción crítica.
                    </p>
                  </div>

                  {/* Herramientas de IA */}
                  <div 
                    onClick={() => { setActiveTab("herramientas"); }}
                    className="cursor-pointer bg-surface-container-lowest dark:bg-surface-container-low border-l-4 border-primary p-6 rounded-2xl shadow-sm hover:shadow-lg transition-all group duration-300"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-3 bg-surface-container rounded-xl text-primary dark:text-on-primary-container">
                        <Cpu className="w-6 h-6" />
                      </div>
                      <ChevronRight className="w-5 h-5 text-outline group-hover:translate-x-2 transition-transform" />
                    </div>
                    <h5 className="font-display font-semibold text-lg text-primary dark:text-primary mb-2">Herramientas de IA</h5>
                    <p className="text-sm text-on-surface-variant leading-relaxed">
                      Repositorio de modelos y prompts optimizados para diseño, simulaciones bioclimáticas, urbanismo y conceptualización teórica.
                    </p>
                  </div>

                  {/* Co-creación de Décimas (Public Share Tool) */}
                  <div 
                    onClick={() => { setActiveTab("decimas"); }}
                    className="cursor-pointer bg-primary-container text-white border-l-4 border-secondary-container p-6 rounded-2xl shadow-sm hover:shadow-lg transition-all group duration-300 md:col-span-1"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-3 bg-secondary-container rounded-xl text-on-secondary-container">
                        <PenTool className="w-6 h-6" />
                      </div>
                      <Sparkles className="w-5 h-5 text-secondary-container animate-bounce" />
                    </div>
                    <h5 className="font-display font-semibold text-lg text-white mb-2">Taller de Décimas</h5>
                    <p className="text-xs text-on-primary-container leading-relaxed mb-4">
                      Sintetice su sentir y retos docentes en las tradicionales composiciones de 10 líneas. Co-cree con Gemini y compártalas con la comunidad de Nariño de manera pública.
                    </p>
                    <span className="font-mono text-[10px] tracking-widest text-[#adcec1] block uppercase">→ Publicar y Explorar</span>
                  </div>

                </div>
              </section>

              {/* Stats/Engagement Row - Screen 1 */}
              <section className="bg-surface-container border border-outline-variant rounded-2xl p-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                  <div className="space-y-1">
                    <span className="font-display font-bold text-4xl block text-primary dark:text-primary-container">08</span>
                    <span className="text-xs font-mono text-on-surface-variant uppercase tracking-wider">Sesiones Completas</span>
                  </div>
                  <div className="space-y-1">
                    <span className="font-display font-bold text-4xl block text-secondary">24</span>
                    <span className="text-xs font-mono text-on-surface-variant uppercase tracking-wider">Tokens Generados</span>
                  </div>
                  <div className="space-y-1">
                    <span className="font-display font-bold text-4xl block text-on-primary-container">03</span>
                    <span className="text-xs font-mono text-on-surface-variant uppercase tracking-wider">Nodos Activos</span>
                  </div>
                  <div className="space-y-1">
                    <span className="font-display font-bold text-4xl block text-primary dark:text-primary-container">12</span>
                    <span className="text-xs font-mono text-on-surface-variant uppercase tracking-wider">Recursos Guardados</span>
                  </div>
                </div>
              </section>
            </motion.div>
          )}

          {/* ROCAS Diagnostics Timelines & Assessment Wizard */}
          {activeTab === "rocas" && (
            <motion.div 
              key="rocas"
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-12"
            >
              
              {/* Hero Banner */}
              <section className="text-center md:text-left space-y-4">
                <span className="inline-block bg-secondary-container text-on-secondary-container font-mono text-xs tracking-widest px-3 py-1 rounded-full uppercase">
                  Framework ROCAS
                </span>
                <h2 className="font-display font-bold text-4xl text-primary dark:text-primary-container">Diagnóstico Pedagógico</h2>
                <p className="text-lg text-on-surface-variant max-w-3xl leading-relaxed">
                  Evalúe su práctica docente bajo los cinco pilares estructurales diseñados especialmente para la Facultad de Arquitectura de la Universidad de Nariño.
                </p>
              </section>

              {/* Dynamic Assessment Wizard Modal or Block */}
              <section className="max-w-2xl mx-auto">
                <AnimatePresence mode="wait">
                  {showDiagnostic ? (
                    <motion.div 
                      key="wizard"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="bg-surface-container-lowest dark:bg-surface-container-low border-2 border-primary rounded-2xl p-6 md:p-8 shadow-xl"
                    >
                      {!diagnostic.isCompleted ? (
                        <div className="space-y-6">
                          <div className="flex justify-between items-center border-b border-outline-variant pb-4">
                            <div>
                              <span className="text-xs font-mono text-secondary uppercase tracking-widest">Pregunta {diagnostic.currentStep + 1} de 5</span>
                              <h4 className="font-display font-bold text-lg text-primary dark:text-primary uppercase tracking-tight mt-1">Pilar: {diagnosticQuestions[diagnostic.currentStep].pillar}</h4>
                            </div>
                            <button 
                              onClick={() => setShowDiagnostic(false)} 
                              className="p-1.5 hover:bg-surface-container rounded-full text-outline"
                            >
                              <X className="w-5 h-5" />
                            </button>
                          </div>

                          <p className="text-base text-on-surface/90 leading-relaxed font-sans font-medium">
                            {diagnosticQuestions[diagnostic.currentStep].question}
                          </p>

                          <div className="space-y-3 pt-4">
                            <span className="text-xs font-mono text-on-surface-variant block">Seleccione el nivel que mejor representa su estado actual (1: Incipiente, 5: Optimizado):</span>
                            <div className="grid grid-cols-5 gap-2">
                              {[1, 2, 3, 4, 5].map((score) => (
                                <button
                                  key={score}
                                  onClick={() => handleDiagnosticAnswer(score)}
                                  className="py-4 rounded-xl border border-outline-variant text-base font-bold text-primary dark:text-primary hover:bg-secondary-container hover:text-on-secondary-container transition-all hover:scale-105 active:scale-95"
                                >
                                  {score}
                                </button>
                              ))}
                            </div>
                            <div className="flex justify-between text-[11px] font-mono text-outline pt-1">
                              <span>1 - Incipiente (Analógico puro)</span>
                              <span>5 - Avanzado (IA integrada)</span>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-6 text-center">
                          <CheckCircle2 className="w-16 h-16 text-secondary mx-auto animate-bounce" />
                          <h4 className="font-display font-bold text-2xl text-primary dark:text-primary-container">¡Diagnóstico Completado con Éxito!</h4>
                          
                          <div className="bg-surface-container/60 p-4 rounded-xl space-y-4">
                            <p className="text-sm text-on-surface-variant">
                              Su nivel de madurez académica general se sitúa en:
                            </p>
                            <span className="text-5xl font-display font-bold text-secondary tracking-tight block">
                              {calculateMadurezScore()}%
                            </span>
                            
                            {/* Graphical individual pillar scores */}
                            <div className="space-y-3 pt-3 text-left">
                              {Object.entries(diagnostic.answers).map(([pillar, val]) => {
                                const numericVal = val as number;
                                return (
                                  <div key={pillar} className="space-y-1">
                                    <div className="flex justify-between text-xs font-mono">
                                      <span className="capitalize">{pillar}</span>
                                      <span className="font-semibold">{(numericVal / 5) * 100}%</span>
                                    </div>
                                    <div className="h-1.5 w-full bg-surface-container-high rounded-full overflow-hidden">
                                      <div className="h-full bg-secondary" style={{ width: `${(numericVal / 5) * 100}%` }} />
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          <div className="flex gap-4">
                            <button 
                              onClick={restartDiagnostic}
                              className="flex-1 bg-surface-container hover:bg-surface-container-high border border-outline text-on-surface py-3 rounded-xl font-mono text-xs uppercase cursor-pointer"
                            >
                              Volver a Evaluar
                            </button>
                            <button 
                              onClick={() => {
                                setShowDiagnostic(false);
                                triggerToast("Rumbo guardado. El andamiaje se ajusta dinámicamente en su perfil.", "success");
                              }}
                              className="flex-1 bg-primary text-white py-3 rounded-xl font-mono text-xs uppercase cursor-pointer hover:bg-primary-container"
                            >
                              Finalizar y Guardar
                            </button>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  ) : (
                    <motion.div 
                      key="cta"
                      className="bg-surface-container border border-outline-variant rounded-2xl p-8 text-center shadow-sm scaffolding-accent"
                    >
                      <Layers className="w-12 h-12 text-secondary mx-auto mb-4" />
                      <h4 className="font-display font-semibold text-xl text-primary dark:text-primary-container mb-2">Evalúe su Práctica</h4>
                      <p className="text-sm text-on-surface-variant max-w-md mx-auto mb-6">
                        Este diagnóstico tomará aproximadamente 3 minutos y generará un perfil de andamiaje personalizado para su curso ajustado al contexto de la Universidad de Nariño.
                      </p>
                      
                      {diagnostic.isCompleted && (
                        <div className="mb-4 text-xs font-mono text-secondary">
                          Último estado guardado: {calculateMadurezScore()}% de madurez académica.
                        </div>
                      )}

                      <button 
                        onClick={() => setShowDiagnostic(true)}
                        className="bg-primary hover:bg-primary-container text-white py-3 px-8 rounded-xl font-display font-semibold hover:shadow-lg transition-all active:scale-95 duration-200"
                      >
                        Iniciar Diagnóstico ROCAS
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </section>

              {/* TIMELINE OF ROCAS PILLARS - Screens 2 & 4 */}
              <section className="space-y-8">
                <div className="text-center">
                  <h3 className="font-display font-semibold text-xl text-primary dark:text-primary">Ejes Estructurales del Framework ROCAS</h3>
                  <div className="w-12 h-1 bg-secondary mx-auto mt-2" />
                </div>

                <div className="max-w-3xl mx-auto relative px-4">
                  {/* Central timeline line */}
                  <div className="absolute left-6 md:left-1/2 top-0 bottom-0 timeline-line -translate-x-1/2" />

                  <div className="space-y-12">
                    {PILARES_ROCAS.map((p, index) => {
                      const isEven = index % 2 === 0;
                      return (
                        <div key={p.id} className="relative group">
                          <div className={`flex flex-col md:flex-row md:items-center gap-6 ${isEven ? "" : "md:flex-row-reverse"}`}>
                            
                            {/* Content Block */}
                            <div className={`md:w-1/2 ${isEven ? "md:text-right md:pr-8" : "md:text-left md:pl-8"}`}>
                              <span className="inline-block bg-secondary-container text-on-secondary-container px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase mb-2">
                                {p.tagline}
                              </span>
                              <h4 className="font-display font-bold text-lg text-primary dark:text-primary-container capitalize">{p.name}</h4>
                              <p className="text-sm text-on-surface-variant mt-1 leading-relaxed">
                                {p.description}
                              </p>
                              <span className="text-xs italic text-secondary block mt-2 font-mono">
                                Contexto local: {p.surGlobalContext}
                              </span>
                            </div>

                            {/* Circle Marker */}
                            <div className="z-10 bg-primary-container dark:bg-primary text-secondary-container p-3 rounded-full border-4 border-surface shadow-md absolute left-0 md:left-1/2 -translate-x-1/2 hover:scale-110 hover:bg-secondary hover:text-white transition-all cursor-pointer">
                              <span className="font-mono text-xs font-semibold uppercase">{p.name[0]}</span>
                            </div>

                            {/* Outer Balance item */}
                            <div className="hidden md:block md:w-1/2" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* Campus PASTO Illustration decorative banner */}
              <section className="opacity-90">
                <div className="h-72 rounded-3xl overflow-hidden border border-outline-variant relative">
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/85 to-transparent z-10" />
                  <img 
                    alt="Facultad de Arquitectura Campus" 
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuDCvP1-MKWUoq-3t_7FefS0OI6J7DynoMjYR5ERbH81yJA5fFwmQhSPuKElyKOjZSmq8zAQTURqXc8vWXkb7PGnpOqqHomJqXPt53uKTCvzlfpI6_E9W1n8XelDx8mhkMuvSzg5xmTWd95SU5HQR050CmGliXFFcfm165DRKCPdow9qQ-GmnWQHjQb94BqKptUOB5ZWxtxHrfDkOZYOnla12QqqLXUChPr706xKWcIh5zFuqYCcmCuZKeCrCSyGOigya7ysKdyKx4w" 
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover grayscale mix-blend-overlay"
                    style={{ opacity: lowDataMode ? 0.3 : 1 }}
                  />
                  <div className="absolute bottom-6 left-6 z-20 space-y-1">
                    <p className="text-white font-mono text-[10px] bg-primary/60 backdrop-blur-md px-3 py-1 rounded-full uppercase tracking-wider">
                      VISTA DEL CAMPUS - PASTO, NARIÑO
                    </p>
                    <h5 className="text-white font-display text-sm">Facultad de Arquitectura - Universidad de Nariño</h5>
                  </div>
                </div>
              </section>

            </motion.div>
          )}

          {/* ANDAMIAJE VIEW - Screen 4 */}
          {activeTab === "andamiaje" && (
            <motion.div 
              key="andamiaje"
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-12"
            >
              
              {/* Construction Metaphor Hero */}
              <section className="bg-surface-container-low p-6 md:p-8 rounded-3xl relative overflow-hidden">
                <div className="absolute inset-0 bg-repeat bg-[size:24px_24px] opacity-10 pointer-events-none andean-pattern" />
                
                <div className="relative z-10 grid md:grid-cols-2 gap-8 items-center">
                  <div className="space-y-4">
                    <span className="font-mono text-[10px] bg-secondary-container text-on-secondary-container px-3 py-1 rounded-full uppercase tracking-widest font-bold">
                      MÓDULO ACADÉMICO
                    </span>
                    <h2 className="font-display font-bold text-4xl text-primary dark:text-primary-container">Andamiaje Dinámico</h2>
                    <p className="text-base text-on-surface-variant leading-relaxed">
                      En la arquitectura, el andamio es una estructura temporal que sostiene el progreso. En pedagogía, es el soporte ajustable que el docente ofrece para que el estudiante alcance niveles superiores de autonomía.
                    </p>
                  </div>

                  <div className="relative h-64 md:h-80 w-full flex items-center justify-center">
                    <img 
                      alt="Scaffolding andamiaje metal" 
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuBn_nCrJq7ft8yAaICG86qq35dKcO8rwvWC576ozgVRuGV2DuVha88tLDJy30fG-28Fa1GtQE-n9XzTK2m5YcbNOGM1V9rMoZeXLikCLfiDDY5RqALjzYRzR_M7FU9kwuc_DFpicGW2Tpaw0d537qcPnzi4eZBomgd7o33zC9YHCQqjpEfmSo0kSdce2ZoJubBm-uezpyulHopAlqCz-jdjQCITnqvjuNpOmULfkTeNYB-Kj8pcLmgFbqolJAeMbirKTbNk4f0FKT4" 
                      referrerPolicy="no-referrer"
                      className="rounded-2xl shadow-lg object-cover w-full h-full grayscale mix-blend-luminosity contrast-125"
                      style={{ opacity: lowDataMode ? 0.2 : 1 }}
                    />
                    <div className="absolute -bottom-4 -right-2 bg-primary text-white p-4 rounded-2xl shadow-xl border border-outline">
                      <span className="font-mono text-[9px] block uppercase tracking-widest text-[#adcec1]">METÁFORA</span>
                      <p className="font-display italic text-sm text-secondary-container font-medium">"Estructura que guía, no que limita."</p>
                    </div>
                  </div>
                </div>
              </section>

              {/* Scaffolding step analysis */}
              <section className="grid md:grid-cols-2 gap-8">
                
                {/* Step 1 */}
                <div className="scaffolding-accent bg-surface-container p-6 rounded-r-2xl shadow-sm space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="bg-primary text-white w-10 h-10 flex items-center justify-center rounded-full font-display font-bold text-lg shrink-0">1</div>
                    <div>
                      <h4 className="font-display font-medium text-lg text-primary dark:text-primary-container">Analizar patrones de fricción</h4>
                      <p className="text-sm text-on-surface-variant mt-2 leading-relaxed">
                        Identifique los puntos de fricción comunes en el proceso proyectual. Utilice diagramas de flujo para mapear dónde el estudiante requiere mayor soporte técnico o conceptual.
                      </p>
                      
                      <div className="mt-4 p-4 bg-surface-container-low rounded-xl border border-outline-variant flex items-center gap-3">
                        <Activity className="w-5 h-5 text-secondary" />
                        <div>
                          <span className="font-mono text-[10px] uppercase block leading-none font-bold text-secondary">Módulo Analítico</span>
                          <span className="text-xs text-on-surface">Detección de Vacíos Cognitivos</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="scaffolding-accent bg-surface-container p-6 rounded-r-2xl shadow-sm space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="bg-primary text-white w-10 h-10 flex items-center justify-center rounded-full font-display font-bold text-lg shrink-0">2</div>
                    <div>
                      <h4 className="font-display font-medium text-lg text-primary dark:text-primary-container">Personalizar retroalentación</h4>
                      <p className="text-sm text-on-surface-variant mt-2 leading-relaxed">
                        Ajuste la intensidad del andamiaje según la respuesta del estudiante. Menos guía para los avanzados, más diagramas tácticos para los que inician la exploración formal.
                      </p>
                      
                      <div className="mt-4 p-4 bg-surface-container-low rounded-xl border border-outline-variant flex items-center gap-3">
                        <Compass className="w-5 h-5 text-secondary" />
                        <div>
                          <span className="font-mono text-[10px] uppercase block leading-none font-bold text-secondary">Módulo Gradual</span>
                          <span className="text-xs text-on-surface">Ajuste de Carga Dinámica en taller</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Local Context section on connectivity */}
              <section className="bg-primary-container text-white rounded-3xl p-6 md:p-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <WifiOff className="w-24 h-24" />
                </div>
                <div className="relative z-10 max-w-3xl space-y-6">
                  <div className="flex items-center gap-3">
                    <WifiOff className="w-6 h-6 text-on-secondary-container" />
                    <h4 className="font-display font-bold text-xl text-secondary-container">Contexto Local: Baja Conectividad</h4>
                  </div>
                  
                  <p className="text-base text-[#adcec1] leading-relaxed">
                    En la Universidad de Nariño, reconocemos las brechas digitales de nuestro territorio. El "Andamiaje Dinámico" no depende únicamente de la red de banda ancha; está optimizado para interfaces de bajo consumo y soluciones asíncronas móviles.
                  </p>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="bg-white/5 border border-white/10 p-4 rounded-xl">
                      <span className="block font-mono text-[10px] text-secondary-container mb-1 uppercase font-bold">Modo Datos Bajos</span>
                      <p className="text-xs text-on-primary-container">Priorización de texto estructurado y diagramas vectoriales ligeros sobre video de alta resolución.</p>
                    </div>
                    <div className="bg-white/5 border border-white/10 p-4 rounded-xl">
                      <span className="block font-mono text-[10px] text-secondary-container mb-1 uppercase font-bold">Sincronización Asíncrona</span>
                      <p className="text-xs text-on-primary-container">Navegación offline de módulos de formación para consulta en zonas rurales o veredas.</p>
                    </div>
                  </div>
                </div>
              </section>

              {/* Visual geometric support: floor plan layout icon */}
              <div className="text-center py-6">
                <div className="inline-block p-6 border-2 border-dashed border-outline-variant rounded-full relative">
                  <Layers className="w-12 h-12 text-primary dark:text-primary-container animate-pulse" />
                </div>
                <div className="mt-4 font-mono text-[10px] uppercase tracking-widest text-outline">
                  Estructura de Apoyo Pedagógico
                </div>
              </div>

            </motion.div>
          )}

          {/* HERRAMIENTAS CHIPS & BENTO CATALOG - Screen 3 */}
          {activeTab === "herramientas" && (
            <motion.div 
              key="herramientas"
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-8"
            >
              
              {/* Filter section Header */}
              <section className="space-y-4">
                <div className="flex items-center gap-2">
                  <span className="bg-secondary-container text-on-secondary-container px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase">
                    Catálogo Académico
                  </span>
                </div>
                <h2 className="font-display font-bold text-4xl text-primary dark:text-primary-container text-left leading-none">Herramientas de Inteligencia Artificial</h2>
                <p className="text-sm text-on-surface-variant max-w-3xl">
                  Explora el ecosistema de herramientas de IA recomendadas para el andamiaje pedagógico en la Facultad de Arquitectura, adaptadas a diversos contextos de conectividad regional del Sur Global (Nariño).
                </p>
              </section>

              {/* Responsive query input & Category chips filter - Combined */}
              <section className="bg-surface-container border border-outline-variant p-4 rounded-2xl flex flex-col md:flex-row justify-between items-center gap-4">
                
                {/* Embedded quick tools query input */}
                <div className="relative w-full md:max-w-xs">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-outline" />
                  <input 
                    type="text" 
                    placeholder="Filtrar catálogo..." 
                    value={toolSearchQuery}
                    onChange={(e) => setToolSearchQuery(e.target.value)}
                    className="w-full bg-surface dark:bg-surface-container-lowest text-xs pl-9 pr-6 py-2.5 rounded-xl border border-outline-variant focus:outline-none focus:border-secondary"
                  />
                  {toolSearchQuery && (
                    <button onClick={() => setToolSearchQuery("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-outline hover:text-primary">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Categories */}
                <div className="flex flex-wrap gap-2 justify-end w-full md:w-auto">
                  {["Todo", "Generación", "Análisis", "Visualización"].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setToolCategoryFilter(cat)}
                      className={`px-4 py-2 rounded-full border text-[11px] font-mono transition-colors text-xs font-semibold uppercase ${
                        toolCategoryFilter === cat 
                          ? "bg-primary text-white border-primary-container" 
                          : "border-outline-variant text-on-surface-variant hover:bg-surface-container-high"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </section>

              {/* Tools list */}
              <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTools.length > 0 ? (
                  filteredTools.map((t) => (
                    <article 
                      key={t.id} 
                      className="scaffolding-accent bg-surface-container-lowest dark:bg-surface-container-low border border-outline-variant rounded-2xl p-6 flex flex-col justify-between hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1"
                    >
                      <div>
                        {/* Title and metadata tag */}
                        <div className="flex justify-between items-start mb-4">
                          <span className="font-mono text-[10px] font-bold text-secondary bg-secondary-fixed dark:bg-secondary/20 px-2 py-1 rounded">
                            {t.rocasTag}
                          </span>
                          <span className="text-xs font-semibold px-2 py-0.5 rounded bg-surface border border-outline-variant font-mono uppercase tracking-wider">{t.category}</span>
                        </div>

                        <h4 className="font-display font-semibold text-lg text-primary dark:text-primary mb-2">{t.name}</h4>
                        <p className="text-sm text-on-surface-variant leading-relaxed mb-6 font-sans">
                          {t.description}
                        </p>
                      </div>

                      {/* Connection adaptation widget */}
                      <div className="mt-auto">
                        <div className="flex items-center gap-3 p-3 bg-tertiary-fixed dark:bg-tertiary-container/30 text-on-tertiary-fixed dark:text-on-tertiary-container border border-tertiary-fixed-dim rounded-xl">
                          <CheckCircle2 className="w-4 h-4 shrink-0 text-secondary" />
                          <div>
                            <span className="block font-mono text-[9px] uppercase tracking-wider font-bold">Variante Baja Conectividad</span>
                            <span className="text-xs text-on-surface font-sans">{t.lowConnectivityInfo}</span>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))
                ) : (
                  <div className="col-span-full py-12 text-center text-outline">
                    Ninguna herramienta coincide con los criterios de búsqueda. Modifique el filtro.
                  </div>
                )}
              </section>

              {/* Footnote support banner - Screen 3 */}
              <aside className="p-6 md:p-8 bg-surface-container border border-outline-variant rounded-2xl flex flex-col md:flex-row items-center gap-6 relative overflow-hidden">
                <div className="relative z-10 flex-1 space-y-4">
                  <h4 className="font-display font-semibold text-2xl text-primary dark:text-primary-container">Andamiaje en el Sur Global</h4>
                  <p className="text-sm text-on-surface-variant max-w-xl leading-relaxed">
                    Nuestro catálogo prioriza sistemas que permiten la descarga offline, empaque asíncrono o uso ligero de canales como WhatsApp y correo. Garantizamos que el docente y el alumno en veredas con conectividad intermitente mantengan el ritmo académico intacto.
                  </p>
                  
                  <div className="flex gap-4">
                    <button 
                      onClick={() => triggerToast("Solicitud de licencia enviada a decanatura de Arquitectura.", "success")}
                      className="bg-primary hover:bg-primary-container text-white text-xs font-mono font-bold uppercase tracking-wider px-5 py-3 rounded-xl hover:shadow-lg transition-transform duration-200 active:scale-95"
                    >
                      Solicitar Licencia
                    </button>
                    <button 
                      onClick={() => triggerToast("Construyendo manuales PDF ligeros...", "info")}
                      className="text-primary underline font-mono text-xs uppercase hover:bg-surface-container-high px-4 py-3 rounded-xl transition-colors"
                    >
                      Ver Guías Técnicas
                    </button>
                  </div>
                </div>

                <div className="w-full md:w-1/3 aspect-video md:aspect-square bg-surface-container-high rounded-2xl overflow-hidden border border-outline-variant relative">
                  <img 
                    alt="Sustainable Architecture Wood model" 
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuD96N94WmW7tKYxErbj6weufOyGAZJR9_Iuw6SEchNIrQ7hoxAggFyk1JAQSOmRcuCphjrv9pH60gNYWYFXCJDKlFc2NGvoDH1rmGnOS-j4coZxcsUzm0or8CmMQJcbKqu-BvWtb7Nj2emXpfpoPRi3qn1toeTTa809Oh_5FTAxc3YY0V8w-g1R7zeoBd8GCQhwoYNdhOm7JhI2X2fjRvZVSZ2aGq_-SmnzpjNCC3HT7HXr-EL20M_Y0DhraGWpGpWxe-lV5kIJBQg"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover grayscale mix-blend-color-burn"
                    style={{ opacity: lowDataMode ? 0.3 : 1 }}
                  />
                  <div className="absolute inset-0 bg-primary/20 z-0" />
                </div>
              </aside>

            </motion.div>
          )}

          {/* COMPOSITIONS & SHARING OF DECIMAS - Dynamic Public Wall */}
          {activeTab === "decimas" && (
            <motion.div 
              key="decimas"
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-12"
            >
              
              {/* Page header */}
              <section className="space-y-4">
                <span className="inline-block bg-secondary-container text-on-secondary-container font-mono text-xs tracking-widest px-3 py-1 rounded-full uppercase">
                  Co-Creación & Tradición
                </span>
                <h2 className="font-display font-bold text-4xl text-primary dark:text-primary-container">Composición y Publicación de Décimas</h2>
                <p className="text-base text-on-surface-variant max-w-4xl leading-relaxed">
                  Las <strong>décimas espinelas</strong> son composiciones poéticas de 10 líneas de profunda tradición en el departamento de Nariño. Le invitamos a utilizar los pilares del Framework ROCAS para expresar sus percepciones y compartir sus reflexiones de forma pública con todo el cuerpo académico.
                </p>
              </section>

              {/* CO-CREATIVE WORKSHOP (Gemini model helper) */}
              <section className="bg-surface-container border border-outline-variant rounded-3xl p-6 md:p-8 grid md:grid-cols-12 gap-8 shadow-sm">
                
                {/* Form column */}
                <div className="md:col-span-5 space-y-6">
                  <div>
                    <h3 className="font-display font-bold text-lg text-primary dark:text-primary-container flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-secondary" />
                      Taller Creativo con IA
                    </h3>
                    <p className="text-xs text-on-surface-variant mt-1">Especifique el tema y Gemini compondrá una décima estructurada.</p>
                  </div>

                  {/* Form fields */}
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-xs font-mono font-bold uppercase tracking-wider block text-on-surface-variant">Pilar de Inspiración</label>
                      <select 
                        value={selectedPillar} 
                        onChange={(e) => setSelectedPillar(e.target.value)}
                        className="w-full bg-surface dark:bg-surface-container-lowest text-sm p-3 rounded-xl border border-outline-variant focus:outline-none focus:border-secondary"
                      >
                        <option value="Relevancia">Relevancia (Contexto local de Pasto/Nariño)</option>
                        <option value="Objetivos">Objetivos (Pensamiento sistémico y espacial)</option>
                        <option value="Co-creación">Co-creación (Modelado digital y Moodle)</option>
                        <option value="Accesibilidad">Accesibilidad (Baja conectividad, asíncrona)</option>
                        <option value="Sostenibilidad">Sostenibilidad (Égida ética y balance docente)</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-mono font-bold uppercase tracking-wider block text-on-surface-variant">Apuntes o Palabras Clave (Opcional)</label>
                      <textarea 
                        rows={3}
                        placeholder="Ej. Volcán Galeras, tulpas andinas, vientos, desmotivación por celulares..."
                        value={extraContext}
                        onChange={(e) => setExtraContext(e.target.value)}
                        className="w-full bg-surface dark:bg-surface-container-lowest text-xs p-3 rounded-xl border border-outline-variant focus:outline-none focus:border-secondary"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-mono font-bold uppercase tracking-wider block text-on-surface-variant">Su Nombre / Firma</label>
                      <input 
                        type="text" 
                        placeholder="Ej. Arq. Diana Pastora"
                        value={authorName}
                        onChange={(e) => setAuthorName(e.target.value)}
                        className="w-full bg-surface dark:bg-surface-container-lowest text-xs p-3 rounded-xl border border-outline-variant focus:outline-none focus:border-secondary"
                      />
                    </div>

                    <button 
                      onClick={handleGenerateWithAI}
                      disabled={aiGenerating}
                      className="w-full bg-primary hover:bg-primary-container text-white py-4 rounded-xl font-display font-semibold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      {aiGenerating ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Escribiendo con Gemini...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-5 h-5 text-secondary-container" />
                          <span>Generar Décima con IA</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Draft paper display preview column */}
                <div className="md:col-span-7 flex flex-col justify-between h-full bg-surface dark:bg-surface-container-lowest border border-dashed border-outline-variant rounded-2xl p-6 relative">
                  
                  {/* Watermark Andean motif */}
                  <div className="absolute inset-x-0 bottom-0 top-0 pointer-events-none opacity-5 bg-[size:40px_40px] andean-pattern" />

                  {hasDraft ? (
                    <div className="space-y-4 relative z-10">
                      <div className="flex justify-between items-start border-b border-outline-variant pb-2">
                        <div>
                          <span className="font-mono text-[9px] uppercase tracking-wider text-secondary">Borrador Generado</span>
                          <input 
                            type="text" 
                            value={currentDraftTitle} 
                            onChange={(e) => setCurrentDraftTitle(e.target.value)}
                            className="font-display font-bold text-lg text-primary dark:text-primary-container bg-transparent border-none p-0 focus:outline-none focus:ring-0 w-full"
                          />
                        </div>
                        <span className="bg-secondary-container text-on-secondary-container px-2 py-0.5 rounded text-[10px] font-mono capitalize">
                          {selectedPillar}
                        </span>
                      </div>

                      {/* Poetry area */}
                      <textarea
                        rows={10}
                        value={currentDraftContent}
                        onChange={(e) => setCurrentDraftContent(e.target.value)}
                        className="w-full bg-surface-container-low dark:bg-surface-container-low italic font-mono text-center text-xs md:text-sm p-4 rounded-xl leading-relaxed focus:outline-none focus:ring-0 border border-outline-variant"
                      />

                      {/* Explanation */}
                      <div className="space-y-1">
                        <span className="font-mono text-[9px] block text-outline font-bold">Relación Educativa:</span>
                        <p className="text-xs text-on-surface-variant font-sans italic bg-surface-container-low dark:bg-surface-container-low p-3 rounded-lg leading-relaxed">
                          {currentDraftExplanation}
                        </p>
                      </div>

                      <div className="flex gap-4 pt-4 border-t border-outline-variant">
                        <button 
                          onClick={() => setHasDraft(false)}
                          className="flex-1 bg-surface-container hover:bg-surface-container-high border border-outline py-3 rounded-xl font-mono text-xs uppercase cursor-pointer"
                        >
                          Limpiar
                        </button>
                        <button 
                          onClick={handlePublishDecima}
                          className="flex-grow bg-secondary hover:bg-secondary-container text-white hover:text-on-secondary-container font-display font-semibold py-3 rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Share2 className="w-4 h-4" />
                          <span>Compartir Públicamente</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col justify-center items-center text-center py-12 text-outline space-y-4">
                      <div className="p-4 bg-surface-container rounded-full text-secondary">
                        <PenTool className="w-8 h-8" />
                      </div>
                      <div>
                        <h4 className="font-display font-medium text-sm text-primary dark:text-primary-container mb-1">Ninguna composición en curso</h4>
                        <p className="text-xs max-w-[320px] mx-auto leading-relaxed">
                          Seleccione un pilar del Framework en el formulario de la izquierda y presione "Generar Décima" para iniciar el taller interactivo.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </section>

              {/* PUBLIC WALL - Visual showcase of shared decimas */}
              <section id="muro-publico" className="space-y-6">
                <div className="border-b border-outline-variant pb-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <h3 className="font-display font-bold text-2xl text-primary dark:text-primary-container">Muro de Décimas Co-creadas</h3>
                    <p className="text-xs text-on-surface-variant">Vea y apoye las producciones que el cuerpo docente andino ha compartido.</p>
                  </div>

                  {/* Filter panel */}
                  <div className="flex flex-wrap gap-2 w-full md:w-auto">
                    {/* Secondary Wall Pillar Filter */}
                    <select 
                      value={wallPillarFilter} 
                      onChange={(e) => setWallPillarFilter(e.target.value)}
                      className="bg-surface-container border border-outline-variant text-[11px] font-mono p-2 rounded-xl focus:outline-none"
                    >
                      <option value="Todo">Filtro por Pilar: Todo</option>
                      <option value="Relevancia">Relevancia</option>
                      <option value="Objetivos">Objetivos</option>
                      <option value="Co-creación">Co-creación</option>
                      <option value="Accesibilidad">Accesibilidad</option>
                      <option value="Sostenibilidad">Sostenibilidad</option>
                    </select>

                    <input 
                      type="text" 
                      placeholder="Buscar en el muro..." 
                      value={wallSearchQuery}
                      onChange={(e) => setWallSearchQuery(e.target.value)}
                      className="bg-surface-container border border-outline-variant text-[11px] font-mono p-2 rounded-xl focus:outline-none w-full md:w-40"
                    />
                  </div>
                </div>

                {/* Wall grid layout */}
                {decimasLoading ? (
                  <div className="text-center py-12">
                    <div className="w-8 h-8 border-4 border-secondary border-t-transparent rounded-full animate-spin mx-auto" />
                    <p className="text-xs font-mono text-outline mt-3">Cargando muro de décimas...</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredDecimas.length > 0 ? (
                      filteredDecimas.map((d) => (
                        <div 
                          key={d.id}
                          className="bg-surface-container-lowest dark:bg-surface-container-low border border-outline-variant rounded-2xl p-6 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow relative overflow-hidden"
                        >
                          <div className="absolute inset-0 bg-repeat bg-[size:32px_32px] opacity-5 pointer-events-none andean-pattern" />
                          
                          <div className="space-y-4 relative z-10">
                            {/* Card Header tag */}
                            <div className="flex justify-between items-center border-b border-outline-variant pb-2">
                              <div>
                                <h5 className="font-display font-semibold text-base text-primary dark:text-primary-container">{d.title}</h5>
                                <span className="text-[10px] text-outline font-mono block">Por {d.author} — {d.date}</span>
                              </div>
                              <span className="bg-secondary/10 text-secondary dark:bg-secondary/20 px-2 py-0.5 rounded text-[10px] font-mono leading-none capitalize">
                                {d.pillar || d.topic}
                              </span>
                            </div>

                            {/* Poetic Content */}
                            <p className="italic font-mono text-xs whitespace-pre-line text-center text-on-surface leading-relaxed py-2 bg-surface-container-low/40 rounded-xl">
                              {d.content}
                            </p>
                          </div>

                          {/* Action footer */}
                          <div className="flex justify-between items-center border-t border-outline-variant pt-3 mt-6">
                            <button 
                              onClick={() => {
                                navigator.clipboard.writeText(`"${d.title}" por ${d.author}: \n\n${d.content}`);
                                triggerToast("¡Copiado al portapapeles!", "success");
                              }}
                              className="text-[10px] font-mono text-outline hover:text-primary flex items-center gap-1.5"
                            >
                              <Share2 className="w-3.5 h-3.5" />
                              <span>Copiar</span>
                            </button>

                            <button 
                              onClick={() => handleLikeDecima(d.id)}
                              className="flex items-center gap-1.5 text-xs text-secondary hover:text-red-500 font-bold p-1 bg-secondary/10 hover:bg-red-500/10 rounded-lg transition-colors"
                            >
                              <Heart className="w-4 h-4 shrink-0 fill-current" />
                              <span>{d.likes || 0}</span>
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="col-span-full py-12 text-center text-outline">
                        No hay décimas compartidas para esta búsqueda. ¡Sea el primero en co-crear y compartir!
                      </div>
                    )}
                  </div>
                )}
              </section>

            </motion.div>
          )}

          {/* PERFIL / LOGIN - Screen 5 */}
          {activeTab === "perfil" && (
            <motion.div 
              key="perfil"
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="max-w-md mx-auto relative py-12"
            >
              
              <div className="bg-surface-container-lowest dark:bg-surface-container-low border border-outline-variant rounded-2xl p-8 shadow-xl relative overflow-hidden text-center space-y-8">
                
                {/* Visual header */}
                <div className="space-y-4">
                  <div className="inline-flex p-4 bg-primary-container text-on-primary-container rounded-full shadow-inner">
                    <Compass className="w-10 h-10 rotate-45" />
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-2xl text-primary dark:text-primary-container">Bienvenido a Taller Arkhé</h2>
                    <p className="text-xs text-on-surface-variant max-w-[280px] mx-auto mt-1">
                      Plataforma de formación docente en IA para la Facultad de Arquitectura - Universidad de Nariño.
                    </p>
                  </div>
                </div>

                {/* Account info or mock actions */}
                <div className="space-y-6">
                  {userLogged ? (
                    <div className="space-y-4">
                      {/* Active profile card */}
                      <div className="p-4 bg-surface rounded-xl border border-outline-variant flex items-center gap-3 text-left">
                        <div className="w-10 h-10 bg-secondary-container text-on-secondary-container rounded-full flex items-center justify-center font-bold font-mono">
                          {userEmail[0].toUpperCase()}
                        </div>
                        <div className="truncate flex-1">
                          <span className="text-xs font-mono text-secondary block uppercase tracking-wider">Docente Activo</span>
                          <span className="text-sm font-semibold text-on-surface truncate block">{userEmail}</span>
                        </div>
                      </div>

                      {/* Dynamic info metrics */}
                      <div className="grid grid-cols-2 gap-3 font-mono text-left">
                        <div className="bg-surface-container-low p-3 rounded-lg text-center">
                          <span className="text-secondary font-bold block text-lg">{calculateMadurezScore()}%</span>
                          <span className="text-[9px] text-outline uppercase tracking-wider block">Madurez ROCAS</span>
                        </div>
                        <div className="bg-surface-container-low p-3 rounded-lg text-center">
                          <span className="text-primary font-bold block text-lg">{decimas.filter(d => d.author.includes(userEmail) || d.author.includes("Arthax")).length}</span>
                          <span className="text-[9px] text-outline uppercase tracking-wider block">Décimas Mías</span>
                        </div>
                      </div>

                      <button 
                        onClick={() => {
                          setUserLogged(false);
                          triggerToast("Sesión institucional finalizada.", "info");
                        }}
                        className="w-full flex items-center justify-center gap-2 border border-outline text-on-surface hover:bg-surface-container-high py-3 rounded-xl transition-all cursor-pointer font-mono text-xs uppercase"
                      >
                        <LogOut className="w-4 h-4 text-outline" />
                        <span>Cerrar Sesión</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Google login mock button - Screen 5 */}
                      <button 
                        onClick={() => {
                          setUserLogged(true);
                          triggerToast("Acceso simulado concedido para: " + userEmail, "success");
                        }}
                        className="w-full flex items-center justify-center gap-3 bg-surface hover:bg-surface-container-low border border-outline text-primary font-display font-semibold py-3.5 px-6 rounded-xl transition-all active:scale-95 duration-100 shadow-sm grow cursor-pointer"
                      >
                        {/* Google symbol */}
                        <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
                          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                        </svg>
                        <span>Continuar con Google</span>
                      </button>

                      <div className="flex items-center gap-2">
                        <div className="flex-grow h-px bg-outline-variant" />
                        <span className="font-mono text-[9px] text-[#727975] uppercase px-2">Acceso Institucional</span>
                        <div className="flex-grow h-px bg-outline-variant" />
                      </div>
                    </div>
                  )}

                  {/* Standard screen 5 ochre gold citation */}
                  <div className="p-4 border-l-4 border-secondary bg-surface-container-low text-left rounded-r-xl">
                    <p className="text-xs text-on-surface-variant italic leading-relaxed">
                      "La estructura de la educación es el andamiaje del futuro."
                    </p>
                  </div>
                </div>

                {/* Terms disclaimer */}
                <div className="pt-6 border-t border-outline-variant">
                  <p className="text-[10px] font-mono text-on-surface-variant leading-relaxed">
                    Al continuar, aceptas nuestros <span className="text-secondary font-bold hover:underline cursor-pointer">términos de servicio</span> y <span className="text-secondary font-bold hover:underline cursor-pointer">política de privacidad</span>.
                  </p>
                </div>
              </div>

              {/* Decorative motif element */}
              <div className="absolute bottom-4 right-4 w-64 h-64 opacity-5 pointer-events-none translate-x-1/2 translate-y-1/2">
                <Layers className="w-48 h-48" />
              </div>

            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Global Quick Search Modal Panel with advanced filters - Matches search guidelines */}
      <AnimatePresence>
        {showSearchModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-primary/45 backdrop-blur-md flex items-start justify-center p-4 pt-20"
          >
            <motion.div 
              initial={{ scale: 0.95, y: -20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: -20 }}
              className="bg-surface dark:bg-surface-container text-on-surface w-full max-w-lg rounded-2xl shadow-2xl border border-outline overflow-hidden"
            >
              
              {/* Search form box header */}
              <div className="p-4 border-b border-outline-variant flex items-center justify-between gap-3">
                <Search className="w-5 h-5 text-secondary shrink-0" />
                <input 
                  type="text" 
                  placeholder="Escriba para buscar en herramientas, ROCAS o décimas..." 
                  value={globalSearchQuery}
                  onChange={(e) => setGlobalSearchQuery(e.target.value)}
                  autoFocus
                  className="w-full bg-transparent text-sm border-none focus:outline-none focus:ring-0"
                />
                <button 
                  onClick={() => setShowSearchModal(false)}
                  className="p-1 hover:bg-surface-container rounded-full text-outline"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Advanced search filter tabs */}
              <div className="bg-surface-container-low px-4 py-2 flex items-center gap-2 border-b border-outline-variant text-[10px] font-mono font-bold uppercase tracking-wide">
                <Filter className="w-3.5 h-3.5 text-outline" />
                <span>Filtrar por:</span>
                <div className="flex gap-1.5 pl-1">
                  {[
                    { id: "all", label: "Todo" },
                    { id: "pillars", label: "Pilares ROCAS" },
                    { id: "tools", label: "Herramientas" },
                    { id: "decimas", label: "Décimas" }
                  ].map((filter) => (
                    <button
                      key={filter.id}
                      onClick={() => setSearchFilterType(filter.id)}
                      className={`px-2 py-0.5 rounded transition-colors ${
                        searchFilterType === filter.id 
                          ? "bg-secondary text-white" 
                          : "text-on-surface-variant hover:bg-surface-container-high"
                      }`}
                    >
                      {filter.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Search results scroll area */}
              <div className="max-h-80 overflow-y-auto p-2 custom-scrollbar">
                {globalSearchQuery.trim() ? (
                  (() => {
                    const unfiltered = getGlobalSearchResults();
                    const filtered = unfiltered.filter(item => {
                      if (searchFilterType === "all") return true;
                      if (searchFilterType === "pillars") return item.type === "Pilar ROCAS";
                      if (searchFilterType === "tools") return item.type === "Herramienta de IA";
                      if (searchFilterType === "decimas") return item.type === "Décima Compartida";
                      return true;
                    });

                    if (filtered.length > 0) {
                      return filtered.map((res) => (
                        <div 
                          key={res.id + res.tab}
                          onClick={() => {
                            setActiveTab(res.tab);
                            setShowSearchModal(false);
                            if (res.tab === "decimas") {
                              setTimeout(() => {
                                const el = document.getElementById("muro-publico");
                                if (el) el.scrollIntoView({ behavior: "smooth" });
                              }, 150);
                            }
                          }}
                          className="p-3 rounded-xl hover:bg-surface-container cursor-pointer transition-colors flex justify-between items-center text-left"
                        >
                          <div>
                            <span className="font-mono text-[9px] uppercase tracking-wider text-secondary leading-none">{res.type}</span>
                            <h5 className="font-display font-semibold text-sm text-on-surface mt-1">{res.title}</h5>
                            <p className="text-xs text-on-surface-variant line-clamp-1 mt-0.5">{res.subtitle}</p>
                          </div>
                          <span className="font-mono text-[10px] text-outline uppercase tracking-wider flex items-center gap-1">
                            <span>Ir</span>
                            <CornerDownRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      ));
                    } else {
                      return (
                        <div className="py-8 text-center text-xs text-outline">
                          Ningún resultado coincide con los filtros establecidos.
                        </div>
                      );
                    }
                  })()
                ) : (
                  <div className="py-8 text-center text-xs text-outline space-y-1">
                    <p>Sugerencias de búsqueda:</p>
                    <div className="flex flex-wrap gap-1.5 justify-center pt-2 max-w-xs mx-auto">
                      {["Sostenibilidad", "GPT-4o", "Claude", "Galeras", "Andamiaje"].map((sug) => (
                        <button 
                          key={sug} 
                          onClick={() => setGlobalSearchQuery(sug)}
                          className="px-2 py-1 bg-surface-container-low hover:bg-surface-container-high border border-outline-variant rounded-md text-[10px] font-mono text-on-surface"
                        >
                          {sug}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FIXED NAVIGATION BOTTOM DRAWER - Mobile & Tablet Responsive fixed dock */}
      <nav className="fixed bottom-0 left-0 w-full z-30 bg-surface dark:bg-surface-container/95 border-t border-outline-variant flex justify-around items-center px-2 py-2 rounded-t-xl shadow-2xl h-16 transition-colors duration-300">
        
        {/* Inicio tab */}
        <button 
          onClick={() => { setActiveTab("inicio"); setShowDiagnostic(false); }}
          className={`flex flex-col items-center justify-center transition-all px-2.5 py-1.5 rounded-xl shrink-0 grow basis-0 gap-1 ${
            activeTab === "inicio" 
              ? "bg-secondary-container text-on-secondary-container font-semibold scale-105" 
              : "text-on-surface-variant hover:bg-surface-container font-normal"
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="font-mono text-[9px] uppercase tracking-wider">Inicio</span>
        </button>

        {/* ROCAS tab */}
        <button 
          onClick={() => { setActiveTab("rocas"); }}
          className={`flex flex-col items-center justify-center transition-all px-2.5 py-1.5 rounded-xl shrink-0 grow basis-0 gap-1 ${
            activeTab === "rocas" 
              ? "bg-secondary-container text-on-secondary-container font-semibold scale-105" 
              : "text-on-surface-variant hover:bg-surface-container font-normal"
          }`}
        >
          <Compass className="w-5 h-5 rotate-45" />
          <span className="font-mono text-[9px] uppercase tracking-wider">ROCAS</span>
        </button>

        {/* Andamiaje tab */}
        <button 
          onClick={() => { setActiveTab("andamiaje"); }}
          className={`flex flex-col items-center justify-center transition-all px-2.5 py-1.5 rounded-xl shrink-0 grow basis-0 gap-1 ${
            activeTab === "andamiaje" 
              ? "bg-secondary-container text-on-secondary-container font-semibold scale-105" 
              : "text-on-surface-variant hover:bg-surface-container font-normal"
          }`}
        >
          <Layers className="w-5 h-5" />
          <span className="font-mono text-[9px] uppercase tracking-wider">Andamiaje</span>
        </button>

        {/* Herramientas tab */}
        <button 
          onClick={() => { setActiveTab("herramientas"); }}
          className={`flex flex-col items-center justify-center transition-all px-2.5 py-1.5 rounded-xl shrink-0 grow basis-0 gap-1 ${
            activeTab === "herramientas" 
              ? "bg-secondary-container text-on-secondary-container font-semibold scale-105" 
              : "text-on-surface-variant hover:bg-surface-container font-normal"
          }`}
        >
          <Cpu className="w-5 h-5" />
          <span className="font-mono text-[9px] uppercase tracking-wider">Módulos IA</span>
        </button>

        {/* Décimas Tab */}
        <button 
          onClick={() => { setActiveTab("decimas"); }}
          className={`flex flex-col items-center justify-center transition-all px-2.5 py-1.5 rounded-xl shrink-0 grow basis-0 gap-1 ${
            activeTab === "decimas" 
              ? "bg-secondary-container text-on-secondary-container font-semibold scale-105" 
              : "text-on-surface-variant hover:bg-surface-container font-normal"
          }`}
        >
          <PenTool className="w-5 h-5" />
          <span className="font-mono text-[9px] uppercase tracking-wider">Décimas</span>
        </button>

        {/* Perfil tab */}
        <button 
          onClick={() => { setActiveTab("perfil"); }}
          className={`flex flex-col items-center justify-center transition-all px-2.5 py-1.5 rounded-xl shrink-0 grow basis-0 gap-1 ${
            activeTab === "perfil" 
              ? "bg-secondary-container text-on-secondary-container font-semibold scale-105" 
              : "text-on-surface-variant hover:bg-surface-container font-normal"
          }`}
        >
          <User className="w-5 h-5" />
          <span className="font-mono text-[9px] uppercase tracking-wider">Perfil</span>
        </button>
      </nav>

      {/* Footer Institution details */}
      <footer className="w-full py-8 bg-surface-container-low border-t border-outline-variant mt-24">
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left">
          <div className="flex items-center gap-2 flex-wrap justify-center">
            <span className="font-mono text-xs font-bold text-primary dark:text-primary-container">Universidad de Nariño</span>
            <span className="text-outline-variant">|</span>
            <span className="font-mono text-xs text-on-surface-variant">Facultad de Arquitectura</span>
          </div>
          <p className="font-mono text-[10px] text-outline">
            © {new Date().getFullYear()} Facultad de Arquitectura - Universidad de Nariño. Diseñado para capacitación académica.
          </p>
          <div className="flex gap-6 text-xs font-mono">
            <span className="hover:text-secondary cursor-pointer">Contacto</span>
            <span className="hover:text-secondary cursor-pointer">Soporte técnico</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
