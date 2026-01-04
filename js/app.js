function playBeep() { 
    const audio = new Audio('https://www.soundjay.com/buttons/beep-24.mp3');
    audio.volume = 0.2;
    audio.play().catch(() => {}); 
}

function insert(v) {
    playBeep();
    const el = document.getElementById('queryInput');
    const pos = el.selectionStart;
    el.value = el.value.slice(0, pos) + v + el.value.slice(pos);
    el.focus();
    // Correction : placement du curseur à l'intérieur des parenthèses si présent
    if (v.includes('()')) {
        el.setSelectionRange(pos + v.length - 1, pos + v.length - 1);
    }
}

function importData() {
    playBeep();
    const raw = document.getElementById('csvInput').value;
    localStorage.setItem('kh_neural_db', raw); 

    // Déclaration des variables globales (si non déclarées ailleurs)
    window.DB = {}; 
    window.tableMetadata = {};

    const tableRegex = /(\w+)\s*=\s*\{([\s\S]*?)\}/g;
    let match;
    while ((match = tableRegex.exec(raw)) !== null) {
        const name = match[1].trim();
        const content = match[2].trim().split('\n');
        const headers = content[0].split(',').map(h => h.trim());
        
        tableMetadata[name] = headers;
        DB[name] = content.slice(1).filter(l => l.trim()).map(line => {
            let vals = line.split(',').map(v => v.trim().replace(/'/g, ""));
            let obj = {};
            headers.forEach((h, i) => {
                obj[h] = isNaN(vals[i]) || vals[i] === "" ? vals[i] : Number(vals[i]);
            });
            return obj;
        });
    }
    renderSchema();
}

function renderSchema() {
    const container = document.getElementById('activeTables');
    // Correction : Ajout des backticks manquants autour du span attr-tag
    container.innerHTML = Object.keys(tableMetadata).map(name => `
        <div class="node-group">
            <span class="node-title" onclick="insert('${name}')">📁 ${name}</span>
            <div class="attr-list">
                ${tableMetadata[name].map(attr => `<span class="attr-tag" onclick="insert('${attr}')">${attr}</span>`).join('')}
            </div>
        </div>
    `).join('');
}

function runQuery() {
    playBeep();
    const box = document.getElementById('errorBox');
    try {
        const query = document.getElementById('queryInput').value;
        // On suppose que "Engine" est défini ailleurs dans votre code
        const res = Engine.eval(query);
        renderTable(res);
        // Correction : Utilisation des backticks pour la template string
        document.getElementById('rowCount').textContent = `${res.length} ROWS FOUND`;
        box.className = "error-hidden";
    } catch (e) {
        box.textContent = "QUERY_ERROR: " + e.message;
        box.className = "error-box";
    }
}

function renderTable(data) {
    const div = document.getElementById('resultTable');
    if (!data || !data.length) { 
        div.innerHTML = "<p class='placeholder-msg'>0 ROWS RETURNED</p>"; 
        return; 
    }
    let keys = Object.keys(data[0]);
    // Correction : Ajout des backticks manquants pour générer le tableau HTML
    div.innerHTML = `<table>
        <thead>
            <tr>${keys.map(k => `<th>${k}</th>`).join('')}</tr>
        </thead>
        <tbody>
            ${data.map(r => `<tr>${keys.map(k => `<td>${r[k] ?? ''}</td>`).join('')}</tr>`).join('')}
        </tbody>
    </table>`;
}

window.onload = () => {
    const saved = localStorage.getItem('kh_neural_db');
    if (saved) {
        document.getElementById('csvInput').value = saved;
        importData();
    }
};