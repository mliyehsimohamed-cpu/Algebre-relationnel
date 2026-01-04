const Engine = {
    eval: (q) => {
        q = q.trim();
        
        // 1. Gestion des parenthèses superflues
        if (q.startsWith('(') && q.endsWith(')')) {
            let inner = q.slice(1, -1);
            if (isBalanced(inner)) return Engine.eval(inner);
        }

        // 2. Opérateurs Binaires (Union, Intersection, etc.)
        const ops = ['∪', '∩', '−', '×', '⋈'];
        let balance = 0;
        for (let i = q.length - 1; i >= 0; i--) {
            if (q[i] === ')') balance++; 
            if (q[i] === '(') balance--;
            if (balance === 0 && ops.includes(q[i])) {
                return Engine.binary(Engine.eval(q.slice(0, i).trim()), Engine.eval(q.slice(i + 1).trim()), q[i]);
            }
        }

        // 3. Sélection (Sigma : σ condition (table))
        if (q.startsWith('σ')) {
            // Regex améliorée pour capturer la condition et le contenu des parenthèses
            let m = q.match(/^σ\s+(.+?)\s*\((.*)\)$/);
            if (m) return Engine.selection(Engine.eval(m[2]), m[1]);
        }

        // 4. Projection (Pi : π col1,col2 (table))
        if (q.startsWith('π')) {
            let m = q.match(/^π\s+([^()]+)\s*\((.*)\)$/);
            if (m) return Engine.projection(Engine.eval(m[2]), m[1]);
        }

        // 5. Accès à la base de données
        if (typeof DB !== 'undefined' && DB[q]) return DB[q];
        
        // Correction : Ajout des backticks ici
        throw `TABLE "${q}" NOT FOUND.`;
    },

    binary: (t1, t2, op) => {
        const str = r => JSON.stringify(r);
        if (op === '∪') {
            const combined = [...t1, ...t2].map(str);
            return [...new Set(combined)].map(JSON.parse);
        }
        if (op === '∩') return t1.filter(r => t2.some(r2 => str(r2) === str(r)));
        if (op === '−') return t1.filter(r => !t2.some(r2 => str(r2) === str(r)));
        if (op === '×') { 
            let res = []; 
            t1.forEach(r1 => t2.forEach(r2 => res.push({...r1, ...r2}))); 
            return res; 
        }
        if (op === '⋈') { // Jointure naturelle
            if (!t1.length || !t2.length) return [];
            let com = Object.keys(t1[0]).filter(k => Object.keys(t2[0]).includes(k));
            let res = []; 
            t1.forEach(r1 => t2.forEach(r2 => { 
                if (com.every(c => r1[c] === r2[c])) res.push({...r1, ...r2}); 
            }));
            return res;
        }
        return [];
    },

    selection: (t, cond) => {
        // Regex corrigée pour accepter plus de caractères dans les noms de colonnes
        let match = cond.match(/([^><=]+)\s*([><=]+)\s*(.*)/);
        if (!match) throw "Selection Syntax Error (Use: Col = Val)";
        
        let [_, col, op, val] = match;
        col = col.trim();
        val = val.trim().replace(/['"]/g, "");
        
        return t.filter(r => {
            let v1 = r[col];
            let v2 = isNaN(val) || val === "" ? val : Number(val);
            if (op === '=') return v1 == v2;
            if (op === '>') return v1 > v2;
            if (op === '<') return v1 < v2;
            return false;
        });
    },

    projection: (t, cols) => {
        if (!t.length) return [];
        let list = cols.split(',').map(c => c.trim());
        return t.map(r => { 
            let n = {}; 
            list.forEach(c => n[c] = r[c]); 
            return n; 
        });
    }
};

function isBalanced(s) { 
    let b = 0; 
    for (let c of s) { 
        if (c === '(') b++; 
        if (c === ')') b--; 
        if (b < 0) return false; 
    } 
    return b === 0; 
}