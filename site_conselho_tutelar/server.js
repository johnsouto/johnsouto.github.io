const express = require('express');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.static(path.join(__dirname)));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

const db = new sqlite3.Database('conselho.sqlite', (err) => {
    if (err) {
        console.error('Erro ao conectar com o banco de dados:', err.message);
    } else {
        console.log('Conexão bem-sucedida com o banco de dados SQLite.');

        db.run(`CREATE TABLE IF NOT EXISTS denuncias (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nome TEXT,
            contato TEXT,
            denuncia TEXT,
            anonimo INTEGER,
            data_denuncia TEXT
        )`, (err) => {
            if (err) {
                console.error("Erro ao criar a tabela 'denuncias':", err.message);
            }
        });

        db.run(`CREATE TABLE IF NOT EXISTS agentes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE,
            password TEXT
        )`, (err) => {
            if (err) {
                console.error("Erro ao criar a tabela 'agentes':", err.message);
            } else {
                const novaSenha = 'conselho123';
                db.run(`INSERT OR IGNORE INTO agentes (username, password) VALUES (?, ?)`, ['agente', novaSenha], (err) => {
                    if (err) {
                        console.error("Erro ao inserir o agente padrão:", err.message);
                    }
                });
            }
        });
    }
});

app.post('/api/denuncias', (req, res) => {
    const { nome, contato, denuncia, anonimo } = req.body;
    const data_denuncia = new Date().toISOString();
    
    // A variável "descricao" no seu código original foi alterada para "denuncia" para consistência
    const stmt = db.prepare("INSERT INTO denuncias (nome, contato, denuncia, anonimo, data_denuncia) VALUES (?, ?, ?, ?, ?)");
    
    // O valor do checkbox "anonimo" é true/false, convertemos para 1/0
    stmt.run(nome, contato, denuncia, anonimo ? 1 : 0, data_denuncia, function(err) {
        if (err) {
            console.error('Erro ao inserir denúncia:', err.message);
            return res.status(500).json({ success: false, message: "Erro ao salvar denúncia." });
        }
        res.status(200).json({ success: true, message: "Denúncia enviada com sucesso!" });
    });
    stmt.finalize();
});

app.get('/api/denuncias', (req, res) => {
    // Note que a coluna foi renomeada para 'denuncia' no SELECT
    db.all("SELECT id, nome, contato, denuncia, anonimo, data_denuncia FROM denuncias ORDER BY data_denuncia DESC", [], (err, rows) => {
        if (err) {
            console.error('Erro ao buscar denúncias:', err.message);
            return res.status(500).json({ success: false, message: "Erro ao buscar denúncias." });
        }
        res.status(200).json({ success: true, denuncias: rows });
    });
});

app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    db.get('SELECT * FROM agentes WHERE username = ? AND password = ?', [username, password], (err, row) => {
        if (err) {
            return res.status(500).json({ success: false, message: "Erro no servidor." });
        }
        if (row) {
            // Sucesso no login
            res.status(200).json({ success: true, message: "Login bem-sucedido!" });
        } else {
            // Falha no login
            res.status(401).json({ success: false, message: "Credenciais inválidas." });
        }
    });
});

app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${3000}`);
});