import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, SkipForward, SkipBack, RotateCcw, X, ChevronRight, ChevronLeft } from 'lucide-react';
import { SudokuBoard } from './SudokuBoard';
import { tutorialSteps } from '../data/animatedTutorial';

interface AnimatedTutorialProps {
  onClose: () => void;
  onComplete: () => void;
}

export const AnimatedTutorial: React.FC<AnimatedTutorialProps> = ({ onClose, onComplete }) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  
  const currentStep = tutorialSteps[currentStepIndex];
  const isLastStep = currentStepIndex === tutorialSteps.length - 1;
  const stepDuration = currentStep.delay;

  useEffect(() => {
    let animationFrameId: number;
    let startTime: number;
    let pausedTime = 0;

    if (isPlaying) {
      startTime = Date.now() - (progress / 100) * stepDuration;

      const animate = () => {
        const now = Date.now();
        const elapsed = now - startTime;
        const newProgress = Math.min((elapsed / stepDuration) * 100, 100);
        
        setProgress(newProgress);

        if (elapsed < stepDuration) {
          animationFrameId = requestAnimationFrame(animate);
        } else {
          if (!isLastStep) {
            setCurrentStepIndex(prev => prev + 1);
            setProgress(0);
            startTime = Date.now(); // Reset start time for next step
            animationFrameId = requestAnimationFrame(animate);
          } else {
            setIsPlaying(false);
            onComplete();
          }
        }
      };

      animationFrameId = requestAnimationFrame(animate);
    }

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [isPlaying, currentStepIndex, isLastStep, stepDuration]);

  // Reset progress when manually changing steps
  const handleStepChange = (newIndex: number) => {
    setCurrentStepIndex(newIndex);
    setProgress(0);
    setIsPlaying(true);
  };

  const handleNext = () => {
    if (!isLastStep) handleStepChange(currentStepIndex + 1);
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) handleStepChange(currentStepIndex - 1);
  };

  const handleRestart = () => {
    handleStepChange(0);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-slate-900/95 backdrop-blur-sm flex items-center justify-center p-2 md:p-4"
    >
      <div className="w-full max-w-6xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row h-[95vh] md:h-[90vh] border border-slate-200 dark:border-slate-800">
        
        {/* Left Side: Board */}
        <div className="flex-1 p-4 md:p-8 flex items-center justify-center bg-slate-50 dark:bg-slate-950 relative overflow-y-auto">
          <div className="w-full max-w-[450px] relative shadow-2xl rounded-xl bg-white dark:bg-slate-900 p-2">
             <SudokuBoard 
               key={currentStepIndex}
               initialGrid={currentStep.grid}
               highlights={currentStep.highlights}
               disabled={true} 
               showTools={currentStep.showTools}
               showNumpad={currentStep.showTools}
               highlightTool={currentStep.highlightTool}
               tutorialNotes={currentStep.notes}
               showMistakes={false}
               showHints={false}
               timer={0}
               showTopBar={false}
             />
          </div>
        </div>

        {/* Right Side: Controls & Text */}
        <div className="w-full md:w-[400px] lg:w-[450px] p-6 md:p-8 flex flex-col border-l border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 relative">
          
          {/* Header */}
          <div className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-3 bg-red-50 dark:bg-red-900/20 px-3 py-1.5 rounded-full">
                <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                <span className="text-xs font-bold text-red-600 dark:text-red-400 uppercase tracking-wider">راهنمای زنده</span>
            </div>
            <button 
                onClick={onClose}
                className="p-2 -mr-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
            >
                <X className="w-6 h-6" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 flex flex-col justify-center relative">
            <AnimatePresence mode="wait">
                <motion.div
                    key={currentStep.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-6"
                >
                    <h2 className="text-2xl md:text-3xl font-black text-slate-800 dark:text-slate-100 leading-tight">
                        {currentStep.text}
                    </h2>
                </motion.div>
            </AnimatePresence>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mb-8 mt-8">
            <motion.div 
                className="h-full bg-primary-500 rounded-full"
                style={{ width: `${progress}%` }}
                transition={{ ease: "linear", duration: 0 }} // Instant update from state
            />
          </div>

          {/* Controls */}
          <div className="flex items-center justify-between gap-4">
            <button 
                onClick={handleRestart}
                className="p-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-2xl transition-colors"
                title="شروع مجدد"
            >
                <RotateCcw className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
                <button 
                    onClick={handlePrev}
                    disabled={currentStepIndex === 0}
                    className="p-4 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-2xl transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
                >
                    <SkipBack className="w-6 h-6 fill-current" />
                </button>
                
                <button 
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="p-5 bg-primary-600 hover:bg-primary-700 text-white rounded-2xl shadow-lg shadow-primary-500/30 transition-all hover:scale-105 active:scale-95"
                >
                    {isPlaying ? <Pause className="w-7 h-7 fill-current" /> : <Play className="w-7 h-7 fill-current ml-1" />}
                </button>

                <button 
                    onClick={handleNext}
                    disabled={isLastStep}
                    className="p-4 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-2xl transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
                >
                    <SkipForward className="w-6 h-6 fill-current" />
                </button>
            </div>

            <div className="text-sm font-mono font-bold text-slate-400 w-12 text-left">
                {currentStepIndex + 1}/{tutorialSteps.length}
            </div>
          </div>

        </div>
      </div>
    </motion.div>
  );
};
