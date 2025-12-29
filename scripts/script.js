// ============================================
// DOM ELEMENTS
// ============================================
const DOM = {
    inputs: {
        mortgageAmount: document.getElementById('mortgage-amount'),
        interestRate: document.getElementById('interest-rate'),
        mortgageTerm: document.getElementById('mortgage-term'),
        repayment: document.getElementById('repayment'),
        interestOnly: document.getElementById('interest-only')
    },
    buttons: {
        calculate: document.getElementById('calculate-button'),
        clear: document.querySelector('.calculator-clear')
    },
    results: {
        monthly: document.getElementById('results-monthly'),
        total: document.getElementById('results-total'),
        empty: document.querySelector('.calculator-results-empty'),
        completed: document.querySelector('.calculator-results-completed')
    }
};


// ============================================
// INPUT FORMATTING
// ============================================

/**
 * Formats numeric input with commas
 */
function formatNumberInput(e) {
    const input = e.target;
    const cursorPosition = input.selectionStart;
    
    // Remove all characters except digits
    const value = input.value.replace(/[^\d]/g, '');
    
    if (value === '') {
        input.value = '';
        return;
    }
    
    // Count commas before cursor
    const textBeforeCursor = input.value.substring(0, cursorPosition);
    const commasBeforeCursor = (textBeforeCursor.match(/,/g) || []).length;
    
    // Format number
    const number = parseInt(value);
    const formatted = number.toLocaleString('en-GB');
    input.value = formatted;
    
    // Update cursor position
    const digitsBeforeCursor = textBeforeCursor.replace(/[^\d]/g, '').length;
    let newPosition = 0;
    let digitCount = 0;
    
    for (let i = 0; i < formatted.length; i++) {
        if (/\d/.test(formatted[i])) {
            digitCount++;
        }
        if (digitCount >= digitsBeforeCursor) {
            newPosition = i + 1;
            break;
        }
    }
    
    input.setSelectionRange(newPosition, newPosition);
}

/**
 * Formats decimal input (allows dot)
 */
function formatDecimalInput(e) {
    const input = e.target;
    let value = input.value;
    
    // Allow only digits and one dot
    value = value.replace(/[^\d.]/g, '');
    
    // Allow only one dot
    const parts = value.split('.');
    if (parts.length > 2) {
        value = parts[0] + '.' + parts.slice(1).join('');
    }
    
    // Limit to 2 decimal places
    if (parts[1] && parts[1].length > 2) {
        value = parts[0] + '.' + parts[1].substring(0, 2);
    }
    
    input.value = value;
}


// ============================================
// UTILITIES
// ============================================

/**
 * Gets numeric value from formatted input
 */
function getNumericValue(input) {
    const value = input.value.replace(/,/g, '');
    return parseFloat(value) || 0;
}

/**
 * Formats amount as currency
 */
function formatCurrency(amount) {
    return `£${amount.toLocaleString('en-GB', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })}`;
}


// ============================================
// ERROR HANDLING
// ============================================

/**
 * Shows error for input field
 */
function showError(input) {
    const container = input.closest('.calculator-mortgage-amount, .calculator-term, .calculator-interest-rate');
    if (container) {
        const errorSpan = container.querySelector('.calculator-input-error');
        const prefix = container.querySelector('.calculator-input-prefix');
        const suffix = container.querySelector('.calculator-input-suffix');
        const wrapper = container.querySelector('.calculator-input-wrapper');
        
        if (errorSpan) {
            errorSpan.style.display = 'block';
        }
        if (wrapper) {
            wrapper.style.borderColor = 'var(--red)';
        }
        
        // Change prefix color (£) if present
        if (prefix) {
            prefix.style.backgroundColor = 'var(--red)';
            prefix.style.color = 'white';
        }
        
        // Change suffix color (years, %) if present
        if (suffix) {
            suffix.style.backgroundColor = 'var(--red)';
            suffix.style.color = 'white';
        }
    }
    input.classList.add('error');
}

/**
 * Hides error for input field
 */
function hideError(input) {
    const container = input.closest('.calculator-mortgage-amount, .calculator-term, .calculator-interest-rate');
    if (container) {
        const errorSpan = container.querySelector('.calculator-input-error');
        const prefix = container.querySelector('.calculator-input-prefix');
        const suffix = container.querySelector('.calculator-input-suffix');
        const wrapper = container.querySelector('.calculator-input-wrapper');
        
        if (errorSpan) {
            errorSpan.style.display = 'none';
        }
        if (wrapper) {
            wrapper.style.borderColor = 'var(--slate-300)';
        }
        
        // Reset prefix color
        if (prefix) {
            prefix.style.backgroundColor = '';
            prefix.style.color = '';
        }
        
        // Reset suffix color
        if (suffix) {
            suffix.style.backgroundColor = '';
            suffix.style.color = '';
        }
    }
    input.classList.remove('error');
}

/**
 * Shows error for radio buttons
 */
function showRadioError() {
    const radioGroup = document.querySelector('.calculator-radio-group');
    if (radioGroup) {
        const errorSpan = radioGroup.querySelector('.calculator-input-error');
        if (errorSpan) {
            errorSpan.style.display = 'block';
        }
    }
}

