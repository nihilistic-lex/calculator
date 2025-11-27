// DOM elements
const history = document.getElementById('history');
const userInputAns = document.getElementById('user-input-ans');
const btns = document.querySelectorAll('.btn');
const delBtn = document.getElementById('del-btn');

// track current expression and state
let currentExpr = '';
let justCalculated = false;

//  font sizes for dynamic resizing
const maxFontSize = 32;
const minFontSize = 20;

// regex to check for multiple consecutive operators
const invalidOperators = (input) => {
    return /(\*{2,}|\+{2,}|\-{2,}|\/{2,}|\%{2,}|\^{2})/.test(input);
}

// does the calculation, handles % and ^, handles errors
const calculation = (input) => {
    try {
        let cleanedInput = input.replace(/\^/g, '**'); // replaces ^ with ** for exponentiation
        cleanedInput = cleanedInput.replace(/(\d+(\.\d+)?)%/g, '($1/100)'); // converts percentages to decimals
        const result = eval(cleanedInput);

        // displays error
        if (result === undefined || isNaN(result)) {
            userInputAns.textContent = 'Error';
            return;
        }

        const ans = parseFloat(result.toFixed(10)); // rounds to 10 decimal places
        history.textContent = input; // tracks the user equation
        userInputAns.textContent = ans;
        userInputAns.scrollLeft = userInputAns.scrollWidth; // scroll enabled with long results
        adjustFontSize();
        justCalculated = true;
        delBtn.disabled = true;
        
    // handles calculation errors
    } catch (error) {
        currentExpr = '';
        history.textContent = input;
        userInputAns.textContent = 'Error';
        toggleBtnsOnError(true);
    }
}

// clears display and resets state
const clearDisplay = () => {
    currentExpr = '';
    history.textContent = '';
    userInputAns.textContent = '';
    justCalculated = false;
}

// enables/disables number buttons if user input exceeds limit
const toggleNumBtns = () => {
    const operators = ['+', '-', '*', '/', '^', '%'];
    const pattern = new RegExp(`[\\${operators.join('\\')}]`);
    const partOfExpr = currentExpr.split(pattern);
    const lastNum = partOfExpr[partOfExpr.length - 1];

    if (lastNum.length >= 9) {
        btns.forEach((btn) => {
            if (btn.dataset.type === 'number') {
                btn.disabled = true;
            }
        });
    } else {
        btns.forEach((btn) => {
            if (btn.dataset.type === 'number') {
                btn.disabled = false;
            }
        });
    }
}

// enables/disables all buttons except 'AC' if there's an error
const toggleBtnsOnError = (isError) => {
    btns.forEach((btn) => {
            if (btn.value === 'AC') {
                btn.disabled = false;
            } else {
                btn.disabled = isError;
            }
        })
}

// adjusts font size to fit screen
const adjustFontSize = () => {
    let fontSize = maxFontSize;
    userInputAns.style.fontSize = fontSize + 'px';

    while (userInputAns.scrollWidth > userInputAns.clientWidth && fontSize > minFontSize) {
        fontSize -= 1;
        userInputAns.style.fontSize = fontSize + 'px';
    }
}

// event listeners for all buttons
btns.forEach((btn) => {
    btn.addEventListener('click', () => {
        const val = btn.value;
        
        // handles = button
        if (val === '=') {
            if (currentExpr === '') {
                userInputAns.textContent = 'Error';
                toggleBtnsOnError(true);
                return;
            }

            if (invalidOperators(currentExpr)) {
                history.textContent = currentExpr;
                userInputAns.textContent = 'Error';
                toggleBtnsOnError(true);
                toggleNumBtns();
                return;
            }

            calculation(currentExpr);
            toggleNumBtns();
            justCalculated = true;
            delBtn.disabled = true;

        // handles clear ('AC') button
        } else if (btn.value === 'AC') {
            clearDisplay();
            justCalculated = false;
            delBtn.disabled = false;
            toggleNumBtns();
            toggleBtnsOnError(false);
        
        // handles delete/backspace button
        } else if (val === 'DEL') {
            currentExpr = currentExpr.slice(0, -1);
            userInputAns.textContent = currentExpr;
            userInputAns.scrollLeft = userInputAns.scrollWidth;
            adjustFontSize();
            toggleNumBtns();

        // handles number and operator buttons
        } else {
            if (justCalculated || userInputAns.textContent === 'Error') {
                // start new expression after error
                if (/\d/.test(val)) {
                    currentExpr = val;
                    history.textContent = '';
                    userInputAns.textContent = val;
                    userInputAns.scrollLeft = userInputAns.scrollWidth;
                    adjustFontSize();
                    toggleBtnsOnError(false);

                // continue expression with operator after calculation
                } else {
                    currentExpr = userInputAns.textContent + val;
                    userInputAns.textContent = currentExpr;
                    userInputAns.scrollLeft = userInputAns.scrollWidth;
                    adjustFontSize();
                    toggleNumBtns();
                }

                justCalculated = false;
                delBtn.disabled = false;

            // continue normal input
            } else {
                currentExpr += val;
                userInputAns.textContent = currentExpr;
                userInputAns.scrollLeft = userInputAns.scrollWidth;
                adjustFontSize();
                toggleNumBtns();
                delBtn.disabled = false;
            }
        }
    });
});

// gives buttons pressed styling
document.addEventListener('keydown', (e) => {
    const key = e.key;
    const keyMap = {
        'Enter': '=',
        'Backspace': 'DEL',
        'Escape': 'AC',
        '*': '*',
        '/': '/',
        '+': '+',
        '-': '-',
        '.': '.',
        '^': '^',
        '%': '%'
    }

    const matchedVal = /\d/.test(key) ? key : keyMap[key];

    if (matchedVal !== undefined) {
        const btn = [...btns].find(b => b.value === matchedVal);

        if (btn && !btn.disabled) {
            btn.click();
            btn.classList.add('pressed');
        }
    }
});

document.addEventListener('keyup', (e) => {
    const key = e.key;
    const keyMap = {
        'Enter': '=',
        'Backspace': 'DEL',
        'Escape': 'AC',
        '*': '*',
        '/': '/',
        '+': '+',
        '-': '-',
        '.': '.',
        '^': '^',
        '%': '%'
    }

    const matchedVal = /\d/.test(key) ? key : keyMap[key];

    if (matchedVal !== undefined) {
        const btn = [...btns].find(b => b.value === matchedVal);

        if (btn && !btn.disabled) {
            btn.classList.remove('pressed');
        }
    }
});