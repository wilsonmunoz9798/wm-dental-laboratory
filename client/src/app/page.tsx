"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import { 
  PRODUCTS, 
  Product 
} from "@/config/products";
import { 
  Phone,
  MapPin, 
  Search, 
  Plus, 
  Minus, 
  Trash2, 
  Calendar, 
  ChevronRight, 
  ShieldCheck,
  Award,
  Sun,
  Moon,
  Clock,
  Send,
  CheckCircle2,
  AlertCircle,
  CreditCard,
  ClipboardList,
  Activity,
  Cpu
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { FaWhatsapp, FaEnvelope, FaPhone, FaMapMarkerAlt, FaCopy, FaCheck } from "react-icons/fa";

interface CartItem {
  product: Product;
  quantity: number;
}

export default function Home() {
  // Theme state
  const [darkMode, setDarkMode] = useState<boolean>(false);
  
  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<string>("all");
  const [cadCamOnly, setCadCamOnly] = useState<boolean>(false);

  // Cart/Estimator state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [patientRef, setPatientRef] = useState("");
  const [observations, setObservations] = useState("");
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // Initialize theme from system preference or localStorage
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    
    if (savedTheme === "dark" || (!savedTheme && systemPrefersDark)) {
      setDarkMode(true);
      document.documentElement.classList.add("dark");
    } else {
      setDarkMode(false);
      document.documentElement.classList.remove("dark");
    }
  }, []);

  const toggleTheme = () => {
    if (darkMode) {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
      setDarkMode(false);
    } else {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
      setDarkMode(true);
    }
  };

  // Filtered products list
  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter((product) => {
      // Search text match
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
      
      // Category match
      const matchesCategory = 
        activeTab === "all" || 
        product.category === activeTab;
      
      // CAD-CAM filter match
      const matchesCadCam = !cadCamOnly || product.cadCam;

      return matchesSearch && matchesCategory && matchesCadCam;
    });
  }, [searchTerm, activeTab, cadCamOnly]);

  // Cart logic
  const addToCart = (product: Product) => {
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.product.id === product.id);
      if (existing) {
        toast.success(`Se incrementó la cantidad de: ${product.name}`);
        return prevCart.map((item) => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      toast.success(`Añadido al cotizador: ${product.name}`);
      return [...prevCart, { product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.product.id !== productId));
    toast.success("Producto eliminado del cotizador");
  };

  const updateQuantity = (productId: string, amount: number) => {
    setCart((prevCart) => {
      return prevCart.map((item) => {
        if (item.product.id === productId) {
          const newQty = item.quantity + amount;
          return { ...item, quantity: newQty > 0 ? newQty : 1 };
        }
        return item;
      });
    });
  };

  const clearCart = () => {
    setCart([]);
    toast.success("Cotizador vaciado");
  };

  const cartTotal = useMemo(() => {
    return cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  }, [cart]);

  const handleCopyAccountNumber = () => {
    navigator.clipboard.writeText("2210449894");
    toast.success("Número de cuenta copiado al portapapeles");
    setCopied(true);
    setTimeout(() => setCopied(false), 2050);
  };

  // Estimate total delivery duration based on selected items
  const estimatedDeliveryText = useMemo(() => {
    if (cart.length === 0) return "Seleccione productos para estimar";
    
    // We parse delivery times or list stages
    // Let's list the finished stages of all products in cart
    const itemsWithStages = cart.map(item => {
      const lastStage = item.product.deliveryStages[item.product.deliveryStages.length - 1];
      return `${item.product.name}: ${lastStage}`;
    });
    return itemsWithStages;
  }, [cart]);

  // Send order to WhatsApp
  const handleSendWhatsApp = () => {
    if (cart.length === 0) return;

    let messageText = `*COTIZACIÓN - LABORATORIO DENTAL WM*\n`;
    if (patientRef) messageText += `*Paciente/Ref:* ${patientRef}\n`;
    messageText += `--------------------------------------\n`;
    
    cart.forEach((item) => {
      const itemSubtotal = (item.product.price * item.quantity).toFixed(2);
      messageText += `• ${item.quantity}x ${item.product.name} - $${item.product.price.toFixed(2)} c/u\n`;
      messageText += `   _Subtotal: $${itemSubtotal}_\n`;
      messageText += `   _Tiempo estimado: ${item.product.deliveryStages.join(" -> ")}_\n\n`;
    });

    messageText += `--------------------------------------\n`;
    messageText += `*TOTAL ESTIMADO: $${cartTotal.toFixed(2)}*\n`;
    
    if (observations) {
      messageText += `\n*Observaciones/Indicaciones:*\n${observations}\n`;
    }
    
    messageText += `\n_Cotizado desde la plataforma web. Nota: Los tiempos de entrega están sujetos a confirmación técnica según la complejidad del caso._`;

    const encodedMessage = encodeURIComponent(messageText);
    const whatsappUrl = `https://wa.me/593991244085?text=${encodedMessage}`;
    
    window.open(whatsappUrl, "_blank");
    setIsOrderModalOpen(false);
    toast.success("Redirigiendo a WhatsApp...");
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 transition-colors duration-300 font-sans flex flex-col">
      {/* Condición de Pago Top Banner */}
      <div className="bg-gradient-to-r from-brand-primary to-blue-700 dark:from-blue-900 dark:to-zinc-900 text-white text-xs sm:text-sm py-2.5 px-4 text-center font-medium shadow-inner flex items-center justify-center gap-2 border-b border-white/10 relative z-50">
        <AlertCircle className="h-4 w-4 text-sky-200 animate-pulse shrink-0" />
        <span>Condición del Laboratorio: <strong>Pago del 50% al momento de la recepción</strong> de trabajos y <strong>50% al momento de la entrega</strong>.</span>
      </div>

      {/* Header / Navbar */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border-b border-slate-200/80 dark:border-zinc-800/80 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <a href="#inicio" className="flex items-center gap-3 group cursor-pointer">
            <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-slate-100 dark:bg-zinc-800 p-1 flex items-center justify-center border border-blue-500/20 shadow-inner group-hover:border-blue-400 transition-colors">
              <Image 
                src="/logo-wm.webp" 
                alt="Logo Dental WM" 
                fill 
                className="object-contain p-1"
                priority
              />
            </div>
            <div>
              <span className="font-bold text-xl sm:text-2xl tracking-tight text-brand-primary dark:text-sky-400 group-hover:text-sky-300 transition-colors">
                Dental <span className="font-light text-slate-600 dark:text-zinc-300 group-hover:text-slate-400 dark:group-hover:text-white transition-colors">WM</span>
              </span>
              <p className="text-[10px] text-slate-500 dark:text-zinc-400 uppercase tracking-widest font-semibold -mt-1">
                Laboratorio Dental
              </p>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600 dark:text-zinc-300">
            <a href="#inicio" className="hover:text-brand-primary dark:hover:text-sky-400 transition-colors">Inicio</a>
            <a href="#tecnologia" className="hover:text-brand-primary dark:hover:text-sky-400 transition-colors">Tecnología</a>
            <a href="#servicios" className="hover:text-brand-primary dark:hover:text-sky-400 transition-colors">Servicios & Precios</a>
            <a href="#cotizador" className="hover:text-brand-primary dark:hover:text-sky-400 transition-colors flex items-center gap-1.5 bg-blue-50 dark:bg-blue-950/40 text-brand-primary dark:text-sky-400 px-3 py-1.5 rounded-full border border-blue-200/50 dark:border-blue-900/30">
              <ClipboardList className="h-3.5 w-3.5" />
              Cotizador
              {cart.length > 0 && (
                <span className="bg-red-500 text-white rounded-full text-[10px] px-1.5 py-0.5 ml-1 animate-bounce">
                  {cart.reduce((a, c) => a + c.quantity, 0)}
                </span>
              )}
            </a>
            <a href="#contacto" className="hover:text-brand-primary dark:hover:text-sky-400 transition-colors">Contacto</a>
          </nav>

          <div className="flex items-center gap-4">
            {/* Theme Toggle Button */}
            <button 
              onClick={toggleTheme}
              className="p-2.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-600 dark:text-zinc-300 transition-all duration-300 hover:scale-105 border border-slate-200/50 dark:border-zinc-700/50"
              aria-label="Toggle theme"
            >
              {darkMode ? <Sun className="h-5 w-5 text-yellow-400" /> : <Moon className="h-5 w-5 text-slate-700" />}
            </button>
            
            <a href="#cotizador" className="md:hidden relative">
              <Button size="sm" variant="outline" className="flex items-center gap-1.5">
                <ClipboardList className="h-4 w-4 text-brand-primary" />
                {cart.length > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full text-[10px] w-5 h-5 flex items-center justify-center animate-pulse">
                    {cart.reduce((a, c) => a + c.quantity, 0)}
                  </span>
                )}
              </Button>
            </a>

            <a href="https://wa.me/593991244085" target="_blank" rel="noopener noreferrer">
              <Button className="hidden sm:flex items-center gap-2 bg-brand-primary hover:bg-brand-primary/95 text-white shadow-lg shadow-blue-500/10">
                <Phone className="h-4 w-4" />
                Contacto Directo
              </Button>
            </a>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <motion.section 
        id="inicio" 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="relative pt-12 pb-20 md:py-28 overflow-hidden bg-gradient-to-b from-blue-50/50 via-white to-slate-50 dark:from-zinc-950 dark:via-zinc-900/60 dark:to-zinc-950"
      >
        <div className="absolute inset-0 z-0 opacity-30 dark:opacity-10 pointer-events-none">
          <div className="absolute top-1/4 left-1/10 w-96 h-96 bg-sky-300 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/10 w-96 h-96 bg-blue-300 rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Text details */}
            <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/50 border border-blue-200/50 dark:border-blue-900/40 text-brand-primary dark:text-sky-400 text-xs font-semibold uppercase tracking-wider mb-6">
                <ShieldCheck className="h-3.5 w-3.5" />
                Laboratorio Odontológico Profesional
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight text-brand-dark dark:text-white">
                Precisión digital y estética de <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-primary to-sky-500 dark:from-sky-400 dark:to-blue-400">alta gama</span>
              </h1>
              <p className="mt-6 text-lg sm:text-xl text-slate-600 dark:text-zinc-300 max-w-2xl leading-relaxed">
                Dirigido por el especialista <span className="font-semibold text-brand-primary dark:text-sky-400">Wilson Muñoz</span>. Ofrecemos prótesis fijas y removibles fabricadas bajo estándares de máxima calidad y tecnología avanzada <span className="font-bold underline decoration-sky-400">CAD-CAM</span> para odontólogos exigentes.
              </p>
              
              <div className="mt-10 flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
                <a href="#servicios" className="w-full sm:w-auto">
                  <Button size="lg" className="w-full bg-brand-primary hover:bg-brand-primary/95 text-white text-base px-8 py-6 rounded-xl shadow-xl shadow-blue-500/20 flex items-center justify-center gap-2 hover:scale-[1.02] transition-transform">
                    Explorar Catálogo
                    <ChevronRight className="h-5 w-5" />
                  </Button>
                </a>
                <a href="#cotizador" className="w-full sm:w-auto">
                  <Button size="lg" variant="outline" className="w-full text-base px-8 py-6 rounded-xl border-slate-300 dark:border-zinc-700 hover:bg-slate-100 dark:hover:bg-zinc-800 flex items-center justify-center gap-2 hover:scale-[1.02] transition-transform">
                    <ClipboardList className="h-5 w-5 text-brand-primary dark:text-sky-400" />
                    Cotizar Caso
                  </Button>
                </a>
              </div>

              {/* Badges / Value points */}
              <div className="mt-12 grid grid-cols-3 gap-6 pt-10 border-t border-slate-200 dark:border-zinc-800 w-full">
                <div className="flex flex-col items-center lg:items-start">
                  <span className="text-3xl font-extrabold text-brand-primary dark:text-sky-400">100%</span>
                  <span className="text-xs text-slate-500 dark:text-zinc-400 mt-1">Calidad Garantizada</span>
                </div>
                <div className="flex flex-col items-center lg:items-start">
                  <span className="text-3xl font-extrabold text-brand-primary dark:text-sky-400">CAD-CAM</span>
                  <span className="text-xs text-slate-500 dark:text-zinc-400 mt-1">Alta Tecnología</span>
                </div>
                <div className="flex flex-col items-center lg:items-start">
                  <span className="text-3xl font-extrabold text-brand-primary dark:text-sky-400">Ibarra</span>
                  <span className="text-xs text-slate-500 dark:text-zinc-400 mt-1">Soporte Local</span>
                </div>
              </div>
            </div>

            {/* Visual Panel */}
            <div className="lg:col-span-5 relative flex justify-center items-center">
              <div className="relative w-full aspect-square max-w-md md:max-w-lg lg:max-w-full">
                {/* Decorative Ring Background */}
                <div className="absolute inset-0 rounded-full border border-dashed border-blue-300/60 dark:border-zinc-800 animate-spin-slow" />
                
                {/* Floating Tech Cards */}
                <div className="absolute top-12 left-4 z-20 bg-white/95 dark:bg-zinc-900/95 p-4 rounded-2xl shadow-2xl border border-blue-500/10 backdrop-blur-md flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950 text-brand-primary dark:text-sky-400">
                    <Award className="h-6 w-6" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">Materiales Premium</h4>
                    <p className="text-[10px] text-slate-500 dark:text-zinc-400">Zirconio, E-max y Ceromero</p>
                  </div>
                </div>

                <div className="absolute bottom-16 right-4 z-20 bg-white/95 dark:bg-zinc-900/95 p-4 rounded-2xl shadow-2xl border border-blue-500/10 backdrop-blur-md flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-green-50 dark:bg-emerald-950/60 text-green-600 dark:text-emerald-400">
                    <Clock className="h-6 w-6" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">Entrega Eficiente</h4>
                    <p className="text-[10px] text-slate-500 dark:text-zinc-400">Tiempos optimizados y claros</p>
                  </div>
                </div>

                {/* Central Logo Container */}
                <div className="absolute inset-0 m-12 bg-gradient-to-tr from-brand-light via-blue-50 to-white dark:from-zinc-900 dark:via-zinc-900/80 dark:to-zinc-800 rounded-full p-8 flex flex-col justify-center items-center shadow-2xl border border-blue-200/40 dark:border-zinc-700/30 overflow-hidden group">
                  <div className="relative w-44 h-44 transition-transform duration-500 group-hover:scale-105">
                    <Image 
                      src="/logo-wm.webp" 
                      alt="Dental WM Grande" 
                      fill 
                      className="object-contain"
                      priority
                    />
                  </div>
                  <div className="text-center mt-6 z-10">
                    <span className="text-xs font-bold text-brand-primary dark:text-sky-400 uppercase tracking-widest block">Wilson Muñoz</span>
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest block mt-0.5">Estética Dental Científica</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* CAD-CAM Feature Showcase */}
      <section id="tecnologia" className="py-20 bg-white dark:bg-zinc-900 transition-colors duration-300">
        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        >
          <div className="text-center max-w-3xl mx-auto">
            <span className="text-xs font-extrabold uppercase tracking-widest text-brand-primary dark:text-sky-400 bg-blue-50 dark:bg-blue-950/50 px-3.5 py-1.5 rounded-full border border-blue-200/30 dark:border-blue-900/20">
              Vanguardia Tecnológica
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold mt-4 text-brand-dark dark:text-white tracking-tight">
              Diseño y Manufactura Computarizada CAD-CAM
            </h2>
            <p className="mt-4 text-slate-600 dark:text-zinc-300 text-lg">
              Utilizamos sistemas de escaneo, diseño 3D y fresado robotizado para garantizar adaptaciones perfectas y una durabilidad inigualable en todas nuestras coronas e implantes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
            <Card className="bg-slate-50 dark:bg-zinc-950 border-slate-200/60 dark:border-zinc-800/60 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <CardHeader>
                <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-brand-primary dark:text-sky-400 mb-2">
                  <Activity className="h-6 w-6" />
                </div>
                <CardTitle className="text-lg font-bold text-slate-800 dark:text-white">Ajuste Micrométrico</CardTitle>
              </CardHeader>
              <CardContent className="text-slate-600 dark:text-zinc-400 text-sm leading-relaxed">
                El escaneo digital elimina las imprecisiones de los modelos tradicionales, asegurando un sellado marginal impecable que previene filtraciones y protege el diente pilar.
              </CardContent>
            </Card>

            <Card className="bg-slate-50 dark:bg-zinc-950 border-slate-200/60 dark:border-zinc-800/60 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <CardHeader>
                <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-brand-primary dark:text-sky-400 mb-2">
                  <Award className="h-6 w-6" />
                </div>
                <CardTitle className="text-lg font-bold text-slate-800 dark:text-white">Materiales de Alta Gama</CardTitle>
              </CardHeader>
              <CardContent className="text-slate-600 dark:text-zinc-400 text-sm leading-relaxed">
                Fresamos bloques monolíticos homologados de Zirconio, E-max (Disilicato de Litio) y Ceromero, garantizando máxima translucidez estética y resistencia a la fractura.
              </CardContent>
            </Card>

            <Card className="bg-slate-50 dark:bg-zinc-950 border-slate-200/60 dark:border-zinc-800/60 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <CardHeader>
                <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-brand-primary dark:text-sky-400 mb-2">
                  <Clock className="h-6 w-6" />
                </div>
                <CardTitle className="text-lg font-bold text-slate-800 dark:text-white">Tiempos Optimizados</CardTitle>
              </CardHeader>
              <CardContent className="text-slate-600 dark:text-zinc-400 text-sm leading-relaxed">
                Nuestros procesos digitales aceleran el tallado y la cocción, permitiendo despachar piezas complejas en plazos reducidos y confiables.
              </CardContent>
            </Card>
          </div>
        </motion.div>
      </section>

      {/* Catalog / Prices Section */}
      <section id="servicios" className="py-20 bg-slate-50 dark:bg-zinc-950 transition-colors duration-300 border-t border-b border-slate-200/40 dark:border-zinc-800/20">
        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-widest text-brand-primary dark:text-sky-400 bg-blue-50 dark:bg-blue-950/50 px-3.5 py-1.5 rounded-full border border-blue-200/30 dark:border-blue-900/20">
                Tarifario Completo
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold mt-4 text-brand-dark dark:text-white tracking-tight">
                Servicios, Precios y Tiempos de Entrega
              </h2>
              <p className="mt-2 text-slate-500 dark:text-zinc-400 max-w-2xl">
                Listado oficial de trabajos de laboratorio. Filtre por categoría, busque por nombre o añada directamente al estimador de casos.
              </p>
            </div>
            
            {/* Search Input */}
            <div className="relative w-full lg:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                type="text"
                placeholder="Buscar trabajo dental..."
                className="pl-10 pr-4 py-2 bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 w-full shadow-sm rounded-xl focus-visible:ring-brand-primary"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* Filtering Tabs & CAD-CAM Toggle */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 bg-white dark:bg-zinc-900 p-2.5 rounded-2xl border border-slate-200/60 dark:border-zinc-800/60 shadow-sm">
            <div className="flex flex-wrap gap-1.5">
              <button 
                onClick={() => setActiveTab("all")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-300 ${activeTab === "all" ? "bg-brand-primary text-white shadow-md shadow-blue-500/10" : "text-slate-600 hover:bg-slate-100 dark:text-zinc-400 dark:hover:bg-zinc-800"}`}
              >
                Todos
              </button>
              <button 
                onClick={() => setActiveTab("fija")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-300 ${activeTab === "fija" ? "bg-brand-primary text-white shadow-md shadow-blue-500/10" : "text-slate-600 hover:bg-slate-100 dark:text-zinc-400 dark:hover:bg-zinc-800"}`}
              >
                Prótesis Fija
              </button>
              <button 
                onClick={() => setActiveTab("removible")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-300 ${activeTab === "removible" ? "bg-brand-primary text-white shadow-md shadow-blue-500/10" : "text-slate-600 hover:bg-slate-100 dark:text-zinc-400 dark:hover:bg-zinc-800"}`}
              >
                Prótesis Removible
              </button>
            </div>

            <label className="flex items-center gap-2.5 cursor-pointer px-3 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-zinc-800/60 transition-colors select-none">
              <input 
                type="checkbox" 
                checked={cadCamOnly} 
                onChange={(e) => setCadCamOnly(e.target.checked)}
                className="rounded border-slate-300 dark:border-zinc-700 text-brand-primary focus:ring-brand-primary h-4.5 w-4.5"
              />
              <span className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-zinc-300 flex items-center gap-1.5">
                <Cpu className="h-4 w-4 text-brand-secondary animate-pulse" />
                Solo Tecnología CAD-CAM
              </span>
            </label>
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {filteredProducts.map((product) => (
                <motion.div
                  layout
                  key={product.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="h-full"
                >
                  <Card className="bg-white dark:bg-zinc-900 border-slate-200/60 dark:border-zinc-800/60 flex flex-col justify-between h-full group hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                    <CardHeader className="pb-3">
                      <div className="flex justify-between items-start gap-2">
                        <Badge 
                          variant="outline" 
                          className={`text-[10px] py-0 px-2 font-bold uppercase tracking-wider ${
                            product.category === 'fija' 
                              ? 'border-blue-200 text-blue-700 bg-blue-50/50 dark:border-blue-900/40 dark:text-blue-400 dark:bg-blue-950/20' 
                              : 'border-purple-200 text-purple-700 bg-purple-50/50 dark:border-purple-900/40 dark:text-purple-400 dark:bg-purple-950/20'
                          }`}
                        >
                          {product.category === 'fija' ? 'Prótesis Fija' : 'Removible/Ortod.'}
                        </Badge>
                        {product.cadCam && (
                          <Badge className="bg-gradient-to-r from-brand-primary to-sky-500 text-white font-bold text-[9px] tracking-widest uppercase border-none py-0.5 px-2 shadow-sm animate-pulse">
                            CAD-CAM
                          </Badge>
                        )}
                      </div>
                      <CardTitle className="text-base sm:text-lg font-bold text-slate-800 dark:text-white mt-3 group-hover:text-brand-primary dark:group-hover:text-sky-400 transition-colors">
                        {product.name}
                      </CardTitle>
                    </CardHeader>
                    
                    <CardContent className="pt-0 flex-1 flex flex-col justify-between">
                      {/* Delivery Stages Visualizer */}
                      <div className="my-4 bg-slate-50 dark:bg-zinc-950 p-3 rounded-xl border border-slate-200/40 dark:border-zinc-800/20">
                        <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-widest flex items-center gap-1 mb-2">
                          <Clock className="h-3 w-3" /> Etapas de Entrega:
                        </span>
                        <div className="space-y-1.5">
                          {product.deliveryStages.map((stage, idx) => (
                            <div key={idx} className="flex items-start gap-2 text-xs">
                              <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-950 text-[10px] font-bold text-brand-primary dark:text-sky-400 mt-0.5">
                                {idx + 1}
                              </span>
                              <span className="text-slate-600 dark:text-zinc-300 font-medium">
                                {stage}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Price and Add button */}
                      <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-zinc-800 mt-2">
                        <div>
                          <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold block">Costo Lab</span>
                          <span className="text-2xl font-extrabold text-brand-primary dark:text-sky-400">
                            ${product.price.toFixed(2)}
                          </span>
                        </div>
                        <Button 
                          onClick={() => addToCart(product)}
                          size="sm" 
                          className="rounded-lg bg-slate-900 hover:bg-brand-primary dark:bg-zinc-800 dark:hover:bg-sky-500 text-white dark:text-zinc-200 font-semibold text-xs flex items-center gap-1.5 shadow-sm group-hover:scale-105 transition-all"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Cotizar
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>

            {filteredProducts.length === 0 && (
              <div className="col-span-full py-16 text-center bg-white dark:bg-zinc-900 rounded-3xl border border-dashed border-slate-300 dark:border-zinc-800 flex flex-col items-center justify-center gap-3">
                <AlertCircle className="h-10 w-10 text-slate-300 dark:text-zinc-700 animate-bounce" />
                <h3 className="font-bold text-lg text-slate-700 dark:text-zinc-300">No se encontraron resultados</h3>
                <p className="text-slate-500 dark:text-zinc-500 text-sm max-w-xs">
                  Prueba modificando los filtros o el término de búsqueda para ver más servicios.
                </p>
                <Button 
                  onClick={() => { setSearchTerm(""); setActiveTab("all"); setCadCamOnly(false); }}
                  variant="outline" 
                  size="sm"
                  className="mt-2 rounded-xl"
                >
                  Restablecer Filtros
                </Button>
              </div>
            )}
          </div>
        </motion.div>
      </section>

      {/* Interactive Budget Estimator (Cotizador) */}
      <motion.section 
        id="cotizador" 
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6 }}
        className="py-20 bg-white dark:bg-zinc-900 transition-colors duration-300"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-extrabold uppercase tracking-widest text-brand-primary dark:text-sky-400 bg-blue-50 dark:bg-blue-950/50 px-3.5 py-1.5 rounded-full border border-blue-200/30 dark:border-blue-900/20">
              Herramienta de Trabajo
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold mt-4 text-brand-dark dark:text-white tracking-tight">
              Generador de Órdenes & Cotizador
            </h2>
            <p className="mt-4 text-slate-600 dark:text-zinc-300 text-lg">
              Planifique su orden dental sumando las piezas requeridas. Obtendrá un presupuesto instantáneo con los tiempos técnicos estimados, listo para ser enviado a nuestro laboratorio por WhatsApp.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Cart Items List */}
            <div className="lg:col-span-8 bg-slate-50 dark:bg-zinc-950 p-6 rounded-3xl border border-slate-200/60 dark:border-zinc-800/60 shadow-lg">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-zinc-800 pb-4 mb-6">
                <h3 className="font-bold text-lg text-slate-800 dark:text-white flex items-center gap-2">
                  <ClipboardList className="h-5 w-5 text-brand-primary" />
                  Trabajos Seleccionados
                </h3>
                {cart.length > 0 && (
                  <Button 
                    onClick={clearCart}
                    variant="ghost" 
                    size="sm" 
                    className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 font-bold text-xs flex items-center gap-1.5"
                  >
                    <Trash2 className="h-4 w-4" />
                    Vaciar Todo
                  </Button>
                )}
              </div>

              {cart.length === 0 ? (
                <div className="py-20 text-center flex flex-col items-center justify-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-blue-500/5 flex items-center justify-center text-slate-300 dark:text-zinc-700 animate-pulse">
                    <ClipboardList className="h-8 w-8" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-700 dark:text-zinc-300">El cotizador está vacío</h4>
                    <p className="text-slate-500 dark:text-zinc-500 text-sm max-w-sm mt-1 mx-auto">
                      Explore el catálogo superior y presione el botón <span className="font-bold">"Cotizar"</span> en las piezas que desea ordenar para comenzar a sumar su presupuesto.
                    </p>
                  </div>
                  <a href="#servicios">
                    <Button size="sm" className="rounded-xl mt-2">
                      Ver Catálogo de Servicios
                    </Button>
                  </a>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="max-h-[400px] overflow-y-auto pr-2 space-y-3">
                    {cart.map((item) => (
                      <div 
                        key={item.product.id}
                        className="bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-slate-200/50 dark:border-zinc-800/50 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-blue-500/20 transition-all"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-sm sm:text-base text-slate-800 dark:text-white">
                              {item.product.name}
                            </h4>
                            {item.product.cadCam && (
                              <Badge className="bg-blue-50 dark:bg-blue-950/40 text-brand-primary dark:text-sky-400 border border-blue-200/50 dark:border-blue-900/30 text-[9px] uppercase font-bold py-0 px-1.5">
                                CAD-CAM
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1 flex items-center gap-1">
                            <Clock className="h-3 w-3 text-slate-400" /> 
                            {item.product.deliveryStages.join(" → ")}
                          </p>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-6">
                          {/* Unit price details */}
                          <div className="text-left sm:text-right">
                            <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-medium">Lab Price</span>
                            <span className="font-bold text-slate-700 dark:text-zinc-200 text-sm">
                              ${item.product.price.toFixed(2)}
                            </span>
                          </div>

                          {/* Quantity selector */}
                          <div className="flex items-center bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-lg p-1">
                            <button 
                              onClick={() => updateQuantity(item.product.id, -1)}
                              className="p-1 rounded-md hover:bg-slate-200 dark:hover:bg-zinc-850 text-slate-500 dark:text-zinc-400 transition-colors"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="px-3 text-sm font-bold text-slate-800 dark:text-zinc-200 min-w-[20px] text-center">
                              {item.quantity}
                            </span>
                            <button 
                              onClick={() => updateQuantity(item.product.id, 1)}
                              className="p-1 rounded-md hover:bg-slate-200 dark:hover:bg-zinc-850 text-slate-500 dark:text-zinc-400 transition-colors"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          {/* Subtotal */}
                          <div className="text-right min-w-[70px]">
                            <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-medium">Subtotal</span>
                            <span className="font-extrabold text-brand-primary dark:text-sky-400 text-sm sm:text-base">
                              ${(item.product.price * item.quantity).toFixed(2)}
                            </span>
                          </div>

                          {/* Delete Item Button */}
                          <button 
                            onClick={() => removeFromCart(item.product.id)}
                            className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/20 text-red-500 transition-colors"
                            title="Eliminar producto"
                          >
                            <Trash2 className="h-4.5 w-4.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Summary of delivery times */}
                  <div className="mt-6 bg-blue-50/50 dark:bg-zinc-900 p-4 rounded-2xl border border-blue-200/20 dark:border-zinc-800/50">
                    <h5 className="text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-widest mb-2.5 flex items-center gap-1.5">
                      <Clock className="h-4 w-4 text-brand-primary dark:text-sky-400" />
                      Tiempos Estimados en el Laboratorio:
                    </h5>
                    <ul className="text-xs text-slate-600 dark:text-zinc-400 space-y-1.5 list-disc pl-5">
                      {estimatedDeliveryText instanceof Array ? (
                        estimatedDeliveryText.map((t, idx) => (
                          <li key={idx} className="leading-relaxed">
                            {t}
                          </li>
                        ))
                      ) : (
                        <li>{estimatedDeliveryText}</li>
                      )}
                    </ul>
                    <p className="text-[10px] text-slate-400 dark:text-zinc-500 mt-3 italic leading-relaxed">
                      * Nota: Los días se contabilizan como hábiles a partir de la recepción física de la impresión dental o archivo digital STL en el laboratorio.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Order/Checkout Summary */}
            <div className="lg:col-span-4 bg-gradient-to-br from-brand-dark to-slate-900 text-white p-6 rounded-3xl shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />
              
              <h3 className="font-bold text-lg uppercase tracking-wider mb-6 flex items-center gap-2 text-sky-300">
                <Send className="h-5 w-5" />
                Resumen de Orden
              </h3>

              <div className="space-y-4">
                {/* Inputs for customization */}
                <div>
                  <label className="text-xs text-sky-200 uppercase tracking-widest font-semibold block mb-1.5">
                    Paciente / Descripción
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. Caso Juan Pérez"
                    value={patientRef}
                    onChange={(e) => setPatientRef(e.target.value)}
                    className="w-full bg-white/10 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/40 focus:outline-none focus:border-sky-400 transition-colors"
                  />
                </div>

                <div>
                  <label className="text-xs text-sky-200 uppercase tracking-widest font-semibold block mb-1.5">
                    Indicaciones Especiales
                  </label>
                  <textarea
                    placeholder="Detalles sobre color, cromo cobalto, adaptaciones o urgencias..."
                    rows={3}
                    value={observations}
                    onChange={(e) => setObservations(e.target.value)}
                    className="w-full bg-white/10 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/40 focus:outline-none focus:border-sky-400 transition-colors resize-none"
                  />
                </div>
              </div>

              {/* Información de Pago */}
              <div className="mt-6 bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3">
                <span className="font-bold text-sky-300 uppercase tracking-widest text-[10px] flex items-center gap-1.5">
                  <CreditCard className="h-3.5 w-3.5" />
                  Métodos de Pago Aceptados
                </span>
                <p className="text-slate-300 text-xs leading-relaxed">
                  Recibimos transferencias a <strong>Banco Pichincha</strong> o pagos en <strong>Efectivo</strong>.
                </p>
                <div className="border-t border-white/10 pt-2.5 space-y-1.5 text-xs text-slate-300">
                  <div className="flex justify-between"><span className="text-slate-400">Banco:</span> <span className="font-semibold text-white">Banco Pichincha</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">Cuenta:</span> <span className="font-semibold text-white">Ahorros</span></div>
                  <div className="flex justify-between items-center"><span className="text-slate-400">Número:</span> <span className="flex items-center gap-2"><span className="font-semibold text-white font-mono">2210449894</span><button onClick={handleCopyAccountNumber} className="p-1 rounded-md hover:bg-white/10 transition-colors" title="Copiar número de cuenta">{copied ? <FaCheck className="h-3.5 w-3.5 text-green-400" /> : <FaCopy className="h-3.5 w-3.5 text-sky-400" />}</button></span></div>
                  <div className="flex justify-between items-start"><span className="text-slate-400 shrink-0">Titular:</span> <span className="font-semibold text-white text-right text-xs">Muñoz Morales Wilson P.</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">Cédula:</span> <span className="font-semibold text-white font-mono">1004134449</span></div>
                </div>
                <div className="bg-sky-500/10 border border-sky-400/20 p-2.5 rounded-lg text-[10px] text-sky-200 leading-relaxed">
                  💡 <strong>Condición:</strong> Pago 50% al recibir la impresión física/archivo y 50% al entregar la prótesis finalizada.
                </div>
              </div>

              {/* Pricing Math */}
              <div className="mt-8 pt-6 border-t border-white/10 space-y-3">
                <div className="flex justify-between items-center text-sm text-slate-300">
                  <span>Subtotal Trabajos</span>
                  <span>${cartTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center text-sm text-slate-300">
                  <span>Descuento / Convenio</span>
                  <span className="text-emerald-400 font-semibold">$0.00</span>
                </div>
                <div className="flex justify-between items-center pt-3 border-t border-white/10">
                  <span className="text-base font-bold">Total Estimado</span>
                  <span className="text-2xl font-extrabold text-sky-300">
                    ${cartTotal.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Action Button */}
              <Dialog open={isOrderModalOpen} onOpenChange={setIsOrderModalOpen}>
                <DialogTrigger asChild>
                  <Button 
                    disabled={cart.length === 0}
                    className="w-full mt-6 bg-sky-400 hover:bg-sky-300 text-slate-950 font-bold py-6 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-sky-400/10 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed text-base hover:scale-[1.01] transition-all"
                  >
                    <Send className="h-5 w-5" />
                    Enviar a WhatsApp
                  </Button>
                </DialogTrigger>
                
                <DialogContent className="bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 rounded-2xl max-w-md">
                  <DialogHeader>
                    <DialogTitle className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                      <CheckCircle2 className="h-6 w-6 text-green-500" />
                      ¿Confirmar cotización dental?
                    </DialogTitle>
                    <DialogDescription className="text-slate-500 dark:text-zinc-400 mt-2">
                      Se generará un mensaje detallado para enviar directamente por WhatsApp al especialista <span className="font-bold text-brand-primary dark:text-sky-400">Wilson Muñoz (Dental WM)</span>.
                    </DialogDescription>
                  </DialogHeader>

                  <div className="bg-slate-50 dark:bg-zinc-950 p-4 rounded-xl text-xs space-y-2 border border-slate-100 dark:border-zinc-850 mt-2 max-h-48 overflow-y-auto">
                    <p className="font-bold text-slate-700 dark:text-zinc-300">Resumen del mensaje a enviar:</p>
                    {patientRef && (
                      <p className="text-slate-600 dark:text-zinc-400">
                        Paciente: {patientRef}
                      </p>
                    )}
                    <div className="border-t border-slate-200 dark:border-zinc-800 my-1 pt-1">
                      {cart.map((item, idx) => (
                        <p key={idx} className="text-slate-600 dark:text-zinc-400">
                          - {item.quantity}x {item.product.name} (${(item.product.price * item.quantity).toFixed(2)})
                        </p>
                      ))}
                    </div>
                    {observations && (
                      <p className="text-slate-600 dark:text-zinc-400">
                        <span className="font-semibold">Obs:</span> {observations}
                      </p>
                    )}
                    <p className="font-bold text-brand-primary dark:text-sky-400 mt-2">
                      Total a consultar: ${cartTotal.toFixed(2)}
                    </p>
                  </div>

                  <DialogFooter className="flex flex-col sm:flex-row gap-2 mt-4">
                    <Button 
                      variant="outline" 
                      onClick={() => setIsOrderModalOpen(false)}
                      className="rounded-xl w-full sm:w-auto"
                    >
                      Cancelar
                    </Button>
                    <Button 
                      onClick={handleSendWhatsApp}
                      className="bg-brand-primary hover:bg-brand-primary/95 text-white font-bold rounded-xl w-full sm:w-auto flex items-center justify-center gap-2"
                    >
                      Sí, Enviar a WhatsApp
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Info & FAQ Section */}
      <section className="py-20 bg-slate-50 dark:bg-zinc-950 transition-colors duration-300 border-t border-slate-200/40 dark:border-zinc-800/20">
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        >
          <div className="text-center max-w-3xl mx-auto mb-16">
            <motion.span 
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-xs font-extrabold uppercase tracking-widest text-brand-primary dark:text-sky-400 bg-blue-50 dark:bg-blue-950/50 px-3.5 py-1.5 rounded-full border border-blue-200/30 dark:border-blue-900/20"
            >
              Guía Informativa
            </motion.span>
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.15 }}
              className="text-3xl sm:text-4xl font-extrabold mt-4 text-brand-dark dark:text-white tracking-tight"
            >
              Preguntas Frecuentes & Flujo de Trabajo
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="mt-4 text-slate-600 dark:text-zinc-300 text-lg"
            >
              Comprenda mejor nuestros tiempos técnicos y de logística para programar sus citas con precisión.
            </motion.p>
          </div>

          <div className="max-w-3xl mx-auto space-y-3">
            {[
              {
                icon: <Calendar className="h-5 w-5 shrink-0" />,
                title: '¿Qué significan las etapas "Prueba" y "Terminado"?',
                content: 'Para garantizar la oclusión, la estética y la correcta adaptación de las piezas fijas o removibles, realizamos una etapa preliminar en cera, metal o cofia (dependiendo del tipo de prótesis). Una vez que el odontólogo realiza la prueba en boca y nos da el visto bueno, procedemos con el vaciado, colocación de dientes finales, glaseado o brillo, lo cual toma los días indicados en la sección "Terminado".'
              },
              {
                icon: <Clock className="h-5 w-5 shrink-0" />,
                title: '¿Cómo funcionan los tiempos de entrega CAD-CAM?',
                content: 'Los trabajos CAD-CAM como coronas en zirconio monolítico, disilicato de litio E-max o implantes, conllevan procesos digitales más estables y predecibles. Por lo general, requieren una prueba intermedia y el glaseado/brillo final se despacha en 24 horas laborables posteriores a la aprobación del doctor.'
              },
              {
                icon: <MapPin className="h-5 w-5 shrink-0" />,
                title: '¿Hacen envíos fuera de Ibarra?',
                content: 'Sí. Aunque nuestro laboratorio principal está en Ibarra, brindamos servicio y cobertura a odontólogos y clínicas en toda la provincia de Imbabura y el país a través de empresas aliadas de transporte como Servientrega o cooperativas de encomiendas.'
              },
              {
                icon: <Cpu className="h-5 w-5 shrink-0" />,
                title: '¿Puedo enviar archivos STL directamente?',
                content: '¡Por supuesto! Recibimos escaneos intraorales directamente. Al enviar archivos digitales en formato STL o PLY, aceleramos el proceso al omitir la fase de vaciado físico en yeso, lo cual optimiza los tiempos de entrega marginalmente.'
              }
            ].map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 * index, duration: 0.4 }}
              >
                <button
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="w-full text-left bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/50 dark:border-zinc-800/50 shadow-sm hover:shadow-md hover:border-blue-200/50 dark:hover:border-blue-900/30 transition-all duration-300 overflow-hidden group"
                >
                  <div className="flex items-center gap-4 p-5">
                    <span className="text-brand-primary dark:text-sky-400 group-hover:scale-110 transition-transform duration-300">
                      {faq.icon}
                    </span>
                    <h4 className="font-bold text-slate-800 dark:text-white flex-1 text-sm sm:text-base">
                      {faq.title}
                    </h4>
                    <motion.div
                      animate={{ rotate: openFaq === index ? 180 : 0 }}
                      transition={{ duration: 0.3, ease: "easeInOut" }}
                      className="shrink-0 text-slate-400 dark:text-zinc-500"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </motion.div>
                  </div>
                  <AnimatePresence initial={false}>
                    {openFaq === index && (
                      <motion.div
                        key="content"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: "easeInOut" }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5 pt-0">
                          <div className="border-t border-slate-100 dark:border-zinc-800 pt-4">
                            <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                              {faq.content}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </button>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Map / Address & Contact details */}
      <motion.section 
        id="contacto" 
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6 }}
        className="py-20 bg-white dark:bg-zinc-900 transition-colors duration-300"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            
            {/* Contact details */}
            <div className="lg:col-span-5 flex flex-col justify-between">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-widest text-brand-primary dark:text-sky-400 bg-blue-50 dark:bg-blue-950/50 px-3.5 py-1.5 rounded-full border border-blue-200/30 dark:border-blue-900/20">
                  Ubicación & Soporte
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold mt-4 text-brand-dark dark:text-white tracking-tight">
                  ¿Listo para trabajar juntos?
                </h2>
                <p className="mt-4 text-slate-600 dark:text-zinc-300">
                  Visite nuestras oficinas en Ibarra o póngase en contacto a través de cualquiera de nuestros canales oficiales para coordinar la recogida de impresiones.
                </p>
              </div>

              <div className="space-y-6 my-8">
                <div className="flex items-start gap-4">
                  <div className="p-3.5 rounded-2xl bg-blue-50 dark:bg-blue-950/50 border border-blue-100 dark:border-blue-900/30 text-brand-primary dark:text-sky-400 shadow-sm">
                    <FaMapMarkerAlt className="h-6 w-6" />
                  </div>
                  <div>
                    <h5 className="font-bold text-slate-800 dark:text-white text-sm uppercase tracking-wider">Dirección Física</h5>
                    <p className="text-slate-600 dark:text-zinc-400 text-sm mt-1">
                      Brasil 9-54 y Avenida Fray Vacas Galindo,<br />Ibarra, Ecuador
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="p-3.5 rounded-2xl bg-blue-50 dark:bg-blue-950/50 border border-blue-100 dark:border-blue-900/30 text-brand-primary dark:text-sky-400 shadow-sm">
                    <FaPhone className="h-6 w-6" />
                  </div>
                  <div>
                    <h5 className="font-bold text-slate-800 dark:text-white text-sm uppercase tracking-wider">Llamadas Directas</h5>
                    <a href="tel:0939090903" className="text-slate-600 hover:text-brand-primary dark:text-zinc-400 dark:hover:text-sky-400 text-sm mt-1 block font-semibold transition-colors">
                      0939090903
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-100 dark:border-emerald-900/30 text-emerald-600 dark:text-emerald-400 shadow-sm">
                    <FaWhatsapp className="h-6 w-6" />
                  </div>
                  <div>
                    <h5 className="font-bold text-slate-800 dark:text-white text-sm uppercase tracking-wider">WhatsApp Soporte</h5>
                    <a href="https://wa.me/593991244085" target="_blank" rel="noopener noreferrer" className="text-slate-600 hover:text-green-500 dark:text-zinc-400 dark:hover:text-green-400 text-sm mt-1 block font-semibold transition-colors">
                      0991244085 (Escríbenos)
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="p-3.5 rounded-2xl bg-blue-50 dark:bg-blue-950/50 border border-blue-100 dark:border-blue-900/30 text-brand-primary dark:text-sky-400 shadow-sm">
                    <FaEnvelope className="h-6 w-6" />
                  </div>
                  <div>
                    <h5 className="font-bold text-slate-800 dark:text-white text-sm uppercase tracking-wider">Correo Electrónico</h5>
                    <a href="mailto:dentalwm1@gmail.com" className="text-slate-600 hover:text-brand-primary dark:text-zinc-400 dark:hover:text-sky-400 text-sm mt-1 block font-semibold transition-colors">
                      dentalwm1@gmail.com
                    </a>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-xs text-slate-400 dark:text-zinc-500">
                  * Horario de atención del laboratorio: Lunes a Viernes de 8:00 AM a 6:00 PM. Sábados bajo coordinación especial.
                </p>
              </div>
            </div>

            {/* Interactive Map Embed */}
            <div className="lg:col-span-7 bg-slate-100 dark:bg-zinc-950 rounded-3xl overflow-hidden min-h-[350px] shadow-inner relative border border-slate-200/50 dark:border-zinc-800/60 flex items-stretch">
              <iframe 
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3988.946348123719!2d-78.11874229999999!3d0.3444444!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMMKwMjAnNDAuMCJOIDc4wrAwNycwNy41Ilc!5e0!3m2!1ses-419!2sec!4v1688500000000!5m2!1ses-419!2sec" 
                width="100%" 
                height="100%" 
                style={{ border: 0, minHeight: "350px" }} 
                allowFullScreen={true}
                loading="lazy" 
                referrerPolicy="no-referrer-when-downgrade"
                className="grayscale dark:invert opacity-90 dark:opacity-85"
                title="Google Maps Dental WM Ibarra"
              ></iframe>
            </div>

          </div>
        </div>
      </motion.section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white transition-colors duration-300 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            
            {/* Column 1: Brand & Logo */}
            <div className="md:col-span-2 space-y-4">
              <div className="flex items-center gap-3">
                <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-slate-800 p-1 flex items-center justify-center border border-blue-500/30">
                  <Image 
                    src="/logo-wm.webp" 
                    alt="Logo Footer" 
                    fill 
                    className="object-contain p-1"
                  />
                </div>
                <span className="font-extrabold text-xl tracking-tight text-white">
                  Dental <span className="font-light text-slate-400">WM</span>
                </span>
              </div>
              <p className="text-slate-400 text-sm max-w-sm leading-relaxed">
                Laboratorio Dental Wilson Muñoz. Alta estética y odontología de precisión. Comprometidos con el desarrollo de prótesis de vanguardia con soporte tecnológico CAD-CAM.
              </p>
              <div className="pt-2">
                <Badge className="bg-blue-500/25 text-sky-400 border border-blue-500/30 text-xs py-0.5 px-3 uppercase tracking-wider font-bold">
                  Ecuador
                </Badge>
              </div>
            </div>

            {/* Column 2: Navigation Links */}
            <div>
              <h5 className="font-bold text-sm text-sky-300 uppercase tracking-widest mb-4">Secciones</h5>
              <ul className="space-y-2.5 text-sm text-slate-400">
                <li><a href="#inicio" className="hover:text-white transition-colors">Inicio</a></li>
                <li><a href="#tecnologia" className="hover:text-white transition-colors">Tecnología</a></li>
                <li><a href="#servicios" className="hover:text-white transition-colors">Servicios & Tarifas</a></li>
                <li><a href="#cotizador" className="hover:text-white transition-colors">Cotizador de Casos</a></li>
                <li><a href="#contacto" className="hover:text-white transition-colors">Ubicación</a></li>
              </ul>
            </div>

            {/* Column 3: Contact quick links */}
            <div>
              <h5 className="font-bold text-sm text-sky-300 uppercase tracking-widest mb-4">Contacto Oficial</h5>
              <ul className="space-y-3 text-sm text-slate-400">
                <li className="flex items-start gap-2">
                  <FaPhone className="h-4 w-4 shrink-0 text-sky-400 mt-0.5" />
                  <a href="tel:0939090903" className="hover:text-white transition-colors">0939090903</a>
                </li>
                <li className="flex items-start gap-2">
                  <FaWhatsapp className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
                  <a href="https://wa.me/593991244085" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">0991244085 (WhatsApp)</a>
                </li>
                <li className="flex items-start gap-2">
                  <FaEnvelope className="h-4 w-4 shrink-0 text-sky-400 mt-0.5" />
                  <a href="mailto:dentalwm1@gmail.com" className="hover:text-white transition-colors">dentalwm1@gmail.com</a>
                </li>
                <li className="flex items-start gap-2">
                  <FaMapMarkerAlt className="h-4 w-4 shrink-0 text-sky-400 mt-0.5" />
                  <span className="leading-relaxed">Brasil 9-54 y Av. Fray Vacas Galindo, Ibarra</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-500">
            <p>
              © {new Date().getFullYear()} Laboratorio Dental WM. Todos los derechos reservados.
            </p>
            <div className="flex gap-4">
              <span>Diseño Profesional de Alta Estética</span>
              <span>•</span>
              <span>Ibarra, Ecuador</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
