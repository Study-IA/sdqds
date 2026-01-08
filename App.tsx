
import React, { useState, useRef, useEffect } from 'react';
import { 
  BookOpen, 
  PenTool, 
  GraduationCap, 
  Trophy, 
  Send, 
  Image as ImageIcon, 
  X,
  Loader2,
  ChevronRight,
  Sparkles,
  BrainCircuit,
  LayoutDashboard,
  Calendar,
  BarChart3,
  User,
  Clock,
  ArrowRight,
  Target,
  Flame,
  Star,
  Settings,
  Bell,
  CreditCard,
  ChevronDown,
  Play,
  CheckCircle2,
  TrendingUp,
  Award,
  Link as LinkIcon,
  ShieldCheck,
  RefreshCw,
  School,
  Lock,
  Zap,
  Info
} from 'lucide-react';
import { AppMode, AppView, Message, SubjectProgress, Badge, UserProfile } from './types';
import { chatWithTutor } from './geminiService';
import { marked } from 'marked';
import katex from 'katex';

const MOCK_SUBJECTS: SubjectProgress[] = [
  { name: 'Mathématiques', progress: 65, lastActive: 'Il y a 2h', color: '#4A90E2' },
  { name: 'Physique-Chimie', progress: 42, lastActive: 'Hier', color: '#8E44AD' },
  { name: 'Français', progress: 88, lastActive: 'Il y a 3j', color: '#F5A623' },
  { name: 'Histoire-Géo', progress: 15, lastActive: 'Semaine dernière', color: '#22c55e' }
];

const MOCK_BADGES: Badge[] = [
  { id: '1', name: 'Curieux', icon: '🔍', unlocked: true },
  { id: '2', name: 'Mathématicien', icon: '📐', unlocked: true },
  { id: '3', name: 'Noctambule', icon: '🌙', unlocked: false },
  { id: '4', name: 'Champion Exam', icon: '🏆', unlocked: false }
];