/**
 * Hides error for radio buttons
 */
function hideRadioError() {
    const radioGroup = document.querySelector('.calculator-radio-group');
    if (radioGroup) {
        const errorSpan = radioGroup.querySelector('.calculator-input-error');
        if (errorSpan) {
            errorSpan.style.display = 'none';
        }
    }
}


// ============================================
// VALIDATION
// ============================================

/**
 * Validates numeric field
 */
function validateNumberField(field) {
    const value = getNumericValue(field);
    
    if (field.value.trim() === '' || value <= 0 || isNaN(value)) {
        showError(field);
        return false;
    }
    
    hideError(field);
    return true;
}

/**
 * Validates interest rate field
 */
function validateRateField(field) {
    const value = parseFloat(field.value);
    
    if (field.value.trim() === '' || isNaN(value) || value < 0) {
        showError(field);
        return false;
    }
    
    hideError(field);
    return true;
}

/**
 * Validates mortgage type selection
 */
function validateMortgageType() {
    if (!DOM.inputs.repayment.checked && !DOM.inputs.interestOnly.checked) {
        showRadioError();
        return false;
    }
    
    hideRadioError();
    return true;
}


// ============================================
// CALCULATIONS
// ============================================

/**
 * Calculates repayment mortgage
 */
function calculateRepaymentMortgage(principal, annualInterestRate, numberOfPayments) {
    const monthlyInterestRate = annualInterestRate / 12;
    let monthlyPayment, totalPayment;
    
    if (annualInterestRate === 0) {
        monthlyPayment = principal / numberOfPayments;
        totalPayment = principal;
    } else {
        monthlyPayment = (principal * monthlyInterestRate) / 
                       (1 - Math.pow(1 + monthlyInterestRate, -numberOfPayments));
        totalPayment = monthlyPayment * numberOfPayments;
    }
    
    return { monthlyPayment, totalPayment };
}

/**
 * Calculates interest-only mortgage
 */
function calculateInterestOnlyMortgage(principal, annualInterestRate, numberOfPayments) {
    const monthlyInterestRate = annualInterestRate / 12;
    const monthlyPayment = principal * monthlyInterestRate;
    const totalPayment = monthlyPayment * numberOfPayments;
    
    return { monthlyPayment, totalPayment };
}

/**
 * Main mortgage calculation function
 */
function calculateMortgage() {
    // Validate all fields
    const isAmountValid = validateNumberField(DOM.inputs.mortgageAmount);
    const isRateValid = validateRateField(DOM.inputs.interestRate);
    const isTermValid = validateNumberField(DOM.inputs.mortgageTerm);
    const isTypeValid = validateMortgageType();
    
    if (!isAmountValid || !isRateValid || !isTermValid || !isTypeValid) {
        return;
    }
    
    // Get values
    const principal = getNumericValue(DOM.inputs.mortgageAmount);
    const annualInterestRate = parseFloat(DOM.inputs.interestRate.value) / 100;
    const numberOfPayments = getNumericValue(DOM.inputs.mortgageTerm) * 12;
    
    // Calculate based on type
    let result;
    if (DOM.inputs.repayment.checked) {
        result = calculateRepaymentMortgage(principal, annualInterestRate, numberOfPayments);
    } else if (DOM.inputs.interestOnly.checked) {
        result = calculateInterestOnlyMortgage(principal, annualInterestRate, numberOfPayments);
    }
    
    // Display results
    DOM.results.monthly.textContent = formatCurrency(result.monthlyPayment);
    DOM.results.total.textContent = formatCurrency(result.totalPayment);
    DOM.results.empty.style.display = 'none';
    DOM.results.completed.style.display = 'flex';
}

/**
 * Clears all fields and results
 */
function clearCalculator() {
    // Clear inputs
    DOM.inputs.mortgageAmount.value = '';
    DOM.inputs.interestRate.value = '';
    DOM.inputs.mortgageTerm.value = '';
    DOM.inputs.repayment.checked = false;
    DOM.inputs.interestOnly.checked = false;
    
    // Clear results
    DOM.results.monthly.textContent = '';
    DOM.results.total.textContent = '';
    DOM.results.empty.style.display = 'flex';
    DOM.results.completed.style.display = 'none';
    
    // Hide all errors
    hideError(DOM.inputs.mortgageAmount);
    hideError(DOM.inputs.interestRate);
    hideError(DOM.inputs.mortgageTerm);
    hideRadioError();
}


// ============================================
// EVENT LISTENERS
// ============================================

// Buttons
DOM.buttons.calculate.addEventListener('click', calculateMortgage);
DOM.buttons.clear.addEventListener('click', clearCalculator);

// Input formatting
DOM.inputs.mortgageAmount.addEventListener('input', function(e) {
    formatNumberInput(e);
    hideError(this);
});

DOM.inputs.mortgageTerm.addEventListener('input', function(e) {
    formatNumberInput(e);
    hideError(this);
});

DOM.inputs.interestRate.addEventListener('input', function(e) {
    formatDecimalInput(e);
    hideError(this);
});

// Radio buttons
DOM.inputs.repayment.addEventListener('change', hideRadioError);
DOM.inputs.interestOnly.addEventListener('change', hideRadioError);