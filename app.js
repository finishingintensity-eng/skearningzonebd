// ==========================================
//          STATE MANAGEMENT & INIT
// ==========================================
let currentUser = JSON.parse(localStorage.getItem('user')) || null;
let withdrawHistory = JSON.parse(localStorage.getItem('wd_history')) ||[];

document.addEventListener("DOMContentLoaded", () => {
    if (currentUser) {
        updateUI();
        navigate('dashboard');
        document.getElementById('bottom-nav').style.display = 'flex';
    } else {
        navigate('login');
    }
});

// ==========================================
//          NAVIGATION SYSTEM
// ==========================================
window.navigate = function(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    
    let targetPage = document.getElementById('page-' + pageId);
    if(targetPage) targetPage.classList.add('active');

    document.querySelectorAll('#bottom-nav a').forEach(a => a.classList.remove('active'));
    let navItem = document.getElementById('nav-' + pageId);
    if(navItem) navItem.classList.add('active');

    if (pageId === 'math') initMath();
    if (pageId === 'quiz') initQuiz();
    if (pageId === 'withdraw') renderHistory();
};

// ==========================================
//          LOGIN SYSTEM (OTP)
// ==========================================
document.getElementById('send-otp').addEventListener('click', () => {
    let phone = document.getElementById('phone').value;
    if(phone.length < 11) return showToast("Enter a valid phone number");
    
    document.getElementById('phone-section').style.display = 'none';
    document.getElementById('otp-section').style.display = 'block';
    showToast("OTP sent to " + phone);
});

document.getElementById('verify-otp').addEventListener('click', () => {
    let otp = document.getElementById('otp').value;
    if(otp === '123456') {
        let phone = document.getElementById('phone').value;
        let refCode = document.getElementById('ref-code-input').value; 
        
        currentUser = {
            phone: phone,
            balance: 0,
            totalEarned: 0,
            refCode: 'SK' + Math.floor(Math.random() * 90000 + 10000)
        };
        
        if(refCode) {
            currentUser.balance += 20;
            currentUser.totalEarned += 20;
        }
        
        localStorage.setItem('user', JSON.stringify(currentUser));
        updateUI();
        document.getElementById('bottom-nav').style.display = 'flex';
        navigate('dashboard');
        showToast("Login Successful!");
    } else {
        showToast("Invalid OTP. Try 123456");
    }
});

document.getElementById('logout-btn').addEventListener('click', () => {
    localStorage.removeItem('user');
    currentUser = null;
    document.getElementById('bottom-nav').style.display = 'none';
    navigate('login');
    
    document.getElementById('phone-section').style.display = 'block';
    document.getElementById('otp-section').style.display = 'none';
    document.getElementById('phone').value = '+880';
    document.getElementById('otp').value = '';
    document.getElementById('ref-code-input').value = '';
});

// ==========================================
//          GLOBAL UI & COIN FUNCTIONS
// ==========================================
window.addCoins = function(amount) {
    if(!currentUser) return;
    currentUser.balance += amount;
    currentUser.totalEarned += amount;
    localStorage.setItem('user', JSON.stringify(currentUser));
    updateUI();
    showToast(`🎉 +${amount} Coins added!`);
};

window.updateUI = function() {
    if(!currentUser) return;
    document.querySelectorAll('.coin-balance').forEach(el => el.innerText = currentUser.balance);
    
    let totalEarnedEl = document.getElementById('total-earned');
    if(totalEarnedEl) totalEarnedEl.innerText = currentUser.totalEarned;
    
    let profilePhoneEl = document.getElementById('profile-phone');
    if(profilePhoneEl) profilePhoneEl.innerText = currentUser.phone;
    
    let refCodeDisplay = document.getElementById('ref-code-display');
    if(refCodeDisplay) refCodeDisplay.innerText = currentUser.refCode;
};

window.showToast = function(msg) {
    let toast = document.getElementById('toast');
    toast.innerText = msg;
    toast.className = "toast show";
    setTimeout(() => { toast.className = toast.className.replace("show", ""); }, 3000);
};

// ==========================================
//          MATH SOLVE SYSTEM
// ==========================================
let mathAnswer = 0;
window.initMath = function() {
    document.getElementById('math-box').style.display = 'block';
    document.getElementById('math-result').style.display = 'none';
    document.getElementById('math-answer').value = '';
    
    let num1 = Math.floor(Math.random() * 20) + 1;
    let num2 = Math.floor(Math.random() * 20) + 1;
    let operator = Math.random() > 0.5 ? '+' : '-';
    
    if(operator === '-' && num1 < num2) { let temp = num1; num1 = num2; num2 = temp; }
    
    mathAnswer = operator === '+' ? num1 + num2 : num1 - num2;
    document.getElementById('math-question').innerText = `${num1} ${operator} ${num2} = ?`;
};

window.submitMathAnswer = function() {
    let userAns = parseInt(document.getElementById('math-answer').value);
    if(userAns === mathAnswer) {
        document.getElementById('math-box').style.display = 'none';
        document.getElementById('math-result').style.display = 'flex';
    } else {
        showToast("Wrong answer. Try again!");
    }
};

