import { useState, useEffect, useRef, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import {
  ShieldCheck,
  Sparkles,
  Crown,
  Activity,
  Camera,
  HeartHandshake,
  Calendar,
  Clock,
  MapPin,
  Phone,
  Star,
  User,
  Check,
  ChevronRight,
  Info,
  Lock,
  Gift,
  AlertCircle,
  ThumbsUp,
  Plus,
  X,
  MessageSquare,
  Send,
  CheckCircle2,
  ArrowRight,
  Award,
  Baby,
  Car,
  Wallet,
  Accessibility,
  Menu,
  UserCheck,
  Stethoscope,
  RefreshCw
} from "lucide-react";
import { CLINIC_SERVICES, CLINIC_REVIEWS, CLINIC_FACTS } from "./data";
import { Appointment, UserProfile, SymptomQuizState, DentalService, Review } from "./types";

// Dynamic icon selector mapping
function ServiceIcon({ name, className = "w-6 h-6 text-teal-600" }: { name: string; className?: string }) {
  switch (name) {
    case "ShieldCheck": return <ShieldCheck className={className} />;
    case "Sparkles": return <Sparkles className={className} />;
    case "Crown": return <Crown className={className} />;
    case "Activity": return <Activity className={className} />;
    case "Camera": return <Camera className={className} />;
    case "HeartHandshake": return <HeartHandshake className={className} />;
    default: return <Activity className={className} />;
  }
}

export default function App() {
  // Navigation / Tabs State
  const [activeTab, setActiveTab] = useState<"home" | "services" | "reviews" | "about" | "booking" | "ai-guide">("home");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Authentication State (Simulating Google Account Sign-In)
  const [user, setUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem("dental_clinic_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  // Appointments State
  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    const saved = localStorage.getItem("dental_clinic_appointments");
    return saved ? JSON.parse(saved) : [];
  });

  // Patient Reviews State (allows adding a custom review on local session)
  const [reviews, setReviews] = useState<Review[]>(CLINIC_REVIEWS);
  const [newReviewAuthor, setNewReviewAuthor] = useState("");
  const [newReviewText, setNewReviewText] = useState("");
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  // Symptom Score Quiz State
  const [quizStep, setQuizStep] = useState(1);
  const [quizData, setQuizData] = useState<SymptomQuizState>({
    primaryConcern: "",
    painLevel: 0,
    sensitivity: "",
    lastVisit: ""
  });
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [calculatedScore, setCalculatedScore] = useState(100);

  // AI Chat Assistant State
  const [chatMessages, setChatMessages] = useState<Array<{ role: "user" | "assistant"; content: string }>>([
    {
      role: "assistant",
      content: "Hello! I am Dr. Snehalata's AI Oral Health Assistant. Ask me anything about dental implants, painful toothaches, root canals, zirconia crowns, or schedule a 15% discounted visit!"
    }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [showChatBadge, setShowChatBadge] = useState(true);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Appointment Booking Form State
  const [selectedService, setSelectedService] = useState<string>("");
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("");
  const [bookingPhone, setBookingPhone] = useState("");
  const [bookingNotes, setBookingNotes] = useState("");
  const [customName, setCustomName] = useState("");
  const [customEmail, setCustomEmail] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState<Appointment | null>(null);

  // Scroll chat to bottom on new message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  // Sync user & appointments to localStorage
  const handleSignIn = (name: string, email: string) => {
    const profile: UserProfile = {
      signedIn: true,
      name,
      email,
      picture: `https://api.dicebear.com/7.x/adventurer/svg?seed=${name}`,
      isFirstAppointment: appointments.filter(a => a.patientEmail === email).length === 0
    };
    setUser(profile);
    localStorage.setItem("dental_clinic_user", JSON.stringify(profile));
    setIsLoginModalOpen(false);
    
    // Add custom system assistant greeting upon login
    setChatMessages(prev => [
      ...prev,
      {
        role: "assistant",
        content: `Welcome, ${name}! We are happy to have you logged in via Google. Since this is your first visit registered on our website, you are eligible for an exclusive 15% discount on any booking! How can I help you today?`
      }
    ]);
  };

  const handleSignOut = () => {
    setUser(null);
    localStorage.removeItem("dental_clinic_user");
  };

  // Submit appointment
  const handleBookAppointment = (e: FormEvent) => {
    e.preventDefault();
    const serviceDetails = CLINIC_SERVICES.find(s => s.id === selectedService) || CLINIC_SERVICES[0];
    
    // Check if eligible for first appointment 15% discount
    const isFirst = user ? user.isFirstAppointment : true;
    const finalPrice = isFirst ? serviceDetails.discountedPrice : serviceDetails.originalPrice;
    
    const newApp: Appointment = {
      id: "APT-" + Math.floor(Math.random() * 90000 + 10000),
      patientName: user ? user.name : customName,
      patientEmail: user ? user.email : customEmail,
      patientPhone: bookingPhone,
      date: bookingDate,
      timeSlot: bookingTime,
      service: serviceDetails.name,
      notes: bookingNotes,
      hasDiscount: isFirst,
      originalPrice: serviceDetails.originalPrice,
      finalPrice: finalPrice,
      status: "confirmed",
      createdAt: new Date().toLocaleDateString()
    };

    const updated = [newApp, ...appointments];
    setAppointments(updated);
    localStorage.setItem("dental_clinic_appointments", JSON.stringify(updated));
    setBookingSuccess(newApp);

    // Update user profile so subsequent visits do not get the discount
    if (user) {
      const updatedUser = { ...user, isFirstAppointment: false };
      setUser(updatedUser);
      localStorage.setItem("dental_clinic_user", JSON.stringify(updatedUser));
    }
  };

  // Submit dynamic rating review
  const handleAddReview = (e: FormEvent) => {
    e.preventDefault();
    if (!newReviewAuthor.trim() || !newReviewText.trim()) return;

    const newRev: Review = {
      id: "REV-" + Date.now(),
      author: newReviewAuthor,
      timeAgo: "Just now",
      rating: newReviewRating,
      text: newReviewText,
      tag: "Verified Client"
    };

    setReviews([newRev, ...reviews]);
    setNewReviewAuthor("");
    setNewReviewText("");
    setReviewSubmitted(true);
    setTimeout(() => setReviewSubmitted(false), 4000);
  };

  // Calculate dental health score based on quiz answers
  const calculateDentalScore = () => {
    let score = 100;
    
    // Pain level deduction
    score -= quizData.painLevel * 5;
    
    // Sensitivity deduction
    if (quizData.sensitivity === "sharp") score -= 25;
    else if (quizData.sensitivity === "mild") score -= 12;
    
    // Last visit deduction
    if (quizData.lastVisit === "over-year") score -= 15;
    else if (quizData.lastVisit === "6-12") score -= 5;
    
    // Concern deduction
    if (quizData.primaryConcern === "toothache") score -= 10;
    else if (quizData.primaryConcern === "implants") score -= 5;

    setCalculatedScore(Math.max(15, score));
    setQuizCompleted(true);

    // Set the AI guide assistant to respond tailored to this quiz
    setChatMessages(prev => [
      ...prev,
      {
        role: "user",
        content: `I've just taken the dental health quiz. My main concern is ${quizData.primaryConcern}, my pain level is ${quizData.painLevel}/10, sensitivity is ${quizData.sensitivity}, and my last visit was ${quizData.lastVisit}.`
      },
      {
        role: "assistant",
        content: `Thank you for completing the oral health assessment! Your calculated score is ${Math.max(15, score)}/100. Based on your inputs, I would love to guide you further. Let's look at solutions together! Would you like me to tell you more about Dr. Snehalata's painless treatments or root-cause diagnostics?`
      }
    ]);
  };

  // Send message to Gemini AI API
  const handleSendMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMessage = chatInput;
    setChatInput("");
    setChatMessages(prev => [...prev, { role: "user", content: userMessage }]);
    setIsChatLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...chatMessages.map(m => ({ role: m.role, content: m.content })), { role: "user", content: userMessage }],
          symptomQuizData: quizCompleted ? quizData : null
        })
      });

      const data = await response.json();
      if (response.ok && data.reply) {
        setChatMessages(prev => [...prev, { role: "assistant", content: data.reply }]);
      } else {
        throw new Error(data.error || "Failed backend response");
      }
    } catch (err) {
      console.error(err);
      // Fallback response
      setChatMessages(prev => [
        ...prev,
        {
          role: "assistant",
          content: "I'm having a small connection hiccup with the main servers, but as Dr. Snehalata's clinical assistant, I highly encourage booking a personal evaluation. Don't forget, we have a 15% first-time discount!"
        }
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const selectServiceAndScroll = (serviceId: string) => {
    setSelectedService(serviceId);
    setActiveTab("booking");
    setTimeout(() => {
      document.getElementById("booking-section")?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  return (
    <div id="clinic-container" className="min-h-screen bg-[#fafbfc] text-slate-800 font-sans selection:bg-teal-200 selection:text-teal-900 flex flex-col">
      
      {/* Upper Promo Ribbon */}
      <div id="promo-ribbon" className="bg-gradient-to-r from-teal-700 via-teal-600 to-emerald-700 text-white py-2 px-4 text-center text-xs md:text-sm font-medium tracking-wide flex justify-center items-center gap-2 shadow-sm">
        <Gift className="w-4 h-4 animate-bounce" />
        <span>Book Online & Get <strong className="underline underline-offset-2">15% OFF</strong> Your First Appointment!</span>
        <button 
          onClick={() => { setSelectedService("exam"); setActiveTab("booking"); }}
          className="ml-3 bg-white text-teal-800 px-3 py-0.5 rounded-full text-xs font-bold hover:bg-teal-50 transition-colors"
        >
          Claim Now
        </button>
      </div>

      {/* Primary Header */}
      <header id="main-header" className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex justify-between items-center">
          
          {/* Brand Logo & Rating */}
          <div className="flex flex-col cursor-pointer" onClick={() => setActiveTab("home")}>
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-teal-600 rounded-lg text-white">
                <Sparkles className="w-6 h-6" />
              </span>
              <div>
                <span className="text-xs font-bold tracking-widest text-teal-600 block uppercase font-display">Dr. SNEHALATA'S</span>
                <span className="text-sm md:text-base font-extrabold text-slate-900 tracking-tight font-display -mt-1 block">DENTAL CLINIC & IMPLANT CENTRE</span>
              </div>
            </div>
            
            {/* Live Google Star Badge */}
            <div className="flex items-center gap-1.5 mt-0.5 ml-11">
              <div className="flex text-amber-400">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-current" />)}
              </div>
              <span className="text-[11px] font-bold text-slate-500 font-mono">5.0 (65 reviews)</span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            <button 
              onClick={() => setActiveTab("home")} 
              className={`px-3 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === "home" ? "bg-teal-50 text-teal-700" : "text-slate-600 hover:text-teal-600 hover:bg-slate-50"}`}
            >
              Overview
            </button>
            <button 
              onClick={() => setActiveTab("services")} 
              className={`px-3 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === "services" ? "bg-teal-50 text-teal-700" : "text-slate-600 hover:text-teal-600 hover:bg-slate-50"}`}
            >
              Treatments
            </button>
            <button 
              onClick={() => setActiveTab("reviews")} 
              className={`px-3 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === "reviews" ? "bg-teal-50 text-teal-700" : "text-slate-600 hover:text-teal-600 hover:bg-slate-50"}`}
            >
              Reviews
            </button>
            <button 
              onClick={() => setActiveTab("about")} 
              className={`px-3 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === "about" ? "bg-teal-50 text-teal-700" : "text-slate-600 hover:text-teal-600 hover:bg-slate-50"}`}
            >
              About the Doctor
            </button>
            <button 
              onClick={() => setActiveTab("ai-guide")} 
              className={`px-3 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-1.5 ${activeTab === "ai-guide" ? "bg-teal-50 text-teal-700" : "text-slate-600 hover:text-teal-600 hover:bg-slate-50"}`}
            >
              <Stethoscope className="w-4 h-4 text-emerald-500" />
              AI Oral health Guide
            </button>
          </nav>

          {/* Authentication & CTA */}
          <div className="hidden sm:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-100 p-1.5 pr-3 rounded-full">
                <img src={user.picture} alt={user.name} className="w-7 h-7 rounded-full bg-teal-100" />
                <div className="text-left leading-none">
                  <span className="text-xs font-bold text-slate-800 block truncate max-w-[100px]">{user.name}</span>
                  <span className="text-[10px] text-teal-600 font-bold">Logged In</span>
                </div>
                <button onClick={handleSignOut} className="text-slate-400 hover:text-red-500 transition-colors ml-2" title="Sign Out">
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button 
                onClick={() => setIsLoginModalOpen(true)}
                className="text-xs font-bold text-slate-600 hover:text-teal-600 border border-slate-200 hover:border-teal-200 px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-all bg-slate-50/50"
              >
                {/* Simulated Google Logo icon */}
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22c-.77-.63-1.34-1.44-1.79-2.31z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                </svg>
                Sign In with Google
              </button>
            )}

            <a 
              href="https://wa.me/917709717951?text=Hello%2C%20I%20have%20an%20enquiry%20regarding%20Dr.%20Snehalata%27s%20Dental%20Clinic"
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-600 hover:text-emerald-700 font-extrabold text-xs flex items-center gap-1 bg-emerald-50 hover:bg-emerald-100/50 px-3 py-2 rounded-lg transition-all border border-emerald-200"
              title="WhatsApp Enquiry"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Enquire</span>
            </a>

            <button 
              onClick={() => setActiveTab("booking")} 
              className="bg-teal-600 hover:bg-teal-700 text-white text-xs md:text-sm font-bold px-4.5 py-2 rounded-lg transition-all shadow-md hover:shadow-teal-100"
            >
              Book Appointment
            </button>
          </div>

          {/* Mobile hamburger menu */}
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-slate-600 hover:text-teal-600 lg:hidden rounded-lg hover:bg-slate-50 transition-colors">
            <Menu className="w-6 h-6" />
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="lg:hidden border-t border-slate-100 bg-white overflow-hidden"
            >
              <div className="p-4 flex flex-col gap-2">
                <button 
                  onClick={() => { setActiveTab("home"); setIsMobileMenuOpen(false); }} 
                  className="w-full text-left px-3 py-2 text-slate-700 font-medium hover:bg-slate-50 rounded-md"
                >
                  Overview
                </button>
                <button 
                  onClick={() => { setActiveTab("services"); setIsMobileMenuOpen(false); }} 
                  className="w-full text-left px-3 py-2 text-slate-700 font-medium hover:bg-slate-50 rounded-md"
                >
                  Treatments
                </button>
                <button 
                  onClick={() => { setActiveTab("reviews"); setIsMobileMenuOpen(false); }} 
                  className="w-full text-left px-3 py-2 text-slate-700 font-medium hover:bg-slate-50 rounded-md"
                >
                  Reviews
                </button>
                <button 
                  onClick={() => { setActiveTab("about"); setIsMobileMenuOpen(false); }} 
                  className="w-full text-left px-3 py-2 text-slate-700 font-medium hover:bg-slate-50 rounded-md"
                >
                  About the Doctor
                </button>
                <button 
                  onClick={() => { setActiveTab("ai-guide"); setIsMobileMenuOpen(false); }} 
                  className="w-full text-left px-3 py-2 text-slate-700 font-medium hover:bg-slate-50 rounded-md flex items-center gap-1.5"
                >
                  <Stethoscope className="w-4 h-4 text-emerald-500" />
                  AI Oral Health Guide
                </button>
                
                {/* Mobile auth */}
                <div className="pt-2 border-t border-slate-100 mt-2 flex flex-col gap-2">
                  {user ? (
                    <div className="flex items-center justify-between p-2 bg-slate-50 rounded-lg">
                      <div className="flex items-center gap-2">
                        <img src={user.picture} alt={user.name} className="w-8 h-8 rounded-full" />
                        <span className="text-sm font-bold text-slate-800">{user.name}</span>
                      </div>
                      <button onClick={handleSignOut} className="text-red-500 text-xs font-bold">
                        Sign Out
                      </button>
                    </div>
                  ) : (
                    <button 
                      onClick={() => { setIsLoginModalOpen(true); setIsMobileMenuOpen(false); }}
                      className="w-full text-center py-2 border border-slate-200 text-slate-700 font-bold rounded-lg text-sm flex items-center justify-center gap-2 bg-slate-50"
                    >
                      Sign In with Google
                    </button>
                  )}
                  <a 
                    href="https://wa.me/917709717951?text=Hello%2C%20I%20have%20an%20enquiry%20regarding%20Dr.%20Snehalata%27s%20Dental%20Clinic"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="w-full text-center py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-sm flex items-center justify-center gap-1.5"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>WhatsApp Enquiry</span>
                  </a>

                  <button 
                    onClick={() => { setActiveTab("booking"); setIsMobileMenuOpen(false); }} 
                    className="w-full text-center py-2 bg-teal-600 text-white font-bold rounded-lg text-sm"
                  >
                    Book Appointment
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content Body */}
      <main className="flex-grow">
        
        {/* Dynamic active tab displays */}
        
        {/* --- OVERVIEW TAB (Home) --- */}
        {activeTab === "home" && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            
            {/* Promo Banner / Sub-title */}
            <div className="mb-8 text-center sm:text-left flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
              <div>
                <span className="text-[10px] tracking-[0.2em] font-extrabold text-teal-600 block uppercase font-display">Dr. Snehalata's</span>
                <span className="text-sm font-black text-slate-800 tracking-tight leading-none uppercase">DENTAL CLINIC & IMPLANT CENTRE</span>
              </div>
              <div className="flex gap-4 items-center">
                <div className="text-right hidden sm:block">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Book Appointment</p>
                  <p className="text-sm font-black text-slate-800">07709717951</p>
                </div>
                <a 
                  href="https://wa.me/917709717951?text=Hello%2C%20I%20have%20an%20enquiry%20regarding%20Dr.%20Snehalata%27s%20Dental%20Clinic"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-full text-[11px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 shadow-sm"
                  title="WhatsApp Enquiry"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>WhatsApp Enquiry</span>
                </a>
                <button 
                  onClick={() => setActiveTab("booking")}
                  className="bg-slate-900 hover:bg-teal-700 text-white px-5 py-2.5 rounded-full text-[11px] font-black uppercase tracking-wider transition-all"
                >
                  Confirm Slot Now
                </button>
              </div>
            </div>

            {/* Bento Grid Main Layout */}
            <main className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
              
              {/* Card 1: Accent-Gradient Hero Welcome Block */}
              <div className="col-span-12 lg:col-span-7 bento-card accent-gradient relative overflow-hidden flex flex-col justify-between min-h-[360px]">
                <div className="relative z-10">
                  <div className="pill mb-4">Expert & Gentle Care</div>
                  <h2 className="text-3xl sm:text-4xl md:text-5xl font-black leading-[0.95] mb-4 italic tracking-tighter">
                    Your Smile is Our Priority.
                  </h2>
                  <p className="text-teal-50/90 text-xs sm:text-sm max-w-lg font-medium leading-relaxed">
                    Specialized in painless root canals, zirconia crowns, and high-tech dental implants with ethical diagnostics and patient listening. Located at Destination Ostia, PCMC.
                  </p>
                </div>

                <div className="relative z-10 mt-8">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/10 p-3.5 rounded-2xl border border-white/10">
                      <p className="text-[9px] uppercase font-bold text-teal-200 mb-1">Google Rating</p>
                      <div className="flex items-end gap-1">
                        <span className="text-2xl font-black leading-none">5.0</span>
                        <span className="text-teal-200 text-[10px] mb-0.5 font-bold">★ 65+ Reviews</span>
                      </div>
                    </div>
                    <div className="bg-white/10 p-3.5 rounded-2xl border border-white/10">
                      <p className="text-[9px] uppercase font-bold text-teal-200 mb-1">Promo Applied</p>
                      <div className="flex items-end gap-1">
                        <span className="text-2xl font-black leading-none">15%</span>
                        <span className="text-teal-200 text-[10px] mb-0.5 font-bold">1st Session Off</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2.5 mt-5">
                    <button 
                      onClick={() => setActiveTab("booking")}
                      className="bg-white text-teal-950 font-black uppercase tracking-wider text-[11px] px-5 py-3 rounded-xl transition-all shadow-md hover:bg-teal-50 flex items-center justify-center gap-1.5"
                    >
                      <Calendar className="w-4 h-4 text-teal-700" /> Book Consultation
                    </button>
                    <button 
                      onClick={() => setActiveTab("services")}
                      className="bg-teal-900/40 text-teal-100 hover:text-white border border-teal-500/20 hover:border-teal-400 font-black uppercase tracking-wider text-[11px] px-5 py-3 rounded-xl transition-all flex items-center justify-center gap-1.5"
                    >
                      Browse Treatments
                    </button>
                  </div>
                </div>

                {/* Ambient background glow */}
                <div className="absolute -right-16 -top-16 w-48 h-48 bg-teal-500 rounded-full filter blur-3xl opacity-30 pointer-events-none"></div>
              </div>

              {/* Card 2: 1-Minute Diagnostic Oral Health Quiz Block */}
              <div className="col-span-12 lg:col-span-5 bento-card border-teal-500/10 flex flex-col justify-between min-h-[360px]">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <h3 className="text-base font-black text-slate-800">1-Min Oral Health Score</h3>
                    <span className="text-[10px] font-mono font-bold bg-teal-50 text-teal-700 px-2 py-0.5 rounded-full">
                      {!quizCompleted ? `Step ${quizStep} of 4` : "Complete"}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-4">
                    Interactive Symptom Assessment
                  </p>
                </div>

                <div className="flex-grow flex flex-col justify-center py-2">
                  {!quizCompleted ? (
                    <div className="space-y-3">
                      
                      {/* Quiz Step 1 */}
                      {quizStep === 1 && (
                        <div className="space-y-2">
                          <h4 className="text-xs font-bold text-slate-700">What is your primary concern?</h4>
                          <div className="grid grid-cols-1 gap-1.5">
                            {[
                              { id: "implants", label: "Dental Implants Consult" },
                              { id: "toothache", label: "Active Toothache" },
                              { id: "cleaning", label: "Routine Scaling/Cleaning" },
                              { id: "crowns", label: "Broken Tooth/Crowns" }
                            ].map(item => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => setQuizData({ ...quizData, primaryConcern: item.id })}
                                className={`p-2.5 rounded-xl border text-left font-bold text-xs transition-all flex items-center justify-between ${quizData.primaryConcern === item.id ? "border-teal-600 bg-teal-50/75 text-teal-900" : "border-slate-100 hover:border-slate-200 text-slate-600"}`}
                              >
                                <span>{item.label}</span>
                                {quizData.primaryConcern === item.id && <Check className="w-4 h-4 text-teal-600" />}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Quiz Step 2 */}
                      {quizStep === 2 && (
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <h4 className="text-xs font-bold text-slate-700">Rate your current pain/discomfort:</h4>
                            <span className="text-xs font-extrabold bg-red-50 text-red-700 px-2.5 py-0.5 rounded-full font-mono">{quizData.painLevel} / 10</span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="10"
                            value={quizData.painLevel}
                            onChange={e => setQuizData({ ...quizData, painLevel: parseInt(e.target.value) })}
                            className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-teal-600"
                          />
                          <p className="text-[10px] text-slate-400 italic">Moderate to high pain levels (above 4) usually indicate nerve issues.</p>
                        </div>
                      )}

                      {/* Quiz Step 3 */}
                      {quizStep === 3 && (
                        <div className="space-y-2">
                          <h4 className="text-xs font-bold text-slate-700">Do you feel sharp sensitivity to hot/cold?</h4>
                          <div className="grid grid-cols-1 gap-1.5">
                            {[
                              { id: "no", label: "No sensitivity, completely normal" },
                              { id: "mild", label: "Mild sensitivity for seconds" },
                              { id: "sharp", label: "Sharp, lingering toothache pain" }
                            ].map(item => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => setQuizData({ ...quizData, sensitivity: item.id })}
                                className={`p-2.5 rounded-xl border text-left font-bold text-xs transition-all flex items-center justify-between ${quizData.sensitivity === item.id ? "border-teal-600 bg-teal-50/75 text-teal-900" : "border-slate-100 hover:border-slate-200 text-slate-600"}`}
                              >
                                <span>{item.label}</span>
                                {quizData.sensitivity === item.id && <Check className="w-4 h-4 text-teal-600" />}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Quiz Step 4 */}
                      {quizStep === 4 && (
                        <div className="space-y-2">
                          <h4 className="text-xs font-bold text-slate-700">When was your last professional checkup?</h4>
                          <div className="grid grid-cols-1 gap-1.5">
                            {[
                              { id: "recent", label: "Within the last 6 months" },
                              { id: "6-12", label: "6 to 12 months ago" },
                              { id: "over-year", label: "Over a year ago" }
                            ].map(item => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => setQuizData({ ...quizData, lastVisit: item.id })}
                                className={`p-2.5 rounded-xl border text-left font-bold text-xs transition-all flex items-center justify-between ${quizData.lastVisit === item.id ? "border-teal-600 bg-teal-50/75 text-teal-900" : "border-slate-100 hover:border-slate-200 text-slate-600"}`}
                              >
                                <span>{item.label}</span>
                                {quizData.lastVisit === item.id && <Check className="w-4 h-4 text-teal-600" />}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Quiz Navigation Buttons */}
                      <div className="flex justify-between items-center pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => setQuizStep(prev => Math.max(1, prev - 1))}
                          disabled={quizStep === 1}
                          className="px-3 py-1.5 border border-slate-200 text-slate-600 font-bold rounded-lg text-[11px] disabled:opacity-30 disabled:pointer-events-none hover:bg-slate-50 transition-colors"
                        >
                          Back
                        </button>
                        
                        {quizStep < 4 ? (
                          <button
                            type="button"
                            onClick={() => setQuizStep(prev => prev + 1)}
                            disabled={
                              (quizStep === 1 && !quizData.primaryConcern) ||
                              (quizStep === 3 && !quizData.sensitivity)
                            }
                            className="px-4 py-1.5 bg-teal-600 hover:bg-teal-700 text-white font-black rounded-lg text-[11px] transition-all disabled:opacity-40 disabled:pointer-events-none"
                          >
                            Next
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={calculateDentalScore}
                            disabled={!quizData.lastVisit}
                            className="px-4 py-1.5 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-black rounded-lg text-[11px] transition-all"
                          >
                            Calculate Score
                          </button>
                        )}
                      </div>

                    </div>
                  ) : (
                    <div className="text-center space-y-3 py-2 bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                      <div className="relative inline-flex items-center justify-center">
                        <div className={`w-16 h-16 rounded-full flex flex-col justify-center items-center border-4 font-display font-black text-sm ${calculatedScore >= 80 ? "border-green-500 text-green-600" : calculatedScore >= 50 ? "border-amber-500 text-amber-600" : "border-red-500 text-red-600"}`}>
                          <span>{calculatedScore}</span>
                          <span className="text-[7px] uppercase font-mono tracking-wider font-semibold">/ 100</span>
                        </div>
                      </div>
                      <div>
                        <h4 className="text-xs font-extrabold text-slate-800">
                          {calculatedScore >= 80 ? "Wellness Level: High" : calculatedScore >= 50 ? "Wellness Level: Moderate" : "Wellness Level: Attention Required"}
                        </h4>
                        <p className="text-[10px] text-slate-500 leading-tight max-w-[280px] mx-auto mt-1">
                          {calculatedScore >= 80 
                            ? "Your dental wellness index is stable. Settle your regular hygiene appointments to retain this health." 
                            : "Early diagnosis prevents complex dental surgeries. Settle a slot with Dr. Snehalata with 15% booking off."}
                        </p>
                      </div>
                      <div className="flex gap-2 justify-center pt-1.5">
                        <button
                          onClick={() => {
                            setQuizStep(1);
                            setQuizCompleted(false);
                            setQuizData({ primaryConcern: "", painLevel: 0, sensitivity: "", lastVisit: "" });
                          }}
                          className="px-2.5 py-1.5 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-lg text-[10px] font-bold"
                        >
                          Retake Quiz
                        </button>
                        <button
                          onClick={() => {
                            setSelectedService(quizData.primaryConcern || "exam");
                            setActiveTab("booking");
                          }}
                          className="px-2.5 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-[10px] font-bold shadow-sm"
                        >
                          Book consultation
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-center gap-2 text-[10px] font-bold text-slate-400">
                  <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse"></span> Clinic is Currently Open
                </div>
              </div>

              {/* Card 3: Featured Google Review Box */}
              <div className="col-span-12 md:col-span-6 lg:col-span-4 bento-card">
                <div>
                  <div className="flex gap-0.5 text-yellow-400 text-sm mb-3">
                    {[...Array(5)].map((_, i) => <span key={i}>★</span>)}
                  </div>
                  <p className="text-xs font-medium text-slate-600 leading-relaxed italic mb-4">
                    "Dr. Snehalata is incredibly gentle and patient. She took some photos with her special camera and digital x-ray to explain everything properly."
                  </p>
                </div>
                <div className="flex items-center justify-between border-t border-slate-100 pt-3 mt-auto">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 font-black text-xs uppercase">VP</div>
                    <div>
                      <p className="text-xs font-black text-slate-800">Vikrant Pardeshi</p>
                      <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Patient Review</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setActiveTab("reviews")}
                    className="text-[10px] font-black text-teal-600 hover:text-teal-700 uppercase tracking-wider"
                  >
                    All Reviews
                  </button>
                </div>
              </div>

              {/* Card 4: Clinic Location, Address and Timings */}
              <div className="col-span-12 md:col-span-6 lg:col-span-4 bento-card bg-slate-900 text-white border-none">
                <div>
                  <p className="text-[9px] font-black text-teal-400 uppercase tracking-[0.2em] mb-3">Clinic Location</p>
                  <h4 className="text-sm font-extrabold leading-snug mb-1">Destination Ostia, H1, Alandi-Moshi Road</h4>
                  <p className="text-[10px] text-slate-400 leading-normal">Dudulgaon, Moshi, Pimpri-Chinchwad, 412105</p>
                </div>
                <div className="mt-5 space-y-2 border-t border-slate-800 pt-4">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-[10px] text-slate-400 font-bold uppercase">Morning Hours</span>
                    <span className="font-extrabold font-mono text-slate-200">10:00 - 13:00</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-[10px] text-slate-400 font-bold uppercase">Evening Hours</span>
                    <span className="font-extrabold font-mono text-slate-200">17:00 - 21:30</span>
                  </div>
                </div>
              </div>

              {/* Card 5: Facilities / Amenities Grid */}
              <div className="col-span-12 md:col-span-6 lg:col-span-4 bento-card">
                <div>
                  <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">On-site Facilities</h4>
                  <div className="grid grid-cols-2 gap-2 text-slate-700">
                    <div className="flex items-center gap-1.5 text-[10px] font-black bg-slate-50 p-2 rounded-xl border border-slate-100">
                      <span>♿</span> Wheelchair
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] font-black bg-slate-50 p-2 rounded-xl border border-slate-100">
                      <span>🅿️</span> Parking
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] font-black bg-slate-50 p-2 rounded-xl border border-slate-100">
                      <span>📸</span> Digital X-Ray
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] font-black bg-slate-50 p-2 rounded-xl border border-slate-100">
                      <span>🍼</span> Nursing Rm
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] font-black bg-slate-50 p-2 rounded-xl border border-slate-100">
                      <span>💳</span> UPI / NFC
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] font-black bg-slate-50 p-2 rounded-xl border border-slate-100">
                      <span>🏥</span> Modern Tech
                    </div>
                  </div>
                </div>
                <div className="mt-4 p-2 bg-teal-50 rounded-xl border border-teal-100/50">
                  <p className="text-[9px] text-teal-800 font-extrabold uppercase text-center tracking-wider">Diagnosis Focused Planning</p>
                </div>
              </div>

              {/* Card 6: Doctor Biography Preview */}
              <div className="col-span-12 md:col-span-6 lg:col-span-6 bento-card">
                <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-teal-50 border border-slate-100 flex-shrink-0">
                    <img 
                      src="/src/assets/images/dentist_consultation_1782727686704.jpg" 
                      alt="Dr. Snehalata Consultation Portrait"
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="space-y-1 text-center sm:text-left">
                    <span className="text-[9px] font-bold uppercase tracking-wider text-teal-600 font-mono">Expert Clinician</span>
                    <h3 className="text-lg font-black text-slate-800">Dr. Snehalata</h3>
                    <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider leading-none">Implantologist & Cosmetic Dentist</p>
                    <p className="text-xs text-slate-600 leading-relaxed pt-1.5">
                      Exceptional patient listening, warm bedside manners, and a commitment to root-cause diagnostics using visual special cameras and digital low-radiation X-rays.
                    </p>
                  </div>
                </div>
                <div className="border-t border-slate-100 pt-3 mt-4 flex justify-between items-center">
                  <span className="text-[10px] text-slate-400 font-semibold">PCMC Registered Clinical Director</span>
                  <button 
                    onClick={() => setActiveTab("about")}
                    className="text-[11px] font-bold text-teal-600 hover:text-teal-700 flex items-center gap-0.5 hover:underline"
                  >
                    Full Biography <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Card 7: Grounded AI Oral Health Assistant Gateway */}
              <div className="col-span-12 md:col-span-12 lg:col-span-6 bento-card bg-teal-950 text-white relative overflow-hidden flex flex-col justify-between">
                <div className="relative z-10">
                  <span className="text-[9px] font-black text-emerald-400 uppercase tracking-[0.2em] block mb-2 font-mono">Gemini Grounded</span>
                  <h3 className="text-base font-extrabold text-white leading-snug">Grounded AI Oral Health Assistant</h3>
                  <p className="text-teal-100/80 text-xs leading-relaxed mt-2 max-w-md">
                    Describe symptoms, inquire about dental implants, zirconia crowns, or painful root canals. Answers are safely grounded with Dr. Snehalata's clinic guidelines.
                  </p>
                </div>

                <div className="mt-6 p-3.5 bg-emerald-900/30 rounded-2xl border border-emerald-500/20 flex flex-col sm:flex-row items-center justify-between gap-3 relative z-10">
                  <div className="flex items-center gap-2.5">
                    <span className="p-1.5 bg-emerald-500 text-slate-950 rounded-xl">
                      <Stethoscope className="w-4 h-4 animate-pulse" />
                    </span>
                    <div className="text-left leading-none">
                      <p className="text-xs font-black text-white">Ask anything clinical</p>
                      <span className="text-[9px] text-emerald-400 font-bold block mt-1 font-mono">15% Promo Grounded Response</span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setActiveTab("ai-guide");
                      setTimeout(() => {
                        document.getElementById("chat-portal")?.scrollIntoView({ behavior: "smooth" });
                      }, 100);
                    }}
                    className="w-full sm:w-auto bg-white hover:bg-teal-50 text-teal-950 text-[10px] font-black uppercase tracking-wider px-4 py-2 rounded-xl shadow-md transition-colors text-center"
                  >
                    Start Chat Now
                  </button>
                </div>

                {/* Aesthetic ambient lighting */}
                <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-emerald-500 rounded-full filter blur-2xl opacity-25 pointer-events-none"></div>
              </div>

            </main>

          </div>
        )}

        {/* --- TREATMENTS / SERVICES TAB --- */}
        {activeTab === "services" && (
          <section className="py-16 bg-slate-50/50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              
              <div className="text-center space-y-4 mb-12">
                <span className="text-xs font-mono uppercase tracking-wider text-teal-600 font-bold bg-teal-50 px-3 py-1 rounded-full">Expert Treatment Centre</span>
                <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 font-display">Specialized Dental Services</h2>
                <p className="text-slate-600 max-w-lg mx-auto text-sm md:text-base">
                  Dr. Snehalata combines years of clinical experience with modern machinery to execute highly gentle, transparent dental operations.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {CLINIC_SERVICES.map(service => {
                  const isFirst = user ? user.isFirstAppointment : true;
                  return (
                    <div key={service.id} className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
                      
                      <div className="space-y-4">
                        <div className="flex justify-between items-start">
                          <span className="p-3 bg-teal-50 rounded-xl group-hover:bg-teal-100 transition-colors">
                            <ServiceIcon name={service.iconName} className="w-6 h-6 text-teal-700" />
                          </span>
                          
                          {/* Duration tag */}
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-slate-50 px-2 py-1 rounded-md font-mono">
                            {service.duration}
                          </span>
                        </div>

                        <div>
                          <h3 className="text-lg font-bold text-slate-900 group-hover:text-teal-700 transition-colors">{service.name}</h3>
                          <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{service.description}</p>
                        </div>

                        <div className="space-y-1.5 pt-2">
                          <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider font-mono">Key Advantages</h4>
                          <ul className="space-y-1">
                            {service.benefits.map((benefit, idx) => (
                              <li key={idx} className="flex items-center gap-1.5 text-xs text-slate-600">
                                <span className="w-1.5 h-1.5 bg-teal-500 rounded-full flex-shrink-0"></span>
                                <span>{benefit}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* Pricing and Booking */}
                      <div className="border-t border-slate-100 mt-6 pt-5 flex items-center justify-between">
                        <div>
                          <div className="text-[10px] font-bold text-slate-400 font-mono leading-none">Starting from</div>
                          <div className="flex items-baseline gap-1.5 mt-1">
                            <span className="text-lg font-extrabold text-slate-900">₹{isFirst ? service.discountedPrice : service.originalPrice}</span>
                            {isFirst && (
                              <span className="text-xs font-mono text-slate-400 line-through">₹{service.originalPrice}</span>
                            )}
                          </div>
                          {isFirst && (
                            <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded uppercase tracking-wider mt-1 block w-max">
                              15% Off Applied
                            </span>
                          )}
                        </div>

                        <button
                          onClick={() => selectServiceAndScroll(service.id)}
                          className="bg-slate-950 hover:bg-teal-600 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-sm"
                        >
                          Book Slot
                        </button>
                      </div>

                    </div>
                  );
                })}
              </div>

              {/* WhatsApp Enquiry banner */}
              <div className="mt-12 bg-emerald-50/50 border border-emerald-100 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 max-w-4xl mx-auto">
                <div className="flex items-center gap-4 text-left">
                  <div className="p-3 bg-emerald-600 rounded-2xl text-white flex-shrink-0">
                    <MessageSquare className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-emerald-950">Not sure which treatment is right for you?</h3>
                    <p className="text-xs text-emerald-800/80 leading-relaxed max-w-md mt-0.5">
                      Chat directly with Dr. Snehalata's clinical desk on WhatsApp. Send a description or photos of your concern for custom ethical feedback.
                    </p>
                  </div>
                </div>
                <a 
                  href="https://wa.me/917709717951?text=Hello%2C%20I%20have%20an%20enquiry%20regarding%20Dr.%20Snehalata%27s%20Dental%20Clinic%20treatments."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase tracking-wider px-6 py-3.5 rounded-xl transition-all shadow-md flex items-center gap-2 whitespace-nowrap self-stretch md:self-auto justify-center"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>

            </div>
          </section>
        )}

        {/* --- REVIEWS TAB --- */}
        {activeTab === "reviews" && (
          <section className="py-16 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
              
              {/* Header */}
              <div className="text-center space-y-3">
                <span className="text-xs font-mono uppercase tracking-wider text-teal-600 font-bold">Patient Testimonials</span>
                <h2 className="text-3xl font-extrabold text-slate-900 font-display">What Our Patients Say</h2>
                <div className="flex items-center justify-center gap-2 mt-1">
                  <div className="flex text-amber-400">
                    {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 fill-current" />)}
                  </div>
                  <span className="text-sm font-extrabold text-slate-800">5.0 Out of 5.0 Rating (based on 65 patient reviews)</span>
                </div>
              </div>

              {/* Grid Layout of Reviews */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {reviews.map(review => (
                  <div key={review.id} className="bg-[#fafbfc] border border-slate-100 rounded-2xl p-6 shadow-sm space-y-4 hover:border-teal-100 transition-colors flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-bold text-slate-900">{review.author}</h4>
                          <span className="text-[10px] text-slate-400 font-mono">{review.timeAgo}</span>
                        </div>
                        <div className="flex text-amber-400">
                          {[...Array(review.rating)].map((_, i) => (
                            <Star key={i} className="w-4 h-4 fill-current" />
                          ))}
                        </div>
                      </div>

                      {review.tag && (
                        <span className="inline-block text-[10px] font-bold text-teal-700 bg-teal-50 border border-teal-100 px-2.5 py-0.5 rounded-full font-mono uppercase tracking-wider">
                          {review.tag}
                        </span>
                      )}

                      <p className="text-xs text-slate-600 leading-relaxed italic">
                        "{review.text}"
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 text-emerald-600 text-xs font-bold pt-3 border-t border-slate-100/60">
                      <UserCheck className="w-4 h-4" />
                      <span>Verified Dental Treatment</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add Patient Review Form */}
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6 md:p-8 max-w-xl mx-auto">
                <div className="space-y-2 mb-6">
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-1.5">
                    <MessageSquare className="w-5 h-5 text-teal-600" />
                    Share Your Clinic Experience
                  </h3>
                  <p className="text-xs text-slate-500">
                    We appreciate your honest clinical feedback. Your review will be added directly to our local testimonials grid!
                  </p>
                </div>

                {reviewSubmitted ? (
                  <div className="bg-emerald-50 text-emerald-800 p-4 rounded-xl border border-emerald-200 text-center space-y-1.5">
                    <CheckCircle2 className="w-6 h-6 text-emerald-600 mx-auto" />
                    <h4 className="font-bold text-sm">Thank You For Your Review!</h4>
                    <p className="text-xs">Your ethical dental testimonial is live and displayed above.</p>
                  </div>
                ) : (
                  <form onSubmit={handleAddReview} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600">Your Full Name</label>
                        <input
                          type="text"
                          required
                          value={newReviewAuthor}
                          onChange={e => setNewReviewAuthor(e.target.value)}
                          placeholder="e.g. Sunil Dokhale"
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-teal-500"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600">Rating Score</label>
                        <select
                          value={newReviewRating}
                          onChange={e => setNewReviewRating(parseInt(e.target.value))}
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-teal-500 font-bold"
                        >
                          <option value="5">5 Stars (Excellent)</option>
                          <option value="4">4 Stars (Good)</option>
                          <option value="3">3 Stars (Average)</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-600">Review Message</label>
                      <textarea
                        required
                        rows={3}
                        value={newReviewText}
                        onChange={e => setNewReviewText(e.target.value)}
                        placeholder="Detail your clinical experience (e.g. painlessness, comfort, diagnostics)..."
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-teal-500"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg text-xs transition-colors"
                    >
                      Post Patient Testimonial
                    </button>
                  </form>
                )}
              </div>

            </div>
          </section>
        )}

        {/* --- ABOUT THE CLINIC TAB --- */}
        {activeTab === "about" && (
          <section className="py-16 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
              
              {/* Doctor Profile Section */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                <div className="lg:col-span-5">
                  <div className="border-4 border-slate-50 shadow-xl rounded-2xl overflow-hidden bg-teal-50">
                    <img 
                      src="/src/assets/images/dentist_consultation_1782727686704.jpg" 
                      alt="Dr. Snehalata Consultation Portrait"
                      className="w-full h-auto object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-6">
                  <span className="text-xs font-bold uppercase tracking-wider text-teal-600 font-mono">Meet the Expert Dentist</span>
                  <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 font-display">Dr. Snehalata</h2>
                  <h4 className="text-base font-semibold text-teal-700 -mt-2">Founder & Clinical Director (Implantologist & Cosmetic Dentist)</h4>
                  
                  <p className="text-slate-600 text-sm leading-relaxed">
                    Dr. Snehalata is an exceptionally skilled, gentle, and patient dental surgeon who believes in practicing ethical visual dentistry. Armed with state-of-the-art equipment, her goal is to make every procedure—from routine cleanings to advanced dental implant placement—completely transparent and painless.
                  </p>
                  
                  <p className="text-slate-600 text-sm leading-relaxed">
                    She focuses extensively on root-cause diagnostics, ensuring her patients receive custom-tailored dental solutions. Her warm, patient clinical listening is repeatedly praised by the Dudulgaon and Moshi community.
                  </p>

                  <div className="grid grid-cols-2 gap-4 text-xs font-semibold pt-2">
                    <div className="flex items-center gap-2 bg-slate-50 border border-slate-100 p-2.5 rounded-lg">
                      <Star className="w-4 h-4 text-amber-500 fill-current" />
                      <span>5.0 Star Google Rating</span>
                    </div>
                    <div className="flex items-center gap-2 bg-slate-50 border border-slate-100 p-2.5 rounded-lg">
                      <Clock className="w-4 h-4 text-teal-600" />
                      <span>10am-1pm & 5pm-9:30pm</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Clinic Features and Assets */}
              <div className="bg-[#f8fafb] border border-slate-100 rounded-3xl p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
                
                <div className="space-y-3">
                  <span className="p-3 bg-teal-50 rounded-xl block w-max text-teal-700">
                    <Accessibility className="w-6 h-6" />
                  </span>
                  <h3 className="text-base font-bold text-slate-900">Total Accessibility</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    We understand that some patients require extra assistance. Our entire Dudulgaon facility is fitted with comfortable wheelchair-accessible seating and wheelchair-accessible toilets.
                  </p>
                </div>

                <div className="space-y-3">
                  <span className="p-3 bg-teal-50 rounded-xl block w-max text-teal-700">
                    <Baby className="w-6 h-6" />
                  </span>
                  <h3 className="text-base font-bold text-slate-900">Nursing & Child Support</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    We make pediatric appointments stress-free. Our clinic is equipped with a private Mother's nursing room to guarantee absolute comfort for families and children.
                  </p>
                </div>

                <div className="space-y-3">
                  <span className="p-3 bg-teal-50 rounded-xl block w-max text-teal-700">
                    <Car className="w-6 h-6" />
                  </span>
                  <h3 className="text-base font-bold text-slate-900">Amenities & Logistics</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Appointments are recommended to save waiting times. Our Ostia Destination center features spacious restroom facilities and reliable on-site parking for all clients.
                  </p>
                </div>

              </div>

            </div>
          </section>
        )}

        {/* --- AI ORAL HEALTH GUIDE TAB --- */}
        {activeTab === "ai-guide" && (
          <section id="chat-portal" className="py-12 bg-gradient-to-b from-slate-50 to-white">
            <div className="max-w-4xl mx-auto px-4">
              
              <div className="text-center space-y-3 mb-8">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full font-mono">Gemini AI Grounded</span>
                <h2 className="text-3xl font-extrabold text-slate-900 font-display">AI Oral Health Assistant</h2>
                <p className="text-slate-600 max-w-lg mx-auto text-xs md:text-sm">
                  Describe symptoms, inquire about dental implants, painful root canals, zirconia crowns, or ask about clinic hours. Answers are grounded with Dr. Snehalata's clinic policies!
                </p>
              </div>

              {/* Chat Module Container */}
              <div className="bg-white border border-slate-100 rounded-2xl shadow-xl overflow-hidden h-[600px] flex flex-col">
                
                {/* Chat Top Banner */}
                <div className="bg-slate-900 text-white p-4 flex justify-between items-center">
                  <div className="flex items-center gap-2.5">
                    <span className="p-1.5 bg-emerald-500 rounded-lg text-slate-900">
                      <Stethoscope className="w-5 h-5" />
                    </span>
                    <div>
                      <h4 className="font-bold text-sm">Oral Health Guide</h4>
                      <span className="text-[10px] text-emerald-400 font-bold block leading-none font-mono">Grounded Dental Advisor</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full font-mono font-bold">15% Discount Active</span>
                  </div>
                </div>

                {/* Messages Box */}
                <div className="flex-grow overflow-y-auto p-4 md:p-6 space-y-4 bg-slate-50/50">
                  {chatMessages.map((msg, idx) => (
                    <div 
                      key={idx} 
                      className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div className={`max-w-[80%] rounded-2xl p-3.5 text-xs leading-relaxed ${msg.role === "user" ? "bg-teal-600 text-white rounded-br-none" : "bg-white border border-slate-100 text-slate-700 rounded-bl-none shadow-sm"}`}>
                        <div className="font-bold uppercase tracking-widest text-[9px] mb-1 opacity-75 font-mono">
                          {msg.role === "user" ? "Patient" : "Dental AI Guide"}
                        </div>
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                      </div>
                    </div>
                  ))}
                  {isChatLoading && (
                    <div className="flex justify-start">
                      <div className="bg-white border border-slate-100 text-slate-400 rounded-2xl rounded-bl-none p-3.5 text-xs shadow-sm flex items-center gap-2">
                        <RefreshCw className="w-4 h-4 animate-spin text-teal-600" />
                        <span>AI Assistant is writing clinical advice...</span>
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                {/* Quick suggestions */}
                <div className="p-2.5 border-t border-slate-100 bg-white flex gap-1.5 overflow-x-auto text-[11px] font-bold text-slate-600">
                  <button 
                    onClick={() => { setChatInput("Are dental implants painful?"); }}
                    className="px-2.5 py-1 bg-slate-50 border border-slate-100 rounded-full hover:bg-teal-50 hover:text-teal-700 transition-colors whitespace-nowrap"
                  >
                    Are implants painful?
                  </button>
                  <button 
                    onClick={() => { setChatInput("What is a zirconia crown and its benefit?"); }}
                    className="px-2.5 py-1 bg-slate-50 border border-slate-100 rounded-full hover:bg-teal-50 hover:text-teal-700 transition-colors whitespace-nowrap"
                  >
                    What is a zirconia crown?
                  </button>
                  <button 
                    onClick={() => { setChatInput("What are Dr. Snehalata's timings?"); }}
                    className="px-2.5 py-1 bg-slate-50 border border-slate-100 rounded-full hover:bg-teal-50 hover:text-teal-700 transition-colors whitespace-nowrap"
                  >
                    Clinic timings
                  </button>
                  <button 
                    onClick={() => { setChatInput("I have moderate sensitivity, what should I do?"); }}
                    className="px-2.5 py-1 bg-slate-50 border border-slate-100 rounded-full hover:bg-teal-50 hover:text-teal-700 transition-colors whitespace-nowrap"
                  >
                    Sensitivity advice
                  </button>
                </div>

                {/* Chat Input Bar */}
                <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-100 bg-white flex gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    placeholder="Ask about dental implants, zirconia crowns, pain, cleanings..."
                    className="flex-grow px-4 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-teal-500 bg-slate-50"
                  />
                  <button
                    type="submit"
                    disabled={isChatLoading || !chatInput.trim()}
                    className="p-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl disabled:opacity-40 transition-colors"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>

              </div>

            </div>
          </section>
        )}

        {/* --- BOOKING APPOINTMENT TAB --- */}
        {activeTab === "booking" && (
          <section id="booking-section" className="py-16 bg-slate-50/50">
            <div className="max-w-4xl mx-auto px-4 space-y-12">
              
              <div className="text-center space-y-2">
                <span className="text-xs font-mono uppercase tracking-wider text-teal-600 font-bold bg-teal-50 px-3 py-1 rounded-full">Secure a Slot</span>
                <h2 className="text-3xl font-extrabold text-slate-900 font-display">Schedule Your Consultation</h2>
                <p className="text-slate-600 max-w-md mx-auto text-sm">
                  First-time bookings from our website receive a <strong>15% clinical discount</strong>. Rest assured your care is in professional, gentle hands.
                </p>
              </div>

              {bookingSuccess ? (
                <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-xl text-center max-w-xl mx-auto space-y-5">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto text-green-600">
                    <CheckCircle2 className="w-10 h-10" />
                  </div>
                  
                  <div className="space-y-1">
                    <h3 className="text-xl font-bold text-slate-900">Appointment Booked successfully!</h3>
                    <p className="text-xs text-slate-500">Your registration with Dr. Snehalata is confirmed.</p>
                  </div>

                  <div className="bg-slate-50 rounded-2xl p-4 text-left space-y-2 border border-slate-100 font-mono text-xs">
                    <div className="flex justify-between"><span className="text-slate-400">Appointment ID:</span> <strong className="text-slate-800">{bookingSuccess.id}</strong></div>
                    <div className="flex justify-between"><span className="text-slate-400">Patient Name:</span> <strong className="text-slate-800">{bookingSuccess.patientName}</strong></div>
                    <div className="flex justify-between"><span className="text-slate-400">Selected Treatment:</span> <strong className="text-slate-800">{bookingSuccess.service}</strong></div>
                    <div className="flex justify-between"><span className="text-slate-400">Date & Slot:</span> <strong className="text-slate-800">{bookingSuccess.date} @ {bookingSuccess.timeSlot}</strong></div>
                    <div className="flex justify-between border-t border-slate-200/60 pt-2"><span className="text-slate-400">Original Price:</span> <span className="text-slate-800">₹{bookingSuccess.originalPrice}</span></div>
                    <div className="flex justify-between font-bold text-teal-700 text-sm"><span className="text-teal-600">Total Payable:</span> <span>₹{bookingSuccess.finalPrice}</span></div>
                    {bookingSuccess.hasDiscount && (
                      <div className="text-[10px] text-emerald-600 font-bold uppercase text-right tracking-wider">★ Saved 15% via first-booking promo!</div>
                    )}
                  </div>

                  <div className="bg-teal-50 border border-teal-200 rounded-2xl p-4 flex gap-3 text-left">
                    <MapPin className="w-5 h-5 text-teal-700 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-bold text-teal-800">Clinic Address</h4>
                      <p className="text-[11px] text-teal-700 leading-relaxed mt-0.5">
                        Destination Ostia, H1, Alandi - Moshi Rd, Dudulgaon, Moshi, Pimpri-Chinchwad, 412105. Phone: 07709717951
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => { setBookingSuccess(null); setSelectedService(""); }}
                    className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs transition-colors"
                  >
                    Schedule Another Slot
                  </button>
                </div>
              ) : (
                <div className="bg-white border border-slate-100 rounded-3xl shadow-xl p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
                  
                  {/* Left Form */}
                  <form onSubmit={handleBookAppointment} className="lg:col-span-8 space-y-5">
                    
                    {/* User profile auto greet */}
                    {user && (
                      <div className="bg-teal-50/50 border border-teal-100 rounded-xl p-3 flex items-center justify-between">
                        <span className="text-xs font-bold text-teal-800">Auto-filling details for {user.name}</span>
                        <span className="text-[10px] font-mono bg-teal-100 text-teal-700 px-2 py-0.5 rounded-full font-bold">Google account linked</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      
                      {/* Name input */}
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600">Patient Name</label>
                        <input
                          type="text"
                          required
                          disabled={!!user}
                          value={user ? user.name : customName}
                          onChange={e => setCustomName(e.target.value)}
                          placeholder="Full Name"
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50/50 focus:outline-none focus:border-teal-500 disabled:opacity-70 disabled:bg-slate-100"
                        />
                      </div>

                      {/* Email input */}
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600">Email Address</label>
                        <input
                          type="email"
                          required
                          disabled={!!user}
                          value={user ? user.email : customEmail}
                          onChange={e => setCustomEmail(e.target.value)}
                          placeholder="email@example.com"
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50/50 focus:outline-none focus:border-teal-500 disabled:opacity-70 disabled:bg-slate-100"
                        />
                      </div>

                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      
                      {/* Phone Number */}
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600">Contact Number (Mobile)</label>
                        <input
                          type="tel"
                          required
                          value={bookingPhone}
                          onChange={e => setBookingPhone(e.target.value)}
                          placeholder="e.g. 07709717951"
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50/50 focus:outline-none focus:border-teal-500"
                        />
                      </div>

                      {/* Service selection */}
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600">Dental Treatment Service</label>
                        <select
                          required
                          value={selectedService}
                          onChange={e => setSelectedService(e.target.value)}
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:border-teal-500 font-medium"
                        >
                          <option value="">Select a treatment...</option>
                          {CLINIC_SERVICES.map(s => (
                            <option key={s.id} value={s.id}>{s.name}</option>
                          ))}
                        </select>
                      </div>

                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      
                      {/* Date */}
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600">Preferred Appointment Date</label>
                        <input
                          type="date"
                          required
                          value={bookingDate}
                          onChange={e => setBookingDate(e.target.value)}
                          min={new Date().toISOString().split("T")[0]}
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50/50 focus:outline-none focus:border-teal-500"
                        />
                      </div>

                      {/* Timings based on clinic hours */}
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600">Preferred Clinic Slot</label>
                        <select
                          required
                          value={bookingTime}
                          onChange={e => setBookingTime(e.target.value)}
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:border-teal-500 font-medium"
                        >
                          <option value="">Select hour slot...</option>
                          
                          {/* Morning slots */}
                          <optgroup label="Morning Timings (10am to 1pm)">
                            <option value="10:00 AM">10:00 AM</option>
                            <option value="11:00 AM">11:00 AM</option>
                            <option value="12:00 PM">12:00 PM</option>
                          </optgroup>
                          
                          {/* Evening slots */}
                          <optgroup label="Evening Timings (5pm to 9.30pm)">
                            <option value="05:00 PM">05:00 PM</option>
                            <option value="06:00 PM">06:00 PM</option>
                            <option value="07:00 PM">07:00 PM</option>
                            <option value="08:00 PM">08:00 PM</option>
                            <option value="09:00 PM">09:00 PM</option>
                          </optgroup>
                        </select>
                      </div>

                    </div>

                    {/* Brief clinical notes */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-600">Specific symptoms / clinical notes (Optional)</label>
                      <textarea
                        rows={2}
                        value={bookingNotes}
                        onChange={e => setBookingNotes(e.target.value)}
                        placeholder="e.g. Broken back tooth crown, severe cold water sensitivity, implant planning details..."
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50/50 focus:outline-none focus:border-teal-500"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3.5 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-bold rounded-xl text-sm transition-all shadow-md shadow-teal-50"
                    >
                      Confirm Scheduled Appointment
                    </button>

                  </form>

                  {/* Right Invoice Breakdown */}
                  <div className="lg:col-span-4 bg-[#fafbfc] border border-slate-100 rounded-2xl p-5 flex flex-col justify-between space-y-6">
                    
                    <div className="space-y-4">
                      <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider font-mono">Invoice Summary</h4>
                      
                      {selectedService ? (
                        (() => {
                          const s = CLINIC_SERVICES.find(srv => srv.id === selectedService)!;
                          const isFirst = user ? user.isFirstAppointment : true;
                          return (
                            <div className="space-y-3 text-xs">
                              <div className="pb-3 border-b border-slate-100">
                                <span className="font-bold text-slate-800 block">{s.name}</span>
                                <span className="text-[10px] text-slate-400">Duration: {s.duration}</span>
                              </div>
                              
                              <div className="flex justify-between text-slate-500">
                                <span>Diagnostic/Consult original fee:</span>
                                <span>₹{s.originalPrice}</span>
                              </div>
                              
                              {isFirst && (
                                <div className="flex justify-between font-bold text-emerald-600 bg-emerald-50 p-2 rounded-lg">
                                  <span>First-booking Discount (15%):</span>
                                  <span>-₹{s.originalPrice - s.discountedPrice}</span>
                                </div>
                              )}
                              
                              <div className="flex justify-between text-sm font-extrabold text-slate-900 border-t border-slate-100 pt-3">
                                <span>Total Payable Amount:</span>
                                <span>₹{isFirst ? s.discountedPrice : s.originalPrice}</span>
                              </div>
                            </div>
                          );
                        })()
                      ) : (
                        <div className="text-center py-8 text-slate-400 space-y-2">
                          <AlertCircle className="w-8 h-8 mx-auto text-slate-300" />
                          <p className="text-xs">Select a dental treatment service to view custom pricing breakdown.</p>
                        </div>
                      )}
                    </div>

                    <div className="bg-white border border-slate-100 rounded-xl p-3.5 space-y-2 text-[11px] leading-relaxed text-slate-500">
                      <div className="flex items-center gap-1.5 font-bold text-slate-700">
                        <Lock className="w-3.5 h-3.5 text-teal-600" />
                        <span>Secure Reservation</span>
                      </div>
                      <p>
                        No immediate card prepayment is required! You can settle your bill after consultation via UPI, Google Pay, or NFC Mobile Pay.
                      </p>
                    </div>

                  </div>

                </div>
              )}

              {/* Patient Booked Sessions Overview */}
              {appointments.length > 0 && (
                <div className="bg-white border border-slate-100 rounded-3xl p-6 md:p-8 space-y-4">
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Check className="w-5 h-5 text-teal-600 p-0.5 bg-teal-50 rounded-full" />
                    Your Registered Appointments ({appointments.length})
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {appointments.map(apt => (
                      <div key={apt.id} className="border border-slate-100 rounded-2xl p-4 bg-slate-50/50 flex flex-col justify-between">
                        <div className="space-y-1.5">
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-bold text-teal-700 font-mono">{apt.id}</span>
                            <span className="text-[10px] font-bold bg-green-100 text-green-700 px-2 py-0.5 rounded-full uppercase">Confirmed</span>
                          </div>
                          <h4 className="font-bold text-slate-900 text-sm">{apt.service}</h4>
                          <p className="text-xs text-slate-500">{apt.date} @ {apt.timeSlot}</p>
                        </div>
                        <div className="border-t border-slate-100 mt-3 pt-3 flex justify-between items-center text-xs">
                          <span className="text-slate-400">Paid amount:</span>
                          <strong className="text-slate-800">₹{apt.finalPrice}</strong>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          </section>
        )}

      </main>

      {/* Primary Clinic Footer */}
      <footer id="main-footer" className="bg-slate-950 text-slate-300 pt-16 pb-12 border-t border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          
          {/* Col 1: Brand & Contact */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-white">
              <span className="p-1.5 bg-teal-600 rounded-lg text-white block w-max">
                <Sparkles className="w-5 h-5" />
              </span>
              <h4 className="font-bold tracking-tight font-display text-sm">Dr. SNEHALATA'S CLINIC</h4>
            </div>
            
            <p className="text-xs text-slate-400 leading-relaxed">
              Leading dental implant and general care dentistry based in Dudulgaon, Moshi. Providing ethical, painless treatments.
            </p>

            <div className="space-y-2 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-teal-500" />
                <span className="font-mono">07709717951</span>
              </div>
              <a 
                href="https://wa.me/917709717951?text=Hello%2C%20I%20have%20an%20enquiry%20regarding%20Dr.%20Snehalata%27s%20Dental%20Clinic"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-emerald-500 hover:text-emerald-400 transition-colors font-semibold"
              >
                <MessageSquare className="w-4 h-4 text-emerald-500" />
                <span>WhatsApp Enquiry</span>
              </a>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-teal-500" />
                <span>10am-1pm & 5pm-9:30pm</span>
              </div>
            </div>
          </div>

          {/* Col 2: Services List */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white tracking-widest uppercase font-mono text-[11px]">Treatments</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><button onClick={() => { setSelectedService("implants"); setActiveTab("booking"); }} className="hover:text-white transition-colors">Advanced Dental Implants</button></li>
              <li><button onClick={() => { setSelectedService("rct"); setActiveTab("booking"); }} className="hover:text-white transition-colors">Rotary Root Canal (RCT)</button></li>
              <li><button onClick={() => { setSelectedService("crowns"); setActiveTab("booking"); }} className="hover:text-white transition-colors">CAD/CAM Zirconia Crowns</button></li>
              <li><button onClick={() => { setSelectedService("cleaning"); setActiveTab("booking"); }} className="hover:text-white transition-colors">Ultrasonic Scaling & Polish</button></li>
            </ul>
          </div>

          {/* Col 3: Accessibility & Amenities */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white tracking-widest uppercase font-mono text-[11px]">Clinic Amenities</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li className="flex items-center gap-1.5">
                <Accessibility className="w-3.5 h-3.5 text-teal-500" />
                <span>Wheelchair accessible seating & toilet</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Baby className="w-3.5 h-3.5 text-teal-500" />
                <span>Nursing private mother room</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Car className="w-3.5 h-3.5 text-teal-500" />
                <span>On-site spacious vehicle parking</span>
              </li>
            </ul>
          </div>

          {/* Col 4: Location & Map Info */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white tracking-widest uppercase font-mono text-[11px]">Location</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Dr. Snehalata's Dental Clinic, Destination Ostia, H1, Alandi - Moshi Rd, Dudulgaon, Moshi, Pimpri-Chinchwad, Maharashtra 412105
            </p>
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-[10px] text-slate-400 font-mono">
              ★ UPI, Google Pay & NFC Accepted
            </div>
          </div>

        </div>

        {/* Bottom Credits */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-8 border-t border-slate-900 text-center text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Dr. Snehalata's Dental Clinic and Implant Centre. All rights reserved.</p>
        </div>
      </footer>

      {/* SIMULATED GOOGLE SIGN-IN POPUP MODAL */}
      <AnimatePresence>
        {isLoginModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-slate-100 rounded-3xl max-w-md w-full shadow-2xl overflow-hidden text-left"
            >
              <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  {/* Google Icon SVG */}
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22c-.77-.63-1.34-1.44-1.79-2.31z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                  </svg>
                  <span className="text-sm font-extrabold text-slate-800">Sign in with Google</span>
                </div>
                <button onClick={() => setIsLoginModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div className="text-xs text-slate-500">
                  Select a Google account to log into <strong>Dr. SNEHALATA'S DENTAL CLINIC</strong> instantly.
                </div>

                <div className="space-y-2.5">
                  
                  {/* Option 1: Gatti's logged account */}
                  <button 
                    onClick={() => handleSignIn("Dhanraj Gatti", "dhanrajgatti7@gmail.com")}
                    className="w-full flex items-center gap-3 p-3 border border-slate-200 hover:border-teal-500 bg-slate-50 hover:bg-teal-50/10 rounded-xl transition-all"
                  >
                    <img 
                      src="https://api.dicebear.com/7.x/adventurer/svg?seed=Dhanraj" 
                      alt="Dhanraj" 
                      className="w-9 h-9 rounded-full bg-slate-200" 
                    />
                    <div className="text-left leading-tight">
                      <strong className="text-xs text-slate-800 block">Dhanraj Gatti</strong>
                      <span className="text-[10px] text-slate-400">dhanrajgatti7@gmail.com</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 ml-auto" />
                  </button>

                  {/* Option 2: Doctor's fan account */}
                  <button 
                    onClick={() => handleSignIn("Sunil Dokhale", "sunil.d@gmail.com")}
                    className="w-full flex items-center gap-3 p-3 border border-slate-200 hover:border-teal-500 bg-slate-50 hover:bg-teal-50/10 rounded-xl transition-all"
                  >
                    <img 
                      src="https://api.dicebear.com/7.x/adventurer/svg?seed=Sunil" 
                      alt="Sunil" 
                      className="w-9 h-9 rounded-full bg-slate-200" 
                    />
                    <div className="text-left leading-tight">
                      <strong className="text-xs text-slate-800 block">Sunil Dokhale</strong>
                      <span className="text-[10px] text-slate-400">sunil.d@gmail.com</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 ml-auto" />
                  </button>

                  {/* Option 3: Guest Account */}
                  <button 
                    onClick={() => {
                      const guestName = prompt("Enter guest name:", "Guest User");
                      if (guestName) {
                        handleSignIn(guestName, "guest@clinic.com");
                      }
                    }}
                    className="w-full text-center py-2.5 border border-dashed border-slate-300 hover:border-teal-500 text-slate-500 hover:text-teal-600 rounded-xl text-xs font-semibold"
                  >
                    + Use another guest account
                  </button>

                </div>

                <div className="text-[10px] text-slate-400 leading-relaxed text-center pt-2">
                  By logging in, you allow the clinic to display first-appointment invoices with the 15% discount automatically computed.
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating WhatsApp Enquiry Button */}
      <div className="fixed bottom-6 right-6 z-40">
        <a 
          href="https://wa.me/917709717951?text=Hello%2C%20I%20have%20an%20enquiry%20regarding%20Dr.%20Snehalata%27s%20Dental%20Clinic"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-3 rounded-full shadow-2xl transition-all duration-300 hover:scale-105 active:scale-95 group font-bold text-xs border border-emerald-500/30"
          id="whatsapp-floating-button"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
          </span>
          <MessageSquare className="w-4 h-4 text-white" />
          <span>WhatsApp Enquiry</span>
        </a>
      </div>

      
      {/* Vercel Speed Insights */}
      <SpeedInsights />
    </div>
  );
}
