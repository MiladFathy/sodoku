function isValid(board: number[][], r: number, c: number, num: number) {
  for (let i = 0; i < 9; i++) {
    if (board[r][i] === num && i !== c) return false;
    if (board[i][c] === num && i !== r) return false;
  }
  const br = Math.floor(r / 3) * 3;
  const bc = Math.floor(c / 3) * 3;
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (board[br + i][bc + j] === num && (br + i !== r || bc + j !== c)) return false;
    }
  }
  return true;
}

function fillBoard(board: number[][]): boolean {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r][c] === 0) {
        const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5);
        for (const num of nums) {
          if (isValid(board, r, c, num)) {
            board[r][c] = num;
            if (fillBoard(board)) return true;
            board[r][c] = 0;
          }
        }
        return false;
      }
    }
  }
  return true;
}

function countSolutions(board: number[][], limit = 2): number {
  let count = 0;
  function solve(b: number[][]) {
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (b[r][c] === 0) {
          for (let num = 1; num <= 9; num++) {
            if (isValid(b, r, c, num)) {
              b[r][c] = num;
              solve(b);
              b[r][c] = 0;
              if (count >= limit) return;
            }
          }
          return;
        }
      }
    }
    count++;
  }
  solve(board);
  return count;
}

export function generateSudoku(difficulty: 'easy' | 'medium' | 'hard') {
  const board = Array(9).fill(0).map(() => Array(9).fill(0));
  fillBoard(board);
  const solution = board.map(row => [...row]);

  const cellsToRemove = difficulty === 'easy' ? 30 : difficulty === 'medium' ? 40 : 50;
  let removed = 0;
  const positions = [];
  for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) positions.push({ r, c });
  positions.sort(() => Math.random() - 0.5);

  for (const pos of positions) {
    if (removed >= cellsToRemove) break;
    const { r, c } = pos;
    if (board[r][c] === 0) continue;
    const temp = board[r][c];
    board[r][c] = 0;

    if (countSolutions(board, 2) !== 1) {
      board[r][c] = temp;
    } else {
      removed++;
    }
  }

  return { initial: board, solution };
}
