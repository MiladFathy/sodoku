import { CellHighlight } from './lessons';

export interface AnimationStep {
  id: number;
  text: string;
  grid: number[][];
  highlights: CellHighlight[];
  delay: number; // Duration in ms
  showTools?: boolean; // Whether to highlight tools in this step
  highlightTool?: 'numpad' | 'notes' | 'eraser' | 'hint';
  notes?: {r: number, c: number, vals: number[]}[];
}

// --- Empty Grid for Rules ---
const EMPTY_GRID = Array(9).fill(null).map(() => Array(9).fill(0));

// --- Almost Full Puzzle for Solving ---
const ALMOST_FULL_GRID = [
  [5, 3, 4,  6, 7, 0,  9, 1, 0], // missing 8, 2
  [6, 7, 2,  1, 9, 5,  3, 4, 8],
  [1, 9, 8,  3, 4, 2,  5, 6, 7],
  [8, 5, 9,  7, 6, 1,  4, 2, 3],
  [4, 2, 6,  8, 0, 3,  7, 9, 1], // missing 5
  [7, 1, 3,  9, 2, 4,  8, 5, 6],
  [9, 6, 1,  5, 3, 7,  2, 8, 4],
  [2, 8, 7,  4, 1, 9,  6, 3, 5],
  [3, 4, 5,  2, 8, 6,  1, 7, 9]
];

// Helper to fill a cell
const fillCell = (grid: number[][], r: number, c: number, val: number) => {
  const newGrid = grid.map(row => [...row]);
  newGrid[r][c] = val;
  return newGrid;
};

