import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Eraser, Pen, MousePointerClick, AlertCircle, Lightbulb, RotateCcw, Play, MoreHorizontal, Pause } from 'lucide-react';
import { Tooltip } from './Tooltip';
import { CellHighlight, InteractiveCell } from '../data/lessons';
import { toFa } from '../utils/persian';

interface SudokuBoardProps {
  initialGrid: number[][];
  solution?: number[][];
  highlights?: CellHighlight[];
  interactive?: InteractiveCell[];
  allowNotes?: boolean;
  isToolsTutorial?: boolean;
  onComplete?: () => void;
  onMistake?: () => void;
  disabled?: boolean;
  saveId?: string;
  hintsRemaining?: number;
  onHintUse?: () => void;
  isPaused?: boolean;
  onResume?: () => void;
  mistakes?: number;
  usePersianNumbers?: boolean;
  showMistakes?: boolean;
  showHints?: boolean;
  showNumpad?: boolean;
  showTools?: boolean;
  timer?: number;
  onPauseToggle?: () => void;
  showEraser?: boolean;
  showNotes?: boolean;
  showMultiSelect?: boolean;
  showReset?: boolean;
  showTopBar?: boolean;
  highlightTool?: 'numpad' | 'notes' | 'eraser' | 'hint';
  tutorialNotes?: {r: number, c: number, vals: number[]}[];
}

type NotesGrid = Set<number>[][];

const formatTime = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

const isValidMove = (currentGrid: number[][], r: number, c: number, num: number) => {
  for (let i = 0; i < 9; i++) {
    if (i !== c && currentGrid[r][i] === num) return false;
    if (i !== r && currentGrid[i][c] === num) return false;
  }
  const br = Math.floor(r / 3) * 3;
  const bc = Math.floor(c / 3) * 3;
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if ((br + i !== r || bc + j !== c) && currentGrid[br + i][bc + j] === num) return false;
    }
  }
  return true;
};