// ==========================================
//          DAILY QUIZ SYSTEM
// ==========================================
const quizData =[
    { q: "What is 15 + 15?", options:["20", "30", "40", "50"], ans: 1 },
    { q: "Which one is a primary color?", options:["Green", "Purple", "Red", "Orange"], ans: 2 },
    { q: "Capital of Bangladesh?", options:["Dhaka", "Sylhet", "Khulna", "Rajshahi"], ans: 0 },
    { q: "10 * 10 = ?", options:["100", "200", "50", "1000"], ans: 0 },
    { q: "How many days in a leap year?", options:["365", "366", "364", "367"], ans: 1 }
];
let currentQ = 0;
let quizScore = 0;

window.initQuiz = function() {
    currentQ = 0;
    quizScore = 0;
    document.getElementById('quiz-box').style.display = 'block';
    document.getElementById('quiz-result').style.display = 'none';
    loadQuestion();
};

function loadQuestion() {
    let q = quizData[currentQ];
    document.getElementById('q-num').innerText = currentQ + 1;
    document.getElementById('q-text').innerText = q.q;
    
    let optionsHtml = '';
    q.options.forEach((opt, index) => {
        optionsHtml += `<button class="btn-main" style="background:#f9fafb; color:var(--text-main); margin-bottom:10px; border:1px solid #d1d5db;" onclick="selectOption(${index})">${opt}</button>`;
    });
    document.getElementById('quiz-options').innerHTML = optionsHtml;
    document.getElementById('btn-quiz-next').style.display = 'none';
}

window.selectOption = function(index) {
    let correct = quizData[currentQ].ans;
    let buttons = document.getElementById('quiz-options').querySelectorAll('button');
    
    buttons.forEach((btn, i) => {
        btn.disabled = true;
        if(i === correct) {
            btn.style.background = '#10B981'; btn.style.color = '#fff'; btn.style.borderColor = '#10B981';
        } else if(i === index) {
            btn.style.background = '#EF4444'; btn.style.color = '#fff'; btn.style.borderColor = '#EF4444';
        }
    });
    
    if(index === correct) quizScore++;
    document.getElementById('btn-quiz-next').style.display = 'block';
};

document.getElementById('btn-quiz-next').addEventListener('click', () => {
    currentQ++;
    if(currentQ < quizData.length) {
        loadQuestion();
    } else {
        document.getElementById('quiz-box').style.display = 'none';
        document.getElementById('quiz-result').style.display = 'flex';
        document.getElementById('quiz-score-display').innerText = quizScore;
    }
});

// ==========================================
//          REFERRAL SYSTEM
// ==========================================
document.getElementById('btn-copy-ref').addEventListener('click', () => {
    if(!currentUser) return;
    navigator.clipboard.writeText(currentUser.refCode).then(() => {
        showToast("Referral Code Copied Successfully!");
    });
});

// ==========================================
//          WITHDRAW SYSTEM
// ==========================================
document.getElementById('btn-withdraw').addEventListener('click', () => {
    let method = document.getElementById('wd-method').value;
    let number = document.getElementById('wd-number').value;
    let amount = parseInt(document.getElementById('wd-coins').value);

    if(!number || isNaN(amount)) return showToast("Please fill all fields");
    if(amount < 1000) return showToast("Minimum withdraw is 1000 coins");
    if(amount > currentUser.balance) return showToast("Insufficient balance");

    currentUser.balance -= amount;
    localStorage.setItem('user', JSON.stringify(currentUser));
    updateUI();

    let tx = {
        id: 'TX' + Math.floor(Math.random() * 900000 + 100000),
        method: method,
        number: number,
        amount: amount,
        status: 'Pending',
        date: new Date().toLocaleDateString()
    };
    withdrawHistory.unshift(tx);
    localStorage.setItem('wd_history', JSON.stringify(withdrawHistory));
    
    renderHistory();
    showToast("Withdraw Request Submitted!");
    
    document.getElementById('wd-number').value = '';
    document.getElementById('wd-coins').value = '';
});

function renderHistory() {
    let historyContainer = document.getElementById('wd-history');
    if(!historyContainer) return;
    
    if(withdrawHistory.length === 0) {
        historyContainer.innerHTML = '<p style="text-align:center; color:var(--text-muted); padding:20px;">No history found</p>';
        return;
    }

    let html = '';
    withdrawHistory.forEach(tx => {
        let statusColor = tx.status === 'Pending' ? '#F59E0B' : (tx.status === 'Paid' ? '#10B981' : '#EF4444');
        html += `
        <div class="earn-card" style="margin-bottom:10px; cursor:default;">
            <div class="icon" style="color:var(--primary); background:#DBEAFE;"><i class="fa-solid fa-money-bill-transfer"></i></div>
            <div class="details">
                <h4 style="font-size:15px;">${tx.method} - ${tx.amount} 🪙</h4>
                <p style="font-size:12px; margin-top:2px;">${tx.number} | ${tx.date}</p>
            </div>
            <div style="font-size:13px; font-weight:700; color:${statusColor}; background:#f9fafb; padding:5px 10px; border-radius:8px;">${tx.status}</div>
        </div>`;
    });
    historyContainer.innerHTML = html;
}