export const tutorialSteps: AnimationStep[] = [
  // --- Part 1: Basic Rules (Steps 1-6) ---
  {
    id: 1,
    text: "به دنیای سودوکو خوش آمدید! بیایید در ۶ مرحله ساده قوانین اصلی را یاد بگیریم.",
    grid: EMPTY_GRID,
    highlights: [],
    delay: 3500
  },
  {
    id: 2,
    text: "سودوکو یک جدول ۹×۹ است که از ۹ بلوک ۳×۳ تشکیل شده است.",
    grid: EMPTY_GRID,
    highlights: [
      ...[0, 1, 2].flatMap(dr => [0, 1, 2].map(dc => ({ r: 3 + dr, c: 3 + dc, color: 'bg-primary-100 dark:bg-primary-900/40' }))),
    ],
    delay: 4000
  },
  {
    id: 3,
    text: "قانون ۱: هر سطر باید شامل تمام اعداد ۱ تا ۹ باشد، بدون هیچ تکراری.",
    grid: EMPTY_GRID,
    highlights: Array.from({ length: 9 }).map((_, c) => ({ r: 0, c, color: 'bg-green-100 dark:bg-green-900/40' })),
    delay: 4500
  },
  {
    id: 4,
    text: "قانون ۲: هر ستون نیز باید شامل تمام اعداد ۱ تا ۹ باشد.",
    grid: EMPTY_GRID,
    highlights: Array.from({ length: 9 }).map((_, r) => ({ r, c: 0, color: 'bg-blue-100 dark:bg-blue-900/40' })),
    delay: 4500
  },
  {
    id: 5,
    text: "قانون ۳: هر بلوک ۳×۳ هم باید شامل تمام اعداد ۱ تا ۹ باشد.",
    grid: EMPTY_GRID,
    highlights: [0, 1, 2].flatMap(dr => [0, 1, 2].map(dc => ({ r: 6 + dr, c: 6 + dc, color: 'bg-yellow-100 dark:bg-yellow-900/40' }))),
    delay: 4500
  },
  {
    id: 6,
    text: "هدف بازی: پر کردن تمام خانه‌های خالی با رعایت این سه قانون ساده است.",
    grid: EMPTY_GRID,
    highlights: [],
    delay: 4000
  },

  // --- Part 2: Tools ---
  {
    id: 7,
    text: "حالا بیایید با ابزارهای بازی آشنا شویم که به شما در حل جدول کمک می‌کنند.",
    grid: ALMOST_FULL_GRID,
    highlights: [],
    delay: 3500,
    showTools: true
  },
  {
    id: 8,
    text: "کیبورد اعداد: برای وارد کردن عدد، ابتدا خانه را انتخاب کرده و سپس عدد مورد نظر را از پایین لمس کنید.",
    grid: fillCell(ALMOST_FULL_GRID, 4, 4, 5),
    highlights: [{ r: 4, c: 4, color: 'bg-green-200 dark:bg-green-900/60' }],
    delay: 5000,
    showTools: true,
    highlightTool: 'numpad'
  },
  {
    id: 9,
    text: "حالت یادداشت (Note): با فعال کردن آیکون مداد، می‌توانید احتمالات را در خانه‌ها بنویسید.",
    grid: fillCell(ALMOST_FULL_GRID, 4, 4, 5),
    highlights: [{ r: 0, c: 5, color: 'bg-primary-200 dark:bg-primary-800' }],
    notes: [{ r: 0, c: 5, vals: [2, 8] }],
    delay: 5000,
    showTools: true,
    highlightTool: 'notes'
  },

  // --- Part 3: Step-by-Step Solving ---
  {
    id: 10,
    text: "بیایید این پازل را حل کنیم. به مربع وسط نگاه کنید.",
    grid: ALMOST_FULL_GRID,
    highlights: [0, 1, 2].flatMap(dr => [0, 1, 2].map(dc => ({ r: 3 + dr, c: 3 + dc, color: 'bg-slate-200 dark:bg-slate-800' }))),
    delay: 4000
  },
  {
    id: 11,
    text: "در این مربع فقط عدد ۵ کم است. پس با اطمینان آن را در تنها خانه خالی می‌نویسیم.",
    grid: fillCell(ALMOST_FULL_GRID, 4, 4, 5),
    highlights: [{ r: 4, c: 4, color: 'bg-green-500 text-white animate-bounce' }],
    delay: 4500
  },
  {
    id: 12,
    text: "حالا به ردیف اول نگاه کنید. در این ردیف فقط اعداد ۲ و ۸ کم هستند.",
    grid: fillCell(ALMOST_FULL_GRID, 4, 4, 5),
    highlights: Array.from({ length: 9 }).map((_, c) => ({ r: 0, c, color: 'bg-blue-100 dark:bg-blue-900/40' })),
    delay: 5000
  },
  {
    id: 13,
    text: "به ستون آخر دقت کنید؛ عدد ۸ از قبل در این ستون وجود دارد.",
    grid: fillCell(ALMOST_FULL_GRID, 4, 4, 5),
    highlights: [
      { r: 0, c: 8, color: 'bg-yellow-200 dark:bg-yellow-900/40' },
      { r: 1, c: 8, color: 'bg-red-400 dark:bg-red-600 animate-pulse' }
    ],
    delay: 5000
  },
  {
    id: 14,
    text: "بنابراین ۸ نمی‌تواند در خانه آخر قرار بگیرد و باید در خانه دیگر نوشته شود.",
    grid: fillCell(fillCell(ALMOST_FULL_GRID, 4, 4, 5), 0, 5, 8),
    highlights: [{ r: 0, c: 5, color: 'bg-green-400 dark:bg-green-600' }],
    delay: 5500
  },
  {
    id: 15,
    text: "و در نهایت عدد ۲ در آخرین خانه خالی قرار می‌گیرد.",
    grid: fillCell(fillCell(fillCell(ALMOST_FULL_GRID, 4, 4, 5), 0, 5, 8), 0, 8, 2),
    highlights: [{ r: 0, c: 8, color: 'bg-green-500 text-white animate-bounce' }],
    delay: 4000
  },
  {
    id: 16,
    text: "تبریک! آموزش تمام شد. از منوی کناری، سطح بازی خود را انتخاب کنید یا با «سودوکو ساز» جدول دلخواهتان را بسازید!",
    grid: fillCell(fillCell(fillCell(ALMOST_FULL_GRID, 4, 4, 5), 0, 5, 8), 0, 8, 2),
    highlights: [],
    delay: 6000
  }
];