export const SudokuBoard: React.FC<SudokuBoardProps> = ({
  initialGrid,
  solution,
  highlights = [],
  interactive = [],
  allowNotes = true,
  isToolsTutorial = false,
  onComplete,
  onMistake,
  disabled = false,
  saveId,
  hintsRemaining,
  onHintUse,
  isPaused = false,
  onResume,
  mistakes = 0,
  usePersianNumbers = true,
  showMistakes = true,
  showHints = true,
  showNumpad = true,
  showTools = true,
  timer = 0,
  onPauseToggle,
  showEraser = true,
  showNotes = true,
  showMultiSelect = true,
  showReset = true,
  showTopBar = true,
  highlightTool,
  tutorialNotes
}) => {
  const [grid, setGrid] = useState<number[][]>(initialGrid);
  const [notes, setNotes] = useState<NotesGrid>(
    Array(9).fill(null).map(() => Array(9).fill(null).map(() => new Set<number>()))
  );
  const [selectedCells, setSelectedCells] = useState<Set<string>>(new Set());
  const [completedCells, setCompletedCells] = useState<Set<string>>(new Set());
  const [wrongCells, setWrongCells] = useState<Set<string>>(new Set());
  const [showErrorGuide, setShowErrorGuide] = useState(false);
  const [notesMode, setNotesMode] = useState(false);
  const [multiSelectMode, setMultiSelectMode] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // History for Undo/Redo
  const [history, setHistory] = useState<{grid: number[][], notes: NotesGrid, completedCells: Set<string>, wrongCells: Set<string>}[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const saveToHistory = useCallback((newGrid: number[][], newNotes: NotesGrid, newCompleted: Set<string>, newWrong: Set<string>) => {
    const currentState = {
      grid: newGrid.map(row => [...row]),
      notes: newNotes.map(row => row.map(cell => new Set(cell))),
      completedCells: new Set(newCompleted),
      wrongCells: new Set(newWrong)
    };
    
    setHistory(prev => {
      const newHistory = prev.slice(0, historyIndex + 1);
      newHistory.push(currentState);
      return newHistory;
    });
    setHistoryIndex(prev => prev + 1);
  }, [historyIndex]);

  const handleUndo = useCallback(() => {
    if (disabled || isPaused || historyIndex <= 0) return;
    
    const previousState = history[historyIndex - 1];
    setGrid(previousState.grid.map(row => [...row]));
    setNotes(previousState.notes.map(row => row.map(cell => new Set(cell))));
    setCompletedCells(new Set(previousState.completedCells));
    setWrongCells(new Set(previousState.wrongCells));
    setHistoryIndex(prev => prev - 1);
  }, [disabled, isPaused, history, historyIndex]);

  const handleRedo = useCallback(() => {
    if (disabled || isPaused || historyIndex >= history.length - 1) return;
    
    const nextState = history[historyIndex + 1];
    setGrid(nextState.grid.map(row => [...row]));
    setNotes(nextState.notes.map(row => row.map(cell => new Set(cell))));
    setCompletedCells(new Set(nextState.completedCells));
    setWrongCells(new Set(nextState.wrongCells));
    setHistoryIndex(prev => prev + 1);
  }, [disabled, isPaused, history, historyIndex]);

  // Load state
  useEffect(() => {
    if (saveId) {
      const saved = localStorage.getItem(`sudoku-board-${saveId}`);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setGrid(parsed.grid);
          setCompletedCells(new Set(parsed.completedCells));
          setWrongCells(new Set(parsed.wrongCells));
          const parsedNotes = parsed.notes.map((row: any[]) => 
            row.map((cell: any[]) => new Set(cell))
          );
          setNotes(parsedNotes);
          
          // Initialize history with loaded state
          setHistory([{
            grid: parsed.grid.map((row: number[]) => [...row]),
            notes: parsedNotes.map((row: Set<number>[]) => row.map(cell => new Set(cell))),
            completedCells: new Set(parsed.completedCells),
            wrongCells: new Set(parsed.wrongCells)
          }]);
          setHistoryIndex(0);
        } catch (e) {
          console.error("Failed to load board state", e);
          resetToInitial();
        }
      } else {
        resetToInitial();
      }
    } else {
      resetToInitial();
    }
    setIsLoaded(true);
  }, [initialGrid, saveId]);

  const resetToInitial = useCallback(() => {
    setGrid(initialGrid);
    const initialNotes = Array(9).fill(null).map(() => Array(9).fill(null).map(() => new Set<number>()));
    setNotes(initialNotes);
    setCompletedCells(new Set());
    setWrongCells(new Set());
    setSelectedCells(new Set());
    setShowErrorGuide(false);
    setNotesMode(false);
    setMultiSelectMode(false);
    setIsDragging(false);
    
    setHistory([{
      grid: initialGrid.map(row => [...row]),
      notes: initialNotes.map(row => row.map(cell => new Set(cell))),
      completedCells: new Set(),
      wrongCells: new Set()
    }]);
    setHistoryIndex(0);
  }, [initialGrid]);

  // Save state
  useEffect(() => {
    if (isLoaded && saveId) {
      const stateToSave = {
        grid,
        completedCells: Array.from(completedCells),
        wrongCells: Array.from(wrongCells),
        notes: notes.map(row => row.map(cell => Array.from(cell)))
      };
      localStorage.setItem(`sudoku-board-${saveId}`, JSON.stringify(stateToSave));
    }
  }, [grid, completedCells, wrongCells, notes, saveId, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    if (solution) {
       let isFullAndCorrect = true;
       for(let r=0; r<9; r++) {
           for(let c=0; c<9; c++) {
               if (grid[r][c] === 0 || grid[r][c] !== solution[r][c]) {
                   isFullAndCorrect = false;
                   break;
               }
           }
       }
       if (isFullAndCorrect && onComplete) {
           setTimeout(onComplete, 500);
       }
    } else if (interactive.length > 0 && completedCells.size === interactive.length) {
      if (onComplete) {
        setTimeout(onComplete, 500);
      }
    }
  }, [grid, completedCells, interactive, solution, onComplete, isLoaded]);

  const handlePointerDown = (r: number, c: number, e: React.PointerEvent) => {
    if (disabled || isPaused) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    setIsDragging(true);
    const id = `${r}-${c}`;
    
    if (e.ctrlKey || e.metaKey || multiSelectMode) {
      setSelectedCells(prev => {
        const newSet = new Set(prev);
        if (newSet.has(id)) newSet.delete(id);
        else newSet.add(id);
        return newSet;
      });
    } else {
      setSelectedCells(new Set([id]));
    }
    setShowErrorGuide(false);
  };

  const handlePointerEnter = (r: number, c: number) => {
    if (!isDragging || disabled || isPaused) return;
    const id = `${r}-${c}`;
    setSelectedCells(prev => new Set(prev).add(id));
  };

  useEffect(() => {
    const handlePointerUp = () => setIsDragging(false);
    window.addEventListener('pointerup', handlePointerUp);
    return () => window.removeEventListener('pointerup', handlePointerUp);
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isDragging || disabled || isPaused) return;
    const touch = e.touches[0];
    const element = document.elementFromPoint(touch.clientX, touch.clientY);
    if (element) {
      const id = element.getAttribute('data-cell-id');
      if (id) {
        setSelectedCells(prev => new Set(prev).add(id));
      }
    }
  }, [isDragging, disabled, isPaused]);

  const handleInput = useCallback((num: number) => {
    if (selectedCells.size === 0 || disabled || isPaused) return;
    
    let madeMistake = false;
    let changed = false;
    const newGrid = [...grid.map(row => [...row])];
    const newNotes = notes.map(row => row.map(cell => new Set(cell)));
    const newCompleted = new Set(completedCells);
    const newWrong = new Set(wrongCells);

    selectedCells.forEach(id => {
      const [r, c] = id.split('-').map(Number);
      if (initialGrid[r][c] !== 0) return;
      if (completedCells.has(id)) return; // locked correct cells

      if (notesMode) {
        if (grid[r][c] !== 0) return; // Don't add notes if cell has a definite number
        if (newNotes[r][c].has(num)) {
          newNotes[r][c].delete(num);
          changed = true;
        } else {
          if (isValidMove(grid, r, c, num)) {
            newNotes[r][c].add(num);
            changed = true;
          }
        }
        
        if (isToolsTutorial) {
           const interactiveCell = interactive.find(ic => ic.r === r && ic.c === c);
           if (interactiveCell && num === interactiveCell.expected) {
               if (newNotes[r][c].has(num)) {
                   newCompleted.add(id);
               } else {
                   newCompleted.delete(id);
               }
           }
        }
      } else {
        if (isToolsTutorial) {
            return; // Force user to use notes mode in tools tutorial
        }
        
        const removeNotesForCell = (row: number, col: number, n: number) => {
          for(let i=0; i<9; i++) {
            newNotes[row][i].delete(n);
            newNotes[i][col].delete(n);
          }
          const br = Math.floor(row/3)*3;
          const bc = Math.floor(col/3)*3;
          for(let i=0; i<3; i++) {
            for(let j=0; j<3; j++) {
              newNotes[br+i][bc+j].delete(n);
            }
          }
        };

        if (solution) {
           newGrid[r][c] = num;
           newNotes[r][c].clear();
           changed = true;
           if (num === solution[r][c]) {
              newCompleted.add(id);
              newWrong.delete(id);
              removeNotesForCell(r, c, num);
           } else {
              newWrong.add(id);
              madeMistake = true;
           }
        } else {
           const interactiveCell = interactive.find(ic => ic.r === r && ic.c === c);
           if (interactiveCell) {
              newGrid[r][c] = num;
              newNotes[r][c].clear();
              changed = true;
              if (num === interactiveCell.expected) {
                  newCompleted.add(id);
                  newWrong.delete(id);
                  removeNotesForCell(r, c, num);
              } else {
                  newWrong.add(id);
                  madeMistake = true;
              }
           } else if (interactive.length === 0) {
              // Builder mode or free play without solution
              newGrid[r][c] = num;
              newNotes[r][c].clear();
              changed = true;
              if (isValidMove(grid, r, c, num)) {
                newWrong.delete(id);
                removeNotesForCell(r, c, num);
              } else {
                newWrong.add(id);
                madeMistake = true;
              }
           }
        }
      }
    });

    if (changed) {
      setGrid(newGrid);
      setNotes(newNotes);
      setCompletedCells(newCompleted);
      setWrongCells(newWrong);
      saveToHistory(newGrid, newNotes, newCompleted, newWrong);
    }

    if (madeMistake) {
      if (onMistake) onMistake();
      setShowErrorGuide(true);
      setTimeout(() => setShowErrorGuide(false), 3000);
    }
  }, [selectedCells, initialGrid, interactive, completedCells, notesMode, grid, notes, wrongCells, solution, disabled, isPaused, onMistake, saveToHistory]);

  const handleErase = useCallback(() => {
    if (selectedCells.size === 0 || disabled || isPaused) return;
    
    let changed = false;
    const newGrid = [...grid.map(row => [...row])];
    const newNotes = notes.map(row => row.map(cell => new Set(cell)));
    const newWrong = new Set(wrongCells);

    selectedCells.forEach(id => {
      const [r, c] = id.split('-').map(Number);
      if (initialGrid[r][c] !== 0) return;
      if (completedCells.has(id)) return; // locked

      if (newGrid[r][c] !== 0 || newNotes[r][c].size > 0) {
        newGrid[r][c] = 0;
        newNotes[r][c].clear();
        newWrong.delete(id);
        changed = true;
      }
    });

    if (changed) {
      setGrid(newGrid);
      setNotes(newNotes);
      setWrongCells(newWrong);
      saveToHistory(newGrid, newNotes, completedCells, newWrong);
    }
  }, [selectedCells, initialGrid, completedCells, grid, notes, wrongCells, disabled, isPaused, saveToHistory]);

  const handleHint = useCallback(() => {
    if (disabled || isPaused || !solution || hintsRemaining === 0) return;
    
    const emptyCells: {r: number, c: number}[] = [];
    const wrongCellsList: {r: number, c: number}[] = [];
    
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (grid[r][c] === 0) {
          emptyCells.push({r, c});
        } else if (grid[r][c] !== solution[r][c]) {
          wrongCellsList.push({r, c});
        }
      }
    }
    
    let target: {r: number, c: number} | null = null;
    if (wrongCellsList.length > 0) {
      target = wrongCellsList[Math.floor(Math.random() * wrongCellsList.length)];
    } else if (emptyCells.length > 0) {
      target = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    }
    
    if (target) {
      const {r, c} = target;
      const num = solution[r][c];
      
      const newGrid = [...grid.map(row => [...row])];
      newGrid[r][c] = num;
      setGrid(newGrid);
      
      const id = `${r}-${c}`;
      const newCompleted = new Set(completedCells).add(id);
      setCompletedCells(newCompleted);
      
      const newWrong = new Set(wrongCells);
      newWrong.delete(id);
      setWrongCells(newWrong);
      
      const newNotes = notes.map(row => row.map(cell => new Set(cell)));
      for(let i=0; i<9; i++) {
        newNotes[r][i].delete(num);
        newNotes[i][c].delete(num);
      }
      const br = Math.floor(r/3)*3;
      const bc = Math.floor(c/3)*3;
      for(let i=0; i<3; i++) {
        for(let j=0; j<3; j++) {
          newNotes[br+i][bc+j].delete(num);
        }
      }
      setNotes(newNotes);
      saveToHistory(newGrid, newNotes, newCompleted, newWrong);
      if (onHintUse) onHintUse();
    }
  }, [grid, solution, disabled, isPaused, notes, hintsRemaining, onHintUse, completedCells, wrongCells, saveToHistory]);

  const handleReset = useCallback(() => {
    if (disabled || isPaused) return;
    if (window.confirm('آیا مطمئن هستید که می‌خواهید جدول را بازنشانی کنید؟')) {
      resetToInitial();
    }
  }, [disabled, isPaused, resetToInitial]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (disabled || isPaused) return;
      if (e.key >= '1' && e.key <= '9') {
        handleInput(parseInt(e.key));
      } else if (e.key === 'Backspace' || e.key === 'Delete') {
        handleErase();
      } else if (e.key === 'n' || e.key === 'N' || e.key === 'Alt') {
        if (e.key === 'Alt') e.preventDefault();
        setNotesMode(prev => !prev);
      } else if (e.key === 'm' || e.key === 'M') {
        setMultiSelectMode(prev => !prev);
      } else if (e.key === 'h' || e.key === 'H') {
        handleHint();
      } else if (e.key === 'p' || e.key === 'P') {
        if (onResume) onResume();
      } else if (e.key === 'r' || e.key === 'R') {
        handleReset();
      } else if (e.key === 'z' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        handleUndo();
      } else if (e.key === 'y' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        handleRedo();
      } else if (e.key.startsWith('Arrow')) {
        if (selectedCells.size === 0) {
          setSelectedCells(new Set(['4-4']));
          return;
        }
        const firstSelected = Array.from(selectedCells)[0] as string;
        const [r, c] = firstSelected.split('-').map(Number);
        let nr = r, nc = c;
        if (e.key === 'ArrowUp') nr = Math.max(0, r - 1);
        else if (e.key === 'ArrowDown') nr = Math.min(8, r + 1);
        else if (e.key === 'ArrowLeft') nc = Math.max(0, c - 1);
        else if (e.key === 'ArrowRight') nc = Math.min(8, c + 1);
        
        if (e.ctrlKey || e.metaKey || multiSelectMode) {
          setSelectedCells(prev => new Set(prev).add(`${nr}-${nc}`));
        } else {
          setSelectedCells(new Set([`${nr}-${nc}`]));
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleInput, handleErase, disabled, isPaused, selectedCells, multiSelectMode]);

  let selectedNumber: number | null = null;
  if (selectedCells.size === 1) {
    const firstSelected = Array.from(selectedCells)[0] as string;
    const [r, c] = firstSelected.split('-').map(Number);
    if (grid[r][c] !== 0) selectedNumber = grid[r][c];
  }

  const pulseClass = isToolsTutorial ? 'animate-pulse ring-4 ring-primary-400' : '';

  if (!isLoaded) return null;

  return (
    <div className="flex flex-col items-center gap-3 sm:gap-4 w-full max-w-[380px] sm:max-w-[450px] mx-auto relative" dir="ltr">
      
      <AnimatePresence>
        {showErrorGuide && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute -top-14 left-1/2 -translate-x-1/2 bg-red-600 text-white px-4 py-2 rounded-xl shadow-lg text-sm font-bold whitespace-nowrap z-50 flex items-center gap-2"
          >
            <AlertCircle className="w-5 h-5" />
            عدد وارد شده اشتباه است!
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Bar: Undo - Mistakes - Timer - Redo */}
      {showTopBar && (
      <div className="flex items-center justify-center gap-3 w-full mb-2">
        
        {/* Undo */}
        <Tooltip content="بازگشت (Undo)" side="bottom">
          <button
            onClick={handleUndo}
            disabled={historyIndex <= 0 || disabled || isPaused}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${historyIndex <= 0 || disabled || isPaused ? 'bg-slate-100 dark:bg-slate-800 text-slate-300 dark:text-slate-600 cursor-not-allowed' : 'bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 shadow-sm hover:shadow-md hover:scale-110 active:scale-95'}`}
          >
            <RotateCcw className="w-5 h-5 scale-x-[-1]" />
          </button>
        </Tooltip>

        {/* Center Group: Mistakes & Timer */}
        <div className="flex items-center gap-2 px-2 py-1.5 bg-white dark:bg-slate-800 rounded-full shadow-sm border border-slate-100 dark:border-slate-700/50">
          
          {/* Mistakes Badge */}
          {showMistakes && (
            <Tooltip content="تعداد خطاها" side="bottom">
              <div className="relative w-8 h-8 flex items-center justify-center cursor-help">
                <div className={`absolute inset-0 rounded-full opacity-20 ${mistakes > 0 ? 'bg-red-500' : 'bg-slate-500'}`} />
                <AlertCircle className={`w-5 h-5 ${mistakes > 0 ? 'text-red-500 dark:text-red-400' : 'text-slate-500 dark:text-slate-400'}`} />
                <div className={`absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold leading-none shadow-sm font-['Vazirmatn'] ${mistakes > 0 ? 'bg-red-500 text-white' : 'bg-slate-200 dark:bg-slate-600 text-slate-600 dark:text-slate-300'}`}>
                  {usePersianNumbers ? toFa(mistakes) : mistakes}
                </div>
              </div>
            </Tooltip>
          )}

          {showMistakes && <div className="w-px h-5 bg-slate-200 dark:bg-slate-700" />}

          {/* Timer & Pause */}
          <div className="flex items-center gap-2 pl-1 pr-2">
            <Tooltip content="زمان سپری شده" side="bottom">
              <div className="text-base font-bold font-['Vazirmatn'] text-slate-700 dark:text-slate-200 tabular-nums leading-none pt-0.5 min-w-[3ch] text-center cursor-help" dir="ltr">
                 {usePersianNumbers ? toFa(formatTime(timer)) : formatTime(timer)}
              </div>
            </Tooltip>
            {onPauseToggle && (
              <Tooltip content={isPaused ? "ادامه بازی" : "توقف بازی"} side="bottom">
                <button
                  onClick={onPauseToggle}
                  disabled={disabled}
                  className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${isPaused ? 'bg-primary-100 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400 animate-pulse' : 'bg-slate-100 dark:bg-slate-700 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-600'}`}
                >
                  {isPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5 fill-current" />}
                </button>
              </Tooltip>
            )}
          </div>

        </div>

        {/* Redo */}
        <Tooltip content="تکرار (Redo)" side="bottom">
          <button
            onClick={handleRedo}
            disabled={historyIndex >= history.length - 1 || disabled || isPaused}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${historyIndex >= history.length - 1 || disabled || isPaused ? 'bg-slate-100 dark:bg-slate-800 text-slate-300 dark:text-slate-600 cursor-not-allowed' : 'bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 shadow-sm hover:shadow-md hover:scale-110 active:scale-95'}`}
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        </Tooltip>

      </div>
      )}

      {/* Board */}
      <div className={`relative w-full ${showTools ? '' : 'max-w-[400px] mx-auto'} aspect-square`}>
        <div 
          className={`w-full h-full flex flex-col bg-slate-900 dark:bg-slate-400 border-[3px] border-slate-900 dark:border-slate-400 gap-[2px] rounded-sm overflow-hidden shadow-xl touch-none transition-all duration-300 print:border-black print:bg-black print:shadow-none ${isPaused ? 'blur-md grayscale opacity-50' : ''}`}
          onTouchMove={handleTouchMove}
        >
          {[0, 1, 2].map(blockRow => (
            <div key={blockRow} className="flex-1 flex gap-[2px]">
              {[0, 1, 2].map(blockCol => (
                <div key={blockCol} className="flex-1 grid grid-cols-3 grid-rows-3 gap-px bg-slate-300 dark:bg-slate-600 print:bg-black">
                  {[0, 1, 2].map(cellRow => {
                    return [0, 1, 2].map(cellCol => {
                      const r = blockRow * 3 + cellRow;
                      const c = blockCol * 3 + cellCol;
                      const id = `${r}-${c}`;
                      const val = grid[r][c];
                      
                      const highlight = highlights.find(h => h.r === r && h.c === c);
                      const isInteractive = interactive.find(ic => ic.r === r && ic.c === c);
                      const isCompleted = completedCells.has(id);
                      const isSelected = selectedCells.has(id);
                      const isWrong = wrongCells.has(id);
                      const isSameNumber = selectedNumber !== null && val === selectedNumber && !isSelected;
                      
                      let isRelated = false;
                      if (selectedCells.size === 1 && !isSelected) {
                        const firstSelected = Array.from(selectedCells)[0] as string;
                        const [sr, sc] = firstSelected.split('-').map(Number);
                        isRelated = (sr === r || sc === c || (Math.floor(sr / 3) === Math.floor(r / 3) && Math.floor(sc / 3) === Math.floor(c / 3)));
                      }

                      let bgColor = 'bg-white dark:bg-slate-800';
                      let textColor = 'text-slate-800 dark:text-slate-100';

                      if (highlight) bgColor = highlight.color;
                      if (isRelated) bgColor = 'bg-primary-50 dark:bg-primary-900/30';
                      if (isSameNumber) bgColor = 'bg-primary-200 dark:bg-primary-800/60';
                      if (isSelected) bgColor = 'bg-primary-300 dark:bg-primary-600';
                      
                      if (isInteractive && !isCompleted && !isSelected && !isRelated) bgColor = 'bg-yellow-50 dark:bg-yellow-900/20 cursor-pointer hover:bg-yellow-100 dark:hover:bg-yellow-900/40 transition-colors';
                      
                      if (isWrong) {
                        bgColor = isSelected ? 'bg-red-300 dark:bg-red-800' : 'bg-red-100 dark:bg-red-900/40';
                        textColor = 'text-red-600 dark:text-red-400';
                      } else if (isCompleted) {
                        textColor = 'text-primary-600 dark:text-primary-400 font-normal';
                      } else if (initialGrid[r][c] !== 0) {
                        textColor = 'text-black dark:text-white font-bold';
                      } else {
                        textColor = 'text-primary-700 dark:text-primary-400 font-normal';
                      }

                      const cellNotes = tutorialNotes 
                        ? new Set(tutorialNotes.find(n => n.r === r && n.c === c)?.vals || []) 
                        : notes[r][c];

                      return (
                        <div
                          key={id}
                          data-cell-id={id}
                          onPointerDown={(e) => handlePointerDown(r, c, e)}
                          onPointerEnter={() => handlePointerEnter(r, c)}
                          className={`
                            relative flex items-center justify-center
                            ${bgColor} ${textColor} print:!bg-white print:!text-black
                            transition-colors duration-150 select-none cursor-pointer
                          `}
                          style={{ fontSize: 'clamp(1rem, 5vw, 2rem)' }}
                        >
                          {val !== 0 ? (
                            <span className="font-sans">{usePersianNumbers ? toFa(val) : val}</span>
                          ) : (
                            cellNotes.size > 0 && (
                              <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 p-0.5 pointer-events-none">
                                {[1,2,3,4,5,6,7,8,9].map(n => (
                                  <div key={n} className="flex items-center justify-center text-[0.4em] leading-none text-slate-500 dark:text-slate-400 font-sans">
                                    {cellNotes.has(n) ? (usePersianNumbers ? toFa(n) : n) : ''}
                                  </div>
                                ))}
                              </div>
                            )
                          )}
                        </div>
                      );
                    });
                  })}
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Paused Overlay */}
        <AnimatePresence>
          {isPaused && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-10 flex items-center justify-center"
            >
              <button
                onClick={onResume}
                className="w-24 h-24 bg-primary-600 hover:bg-primary-500 text-white rounded-full flex items-center justify-center shadow-2xl transition-transform hover:scale-110 active:scale-95"
              >
                <Play className="w-12 h-12 ml-2" fill="currentColor" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Controls */}
      <div className={`w-full flex flex-col gap-3 print:hidden ${disabled || isPaused ? 'opacity-50 pointer-events-none' : ''}`}>
        {showTools && (
          <div className="flex justify-center gap-2 sm:gap-4 w-full overflow-x-auto hide-scrollbar pt-2 pb-1 px-2 relative">
            
            {showEraser && (
              <button
                onClick={handleErase}
                title="پاک‌کن (Backspace)"
                className={`flex flex-col items-center gap-1 text-slate-600 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors ${pulseClass}`}
              >
                <div className="p-2.5 sm:p-3 rounded-full bg-slate-100 dark:bg-slate-800">
                  <Eraser className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <span className="text-[10px] sm:text-xs font-medium">پاک‌کن</span>
              </button>
            )}
            
            {allowNotes && showNotes && (
              <button
                onClick={() => setNotesMode(!notesMode)}
                title="یادداشت (N)"
                className={`flex flex-col items-center gap-1 transition-colors ${notesMode ? 'text-primary-600 dark:text-primary-400' : 'text-slate-600 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-400'} ${pulseClass} ${highlightTool === 'notes' ? 'ring-4 ring-primary-500 animate-pulse rounded-xl p-1 z-10 bg-primary-50 dark:bg-primary-900/20' : ''}`}
              >
                <div className={`p-2.5 sm:p-3 rounded-full transition-colors ${notesMode ? 'bg-primary-100 dark:bg-primary-900' : 'bg-slate-100 dark:bg-slate-800'}`}>
                  <Pen className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <span className="text-[10px] sm:text-xs font-medium">یادداشت</span>
              </button>
            )}

            {showMultiSelect && (
              <button
                onClick={() => setMultiSelectMode(!multiSelectMode)}
                title="انتخاب چندگانه (M)"
                className={`flex flex-col items-center gap-1 transition-colors ${multiSelectMode ? 'text-primary-600 dark:text-primary-400' : 'text-slate-600 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-400'} ${pulseClass}`}
              >
                <div className={`p-2.5 sm:p-3 rounded-full transition-colors ${multiSelectMode ? 'bg-primary-100 dark:bg-primary-900' : 'bg-slate-100 dark:bg-slate-800'}`}>
                  <MousePointerClick className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <span className="text-[10px] sm:text-xs font-medium">چندگانه</span>
              </button>
            )}

            {solution && showHints && (
              <button
                onClick={handleHint}
                disabled={hintsRemaining === 0}
                title="راهنمایی (H)"
                className={`flex flex-col items-center gap-1 transition-colors ${hintsRemaining === 0 ? 'text-slate-300 dark:text-slate-600 cursor-not-allowed' : 'text-slate-600 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-400'}`}
              >
                <div className={`relative p-2.5 sm:p-3 rounded-full ${hintsRemaining === 0 ? 'bg-slate-50 dark:bg-slate-800/50' : 'bg-slate-100 dark:bg-slate-800'}`}>
                  <Lightbulb className="w-5 h-5 sm:w-6 sm:h-6" />
                  {hintsRemaining !== undefined && (
                    <div className="absolute -top-3 -right-3 min-w-[24px] h-[24px] px-1 bg-primary-500 text-white text-[9px] font-bold flex items-center justify-center rounded-full border-2 border-white dark:border-slate-800 font-sans shadow-sm">
                      {usePersianNumbers ? toFa(hintsRemaining) : hintsRemaining}
                    </div>
                  )}
                </div>
                <span className="text-[10px] sm:text-xs font-medium">کمک</span>
              </button>
            )}

            {showReset && (
              <button
                onClick={handleReset}
                title="بازنشانی جدول"
                className={`flex flex-col items-center gap-1 text-slate-600 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors`}
              >
                <div className="p-2.5 sm:p-3 rounded-full bg-slate-100 dark:bg-slate-800">
                  <RotateCcw className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <span className="text-[10px] sm:text-xs font-medium">بازنشانی</span>
              </button>
            )}
          </div>
        )}

        {showNumpad && (
          <div className={`grid grid-cols-9 gap-1 sm:gap-1.5 ${highlightTool === 'numpad' ? 'ring-4 ring-primary-500 animate-pulse rounded-xl p-1 z-10 bg-primary-50 dark:bg-primary-900/20' : ''}`}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
              <button
                key={num}
                onClick={() => handleInput(num)}
                className="aspect-square rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-primary-500 dark:hover:bg-primary-600 hover:text-white text-slate-700 dark:text-slate-200 font-bold text-xl sm:text-2xl transition-all active:scale-95 flex items-center justify-center shadow-sm font-sans"
              >
                {usePersianNumbers ? toFa(num) : num}
              </button>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
