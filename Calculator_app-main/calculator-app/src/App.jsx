import { useState, useEffect, useCallback } from 'react';
import './App.css';

const buttons = [
  { label: 'C', type: 'function', value: 'clear' },
  { label: '⌫', type: 'function', value: 'delete' },
  { label: '%', type: 'operator', value: '%' },
  { label: '÷', type: 'operator', value: '/' },
  { label: '7', type: 'number', value: '7' },
  { label: '8', type: 'number', value: '8' },
  { label: '9', type: 'number', value: '9' },
  { label: '×', type: 'operator', value: '*' },
  { label: '4', type: 'number', value: '4' },
  { label: '5', type: 'number', value: '5' },
  { label: '6', type: 'number', value: '6' },
  { label: '-', type: 'operator', value: '-' },
  { label: '1', type: 'number', value: '1' },
  { label: '2', type: 'number', value: '2' },
  { label: '3', type: 'number', value: '3' },
  { label: '+', type: 'operator', value: '+' },
  { label: '0', type: 'number', value: '0', wide: true },
  { label: '.', type: 'number', value: '.' },
  { label: '=', type: 'equals', value: '=' },
];

function App() {
  const [currentInput, setCurrentInput] = useState('0');
  const [previousInput, setPreviousInput] = useState('');
  const [operator, setOperator] = useState(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);
  const [theme, setTheme] = useState('dark');
  const [lastResult, setLastResult] = useState(null);

  const displayValue = currentInput;
  const formula = previousInput && operator
    ? `${previousInput} ${operator === '*' ? '×' : operator === '/' ? '÷' : operator}`
    : '';

  const calculate = useCallback((a, op, b) => {
    const numA = parseFloat(a);
    const numB = parseFloat(b);

    if (isNaN(numA) || isNaN(numB)) return 'Error';

    switch (op) {
      case '+': return numA + numB;
      case '-': return numA - numB;
      case '*': return numA * numB;
      case '/': return numB === 0 ? 'Error' : numA / numB;
      default: return b;
    }
  }, []);

  const handleNumber = useCallback((num) => {
    if (waitingForOperand) {
      setCurrentInput(num === '.' ? '0.' : num);
      setWaitingForOperand(false);
    } else {
      if (num === '.') {
        if (currentInput.includes('.')) return;
        setCurrentInput(prev => prev + '.');
      } else {
        if (currentInput === '0' && num !== '.') {
          setCurrentInput(num);
        } else if (currentInput.length < 12) {
          setCurrentInput(prev => prev + num);
        }
      }
    }
  }, [currentInput, waitingForOperand]);

  const handleOperator = useCallback((op) => {
    const input = parseFloat(currentInput);

    if (operator && !waitingForOperand) {
      const result = calculate(previousInput, operator, currentInput);
      setLastResult(result);

      if (result === 'Error') {
        setCurrentInput('Error');
        setPreviousInput('');
        setOperator(null);
        setWaitingForOperand(false);
        return;
      }

      const resultStr = String(result);
      setCurrentInput(resultStr.length > 12 ? parseFloat(result.toFixed(10)).toString() : resultStr);
      setPreviousInput(resultStr);
    } else {
      setPreviousInput(currentInput);
    }

    setOperator(op);
    setWaitingForOperand(true);
  }, [currentInput, operator, previousInput, waitingForOperand, calculate]);

  const handleEquals = useCallback(() => {
    if (!operator || waitingForOperand) return;

    const result = calculate(previousInput, operator, currentInput);
    setLastResult(result);

    if (result === 'Error') {
      setCurrentInput('Error');
    } else {
      const resultStr = String(result);
      setCurrentInput(resultStr.length > 12 ? parseFloat(result.toFixed(10)).toString() : resultStr);
    }

    setPreviousInput('');
    setOperator(null);
    setWaitingForOperand(true);
  }, [currentInput, operator, previousInput, waitingForOperand, calculate]);

  const handleClear = useCallback(() => {
    setCurrentInput('0');
    setPreviousInput('');
    setOperator(null);
    setWaitingForOperand(false);
    setLastResult(null);
  }, []);

  const handleDelete = useCallback(() => {
    if (waitingForOperand) return;

    if (currentInput.length === 1 || (currentInput.length === 2 && currentInput.startsWith('-'))) {
      setCurrentInput('0');
    } else {
      setCurrentInput(prev => prev.slice(0, -1));
    }
  }, [currentInput, waitingForOperand]);

  const toggleSign = useCallback(() => {
    if (currentInput === '0' || currentInput === 'Error') return;
    setCurrentInput(prev => prev.startsWith('-') ? prev.slice(1) : '-' + prev);
  }, [currentInput]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      const key = e.key;

      if (key >= '0' && key <= '9') {
        e.preventDefault();
        handleNumber(key);
      } else if (key === '.') {
        e.preventDefault();
        handleNumber('.');
      } else if (key === '+' || key === '-' || key === '*' || key === '/') {
        e.preventDefault();
        handleOperator(key);
      } else if (key === 'Enter' || key === '=') {
        e.preventDefault();
        handleEquals();
      } else if (key === 'Backspace' || key === 'Delete') {
        e.preventDefault();
        handleDelete();
      } else if (key === 'Escape' || key === 'c' || key === 'C') {
        e.preventDefault();
        handleClear();
      } else if (key === 't' || key === 'T') {
        e.preventDefault();
        setTheme(prev => prev === 'dark' ? 'light' : 'dark');
      } else if (key === '%') {
        e.preventDefault();
        toggleSign();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNumber, handleOperator, handleEquals, handleDelete, handleClear, toggleSign]);

  const handleButtonClick = (btn) => {
    if (btn.type === 'number') {
      handleNumber(btn.value);
    } else if (btn.type === 'operator') {
      handleOperator(btn.value);
    } else if (btn.type === 'equals') {
      handleEquals();
    } else if (btn.value === 'clear') {
      handleClear();
    } else if (btn.value === 'delete') {
      handleDelete();
    }
  };

  return (
    <div className={`app ${theme}`}>
      <div className="background">
        <div className="gradient-orb orb1"></div>
        <div className="gradient-orb orb2"></div>
        <div className="gradient-orb orb3"></div>
      </div>

      <div className="calculator">
        <div className="display">
          <div className="theme-toggle">
            <button
              className="theme-btn"
              onClick={() => setTheme(prev => prev === 'dark' ? 'light' : 'dark')}
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
          </div>
          <div className="formula">{formula || '\u00A0'}</div>
          <div className="result">{displayValue}</div>
        </div>

        <div className="buttons">
          {buttons.map((btn, index) => (
            <button
              key={index}
              className={`btn ${btn.type} ${btn.wide ? 'wide' : ''}`}
              onClick={() => handleButtonClick(btn)}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      <div className="keyboard-hint">
        Press <span>T</span> to toggle theme
      </div>
    </div>
  );
}

export default App;
