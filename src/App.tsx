import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Tooltip } from './components/Tooltip';
import { ChevronLeft, ChevronRight, CheckCircle2, Trophy, Sun, Moon, BookOpen, Gamepad2, Clock, AlertCircle, Heart, RotateCcw, Settings, Settings2, Eraser, Lightbulb, Pause, Play, Menu, X, ChevronDown, Maximize, Minimize, Bell, BellOff, Keyboard, Palette, Trash2, Video, Pen, MousePointerClick, Type } from 'lucide-react';
import { lessons } from './data/lessons';
import { SudokuBoard } from './components/SudokuBoard';
import { generateSudoku } from './utils/sudoku';
import { toFa } from './utils/persian';
import { ImageUploader } from './components/ImageUploader';
import { AnimatedTutorial } from './components/AnimatedTutorial';

type PlayDifficulty = 'easy' | 'medium' | 'hard' | 'custom';
type PlayBoardState = { initial: number[][], solution: number[][] };
type Mode = 'tutorial' | 'play' | 'builder';
type ThemeColor = 'blue' | 'emerald' | 'violet' | 'rose' | 'amber' | 'custom';

const THEME_COLORS: { id: ThemeColor; colorClass: string; label: string; hex: string }[] = [
  { id: 'blue', colorClass: 'bg-blue-500', label: 'آبی', hex: '#3b82f6' },
  { id: 'emerald', colorClass: 'bg-emerald-500', label: 'زمردی', hex: '#10b981' },
  { id: 'violet', colorClass: 'bg-violet-500', label: 'بنفش', hex: '#8b5cf6' },
  { id: 'rose', colorClass: 'bg-rose-500', label: 'رز', hex: '#f43f5e' },
  { id: 'amber', colorClass: 'bg-amber-500', label: 'کهربایی', hex: '#f59e0b' },
];

