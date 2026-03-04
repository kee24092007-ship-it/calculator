const API_BASE = 'http://127.0.0.1:3000/api';

Chart.defaults.color = '#8b8b99';
Chart.defaults.font.family = "'Inter', sans-serif";

let nrChartInstance = null;

async function request(endpoint, body, btn, resultAreaId) {
    const spinner = btn.querySelector('.spinner');
    
    // UI Loading State
    btn.classList.add('loading');
    btn.disabled = true;
    
    try {
        const response = await fetch(`${API_BASE}${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'API Error');
        }
        
        document.getElementById(resultAreaId).classList.add('active');
        return data;
    } catch (err) {
        alert("Error: " + err.message);
        throw err;
    } finally {
        btn.classList.remove('loading');
        btn.disabled = false;
    }
}

async function newtonRaphson() {
    const func = document.getElementById('nrFunc').value;
    const guess = document.getElementById('nrGuess').value;
    const btn = document.querySelector('#newton-card .btn');

    if(!func || !guess) return alert("Please fill all fields");

    const data = await request('/newton-raphson', { func, guess }, btn, 'nrResultArea');
    if(!data) return;

    document.getElementById('nrResult').innerHTML = `Root ≈ <span style="font-family: 'JetBrains Mono', monospace">${data.root}</span>`;

    const ctx = document.getElementById('nrChart').getContext('2d');
    
    if (nrChartInstance) {
        nrChartInstance.destroy();
    }

    const gradient = ctx.createLinearGradient(0, 0, 0, 400);
    gradient.addColorStop(0, 'rgba(78, 142, 255, 0.5)');
    gradient.addColorStop(1, 'rgba(78, 142, 255, 0.0)');

    nrChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.iterations.map(p => `Iter ${p.x}`),
            datasets: [{
                label: 'x value precision',
                data: data.iterations.map(p => p.y),
                borderColor: '#4e8eff',
                backgroundColor: gradient,
                borderWidth: 2,
                pointBackgroundColor: '#00e5ff',
                pointBorderColor: '#fff',
                pointRadius: 4,
                pointHoverRadius: 6,
                fill: true,
                tension: 0.3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { grid: { color: 'rgba(255,255,255,0.05)' } },
                x: { grid: { display: false } }
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(0,0,0,0.8)',
                    titleFont: { family: "'JetBrains Mono', monospace" },
                    bodyFont: { family: "'JetBrains Mono', monospace" }
                }
            }
        }
    });
}

async function lagrange() {
    const lx = document.getElementById('lx').value;
    const ly = document.getElementById('ly').value;
    const lval = document.getElementById('lvalue').value;
    const btn = document.querySelector('#lagrange-card .btn');

    if(!lx || !ly || !lval) return alert("Please fill all fields");

    const xs = lx.split(',').map(s => s.trim());
    const ys = ly.split(',').map(s => s.trim());

    const data = await request('/lagrange', { xs, ys, value: lval }, btn, 'lResultArea');
    if(!data) return;

    document.getElementById('lResult').textContent = `f(${lval}) ≈ ${data.interpolatedValue}`;
}

async function taylor() {
    const x = document.getElementById('tx').value;
    const n = document.getElementById('tn').value;
    const btn = document.querySelector('#taylor-card .btn');

    if(!x || !n) return alert("Please fill all fields");

    const data = await request('/taylor', { x, n }, btn, 'tResultArea');
    if(!data) return;

    const actual = Math.exp(parseFloat(x));
    const error = Math.abs(actual - data.approxE);

    document.getElementById('tResult').textContent = `e^${x} ≈ ${data.approxE}`;
    document.getElementById('tCompare').innerHTML = `
        Actual: ${actual}<br>
        Error: <span style="color: #ff4d4d">${error.toExponential(4)}</span>
    `;
}