const MessageContent: React.FC<{ content: string }> = ({ content }) => {
  const renderMath = (text: string) => {
    let processed = text.replace(/\$\$([\s\S]+?)\$\$/g, (match, formula) => {
      try {
        return katex.renderToString(formula, { displayMode: true, throwOnError: false });
      } catch (e) {
        return match;
      }
    });

    processed = processed.replace(/\$([\s\S]+?)\$/g, (match, formula) => {
      try {
        return katex.renderToString(formula, { displayMode: false, throwOnError: false });
      } catch (e) {
        return match;
      }
    });

    return processed;
  };

  const htmlContent = marked.parse(renderMath(content));
  
  return (
    <div 
      className="prose-sm max-w-none break-words" 
      dangerouslySetInnerHTML={{ __html: htmlContent }} 
    />
  );
};

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  const [mode, setMode] = useState<AppMode>(AppMode.STUDY);
  const [isEntConnected, setIsEntConnected] = useState(false);
  const [showEntModal, setShowEntModal] = useState(false);
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  
  // État de l'abonnement
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: "Thomas",
    isSubscriber: false,
    dailyMessageLimit: 10,
    messagesSentToday: 2
  });

  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'model',
      content: "Bonjour ! Je suis ton tuteur StudyMind. Sur quoi souhaites-tu travailler aujourd'hui ?",
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [attachment, setAttachment] = useState<string | null>(null);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading, currentView]);

  const handleSendMessage = async (textOverride?: string) => {
    const text = textOverride || inputValue;
    if ((!text.trim() && !attachment) || isLoading) return;

    // Vérification de la limite pour les non-abonnés
    if (!userProfile.isSubscriber && userProfile.messagesSentToday >= userProfile.dailyMessageLimit) {
      setShowSubscriptionModal(true);
      return;
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date(),
      attachment: attachment || undefined
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setAttachment(null);
    setIsLoading(true);

    // Mise à jour du compteur de messages
    setUserProfile(prev => ({
      ...prev,
      messagesSentToday: prev.messagesSentToday + 1
    }));

    const history = messages.map(m => ({
      role: m.role,
      parts: [{ text: m.content }]
    }));

    const response = await chatWithTutor(
      text || "Analyse ce document.", 
      history, 
      userProfile.isSubscriber,
      userMessage.attachment
    );
    
    const modelMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      content: response.text,
      images: response.images,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, modelMessage]);
    setIsLoading(false);
  };

  const handleUpgrade = () => {
    setIsConnecting(true);
    setTimeout(() => {
      setUserProfile(prev => ({ ...prev, isSubscriber: true }));
      setIsConnecting(false);
      setShowSubscriptionModal(false);
      handleSendMessage("Super ! Je viens de passer en version Pro. Montre-moi toutes les fonctionnalités débloquées !");
    }, 1500);
  };

  const renderDashboard = () => (
    <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-dark">Ravi de te revoir, {userProfile.name} ! 👋</h1>
          <p className="text-slate-500 font-medium">Tes examens approchent, tu es sur la bonne voie.</p>
        </div>
        <div className="flex items-center gap-4">
          {!userProfile.isSubscriber && (
            <button 
              onClick={() => setShowSubscriptionModal(true)}
              className="flex items-center gap-2 bg-accent text-white px-4 py-2 rounded-2xl shadow-lg shadow-orange-100 hover:scale-105 transition-all font-bold text-sm"
            >
              <Zap className="w-4 h-4 fill-white" /> Passer Pro
            </button>
          )}
          {isEntConnected ? (
            <div className="flex items-center gap-2 bg-green-50 text-green-600 px-4 py-2 rounded-2xl border border-green-100">
              <RefreshCw className="w-4 h-4 animate-spin-slow" />
              <span className="text-sm font-bold">Synchronisé</span>
            </div>
          ) : (
            <button 
              onClick={() => setShowEntModal(true)}
              className="flex items-center gap-2 bg-white border border-slate-200 px-4 py-2 rounded-2xl shadow-sm hover:border-primary transition-all group"
            >
              <LinkIcon className="w-4 h-4 text-primary group-hover:rotate-45 transition-transform" />
              <span className="text-sm font-bold text-slate-700">École</span>
            </button>
          )}
        </div>
      </section>

      {/* Bannière de connexion ENT si non connecté */}
      {!isEntConnected && !userProfile.isSubscriber && (
        <div className="bg-indigo-600 rounded-[2rem] p-8 text-white flex flex-col md:flex-row items-center gap-8 relative overflow-hidden shadow-xl shadow-indigo-100">
          <div className="absolute top-0 right-0 p-12 bg-white/10 rounded-full -mr-12 -mt-12 blur-3xl"></div>
          <div className="bg-white/20 p-6 rounded-3xl backdrop-blur-md">
            <School className="w-12 h-12 text-white" />
          </div>
          <div className="flex-1 text-center md:text-left relative z-10">
            <h3 className="text-2xl font-black mb-2 tracking-tight tracking-tight">Version Pro : Synchronise ton école</h3>
            <p className="text-indigo-100 font-medium mb-0">Débloque l'import automatique de tes notes Pronote et tes devoirs pour un planning 100% personnalisé.</p>
          </div>
          <button 
            onClick={() => setShowSubscriptionModal(true)}
            className="px-8 py-4 bg-white text-indigo-600 rounded-2xl font-black shadow-lg hover:scale-105 active:scale-95 transition-all whitespace-nowrap"
          >
            Découvrir StudyMind Pro
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className={`p-6 rounded-[2rem] text-white shadow-xl relative overflow-hidden group transition-all ${userProfile.isSubscriber ? 'bg-gradient-premium shadow-indigo-100' : 'bg-slate-400 grayscale opacity-80'}`}>
          <Sparkles className="absolute top-4 right-4 w-12 h-12 opacity-20 group-hover:scale-110 transition-transform" />
          {!userProfile.isSubscriber && <Lock className="absolute inset-0 m-auto w-10 h-10 opacity-30" />}
          <h3 className="text-lg font-semibold mb-2">Prochain Examen</h3>
          <div className="text-2xl font-bold mb-4 italic text-indigo-100">Maths (Bac Blanc)</div>
          <div className="flex items-center gap-2 text-sm bg-white/20 w-fit px-3 py-1 rounded-full backdrop-blur-sm">
            <Clock className="w-4 h-4" /> Dans 4 jours
          </div>
          <button 
            onClick={() => { 
              if (!userProfile.isSubscriber) { setShowSubscriptionModal(true); return; }
              setCurrentView(AppView.TUTOR); setMode(AppMode.EXAM); 
            }}
            className="mt-6 w-full py-3 bg-white text-indigo-600 rounded-xl font-bold text-sm hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
          >
            {userProfile.isSubscriber ? 'Lancer les révisions' : 'Débloquer Pro'} <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="md:col-span-2 bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-slate-800">Progression par matière</h3>
            <button 
              onClick={() => setCurrentView(AppView.STATS)}
              className="text-primary text-sm font-bold hover:underline"
            >
              Voir tout
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {MOCK_SUBJECTS.map((sub) => (
              <div key={sub.name} className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <div className="flex justify-between items-start mb-2">
                  <span className="font-bold text-slate-700">{sub.name}</span>
                  <span className="text-xs font-bold text-slate-400">{sub.progress}%</span>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div 
                    className="h-full transition-all duration-1000" 
                    style={{ width: `${sub.progress}%`, backgroundColor: sub.color }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <section>
        <h3 className="text-xl font-bold text-slate-800 mb-4">Actions rapides</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Comprendre un cours', icon: BookOpen, color: 'bg-blue-500', view: AppView.TUTOR, mode: AppMode.STUDY, pro: false },
            { label: 'Faire des exercices', icon: PenTool, color: 'bg-indigo-500', view: AppView.TUTOR, mode: AppMode.PRACTICE, pro: false },
            { label: 'Planning révision', icon: Calendar, color: 'bg-purple-500', view: AppView.PLANNING, mode: AppMode.EXAM, pro: true },
            { label: 'Aide aux devoirs', icon: Target, color: 'bg-orange-500', view: AppView.TUTOR, mode: AppMode.COACHING, pro: false }
          ].map((action) => (
            <button
              key={action.label}
              onClick={() => { 
                if (action.pro && !userProfile.isSubscriber) { setShowSubscriptionModal(true); return; }
                setCurrentView(action.view); setMode(action.mode); 
              }}
              className="flex flex-col items-center gap-3 p-6 bg-white rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all relative group"
            >
              {action.pro && !userProfile.isSubscriber && (
                <div className="absolute top-3 right-3 bg-accent/20 text-accent p-1.5 rounded-lg">
                  <Lock className="w-3 h-3" />
                </div>
              )}
              <div className={`${action.color} p-3 rounded-2xl text-white group-hover:scale-110 transition-transform`}>
                <action.icon className="w-6 h-6" />
              </div>
              <span className="text-sm font-bold text-slate-700 text-center">{action.label}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="bg-white p-6 rounded-[2rem] border border-slate-100">
        <div className="flex items-center gap-2 mb-4">
          <Trophy className="w-5 h-5 text-accent" />
          <h3 className="text-lg font-bold text-slate-800">Tes Badges</h3>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-2 custom-scrollbar">
          {MOCK_BADGES.map(badge => (
            <div key={badge.id} className={`flex-shrink-0 flex flex-col items-center gap-2 transition-opacity ${badge.unlocked ? 'opacity-100' : 'opacity-30 grayscale'}`}>
              <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center text-3xl shadow-inner border border-slate-100">
                {badge.icon}
              </div>
              <span className="text-xs font-bold text-slate-600">{badge.name}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );

  const renderTutor = () => (
    <div className="flex flex-col h-full animate-in fade-in duration-300">
      <div className="px-6 py-4 flex flex-col md:flex-row md:items-center justify-between border-b border-slate-100 bg-white gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-primary p-2 rounded-xl text-white">
            <BrainCircuit className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-800">StudyMind Tutor</h2>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
              <span className="text-xs text-slate-400 font-medium">En ligne</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {!userProfile.isSubscriber && (
            <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
              <div className="flex flex-col items-end">
                <span className="text-[10px] text-slate-400 font-black uppercase">Quota du jour</span>
                <span className="text-xs font-bold text-slate-700">{userProfile.messagesSentToday} / {userProfile.dailyMessageLimit}</span>
              </div>
              <div className="w-10 h-1 bg-slate-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary transition-all" 
                  style={{ width: `${(userProfile.messagesSentToday / userProfile.dailyMessageLimit) * 100}%` }}
                ></div>
              </div>
            </div>
          )}
          <div className="flex gap-2 bg-slate-100 p-1 rounded-xl overflow-x-auto">
            {[
              { id: AppMode.STUDY, label: 'Explication', icon: BookOpen },
              { id: AppMode.EXAM, label: 'Exam Prep', icon: GraduationCap },
              { id: AppMode.PRACTICE, label: 'Exercices', icon: PenTool },
            ].map(m => (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                  mode === m.id ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <m.icon className="w-4 h-4" /> {m.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 custom-scrollbar bg-slate-50/50"
      >
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}
          >
            <div className={`flex flex-col max-w-[85%] md:max-w-[70%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div className={`px-5 py-4 rounded-[1.5rem] text-[15px] shadow-sm ${
                msg.role === 'user' 
                ? 'bg-primary text-white rounded-tr-none' 
                : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none font-medium'
              }`}>
                {msg.role === 'model' ? (
                  <div className="space-y-4">
                    <MessageContent content={msg.content} />
                    {msg.images && msg.images.length > 0 && (
                      <div className="flex flex-col gap-4 mt-4">
                        {msg.images.map((img, idx) => (
                          <div key={idx} className="rounded-xl overflow-hidden border border-slate-100 shadow-sm bg-white">
                            <img src={img} alt={`Généré ${idx}`} className="w-full h-auto max-h-[400px] object-contain" />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="whitespace-pre-wrap">{msg.content}</div>
                )}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start animate-pulse">
            <div className="bg-white border border-slate-100 px-5 py-4 rounded-[1.5rem] rounded-tl-none shadow-sm flex items-center gap-3">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
              <span className="text-sm text-slate-500 font-bold">Étude en cours...</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 md:p-6 bg-white border-t border-slate-100">
        <div className="max-w-4xl mx-auto">
          {!userProfile.isSubscriber && userProfile.messagesSentToday >= userProfile.dailyMessageLimit && (
            <div className="mb-4 bg-orange-50 border border-orange-100 p-4 rounded-2xl flex items-center justify-between animate-in slide-in-from-bottom-2">
               <div className="flex items-center gap-3">
                  <div className="bg-orange-100 p-2 rounded-xl text-orange-500">
                     <Info className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-bold text-orange-700">Tu as atteint ta limite gratuite de 10 questions. Passe Pro pour continuer !</p>
               </div>
               <button onClick={() => setShowSubscriptionModal(true)} className="px-4 py-2 bg-orange-500 text-white rounded-xl text-xs font-black shadow-lg shadow-orange-100 hover:scale-105 transition-all">
                  Mettre à niveau
               </button>
            </div>
          )}
          
          <div className={`relative flex items-center gap-3 bg-slate-50 rounded-3xl p-1.5 border border-slate-200 focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all ${!userProfile.isSubscriber && userProfile.messagesSentToday >= userProfile.dailyMessageLimit ? 'opacity-50 pointer-events-none' : ''}`}>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="p-3 text-slate-400 hover:text-primary hover:bg-white rounded-2xl transition-all"
            >
              <ImageIcon className="w-6 h-6" />
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onloadend = () => setAttachment(reader.result as string);
                  reader.readAsDataURL(file);
                }
              }}
            />
            
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Écris ta question ici..."
              className="flex-1 bg-transparent border-none text-slate-700 text-sm py-4 px-2 focus:ring-0 placeholder:text-slate-400 font-medium"
            />
            
            <button
              onClick={() => handleSendMessage()}
              disabled={(!inputValue.trim() && !attachment) || isLoading}
              className={`p-3.5 rounded-2xl transition-all duration-300 ${
                (!inputValue.trim() && !attachment) || isLoading
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                : 'bg-primary text-white shadow-lg shadow-blue-200 hover:scale-105 active:scale-95'
              }`}
            >
              <Send className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderPlanning = () => (
    <div className="p-4 md:p-8 max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold text-dark">Mon Planning</h2>
          <p className="text-slate-500 font-medium">Tes révisions sont prioritaires.</p>
        </div>
        <div className="flex gap-2">
           {userProfile.isSubscriber ? (
             <div className="flex items-center gap-2 bg-blue-50 text-blue-600 px-4 py-2 rounded-xl text-xs font-bold border border-blue-100">
                <RefreshCw className="w-3 h-3 animate-spin-slow" /> Synchronisé avec Pronote
             </div>
           ) : (
             <button onClick={() => setShowSubscriptionModal(true)} className="flex items-center gap-2 bg-white border border-slate-200 px-4 py-2 rounded-xl text-xs font-bold hover:border-accent transition-all">
                <Lock className="w-3 h-3 text-accent" /> Activer l'import Pronote
             </button>
           )}
        </div>
      </div>

      <div className="space-y-6">
        {[
          { day: 'Aujourd\'hui', date: 'Mardi 24 Oct.', sessions: [
            { subject: 'Mathématiques', time: '17:00 - 18:30', topic: 'Théorème de Thalès', status: 'upcoming', color: 'blue', isSynced: userProfile.isSubscriber },
            { subject: 'Français', time: '19:00 - 20:00', topic: 'Analyse Baudelaire', status: 'upcoming', color: 'orange', isSynced: userProfile.isSubscriber }
          ]}
        ].map((day) => (
          <div key={day.day} className="space-y-4">
            <h3 className="text-lg font-bold text-slate-700 flex items-center gap-2">
              {day.day} <span className="text-slate-400 font-medium text-sm">• {day.date}</span>
            </h3>
            <div className="grid gap-4">
              {day.sessions.map((session, idx) => (
                <div key={idx} className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm flex items-center justify-between group hover:border-primary/30 transition-all">
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-2xl bg-${session.color}-50 text-${session.color}-500`}>
                      <Clock className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-slate-800">{session.subject}</span>
                        <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full font-bold">{session.time}</span>
                        {session.isSynced && (
                          <span className="flex items-center gap-1 text-[10px] bg-green-50 text-green-600 px-2 py-0.5 rounded-full font-black uppercase">
                             <School className="w-3 h-3" /> ENT
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-slate-500">{session.topic}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => { setCurrentView(AppView.TUTOR); setMode(AppMode.STUDY); handleSendMessage(`Commençons ma session sur ${session.topic}.`); }}
                    className="p-3 bg-slate-50 rounded-xl text-slate-400 group-hover:bg-primary group-hover:text-white transition-all shadow-sm"
                  >
                    <Play className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderStats = () => (
    <div className="p-4 md:p-8 max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4">
      <h2 className="text-3xl font-bold text-dark mb-2">Progrès & Analyse</h2>
      <p className="text-slate-500 font-medium mb-8">Tes données d'apprentissage en temps réel.</p>

      {userProfile.isSubscriber ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[
            { label: 'Quiz réussis', value: '42', icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-50' },
            { label: 'Moyenne Pronote', value: '15.8', icon: TrendingUp, color: 'text-primary', bg: 'bg-blue-50' },
            { label: 'Points', value: '1,250', icon: Trophy, color: 'text-orange-500', bg: 'bg-orange-50' },
            { label: 'Sessions', value: '12h', icon: Clock, color: 'text-purple-500', bg: 'bg-purple-50' }
          ].map((stat, idx) => (
            <div key={idx} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col items-center">
              <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color} mb-3`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <span className="text-2xl font-black text-slate-800">{stat.value}</span>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{stat.label}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white p-12 rounded-[3rem] border border-slate-100 shadow-sm text-center flex flex-col items-center gap-6 mb-8">
           <div className="bg-accent/10 p-6 rounded-full">
              <Lock className="w-12 h-12 text-accent" />
           </div>
           <div>
              <h3 className="text-xl font-black text-slate-800 mb-2">Analyses détaillées verrouillées</h3>
              <p className="text-slate-500 max-w-md mx-auto">Passe à StudyMind Pro pour visualiser tes moyennes par matière et recevoir des conseils personnalisés basés sur tes notes réelles.</p>
           </div>
           <button 
             onClick={() => setShowSubscriptionModal(true)}
             className="px-8 py-3 bg-accent text-white rounded-2xl font-black shadow-lg shadow-orange-100 hover:scale-105 transition-all"
           >
              Débloquer StudyMind Pro
           </button>
        </div>
      )}
    </div>
  );

  const renderProfile = () => (
    <div className="p-4 md:p-8 max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4">
      <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm mb-8 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-48 h-48 bg-primary/5 rounded-full -mr-24 -mt-24 blur-3xl"></div>
        <div className="relative flex flex-col md:flex-row items-center gap-8">
          <div className="relative">
            <div className="w-32 h-32 rounded-full bg-slate-200 border-4 border-white shadow-xl flex items-center justify-center text-5xl overflow-hidden">
               <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Thomas" alt="Avatar" />
            </div>
            {userProfile.isSubscriber && (
               <div className="absolute top-0 right-0 bg-accent text-white p-2 rounded-full border-2 border-white shadow-lg">
                  <Star className="w-4 h-4 fill-white" />
               </div>
            )}
          </div>
          <div className="flex-1 text-center md:text-left">
            <h2 className="text-3xl font-black text-dark mb-1">{userProfile.name} Durand</h2>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mb-4">
              <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-bold border border-blue-100">Lycéen • Terminale</span>
              <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${userProfile.isSubscriber ? 'bg-indigo-50 text-indigo-600 border border-indigo-100' : 'bg-slate-100 text-slate-400'}`}>
                {userProfile.isSubscriber ? 'StudyMind Pro' : 'Version Gratuite'}
              </span>
            </div>
            {!userProfile.isSubscriber && (
              <button 
                onClick={() => setShowSubscriptionModal(true)}
                className="px-6 py-2 bg-accent text-white rounded-xl text-sm font-black hover:bg-orange-600 transition-colors shadow-lg shadow-orange-100"
              >
                Passer au mode Premium
              </button>
            )}
          </div>
        </div>
      </div>
      
      <div className="bg-white p-6 rounded-[2rem] border border-slate-100">
        <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
          <Settings className="w-5 h-5 text-slate-400" /> Paramètres du compte
        </h3>
        <div className="space-y-3">
           {[
             { label: 'Abonnement', value: userProfile.isSubscriber ? 'Actif (StudyMind Pro)' : 'Inactif', icon: CreditCard, action: () => setShowSubscriptionModal(true) },
             { label: 'Notifications', value: 'Activées', icon: Bell, action: () => {} },
             { label: 'Sécurité', value: 'Données protégées', icon: Lock, action: () => {} }
           ].map((opt, i) => (
             <button key={i} onClick={opt.action} className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 flex justify-between items-center group cursor-pointer hover:border-primary/30 transition-all">
                <div className="flex items-center gap-4">
                   <div className="bg-white p-2 rounded-xl text-slate-400 group-hover:text-primary transition-colors">
                      <opt.icon className="w-5 h-5" />
                   </div>
                   <div className="text-left">
                      <div className="text-[10px] text-slate-400 font-bold uppercase">{opt.label}</div>
                      <div className="text-sm font-bold text-slate-700">{opt.value}</div>
                   </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-primary transition-colors" />
             </button>
           ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      {/* Modal d'abonnement */}
      {showSubscriptionModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-dark/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-lg rounded-[3rem] shadow-2xl p-8 md:p-12 relative overflow-hidden animate-in zoom-in-95 duration-300 text-center">
            <button 
              onClick={() => setShowSubscriptionModal(false)}
              className="absolute top-8 right-8 p-2 text-slate-400 hover:text-slate-600 bg-slate-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="bg-gradient-premium w-20 h-20 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-xl shadow-indigo-200">
               <Zap className="w-10 h-10 text-white fill-white" />
            </div>
            
            <h3 className="text-3xl font-black text-slate-800 mb-2">StudyMind Pro</h3>
            <p className="text-slate-500 font-medium mb-8">Libère tout ton potentiel scolaire pour seulement <span className="text-primary font-black">9,99€/mois</span>.</p>

            <div className="grid gap-4 mb-10 text-left">
               {[
                 { label: 'Questions illimitées au tuteur IA', icon: Sparkles },
                 { label: 'Synchronisation ENT / Pronote automatique', icon: School },
                 { label: 'Génération de graphiques et figures par l\'IA', icon: BarChart3 },
                 { label: 'Simulations d\'examens et quiz illimités', icon: GraduationCap }
               ].map((benefit, i) => (
                 <div key={i} className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100 group hover:border-indigo-200 transition-all">
                    <div className="bg-white p-2 rounded-xl text-indigo-600 shadow-sm group-hover:scale-110 transition-transform">
                       <benefit.icon className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-bold text-slate-700">{benefit.label}</span>
                    <CheckCircle2 className="w-5 h-5 text-green-500 ml-auto" />
                 </div>
               ))}
            </div>

            <button 
              onClick={handleUpgrade}
              disabled={isConnecting}
              className={`w-full py-5 bg-gradient-premium text-white rounded-[1.5rem] font-black shadow-xl shadow-indigo-100 flex items-center justify-center gap-3 transition-all ${isConnecting ? 'opacity-70 cursor-not-allowed' : 'hover:scale-105 active:scale-95'}`}
            >
              {isConnecting ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin" />
                  Activation...
                </>
              ) : (
                "Passer Pro Maintenant"
              )}
            </button>
            
            <p className="mt-6 text-[10px] text-slate-400 font-bold uppercase tracking-widest">Sans engagement • Annulation en un clic</p>
          </div>
        </div>
      )}

      {/* Modal de connexion ENT */}
      {showEntModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-dark/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl p-8 animate-in zoom-in-95 duration-300">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center mb-6">
                 <School className="w-8 h-8 text-indigo-600" />
              </div>
              <h3 className="text-2xl font-black text-slate-800 mb-2">Synchronisation École</h3>
              <p className="text-slate-500 text-sm mb-8">Pour importer tes notes, tu dois posséder un compte StudyMind Pro.</p>
              
              {!userProfile.isSubscriber ? (
                <button 
                  onClick={() => { setShowEntModal(false); setShowSubscriptionModal(true); }}
                  className="w-full py-4 bg-accent text-white rounded-2xl font-black shadow-lg shadow-orange-100 flex items-center justify-center gap-2"
                >
                  <Zap className="w-4 h-4 fill-white" /> Passer Pro pour synchroniser
                </button>
              ) : (
                <button 
                  onClick={() => { setIsEntConnected(true); setShowEntModal(false); }}
                  className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black"
                >
                  Lancer la synchronisation
                </button>
              )}
              <button onClick={() => setShowEntModal(false)} className="mt-4 text-sm font-bold text-slate-400">Plus tard</button>
            </div>
          </div>
        </div>
      )}

      <aside className="hidden lg:flex w-80 flex-col bg-white border-r border-slate-100 p-8">
        <div className="flex items-center gap-3 mb-12">
          <div className="bg-primary p-2.5 rounded-2xl shadow-lg shadow-blue-100">
            <BrainCircuit className="text-white w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black text-dark tracking-tight">StudyMind</h1>
        </div>

        <nav className="flex-1 space-y-2">
          {[
            { id: AppView.DASHBOARD, icon: LayoutDashboard, label: 'Tableau de bord', pro: false },
            { id: AppView.TUTOR, icon: BrainCircuit, label: 'Tuteur AI', pro: false },
            { id: AppView.PLANNING, icon: Calendar, label: 'Mon Planning', pro: true },
            { id: AppView.STATS, icon: BarChart3, label: 'Statistiques', pro: true },
            { id: AppView.PROFILE, icon: User, label: 'Mon Profil', pro: false }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => {
                 if (item.pro && !userProfile.isSubscriber) { setShowSubscriptionModal(true); return; }
                 setCurrentView(item.id);
              }}
              className={`w-full flex items-center gap-4 px-5 py-4 rounded-[1.25rem] transition-all duration-300 font-bold text-sm group ${
                currentView === item.id 
                ? 'bg-primary text-white shadow-xl shadow-blue-100' 
                : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'
              }`}
            >
              <item.icon className={`w-5 h-5 ${currentView === item.id ? 'text-white' : 'text-slate-400'}`} />
              <span className="flex-1 text-left">{item.label}</span>
              {item.pro && !userProfile.isSubscriber && <Lock className="w-3 h-3 text-slate-300" />}
            </button>
          ))}
        </nav>

        {!userProfile.isSubscriber && (
          <div className="mt-auto">
            <div className="bg-gradient-premium p-6 rounded-[2rem] border border-slate-100 relative overflow-hidden text-white shadow-xl shadow-indigo-100">
              <div className="relative z-10">
                <div className="bg-white/20 w-fit p-2 rounded-xl mb-3">
                  <Star className="w-5 h-5 text-white fill-white" />
                </div>
                <h4 className="font-black mb-1">Passer Pro</h4>
                <p className="text-[10px] text-indigo-100 font-medium mb-4">Questions illimitées et analyses détaillées.</p>
                <button onClick={() => setShowSubscriptionModal(true)} className="w-full py-3 bg-white text-indigo-600 rounded-xl text-xs font-black hover:bg-slate-50 transition-colors">
                  Détails de l'offre
                </button>
              </div>
              <Sparkles className="absolute -right-4 -bottom-4 w-20 h-20 opacity-20" />
            </div>
          </div>
        )}
      </aside>

      <main className="flex-1 relative flex flex-col bg-white md:bg-transparent overflow-hidden">
        <header className="lg:hidden flex items-center justify-between p-4 bg-white border-b border-slate-100">
          <div className="flex items-center gap-2">
             <div className="bg-primary p-1.5 rounded-lg">
                <BrainCircuit className="text-white w-5 h-5" />
             </div>
             <span className="font-black text-dark text-lg">StudyMind</span>
          </div>
          <div className="flex items-center gap-2">
            {!userProfile.isSubscriber && (
               <button onClick={() => setShowSubscriptionModal(true)} className="p-2 bg-accent/10 text-accent rounded-xl">
                  <Zap className="w-5 h-5 fill-accent" />
               </button>
            )}
            <button onClick={() => setCurrentView(AppView.PROFILE)} className="p-2 bg-slate-50 rounded-xl relative">
               <User className="w-5 h-5 text-slate-500" />
               {userProfile.isSubscriber && <div className="absolute top-1 right-1 w-2 h-2 bg-accent rounded-full border-2 border-white"></div>}
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto bg-slate-50/30">
          {currentView === AppView.DASHBOARD && renderDashboard()}
          {currentView === AppView.TUTOR && renderTutor()}
          {currentView === AppView.PLANNING && renderPlanning()}
          {currentView === AppView.STATS && renderStats()}
          {currentView === AppView.PROFILE && renderProfile()}
        </div>

        <nav className="lg:hidden bg-white border-t border-slate-100 flex justify-around items-center py-4 px-6 safe-area-bottom">
          {[
            { id: AppView.DASHBOARD, icon: LayoutDashboard },
            { id: AppView.TUTOR, icon: BrainCircuit },
            { id: AppView.PLANNING, icon: Calendar, pro: true },
            { id: AppView.STATS, icon: BarChart3, pro: true }
          ].map(item => (
            <button 
              key={item.id}
              onClick={() => {
                if (item.pro && !userProfile.isSubscriber) { setShowSubscriptionModal(true); return; }
                setCurrentView(item.id);
              }}
              className={`p-3 rounded-xl transition-all relative ${currentView === item.id ? 'bg-primary text-white shadow-lg' : 'text-slate-400'}`}
            >
              <item.icon className="w-6 h-6" />
              {item.pro && !userProfile.isSubscriber && <Lock className="absolute top-1 right-1 w-3 h-3 text-accent" />}
            </button>
          ))}
        </nav>
      </main>
    </div>
  );
};

export default App;
