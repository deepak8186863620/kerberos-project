const express = require('express');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(express.json());
app.use(cors());

// Serve static frontend visualizer
app.use(express.static(path.join(__dirname, 'public')));

// === KERBEROS DEMO SECRETS ===
// In a real Kerberos system, symmetric keys derived from passwords are used.
// Here we use JWT secrets to simulate the trust between the servers.
const AS_TGS_SECRET = 'super-secret-key-shared-between-as-and-tgs'; 
const TGS_SERVICE_SECRET = 'super-secret-key-shared-between-tgs-and-service';

// Mock User Database
const users = {
    'alice': 'password123',
    'bob': 'securepass'
};

// ==========================================
// 1. Authentication Server (AS)
// ==========================================
// The user authenticates with the AS to get a Ticket Granting Ticket (TGT).
app.post('/as/login', (req, res) => {
    const { username, password } = req.body;
    console.log(`\n[AS] Login request received for user: ${username}`);

    if (users[username] && users[username] === password) {
        console.log(`[AS] Authentication successful. Generating TGT...`);
        
        // Generate Ticket Granting Ticket (TGT)
        // Valid for a longer time (e.g., 10 minutes)
        const tgt = jwt.sign(
            { username, type: 'TGT' }, 
            AS_TGS_SECRET, 
            { expiresIn: '10m' }
        );

        res.json({
            message: 'Authentication successful',
            tgt: tgt
        });
    } else {
        console.log(`[AS] Authentication failed. Invalid credentials.`);
        res.status(401).json({ error: 'Invalid credentials' });
    }
});

// ==========================================
// 2. Ticket Granting Server (TGS)
// ==========================================
// The user requests a Service Ticket by providing the TGT.
app.post('/tgs/request-service', (req, res) => {
    const { tgt, serviceName } = req.body;
    console.log(`\n[TGS] Request for service '${serviceName}' received.`);

    if (!tgt) {
        return res.status(400).json({ error: 'TGT is required' });
    }

    try {
        // Verify the TGT
        const decodedTgt = jwt.verify(tgt, AS_TGS_SECRET);
        
        if (decodedTgt.type !== 'TGT') {
            throw new Error('Invalid ticket type');
        }

        console.log(`[TGS] TGT verified for user: ${decodedTgt.username}. Generating Service Ticket...`);

        // Generate Service Ticket
        // Valid for a shorter time (e.g., 2 minutes)
        const serviceTicket = jwt.sign(
            { username: decodedTgt.username, service: serviceName, type: 'ServiceTicket' },
            TGS_SERVICE_SECRET,
            { expiresIn: '2m' }
        );

        res.json({
            message: 'Service ticket granted',
            serviceTicket: serviceTicket
        });

    } catch (error) {
        console.log(`[TGS] TGT verification failed: ${error.message}`);
        res.status(401).json({ error: 'Invalid or expired TGT' });
    }
});

// ==========================================
// 3. Service Server (Protected API)
// ==========================================
// The user accesses the service using the Service Ticket.
app.get('/service/data', (req, res) => {
    // Usually sent in Authorization header: Bearer <token>
    const authHeader = req.headers.authorization;
    console.log(`\n[Service] Request to access protected data received.`);

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Service Ticket is required' });
    }

    const serviceTicket = authHeader.split(' ')[1];

    try {
        // Verify the Service Ticket
        const decodedTicket = jwt.verify(serviceTicket, TGS_SERVICE_SECRET);

        if (decodedTicket.type !== 'ServiceTicket') {
            throw new Error('Invalid ticket type');
        }

        // Validate if the ticket is meant for this specific service
        if (decodedTicket.service !== 'data-service') {
            throw new Error('Ticket not valid for this service');
        }

        console.log(`[Service] Service Ticket verified for user: ${decodedTicket.username}. Granting access.`);
        
        res.json({
            message: 'Access Granted!',
            data: {
                secretInfo: 'This is highly classified data that only authenticated users can see.',
                user: decodedTicket.username
            }
        });

    } catch (error) {
        console.log(`[Service] Service Ticket verification failed: ${error.message}`);
        res.status(401).json({ error: 'Invalid or expired Service Ticket' });
    }
});

// Fallback to route to index.html
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`\n======================================`);
    console.log(`Mini Kerberos System is running!`);
    console.log(`Backend APIs: http://localhost:${PORT}`);
    console.log(`Frontend Visualizer: http://localhost:${PORT}`);
    console.log(`======================================\n`);
});
