const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const helmet = require('helmet');
const validator = require('validator');
const mysql = require('mysql');
const https = require('https');
const fs = require('fs');
const winston = require('winston');
const authenticateToken = require('./middleware/authenticateToken');

const app = express();
app.use(express.json());
app.use(helmet());

app.use(helmet.contentSecurityPolicy({
    directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        objectSrc: ["'none'"],
        upgradeInsecureRequests: [],
    }
}));

// ── LOGGER SETUP ──────────────────────────────────────
const logger = winston.createLogger({
    transports: [
        new winston.transports.Console(),
        new winston.transports.File({ filename: 'security.log' })
    ]
});

logger.info('Application started');

// ── DATABASE ──────────────────────────────────────────
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'userdb'
});

// ── LOGIN ROUTE ───────────────────────────────────────
app.post('/login', async function(req, res) {
    const { username, password } = req.body;

    if (!username || !password) {
        logger.warn(`Login attempt with missing credentials at ${new Date().toISOString()}`);
        return res.status(400).send("Missing credentials");
    }

    pool.query('SELECT * FROM admin WHERE username = ?', [username], async function(err, rows) {
        if (err || rows.length === 0) {
            logger.warn(`Failed login attempt for username: ${username} at ${new Date().toISOString()}`);
            return res.status(400).send("User not found");
        }

        logger.info(`Login attempt by ${username} at ${new Date().toISOString()}`);

        const isMatch = await bcrypt.compare(password, rows[0].password);
        if (isMatch) {
            logger.info(`Successful login: ${username}`);
            const token = jwt.sign(
                { id: rows[0].id, username: rows[0].username },
                'your-secret-key',
                { expiresIn: '1h' }
            );
            res.status(200).send({
                message: "Authentication successful",
                token: token
            });
        } else {
            logger.warn(`Wrong password entered for: ${username}`);
            return res.status(401).send("Invalid credentials");
        }
    });
});

// ── CREATE USER ───────────────────────────────────────
app.post('/create', authenticateToken, function(req, res) {
    var userData = {
        name: req.body.Name,
        studentID: req.body.StudentID,
        department: req.body.Department
    };
    pool.query('INSERT INTO user SET ?', userData, function(err) {
        if (err) {
            logger.error('Unable to insert user into database');
            return res.status(400).send("Unable to insert into database");
        }
        logger.info(`New user created: ${req.body.Name}`);
        res.status(200).send("User Added");
    });
});

// ── LIST USERS ────────────────────────────────────────
app.get('/list', authenticateToken, function(req, res) {
    pool.query('SELECT * FROM user', (err, result) => {
        if (err) {
            logger.error('Error fetching user list');
            return res.status(400).send("Error in Connection");
        }
        res.status(200).send(result);
    });
});

// ── DELETE USER ───────────────────────────────────────
app.delete('/delete/:id', authenticateToken, function(req, res) {
    pool.query('DELETE FROM user WHERE studentID = ?', [req.params.id], (err) => {
        if (err) {
            logger.warn(`Delete failed for ID: ${req.params.id}`);
            return res.status(400).send("User not found");
        }
        logger.info(`User deleted: ID ${req.params.id}`);
        pool.query('SELECT * FROM user', (err, result) => {
            if (err) return res.status(400).send("Error in Connection");
            res.status(200).send(result);
        });
    });
});

// ── HTTPS SERVER ──────────────────────────────────────
const httpsOptions = {
    key:  fs.readFileSync('key.pem'),
    cert: fs.readFileSync('cert.pem')
};

const httpsServer = https.createServer(httpsOptions, app);

httpsServer.listen(8443, () => {
    logger.info('HTTPS Server Listening on port 8443');
    console.log('HTTPS Server Listening on port 8443');
});