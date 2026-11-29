const prevDisplay = document.getElementById('previous-operand');
const currDisplay = document.getElementById('current-operand');

let current = '0';
let previous = '';
let operator = null;
let lastOperator = null;
let lastOperand = null;
let shouldResetScreen = false;

function formatNumber(numStr) {
  if (numStr === 'Error' || numStr === 'Infinity' || numStr === '-Infinity') {
    return 'Error';
  }
  const num = Number(numStr);
  if (isNaN(num)) return numStr;

  // Switch to scientific notation if number exceeds 12 significant digits
  if (Math.abs(num) >= 1e12 || (Math.abs(num) > 0 && Math.abs(num) < 1e-7)) {
    return num.toExponential(6).replace(/\.?0+e/, 'e');
  }
  return numStr;
}

function updateDisplay() {
  currDisplay.textContent = formatNumber(current);
  prevDisplay.textContent = operator ? `${formatNumber(previous)} ${operator}` : '';
}

function appendNumber(num) {
  // Handle typing '.' or any digit on a fresh/reset screen first
  if (shouldResetScreen || current === 'Error') {
    current = num === '.' ? '0.' : num;
    shouldResetScreen = false;
    // Clear repeat-equals memory when starting a brand new number
    if (operator === null) {
      lastOperator = null;
      lastOperand = null;
    }
    return;
  }

  if (num === '.' && current.includes('.')) return;

  if (current === '0' && num !== '.') {
    current = num;
  } else {
    // Cap manual input length at 15 digits to prevent precision loss
    if (current.replace('.', '').length >= 15) return;
    current += num;
  }
}

function chooseOperator(op) {
  if (current === 'Error') clearAll();

  // Case 3: Pressing multiple operators consecutively just swaps the operator
  if (shouldResetScreen && operator !== null) {
    operator = op;
    return;
  }

  if (operator !== null) {
    calculate();
  }

  // Case 2: Pressing an operator right after '=' uses the current result as 'previous'
  previous = current;
  operator = op;
  shouldResetScreen = true;
}

function compute(a, b, op) {
  switch (op) {
    case '+': return a + b;
    case '-': return a - b;
    case '×': return a * b;
    case '÷': return b === 0 ? 'Error' : a / b;
    default: return b;
  }
}

function calculate() {
  if (current === 'Error') return;

  let a, b, op;

  if (operator !== null && !shouldResetScreen) {
    // Standard calculation (e.g., 5 + 3 =)
    a = parseFloat(previous);
    b = parseFloat(current);
    op = operator;
    lastOperator = op;
    lastOperand = b;
  } else if (operator === null && lastOperator !== null && lastOperand !== null) {
    // Case 1: Pressing '=' repeatedly re-applies the last operation
    a = parseFloat(current);
    b = lastOperand;
    op = lastOperator;
  } else {
    return;
  }

  const result = compute(a, b, op);

  if (result === 'Error' || !isFinite(result)) {
    current = 'Error';
  } else {
    // Strip floating-point noise while keeping large numbers intact
    current = String(parseFloat(result.toPrecision(12)));
  }

  operator = null;
  previous = '';
  shouldResetScreen = true;
}

function clearAll() {
  current = '0';
  previous = '';
  operator = null;
  lastOperator = null;
  lastOperand = null;
  shouldResetScreen = false;
}

function deleteLast() {
  if (shouldResetScreen || current === 'Error') {
    clearAll();
    return;
  }
  current = current.length > 1 ? current.slice(0, -1) : '0';
  if (current === '-') current = '0';
}

document.querySelector('.buttons').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;

  if (btn.dataset.number) appendNumber(btn.dataset.number);
  if (btn.dataset.operator) chooseOperator(btn.dataset.operator);
  if (btn.dataset.action === 'equals') calculate();
  if (btn.dataset.action === 'clear') clearAll();
  if (btn.dataset.action === 'delete') deleteLast();

  updateDisplay();
});

window.addEventListener('keydown', (e) => {
  if ((e.key >= '0' && e.key <= '9') || e.key === '.') appendNumber(e.key);
  if (e.key === '+' || e.key === '-') chooseOperator(e.key);
  if (e.key === '*') chooseOperator('×');
  if (e.key === '/') { e.preventDefault(); chooseOperator('÷'); }
  if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); calculate(); }
  if (e.key === 'Backspace') deleteLast();
  if (e.key === 'Escape') clearAll();
  updateDisplay();
});