export default function App() {
  const [mode, setMode] = useState<Mode>('tutorial');
  const [currentLessonIndex, setCurrentLessonIndex] = useState(0);
  const [isLessonComplete, setIsLessonComplete] = useState(false);
  const [completedLessons, setCompletedLessons] = useState<Set<number>>(new Set());
  const [completedPlayLevels, setCompletedPlayLevels] = useState<Set<string>>(new Set());
  
  const [playDifficulty, setPlayDifficulty] = useState<PlayDifficulty>('easy');
  const [playLevel, setPlayLevel] = useState(1);
  const [playBoards, setPlayBoards] = useState<Record<string, PlayBoardState>>({});
  const [mistakes, setMistakes] = useState(0);
  const [timer, setTimer] = useState(0);
  const [hintsRemaining, setHintsRemaining] = useState(3);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const [isDarkMode, setIsDarkMode] = useState(false);
  const [themeColor, setThemeColor] = useState<ThemeColor>('blue');
  const [isThemeOpen, setIsThemeOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<string | null>('tutorial');
  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState(true);
  const [isVibrationEnabled, setIsVibrationEnabled] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isShortcutsModalOpen, setIsShortcutsModalOpen] = useState(false);
  const [isAnimatedTutorialOpen, setIsAnimatedTutorialOpen] = useState(false);
  const [isTopBarCollapsed, setIsTopBarCollapsed] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [usePersianNumbers, setUsePersianNumbers] = useState(true);
  const [playPage, setPlayPage] = useState<Record<PlayDifficulty, number>>({ easy: 0, medium: 0, hard: 0, custom: 0 });
  const [showTimer, setShowTimer] = useState(true);
  const [showMistakes, setShowMistakes] = useState(true);
  const [showHints, setShowHints] = useState(true);
  const [showNumpad, setShowNumpad] = useState(true);
  const [showTools, setShowTools] = useState(true);
  const [showEraser, setShowEraser] = useState(true);
  const [showNotes, setShowNotes] = useState(true);
  const [showMultiSelect, setShowMultiSelect] = useState(true);
  const [showReset, setShowReset] = useState(true);
  const [showTopBar, setShowTopBar] = useState(true);
  const [showSidebar, setShowSidebar] = useState(true);
  const [isDesktop, setIsDesktop] = useState(typeof window !== 'undefined' ? window.innerWidth >= 1024 : true);
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    actionLabel: string;
    onConfirm: () => void;
  } | null>(null);

  const [builderGrid, setBuilderGrid] = useState<number[][]>(Array(9).fill(null).map(() => Array(9).fill(0)));
  const [isLoaded, setIsLoaded] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const handleResize = () => setIsDesktop(window.innerWidth >= 1024);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Load App State
  useEffect(() => {
    const saved = localStorage.getItem('sudoku-app-state');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setMode(parsed.mode || 'tutorial');
        setCurrentLessonIndex(parsed.currentLessonIndex || 0);
        if (parsed.completedLessons) setCompletedLessons(new Set(parsed.completedLessons));
        if (parsed.completedPlayLevels) setCompletedPlayLevels(new Set(parsed.completedPlayLevels));
        setPlayDifficulty(parsed.playDifficulty || 'easy');
        setPlayLevel(parsed.playLevel || 1);
        setMistakes(parsed.mistakes || 0);
        setTimer(parsed.timer || 0);
        setHintsRemaining(parsed.hintsRemaining ?? 3);
        setPlayBoards(parsed.playBoards || {});
        if (parsed.themeColor) setThemeColor(parsed.themeColor);
        if (parsed.isDarkMode !== undefined) setIsDarkMode(parsed.isDarkMode);
        if (parsed.isVibrationEnabled !== undefined) setIsVibrationEnabled(parsed.isVibrationEnabled);
        if (parsed.usePersianNumbers !== undefined) setUsePersianNumbers(parsed.usePersianNumbers);
        if (parsed.playPage) setPlayPage(parsed.playPage);
        if (parsed.showTimer !== undefined) setShowTimer(parsed.showTimer);
        if (parsed.showMistakes !== undefined) setShowMistakes(parsed.showMistakes);
        if (parsed.showHints !== undefined) setShowHints(parsed.showHints);
        if (parsed.showNumpad !== undefined) setShowNumpad(parsed.showNumpad);
        if (parsed.showTools !== undefined) setShowTools(parsed.showTools);
        if (parsed.showTopBar !== undefined) setShowTopBar(parsed.showTopBar);
        if (parsed.showSidebar !== undefined) setShowSidebar(parsed.showSidebar);
      } catch (e) {}
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Save App State
  useEffect(() => {
    if (isLoaded) {
      const state = {
        mode,
        currentLessonIndex,
        completedLessons: Array.from(completedLessons),
        completedPlayLevels: Array.from(completedPlayLevels),
        playDifficulty,
        playLevel,
        mistakes,
        timer,
        hintsRemaining,
        playBoards,
        themeColor,
        isDarkMode,
        isVibrationEnabled,
        usePersianNumbers,
        playPage,
        showTimer,
        showMistakes,
        showHints,
        showNumpad,
        showTools,
        showTopBar,
        showSidebar
      };
      localStorage.setItem('sudoku-app-state', JSON.stringify(state));
    }
  }, [mode, currentLessonIndex, completedLessons, completedPlayLevels, playDifficulty, playLevel, mistakes, timer, hintsRemaining, playBoards, themeColor, isDarkMode, isVibrationEnabled, usePersianNumbers, showTimer, showMistakes, showHints, showNumpad, showTools, showTopBar, showSidebar, isLoaded]);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', themeColor);
  }, [themeColor]);

  // Auto-advance tutorial
  useEffect(() => {
    if (mode === 'tutorial' && isLessonComplete) {
      const timer = setTimeout(() => {
        if (currentLessonIndex < lessons.length - 1) {
          setCurrentLessonIndex(prev => prev + 1);
          setIsLessonComplete(false);
        } else {
          setMode('play');
          setPlayDifficulty('easy');
          setPlayLevel(1);
          setMistakes(0);
          setTimer(0);
          setHintsRemaining(3);
          setIsPlaying(true);
          setIsGameOver(false);
          setIsLessonComplete(false);
          setIsPaused(false);
          setIsMobileMenuOpen(false);
          setPlayBoards(prev => {
            if (!prev['easy-1']) {
              return {...prev, ['easy-1']: generateSudoku('easy')};
            }
            return prev;
          });
        }
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [mode, isLessonComplete, currentLessonIndex, isDesktop]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && mode === 'play' && !isGameOver && !isLessonComplete && !isPaused) {
        setIsPaused(true);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [mode, isGameOver, isLessonComplete, isPaused]);

  useEffect(() => {
    if (mode === 'play' && isPlaying && !isGameOver && !isLessonComplete && !isPaused) {
      // Clear any existing interval first to be safe
      if (timerRef.current) clearInterval(timerRef.current);
      
      timerRef.current = setInterval(() => {
        setTimer(t => t + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
    
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [mode, isPlaying, isGameOver, isLessonComplete, isPaused]);

  useEffect(() => {
    if (mistakes >= 3) {
      setIsGameOver(true);
      setIsPlaying(false);
    }
  }, [mistakes]);

  const safeLessonIndex = Math.max(0, Math.min(Number(currentLessonIndex) || 0, lessons.length - 1));
  const lesson = lessons[safeLessonIndex];
  const isLastLesson = safeLessonIndex === lessons.length - 1;

  const handleNextTutorial = () => {
    if (safeLessonIndex < lessons.length - 1) {
      setCurrentLessonIndex(safeLessonIndex + 1);
      setIsLessonComplete(false);
    }
  };

  const handlePrevTutorial = () => {
    if (safeLessonIndex > 0) {
      setCurrentLessonIndex(safeLessonIndex - 1);
      setIsLessonComplete(false);
    }
  };

  const selectTutorial = (index: number) => {
    setMode('tutorial');
    setCurrentLessonIndex(index);
    setIsLessonComplete(false);
    setIsMobileMenuOpen(false);
  };

  const handlePlayLevel = (diff: PlayDifficulty, level: number) => {
    const key = `${diff}-${level}`;
    if (!playBoards[key]) {
      const newBoard = diff === 'custom' ? { initial: Array(9).fill(null).map(() => Array(9).fill(0)), solution: undefined as any } : generateSudoku(diff);
      setPlayBoards(prev => ({...prev, [key]: newBoard}));
    }
    setMode('play');
    setPlayDifficulty(diff);
    setPlayLevel(level);
    setMistakes(0);
    setTimer(0);
    setHintsRemaining(3);
    setIsPlaying(true);
    setIsGameOver(false);
    setIsLessonComplete(false);
    setIsPaused(false);
    setIsMobileMenuOpen(false);
  };

  const handleRestartPlay = () => {
    localStorage.removeItem(`sudoku-board-play-${playDifficulty}-${playLevel}`);
    setMistakes(0);
    setTimer(0);
    setHintsRemaining(3);
    setIsPlaying(true);
    setIsGameOver(false);
    setIsLessonComplete(false);
    setIsPaused(false);
    const key = `${playDifficulty}-${playLevel}`;
    const newBoard = generateSudoku(playDifficulty);
    setPlayBoards(prev => ({...prev, [key]: newBoard}));
  };

  const handleBoardComplete = () => {
    setIsLessonComplete(true);
    setIsPlaying(false);
    if (mode === 'tutorial') {
      setCompletedLessons(prev => new Set(prev).add(currentLessonIndex));
    } else if (mode === 'play') {
      setCompletedPlayLevels(prev => new Set(prev).add(`${playDifficulty}-${playLevel}`));
    }
  };

  const formatTimeEn = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const canProceedTutorial = !lesson?.interactive || lesson.interactive.length === 0 || isLessonComplete;
  const currentPlayBoard = playBoards[`${playDifficulty}-${playLevel}`];

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  const playErrorSound = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'square';
      osc.frequency.setValueAtTime(150, ctx.currentTime);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.2);
    } catch (e) {}
  };

  const handleMistake = () => {
    setMistakes(m => m + 1);
    if (isVibrationEnabled) {
      if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
      playErrorSound();
    }
  };

  const [openSettingsSection, setOpenSettingsSection] = useState<string | null>('display');

  const SettingToggle = ({ label, checked, onChange, icon: Icon }: { label: string, checked: boolean, onChange: (v: boolean) => void, icon?: any }) => (
    <div className="flex items-center justify-between w-full py-2 px-1 group cursor-pointer" onClick={() => onChange(!checked)}>
        <div className="flex items-center gap-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
            {Icon && <Icon className="w-3.5 h-3.5 text-slate-400 group-hover:text-primary-500 transition-colors" />}
            <span>{label}</span>
        </div>
        <div className={`relative w-8 h-5 rounded-full transition-colors duration-300 ${checked ? 'bg-primary-500' : 'bg-slate-200 dark:bg-slate-700'}`}>
            <div className={`absolute top-1 w-3 h-3 rounded-full bg-white shadow-sm transition-all duration-300 ${checked ? 'left-1' : 'right-1'}`} />
        </div>
    </div>
  );

  const SettingsSection = ({ id, title, children, icon: Icon }: { id: string, title: string, children: React.ReactNode, icon: any }) => (
    <div className="border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden">
      <button 
        onClick={() => setOpenSettingsSection(openSettingsSection === id ? null : id)}
        className={`w-full flex items-center justify-between p-3 transition-colors ${openSettingsSection === id ? 'bg-slate-50 dark:bg-slate-800/50' : 'hover:bg-slate-50 dark:hover:bg-slate-800/30'}`}
      >
        <div className="flex items-center gap-2.5">
          <div className={`p-1.5 rounded-lg ${openSettingsSection === id ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'}`}>
            <Icon className="w-3.5 h-3.5" />
          </div>
          <span className="font-bold text-xs text-slate-700 dark:text-slate-200">{title}</span>
        </div>
        <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-300 ${openSettingsSection === id ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {openSettingsSection === id && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="p-3 pt-0 space-y-0.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/10">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  const [isThemeMenuOpen, setIsThemeMenuOpen] = useState(false);
  const [customColor, setCustomColor] = useState<string>('#3b82f6');

  const renderPersonalization = (isMobile: boolean = false) => (
    <>
    <div className={`${isMobile ? 'flex justify-center gap-4 w-full' : 'absolute top-4 left-4 z-50'} print:hidden flex items-center`}>
      {/* Theme Selector Button */}
      <div className="relative">
        <button
          onClick={() => {
            setIsThemeMenuOpen(!isThemeMenuOpen);
            setIsSettingsOpen(false);
          }}
          className={`w-9 h-9 rounded-full backdrop-blur-md border border-white/20 shadow-sm transition-all flex items-center justify-center overflow-hidden ${isThemeMenuOpen ? 'ring-2 ring-white/50 scale-105' : 'hover:scale-105 active:scale-95'}`}
          style={{ 
            backgroundColor: themeColor === 'custom' ? customColor : (THEME_COLORS.find(t => t.id === themeColor)?.hex || '#3b82f6'),
            color: '#ffffff'
          }}
        >
          <Palette className="w-4 h-4 drop-shadow-sm" />
        </button>

        <AnimatePresence>
          {isThemeMenuOpen && (
            <>
              <div 
                className="fixed inset-0 z-[60] bg-transparent"
                onClick={() => setIsThemeMenuOpen(false)}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 10, filter: 'blur(10px)' }}
                animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, scale: 0.9, y: 10, filter: 'blur(10px)' }}
                transition={{ type: "spring", duration: 0.4, bounce: 0.3 }}
                className={`absolute ${isMobile ? 'bottom-12 left-1/2 -translate-x-1/2' : 'top-12 left-0'} w-56 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-[24px] shadow-xl border border-white/20 dark:border-slate-700/50 p-3 z-[70] flex flex-col gap-3`}
              >
                {/* Dark Mode Toggle */}
                <div className="flex bg-slate-100/50 dark:bg-slate-800/50 p-1 rounded-xl">
                  <button 
                    onClick={() => setIsDarkMode(false)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold transition-all ${!isDarkMode ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'}`}
                  >
                    <Sun className="w-3.5 h-3.5" />
                    <span>روز</span>
                  </button>
                  <button 
                    onClick={() => setIsDarkMode(true)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold transition-all ${isDarkMode ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'}`}
                  >
                    <Moon className="w-3.5 h-3.5" />
                    <span>شب</span>
                  </button>
                </div>
                
                {/* Color Grid */}
                <div className="grid grid-cols-5 gap-2">
                    {THEME_COLORS.map((theme) => (
                        <button
                            key={theme.id}
                            onClick={() => setThemeColor(theme.id)}
                            className={`aspect-square rounded-full ${theme.colorClass} transition-all flex items-center justify-center ${themeColor === theme.id ? 'ring-2 ring-offset-2 ring-slate-400 dark:ring-offset-slate-900 scale-110 shadow-md' : 'opacity-70 hover:opacity-100 hover:scale-110'}`}
                            title={theme.label}
                        >
                          {themeColor === theme.id && <CheckCircle2 className="w-3.5 h-3.5 text-white drop-shadow-md" />}
                        </button>
                    ))}
                    
                    {/* Custom Color Picker */}
                    <div className={`relative group aspect-square rounded-full overflow-hidden transition-all ${themeColor === 'custom' ? 'ring-2 ring-offset-2 ring-slate-400 dark:ring-offset-slate-900 scale-110 shadow-md' : 'opacity-70 hover:opacity-100 hover:scale-110'}`}>
                      <div 
                        className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500"
                      >
                         {themeColor === 'custom' ? (
                           <CheckCircle2 className="w-3.5 h-3.5 text-white drop-shadow-md" />
                         ) : (
                           <div className="w-1.5 h-1.5 bg-white rounded-full shadow-sm" />
                         )}
                      </div>
                      <input 
                        type="color" 
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                        value={customColor}
                        onChange={(e) => {
                          const color = e.target.value;
                          setCustomColor(color);
                          setThemeColor('custom');
                          document.documentElement.style.setProperty('--color-primary-500', color);
                          document.documentElement.style.setProperty('--color-primary-600', color); 
                          document.documentElement.style.setProperty('--color-primary-50', `${color}10`);
                        }}
                      />
                    </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>

      <div className="relative">
        <button
          onClick={() => {
            setIsSettingsOpen(!isSettingsOpen);
            setIsThemeMenuOpen(false);
          }}
          className="w-9 h-9 rounded-full bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border border-white/20 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-primary-600 dark:hover:text-primary-400 hover:shadow-sm transition-all flex items-center justify-center overflow-hidden active:scale-95"
        >
          <motion.div
            initial={false}
            animate={{ rotate: isSettingsOpen ? 90 : 0 }}
            whileHover={{ rotate: isSettingsOpen ? 90 : 180 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
          >
            {isSettingsOpen ? <X className="w-4 h-4" /> : <Settings className="w-4 h-4" />}
          </motion.div>
        </button>

        <AnimatePresence>
          {isSettingsOpen && (
            <>
              <div 
                className="fixed inset-0 z-[60] bg-transparent"
                onClick={() => setIsSettingsOpen(false)}
              />
              
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10, filter: 'blur(10px)' }}
                animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, scale: 0.95, y: 10, filter: 'blur(10px)' }}
                transition={{ type: "spring", duration: 0.4, bounce: 0.3 }}
                className={`fixed ${isMobile ? 'bottom-20 left-4 right-4 mx-auto' : 'top-16 left-4'} w-[90vw] max-w-xs h-fit max-h-[60vh] bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-[32px] shadow-2xl border border-white/20 dark:border-slate-700/50 flex flex-col z-[70] overflow-hidden`}
              >
                {/* Header */}
                <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800/50">
                  <div className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2 tracking-tight">
                    تنظیمات
                  </div>
                  <button 
                    onClick={() => setIsSettingsOpen(false)} 
                    className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                
                {/* Scrollable Content */}
                <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-4 hide-scrollbar pt-3">
                  
                  {/* Display Settings */}
                  <SettingsSection id="display" title="نمایش" icon={Maximize}>
                    <button 
                        onClick={toggleFullscreen}
                        className={`flex items-center justify-between w-full py-2 px-1 group cursor-pointer`}
                    >
                        <div className="flex items-center gap-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                          {isFullscreen ? <Minimize className="w-3.5 h-3.5 text-slate-400 group-hover:text-primary-500 transition-colors" /> : <Maximize className="w-3.5 h-3.5 text-slate-400 group-hover:text-primary-500 transition-colors" />}
                          <span>تمام‌صفحه</span>
                        </div>
                        <div className={`relative w-8 h-5 rounded-full transition-colors duration-300 ${isFullscreen ? 'bg-primary-500' : 'bg-slate-200 dark:bg-slate-700'}`}>
                            <div className={`absolute top-1 w-3 h-3 rounded-full bg-white shadow-sm transition-all duration-300 ${isFullscreen ? 'left-1' : 'right-1'}`} />
                        </div>
                    </button>

                    <SettingToggle label="اعداد فارسی" checked={usePersianNumbers} onChange={setUsePersianNumbers} icon={Type} />
                    <SettingToggle label="نوار بالا" checked={showTopBar} onChange={setShowTopBar} icon={Maximize} />
                    <SettingToggle label="منوی کناری" checked={showSidebar} onChange={setShowSidebar} icon={Menu} />
                  </SettingsSection>

                  {/* Gameplay Settings */}
                  <SettingsSection id="gameplay" title="گیم‌پلی" icon={Gamepad2}>
                    <SettingToggle label="صدا و لرزش" checked={isVibrationEnabled} onChange={setIsVibrationEnabled} icon={isVibrationEnabled ? Bell : BellOff} />
                    <SettingToggle label="تایمر" checked={showTimer} onChange={setShowTimer} icon={Clock} />
                    <SettingToggle label="شمارنده خطا" checked={showMistakes} onChange={setShowMistakes} icon={AlertCircle} />
                    <SettingToggle label="دکمه راهنما" checked={showHints} onChange={setShowHints} icon={Lightbulb} />
                    <SettingToggle label="کیبورد اعداد" checked={showNumpad} onChange={setShowNumpad} icon={Keyboard} />
                  </SettingsSection>

                  {/* Tools Settings */}
                  <SettingsSection id="tools" title="ابزارها" icon={Pen}>
                    <SettingToggle label="نوار ابزار" checked={showTools} onChange={setShowTools} icon={Pen} />
                    
                    {showTools && (
                      <div className="mr-3 pl-3 border-r border-slate-200 dark:border-slate-800 space-y-1 mt-1">
                        <SettingToggle label="پاک‌کن" checked={showEraser} onChange={setShowEraser} />
                        <SettingToggle label="یادداشت" checked={showNotes} onChange={setShowNotes} />
                        <SettingToggle label="انتخاب چندگانه" checked={showMultiSelect} onChange={setShowMultiSelect} />
                        <SettingToggle label="بازنشانی" checked={showReset} onChange={setShowReset} />
                      </div>
                    )}
                  </SettingsSection>

                  {/* Actions */}
                  <div className="space-y-3 pt-2">
                    <button 
                        onClick={() => {
                            setIsShortcutsModalOpen(true);
                            setIsSettingsOpen(false);
                        }}
                        className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-all group"
                    >
                        <div className="flex items-center gap-2.5">
                          <div className="p-1.5 bg-white dark:bg-slate-700 rounded-lg shadow-sm group-hover:scale-110 transition-transform">
                            <Keyboard className="w-3.5 h-3.5 text-slate-500 dark:text-slate-300" />
                          </div>
                          <span className="text-xs font-bold">کلیدهای میانبر</span>
                        </div>
                        <ChevronLeft className="w-3.5 h-3.5 text-slate-400 group-hover:-translate-x-1 transition-transform" />
                    </button>

                    <div className="grid grid-cols-2 gap-3">
                      <button 
                          onClick={() => {
                              setConfirmDialog({
                                  isOpen: true,
                                  title: 'ریست مراحل',
                                  message: 'آیا از پاک کردن پیشرفت مراحل بازی اطمینان دارید؟ (تنظیمات حفظ می‌شوند)',
                                  actionLabel: 'بله، پاک شود',
                                  onConfirm: () => {
                                      Object.keys(localStorage).forEach(key => {
                                        if (key.startsWith('sudoku-play-') || key.startsWith('sudoku-tutorial-')) {
                                          localStorage.removeItem(key);
                                        }
                                      });
                                      window.location.reload();
                                  }
                              });
                          }}
                          className="flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-xl bg-orange-50 dark:bg-orange-900/10 text-orange-600 dark:text-orange-400 hover:bg-orange-100 dark:hover:bg-orange-900/30 transition-colors border border-orange-100 dark:border-orange-800/30"
                      >
                          <RotateCcw className="w-4 h-4 mb-0.5" />
                          <span className="text-xs font-bold">ریست مراحل</span>
                      </button>
                      <button 
                          onClick={() => {
                              setConfirmDialog({
                                  isOpen: true,
                                  title: 'حذف همه اطلاعات',
                                  message: 'آیا از پاک کردن تمام داده‌ها (شامل تنظیمات و پیشرفت) اطمینان دارید؟',
                                  actionLabel: 'بله، حذف شود',
                                  onConfirm: () => {
                                      localStorage.clear();
                                      window.location.reload();
                                  }
                              });
                          }}
                          className="flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-xl bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors border border-red-100 dark:border-red-800/30"
                      >
                          <Trash2 className="w-4 h-4 mb-0.5" />
                          <span className="text-xs font-bold">حذف همه</span>
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </div>
    </>
  );

  if (!isLoaded) return null;

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-sans transition-colors duration-300 flex" dir="rtl">
      
      {/* Floating Settings Button (when top bar is hidden) */}
      {!showTopBar && (
        <div className="fixed top-4 left-4 z-50 print:hidden">
            {renderPersonalization()}
        </div>
      )}

      {/* Desktop Sidebar */}
      {showSidebar && !isFullscreen && (
        <motion.aside 
          initial={false}
          animate={{ width: isDesktopSidebarOpen ? 288 : 80 }}
          className="hidden lg:flex flex-col fixed inset-y-0 right-0 border-l border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 z-50 overflow-hidden print:hidden"
        >
          <div className="flex flex-col h-full py-6 px-4">
            <div className={`flex items-center ${isDesktopSidebarOpen ? 'justify-between' : 'justify-center'} mb-10`}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-500 flex items-center justify-center shadow-md text-white shrink-0">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                    <line x1="3" y1="9" x2="21" y2="9"></line>
                    <line x1="3" y1="15" x2="21" y2="15"></line>
                    <line x1="9" y1="3" x2="9" y2="21"></line>
                    <line x1="15" y1="3" x2="15" y2="21"></line>
                  </svg>
                </div>
                {isDesktopSidebarOpen && (
                  <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight mt-1 whitespace-nowrap">
                    سودوکو
                  </h1>
                )}
              </div>
              {isDesktopSidebarOpen && (
                <button 
                  onClick={() => setIsDesktopSidebarOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>

            {!isDesktopSidebarOpen && (
              <button 
                onClick={() => setIsDesktopSidebarOpen(true)}
                className="mb-8 mx-auto p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
              >
                <Menu className="w-6 h-6" />
              </button>
            )}

            <nav className="flex-1 space-y-4 overflow-y-auto hide-scrollbar">
              {/* Tutorial Section */}
              <div className={`rounded-2xl overflow-hidden transition-colors ${isDesktopSidebarOpen ? 'bg-slate-50 dark:bg-slate-800/50' : ''}`}>
                <button 
                  onClick={() => { 
                    if (!isDesktopSidebarOpen) setIsDesktopSidebarOpen(true);
                    setOpenAccordion(prev => prev === 'tutorial' ? null : 'tutorial');
                    if (mode !== 'tutorial') setMode('tutorial');
                  }}
                  className={`w-full flex items-center ${isDesktopSidebarOpen ? 'justify-between px-4' : 'justify-center px-0'} py-3 font-bold transition-all ${mode === 'tutorial' ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                  title={!isDesktopSidebarOpen ? "آموزش" : undefined}
                >
                  <div className="flex items-center gap-3">
                    <BookOpen className="w-5 h-5 shrink-0" />
                    {isDesktopSidebarOpen && <span>آموزش</span>}
                  </div>
                  {isDesktopSidebarOpen && (
                    <ChevronDown className={`w-4 h-4 transition-transform ${openAccordion === 'tutorial' ? 'rotate-180' : ''}`} />
                  )}
                </button>
                <AnimatePresence>
                  {openAccordion === 'tutorial' && isDesktopSidebarOpen && (
                    <motion.div 
                      initial={{ height: 0 }} 
                      animate={{ height: 'auto' }} 
                      exit={{ height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="p-2 pt-0">
                        <div className="pl-4 pr-10 space-y-1 border-r-2 border-slate-200 dark:border-slate-700 mr-6 py-2">
                          <button
                            onClick={() => {
                              setIsAnimatedTutorialOpen(true);
                              setIsMobileMenuOpen(false);
                            }}
                            className="w-full flex items-center justify-between py-2 text-sm transition-colors text-slate-500 dark:text-slate-500 hover:text-primary-600 dark:hover:text-primary-400 group"
                          >
                            <span className="truncate flex items-center gap-2">
                                <Video className="w-4 h-4" />
                                راهنمای زنده
                            </span>
                            <span className="flex h-2 w-2 relative">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                            </span>
                          </button>
                          {lessons.map((l, idx) => (
                            <button
                              key={l.id}
                              onClick={() => selectTutorial(idx)}
                              className={`w-full flex items-center justify-between py-2 text-sm transition-colors truncate ${currentLessonIndex === idx && mode === 'tutorial' ? 'text-primary-600 dark:text-primary-400 font-bold' : 'text-slate-500 dark:text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'}`}
                            >
                              <span className="truncate">{l.title}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Play Section */}
              <div className={`rounded-2xl overflow-hidden transition-colors ${isDesktopSidebarOpen ? 'bg-slate-50 dark:bg-slate-800/50' : ''}`}>
                <button 
                  onClick={() => { 
                    if (!isDesktopSidebarOpen) setIsDesktopSidebarOpen(true);
                    setOpenAccordion(prev => prev === 'play' ? null : 'play');
                    if (mode !== 'play') {
                      setMode('play');
                      handlePlayLevel(playDifficulty, playLevel);
                    }
                  }}
                  className={`w-full flex items-center ${isDesktopSidebarOpen ? 'justify-between px-4' : 'justify-center px-0'} py-3 font-bold transition-all ${mode === 'play' ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                  title={!isDesktopSidebarOpen ? "بازی" : undefined}
                >
                  <div className="flex items-center gap-3">
                    <Gamepad2 className="w-5 h-5 shrink-0" />
                    {isDesktopSidebarOpen && <span>بازی</span>}
                  </div>
                  {isDesktopSidebarOpen && (
                    <ChevronDown className={`w-4 h-4 transition-transform ${openAccordion === 'play' ? 'rotate-180' : ''}`} />
                  )}
                </button>
                <AnimatePresence>
                  {openAccordion === 'play' && isDesktopSidebarOpen && (
                    <motion.div 
                      initial={{ height: 0 }} 
                      animate={{ height: 'auto' }} 
                      exit={{ height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="p-2 pt-0">
                        <div className="pl-4 pr-10 space-y-4 border-r-2 border-slate-200 dark:border-slate-700 mr-6 py-2">
                          {(['easy', 'medium', 'hard'] as PlayDifficulty[]).map(diff => (
                            <div key={diff}>
                              <div className="text-xs font-bold text-slate-400 mb-2">
                                {diff === 'easy' ? 'آسان' : diff === 'medium' ? 'متوسط' : 'سخت'}
                              </div>
                              <div className="grid grid-cols-5 gap-1">
                                {Array.from({ length: 20 }).map((_, idx) => {
                                  const levelNum = (playPage[diff] * 20) + idx + 1;
                                  const isActive = playDifficulty === diff && playLevel === levelNum && mode === 'play';
                                  const isCompleted = completedPlayLevels.has(`${diff}-${levelNum}`);
                                  return (
                                    <button
                                      key={levelNum}
                                      onClick={() => handlePlayLevel(diff, levelNum)}
                                      className={`aspect-square rounded-lg flex items-center justify-center text-[10px] font-bold transition-all
                                        ${isActive 
                                          ? 'bg-primary-600 text-white shadow-md' 
                                          : isCompleted
                                          ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800'
                                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'}`}
                                    >
                                      {toFa(levelNum)}
                                    </button>
                                  );
                                })}
                              </div>
                              <div className="flex items-center justify-between mt-2">
                                <button 
                                  disabled={playPage[diff] === 0}
                                  onClick={() => setPlayPage(prev => ({ ...prev, [diff]: prev[diff] - 1 }))}
                                  className="p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30 text-slate-500"
                                >
                                  <ChevronRight className="w-4 h-4" />
                                </button>
                                <span className="text-[10px] font-bold text-slate-400">صفحه {toFa(playPage[diff] + 1)} از ۵</span>
                                <button 
                                  disabled={playPage[diff] === 4}
                                  onClick={() => setPlayPage(prev => ({ ...prev, [diff]: prev[diff] + 1 }))}
                                  className="p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30 text-slate-500"
                                >
                                  <ChevronLeft className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Builder Section */}
              <div className={`rounded-2xl overflow-hidden transition-colors ${isDesktopSidebarOpen ? 'bg-slate-50 dark:bg-slate-800/50' : ''}`}>
                <button 
                  onClick={() => { 
                    if (!isDesktopSidebarOpen) setIsDesktopSidebarOpen(true);
                    setOpenAccordion(prev => prev === 'builder' ? null : 'builder');
                    if (mode !== 'builder') setMode('builder');
                  }}
                  className={`w-full flex items-center ${isDesktopSidebarOpen ? 'justify-between px-4' : 'justify-center px-0'} py-3 font-bold transition-all ${mode === 'builder' ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                  title={!isDesktopSidebarOpen ? "سودوکو ساز" : undefined}
                >
                  <div className="flex items-center gap-3">
                    <Settings2 className="w-5 h-5 shrink-0" />
                    {isDesktopSidebarOpen && <span>سودوکو ساز</span>}
                  </div>
                  {isDesktopSidebarOpen && (
                    <ChevronDown className={`w-4 h-4 transition-transform ${openAccordion === 'builder' ? 'rotate-180' : ''}`} />
                  )}
                </button>
              </div>
            </nav>
          </div>
        </motion.aside>
      )}

      {/* Personalization Top Bar */}
      {showTopBar && (
        <div className={`${isFullscreen ? 'flex' : 'hidden lg:flex'} fixed top-4 left-4 z-40 print:hidden flex items-center gap-2`}>
          {renderPersonalization()}
        </div>
      )}

      {/* Mobile Header */}
      {showTopBar && !isFullscreen && (
        <header className="lg:hidden fixed top-0 inset-x-0 h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-100 dark:border-slate-800 z-40 flex items-center justify-between px-4 print:hidden">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary-500 flex items-center justify-center shadow-sm text-white">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="3" y1="9" x2="21" y2="9"></line>
                <line x1="3" y1="15" x2="21" y2="15"></line>
                <line x1="9" y1="3" x2="9" y2="21"></line>
                <line x1="15" y1="3" x2="15" y2="21"></line>
              </svg>
            </div>
            <h1 className="text-xl font-black text-slate-900 dark:text-white tracking-tight mt-1">سودوکو</h1>
          </div>
          
          <div className="flex items-center gap-3">
            {renderPersonalization(true)}
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2 -ml-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </header>
      )}

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && !isFullscreen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="lg:hidden fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="lg:hidden fixed inset-y-0 right-0 w-[280px] bg-white dark:bg-slate-900 shadow-2xl z-50 flex flex-col rounded-l-3xl overflow-hidden border-l border-slate-100 dark:border-slate-800"
            >
              <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary-500 flex items-center justify-center shadow-sm text-white">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                      <line x1="3" y1="9" x2="21" y2="9"></line>
                      <line x1="3" y1="15" x2="21" y2="15"></line>
                      <line x1="9" y1="3" x2="9" y2="21"></line>
                      <line x1="15" y1="3" x2="15" y2="21"></line>
                    </svg>
                  </div>
                  <h1 className="text-xl font-black text-slate-900 dark:text-white tracking-tight mt-1">سودوکو</h1>
                </div>
                <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                <nav className="flex-1 space-y-4 overflow-y-auto hide-scrollbar p-6">
                  {/* Tutorial Section */}
                  <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl overflow-hidden">
                    <button 
                      onClick={() => { 
                        setOpenAccordion(prev => prev === 'tutorial' ? null : 'tutorial');
                        if (mode !== 'tutorial') setMode('tutorial');
                      }}
                      className={`w-full flex items-center justify-between px-4 py-3 font-bold transition-all ${mode === 'tutorial' ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                    >
                      <div className="flex items-center gap-3">
                        <BookOpen className="w-5 h-5" />
                        آموزش
                      </div>
                      <ChevronDown className={`w-4 h-4 transition-transform ${openAccordion === 'tutorial' ? 'rotate-180' : ''}`} />
                    </button>
                    <AnimatePresence>
                      {openAccordion === 'tutorial' && (
                        <motion.div 
                          initial={{ height: 0 }} 
                          animate={{ height: 'auto' }} 
                          exit={{ height: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="p-2 pt-0">
                            <div className="pl-4 pr-10 space-y-1 border-r-2 border-slate-200 dark:border-slate-700 mr-6 py-2">
                              <button
                                onClick={() => {
                                  setIsAnimatedTutorialOpen(true);
                                  setIsMobileMenuOpen(false);
                                }}
                                className="w-full flex items-center justify-between py-2 text-sm transition-colors text-slate-500 dark:text-slate-500 hover:text-primary-600 dark:hover:text-primary-400 group"
                              >
                                <span className="truncate flex items-center gap-2">
                                    <Video className="w-4 h-4" />
                                    راهنمای زنده
                                </span>
                                <span className="flex h-2 w-2 relative">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                                </span>
                              </button>
                              {lessons.map((l, idx) => {
                                const isCompleted = completedLessons.has(idx);
                                const isActive = currentLessonIndex === idx && mode === 'tutorial';
                                return (
                                <button
                                  key={l.id}
                                  onClick={() => selectTutorial(idx)}
                                  className={`w-full flex items-center justify-between py-2 px-2 rounded-lg text-sm transition-colors truncate ${isActive ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 font-bold' : isCompleted ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400' : 'text-slate-500 dark:text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'}`}
                                >
                                  <span className="truncate">{l.title}</span>
                                </button>
                              )})}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Play Section */}
                  <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl overflow-hidden">
                    <button 
                      onClick={() => { 
                        setOpenAccordion(prev => prev === 'play' ? null : 'play');
                        if (mode !== 'play') {
                          setMode('play');
                          handlePlayLevel(playDifficulty, playLevel);
                        }
                      }}
                      className={`w-full flex items-center justify-between px-4 py-3 font-bold transition-all ${mode === 'play' ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                    >
                      <div className="flex items-center gap-3">
                        <Gamepad2 className="w-5 h-5" />
                        بازی
                      </div>
                      <ChevronDown className={`w-4 h-4 transition-transform ${openAccordion === 'play' ? 'rotate-180' : ''}`} />
                    </button>
                    <AnimatePresence>
                      {openAccordion === 'play' && (
                        <motion.div 
                          initial={{ height: 0 }} 
                          animate={{ height: 'auto' }} 
                          exit={{ height: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="p-2 pt-0">
                            <div className="pl-4 pr-10 space-y-4 border-r-2 border-slate-200 dark:border-slate-700 mr-6 py-2">
                              {(['easy', 'medium', 'hard'] as PlayDifficulty[]).map(diff => (
                                <div key={diff}>
                                  <div className="text-xs font-bold text-slate-400 mb-2">
                                    {diff === 'easy' ? 'آسان' : diff === 'medium' ? 'متوسط' : 'سخت'}
                                  </div>
                                  <div className="grid grid-cols-5 gap-1">
                                    {Array.from({ length: 20 }).map((_, idx) => {
                                      const levelNum = (playPage[diff] * 20) + idx + 1;
                                      const isActive = playDifficulty === diff && playLevel === levelNum && mode === 'play';
                                      const isCompleted = completedPlayLevels.has(`${diff}-${levelNum}`);
                                      return (
                                        <button
                                          key={levelNum}
                                          onClick={() => {
                                            handlePlayLevel(diff, levelNum);
                                            setIsMobileMenuOpen(false);
                                          }}
                                          className={`aspect-square rounded-lg flex items-center justify-center text-[10px] font-bold transition-all
                                            ${isActive 
                                              ? 'bg-primary-600 text-white shadow-md' 
                                              : isCompleted
                                              ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800'
                                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'}`}
                                        >
                                          {toFa(levelNum)}
                                        </button>
                                      );
                                    })}
                                  </div>
                                  <div className="flex items-center justify-between mt-2">
                                    <button 
                                      disabled={playPage[diff] === 0}
                                      onClick={() => setPlayPage(prev => ({ ...prev, [diff]: prev[diff] - 1 }))}
                                      className="p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30 text-slate-500"
                                    >
                                      <ChevronRight className="w-4 h-4" />
                                    </button>
                                    <span className="text-[10px] font-bold text-slate-400">صفحه {toFa(playPage[diff] + 1)} از ۵</span>
                                    <button 
                                      disabled={playPage[diff] === 4}
                                      onClick={() => setPlayPage(prev => ({ ...prev, [diff]: prev[diff] + 1 }))}
                                      className="p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30 text-slate-500"
                                    >
                                      <ChevronLeft className="w-4 h-4" />
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Builder Section */}
                  <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl overflow-hidden">
                    <button 
                      onClick={() => { 
                        setOpenAccordion(prev => prev === 'builder' ? null : 'builder');
                        if (mode !== 'builder') setMode('builder');
                        setIsMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-4 py-3 font-bold transition-all ${mode === 'builder' ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                    >
                      <div className="flex items-center gap-3">
                        <Settings2 className="w-5 h-5" />
                        سودوکو ساز
                      </div>
                      <ChevronDown className={`w-4 h-4 transition-transform ${openAccordion === 'builder' ? 'rotate-180' : ''}`} />
                    </button>
                  </div>
                </nav>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <motion.main 
        initial={false}
        animate={{ paddingRight: isFullscreen || !isDesktop ? 0 : isDesktopSidebarOpen ? 288 : 80 }}
        className={`flex-1 ${isFullscreen ? 'pt-0' : 'pt-16 lg:pt-0'} min-h-screen flex flex-col relative overflow-hidden print:!p-0 print:!m-0 print:block`}
      >
        {/* Decorative Background */}
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden print:hidden">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary-500/5 dark:bg-primary-500/10 blur-3xl"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-500/5 dark:bg-purple-500/10 blur-3xl"></div>
        </div>
        
        <div className="flex-1 flex flex-col items-center justify-center p-2 md:p-6 max-w-4xl mx-auto w-full relative z-10">
          
          {/* Print Header */}
          <div className="hidden print:flex items-center justify-between w-full mb-8 border-b-2 border-black pb-4 px-8 pt-8">
             <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl border-2 border-black flex items-center justify-center text-black">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                    <line x1="3" y1="9" x2="21" y2="9"></line>
                    <line x1="3" y1="15" x2="21" y2="15"></line>
                    <line x1="9" y1="3" x2="9" y2="21"></line>
                    <line x1="15" y1="3" x2="15" y2="21"></line>
                  </svg>
                </div>
                <h1 className="text-3xl font-black text-black tracking-tight mt-1">سودوکو</h1>
             </div>
             <div className="text-xl font-bold text-black" dir="rtl">
                {mode === 'play' ? `سطح: ${playDifficulty === 'easy' ? 'آسان' : playDifficulty === 'medium' ? 'متوسط' : playDifficulty === 'hard' ? 'سخت' : 'دلخواه'} - مرحله ${toFa(playLevel)}` : mode === 'builder' ? 'جدول دلخواه' : 'آموزش سودوکو'}
             </div>
          </div>

          <div className="w-full flex flex-col gap-2 sm:gap-6 items-center justify-center">
            
            {/* Top Panel (Text or Stats) */}
            <div className="w-full max-w-2xl space-y-3 flex flex-col items-center text-center print:hidden">
              <AnimatePresence mode="wait">
                {mode === 'tutorial' && (
                  <motion.div
                    key={`tut-${lesson.id}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                    className="w-full"
                  >
                    <div className="mb-2">
                      <div className="text-primary-600 dark:text-primary-400 font-bold text-[10px] sm:text-xs mb-1 uppercase tracking-wider flex items-center justify-center gap-1.5">
                        <BookOpen className="w-3 h-3 sm:w-4 sm:h-4" /> آموزش سودوکو
                      </div>
                      <h2 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white mb-2 leading-tight">
                        {lesson.title}
                      </h2>
                      <div className="prose prose-slate dark:prose-invert text-slate-600 dark:text-slate-400 leading-snug sm:leading-relaxed text-xs sm:text-sm mx-auto max-w-[90%]">
                        {lesson.content}
                      </div>
                    </div>

                    {isLessonComplete && lesson.successMessage && (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="mt-3 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl flex items-start gap-2 text-green-800 dark:text-green-300 text-right"
                      >
                        <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-green-600 dark:text-green-400 shrink-0 mt-0.5" />
                        <p className="font-medium text-xs sm:text-sm">{lesson.successMessage}</p>
                      </motion.div>
                    )}

                    <div className="flex items-center justify-center gap-3 pt-3 mt-3 border-t border-slate-200 dark:border-slate-700">
                      <button
                        onClick={handlePrevTutorial}
                        disabled={currentLessonIndex === 0}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg font-medium text-xs sm:text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                      >
                        <ChevronRight className="w-4 h-4" />
                        قبلی
                      </button>
                      
                      <button
                        onClick={() => {
                          if (isLastLesson) {
                            handlePlayLevel('easy', 1);
                          } else {
                            handleNextTutorial();
                          }
                        }}
                        disabled={!canProceedTutorial && !isLastLesson}
                        className={`flex items-center gap-1 px-4 py-1.5 rounded-lg font-medium text-xs sm:text-sm transition-all shadow-sm
                          ${canProceedTutorial || isLastLesson 
                            ? 'bg-primary-600 hover:bg-primary-700 text-white hover:shadow-md' 
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'}`}
                      >
                        {isLastLesson ? 'شروع بازی' : 'بعدی'}
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                )}

                {mode === 'play' && (
                  <motion.div
                    key={`play-${playDifficulty}-${playLevel}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                    className="w-full flex flex-col items-center"
                  >
                    <div className="w-full max-w-[360px] flex flex-col items-center justify-center mb-1 print:hidden relative z-20">
                        
                        {isPaused && (
                            <span className="text-[10px] font-bold text-primary-500 dark:text-primary-400 animate-pulse">
                                بازی متوقف شد
                            </span>
                        )}

                    </div>
                  </motion.div>
                )}

                {isGameOver && (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="w-full max-w-[340px] sm:max-w-[400px] bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-red-100 dark:border-red-900/30 overflow-hidden mb-4"
                      >
                        <div className="bg-red-500 h-1.5 w-full" />
                        <div className="p-6 flex flex-col items-center text-center gap-4">
                            <div className="w-12 h-12 rounded-full bg-red-50 dark:bg-red-900/20 flex items-center justify-center text-red-500 mb-1">
                                <Heart className="w-6 h-6 fill-current" />
                            </div>
                            <div>
                                <h3 className="text-lg font-black text-slate-900 dark:text-white mb-1">بازی تمام شد</h3>
                                <p className="text-slate-500 dark:text-slate-400 text-sm">متاسفانه ۳ اشتباه داشتید.</p>
                            </div>
                            <button 
                              onClick={handleRestartPlay}
                              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl font-bold hover:opacity-90 transition-opacity"
                            >
                              <RotateCcw className="w-4 h-4" />
                              <span>تلاش مجدد</span>
                            </button>
                        </div>
                      </motion.div>
                    )}

                    {isLessonComplete && mode === 'play' && (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="w-full max-w-[340px] sm:max-w-[400px] p-3 sm:p-5 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl sm:rounded-2xl flex flex-col items-center text-center gap-3 sm:gap-4 text-green-800 dark:text-green-300 mb-2 sm:mb-4"
                      >
                        <div className="flex items-center gap-2 sm:gap-3">
                          <Trophy className="w-6 h-6 sm:w-8 sm:h-8 text-green-500" />
                          <div className="font-bold text-sm sm:text-lg">عالی بود! مرحله رو با موفقیت به پایان رسوندی.</div>
                        </div>
                        {playLevel < 10 && (
                          <button 
                            onClick={() => handlePlayLevel(playDifficulty, playLevel + 1)}
                            className="flex items-center gap-1.5 sm:gap-2 px-4 sm:px-6 py-2 sm:py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg sm:rounded-xl font-medium text-sm sm:text-base transition-colors"
                          >
                            مرحله بعدی
                            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                          </button>
                        )}
                      </motion.div>
                    )}

                {mode === 'builder' && (
                  <motion.div
                    key="builder"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                    className="w-full"
                  >
                    <div className="mb-6">
                      <div className="text-primary-600 dark:text-primary-400 font-bold text-xs mb-2 uppercase tracking-wider flex items-center justify-center gap-1.5">
                        <Settings2 className="w-4 h-4" /> سودوکو ساز
                      </div>
                      <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4 leading-tight">
                        ساخت جدول دلخواه
                      </h2>
                      <div className="prose prose-slate dark:prose-invert text-slate-600 dark:text-slate-400 leading-relaxed text-sm mx-auto">
                        می‌توانید اعداد خود را در جدول وارد کنید، از طریق دکمه‌های زیر یک سودوکو جدید بسازید، یا تصویر یک سودوکو را آپلود کنید.
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-2 pt-6 border-t border-slate-200 dark:border-slate-700 mb-4 max-w-[400px] mx-auto">
                      <button
                        onClick={() => {
                          localStorage.removeItem('sudoku-board-builder');
                          setBuilderGrid(generateSudoku('easy').initial);
                        }}
                        className="flex flex-col items-center justify-center gap-1 p-2 bg-slate-50 dark:bg-slate-800 hover:bg-primary-50 dark:hover:bg-primary-900/30 text-slate-700 dark:text-slate-200 hover:text-primary-600 dark:hover:text-primary-400 rounded-xl font-bold transition-colors border border-slate-200 dark:border-slate-700 hover:border-primary-300 shadow-sm"
                      >
                        <span className="text-xs">ساخت آسان</span>
                      </button>
                      <button
                        onClick={() => {
                          localStorage.removeItem('sudoku-board-builder');
                          setBuilderGrid(generateSudoku('medium').initial);
                        }}
                        className="flex flex-col items-center justify-center gap-1 p-2 bg-slate-50 dark:bg-slate-800 hover:bg-primary-50 dark:hover:bg-primary-900/30 text-slate-700 dark:text-slate-200 hover:text-primary-600 dark:hover:text-primary-400 rounded-xl font-bold transition-colors border border-slate-200 dark:border-slate-700 hover:border-primary-300 shadow-sm"
                      >
                        <span className="text-xs">ساخت متوسط</span>
                      </button>
                      <button
                        onClick={() => {
                          localStorage.removeItem('sudoku-board-builder');
                          setBuilderGrid(generateSudoku('hard').initial);
                        }}
                        className="flex flex-col items-center justify-center gap-1 p-2 bg-slate-50 dark:bg-slate-800 hover:bg-primary-50 dark:hover:bg-primary-900/30 text-slate-700 dark:text-slate-200 hover:text-primary-600 dark:hover:text-primary-400 rounded-xl font-bold transition-colors border border-slate-200 dark:border-slate-700 hover:border-primary-300 shadow-sm"
                      >
                        <span className="text-xs">ساخت سخت</span>
                      </button>
                    </div>

                    <div className="mb-4 max-w-[400px] mx-auto">
                      <ImageUploader onGridExtracted={(grid) => {
                        localStorage.removeItem('sudoku-board-builder');
                        setBuilderGrid(grid);
                      }} />
                    </div>

                    <div className="grid grid-cols-2 gap-2 max-w-[400px] mx-auto">
                      <button
                        onClick={() => {
                          const key = 'custom-1';
                          setPlayBoards(prev => ({...prev, [key]: { initial: builderGrid, solution: undefined as any }}));
                          setMode('play');
                          setPlayDifficulty('custom');
                          setPlayLevel(1);
                          setMistakes(0);
                          setTimer(0);
                          setHintsRemaining(3);
                          setIsPlaying(true);
                          setIsGameOver(false);
                          setIsLessonComplete(false);
                          setIsPaused(false);
                        }}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-bold transition-colors shadow-sm"
                      >
                        <Play className="w-4 h-4" />
                        بازی با این جدول
                      </button>
                      <button
                        onClick={() => {
                          localStorage.removeItem('sudoku-board-builder');
                          setBuilderGrid(Array(9).fill(null).map(() => Array(9).fill(0)));
                        }}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-slate-50 dark:bg-slate-800 hover:bg-red-50 dark:hover:bg-red-900/30 text-slate-700 dark:text-slate-200 hover:text-red-600 dark:hover:text-red-400 rounded-xl font-bold transition-colors border border-slate-200 dark:border-slate-700 hover:border-red-300 shadow-sm"
                      >
                        <Eraser className="w-4 h-4" />
                        پاک کردن کل جدول
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Board */}
            <div className="w-full flex justify-center print:mt-10">
              <AnimatePresence mode="wait">
                {mode === 'tutorial' ? (
                  <motion.div
                    key={`board-tut-${lesson.id}`}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.4 }}
                    className="w-full"
                  >
                    <SudokuBoard
                      initialGrid={lesson.board}
                      highlights={lesson.highlights}
                      interactive={lesson.interactive}
                      allowNotes={lesson.allowNotes}
                      isToolsTutorial={lesson.isToolsTutorial}
                      onComplete={handleBoardComplete}
                      onMistake={handleMistake}
                      saveId={`tutorial-${lesson.id}`}
                      showNumpad={showNumpad}
                      showTools={showTools}
                    />
                  </motion.div>
                ) : mode === 'play' && currentPlayBoard ? (
                  <motion.div
                    key={`board-play-${playDifficulty}-${playLevel}-${mistakes >= 3 ? 'over' : 'play'}`}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.4 }}
                    className="w-full"
                  >
                    <SudokuBoard
                      initialGrid={currentPlayBoard.initial}
                      solution={currentPlayBoard.solution}
                      allowNotes={true}
                      onComplete={handleBoardComplete}
                      onMistake={handleMistake}
                      disabled={isGameOver || isLessonComplete}
                      saveId={`play-${playDifficulty}-${playLevel}`}
                      hintsRemaining={hintsRemaining}
                      onHintUse={() => setHintsRemaining(h => Math.max(0, h - 1))}
                      isPaused={isPaused}
                      onResume={() => {
                        setIsPaused(false);
                        setIsPlaying(true);
                      }}
                      mistakes={mistakes}
                      usePersianNumbers={usePersianNumbers}
                      showMistakes={showMistakes}
                      showHints={showHints}
                      showNumpad={showNumpad}
                      showTools={showTools}
                      showEraser={showEraser}
                      showNotes={showNotes}
                      showMultiSelect={showMultiSelect}
                      showReset={showReset}
                      timer={timer}
                      onPauseToggle={() => {
                        setIsPaused(!isPaused);
                        if (isPaused) setIsPlaying(true);
                      }}
                    />
                  </motion.div>
                ) : mode === 'builder' ? (
                  <motion.div
                    key={`board-builder`}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.4 }}
                    className="w-full"
                  >
                    <SudokuBoard
                      initialGrid={builderGrid}
                      allowNotes={true}
                      saveId="builder"
                      showNumpad={showNumpad}
                      showTools={showTools}
                    />
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>

          </div>

          {/* Footer */}
          <footer className="mt-2 sm:mt-6 text-center text-slate-400 dark:text-slate-500 font-medium flex flex-col items-center gap-1 sm:gap-2 print:mt-12 print:text-black">
            <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-sm">
               <span>توسعه با عشق، میلاد فتحی</span>
               <Heart className="w-3 h-3 sm:w-4 sm:h-4 text-red-500 fill-red-500 print:hidden" />
            </div>
          </footer>
        </div>
      </motion.main>

      {/* Shortcuts Modal */}
      <AnimatePresence>
        {isShortcutsModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsShortcutsModalOpen(false)}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              onClick={e => e.stopPropagation()}
              className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-100 dark:border-slate-800 flex flex-col max-h-[85vh]"
            >
              <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400">
                    <Keyboard className="w-5 h-5" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">کلیدهای میانبر</h2>
                </div>
                <button 
                  onClick={() => setIsShortcutsModalOpen(false)}
                  className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 overflow-y-auto hide-scrollbar">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { keys: ['1', '-', '9'], label: 'وارد کردن عدد' },
                    { keys: ['Backspace'], label: 'پاک کردن' },
                    { keys: ['N'], label: 'تغییر حالت یادداشت' },
                    { keys: ['M'], label: 'انتخاب چندگانه' },
                    { keys: ['H'], label: 'راهنمایی (Hint)' },
                    { keys: ['P'], label: 'توقف / ادامه بازی' },
                    { keys: ['R'], label: 'بازنشانی بازی' },
                    { keys: ['Ctrl', 'Z'], label: 'بازگشت (Undo)' },
                    { keys: ['Ctrl', 'Y'], label: 'تکرار (Redo)' },
                    { keys: ['↑', '↓', '→', '←'], label: 'حرکت بین خانه‌ها' },
                  ].map((item, i) => (
                    <div key={i} className="flex flex-col gap-1.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50">
                      <div className="flex items-center gap-1.5 flex-wrap" dir="ltr">
                        {item.keys.map((k, j) => (
                          <kbd key={j} className="px-2 py-1 bg-white dark:bg-slate-700 rounded-md text-xs font-mono font-bold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-600 shadow-sm">
                            {k}
                          </kbd>
                        ))}
                      </div>
                      <span className="text-sm font-medium text-slate-600 dark:text-slate-300">{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 text-center shrink-0">
                <button
                  onClick={() => setIsShortcutsModalOpen(false)}
                  className="px-8 py-2.5 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 transition-colors shadow-sm"
                >
                  متوجه شدم
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Animated Tutorial Modal */}
      <AnimatePresence>
        {isAnimatedTutorialOpen && (
          <AnimatedTutorial 
            onClose={() => setIsAnimatedTutorialOpen(false)}
            onComplete={() => {
                setIsAnimatedTutorialOpen(false);
                setMode('play');
                setOpenAccordion('play');
                if (!isDesktop) setIsMobileMenuOpen(true);
            }}
          />
        )}
      </AnimatePresence>

      {/* Confirmation Dialog */}
      <AnimatePresence>
        {confirmDialog?.isOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[80] bg-slate-900/40 backdrop-blur-sm"
              onClick={() => setConfirmDialog(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-sm bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 flex flex-col z-[90] overflow-hidden p-5"
            >
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{confirmDialog.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 leading-relaxed">{confirmDialog.message}</p>
              <div className="flex items-center gap-3 w-full">
                <button 
                  onClick={() => setConfirmDialog(null)}
                  className="flex-1 py-2.5 rounded-xl font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                >
                  انصراف
                </button>
                <button 
                  onClick={() => {
                    confirmDialog.onConfirm();
                    setConfirmDialog(null);
                  }}
                  className="flex-1 py-2.5 rounded-xl font-medium text-white bg-red-600 hover:bg-red-700 transition-colors"
                >
                  {confirmDialog.actionLabel}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
}
