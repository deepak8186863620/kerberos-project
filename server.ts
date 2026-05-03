import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import jwt from "jsonwebtoken";

// --- Kerberos Component Constants (Simulating Shared Keys) ---
// In real Kerberos, these would be symmetric keys known only to the entities involved.
const TGS_SECRET = "as-tgs-shared-secret-key"; 
const SERVICE_SECRET = "tgs-service-shared-secret-key";
const CLIENT_AS_SECRET = "client-as-password-hash"; // Simulated user password-derived key

const PORT = 3000;

async function startServer() {
  const app = express();
  app.use(express.json());

  // --- API Routes ---

  /**
   * STEP 1: Authentication Server (AS)
   * The user logs in. If valid, the AS returns a Ticket Granting Ticket (TGT).
   * Note: In real Kerberos, the TGT is encrypted with the TGS's secret key.
   */
  app.post("/api/as/login", (req, res) => {
    const { username, password } = req.body;
    console.log(`\n[AS] Received login request for user: ${username}`);

    // Simplified user validation
    if (username === "demo" && password === "kerberos123") {
      console.log("[AS] User verified. Generating TGT...");

      // The TGT contains user info and is signed by the TGS secret.
      // This means the client can't read it (unless they have the TGS key), 
      // they just pass it to the TGS.
      const tgt = jwt.sign(
        { 
          username, 
          type: "TGT",
          timestamp: Date.now(),
          clientIp: req.ip 
        }, 
        TGS_SECRET, 
        { expiresIn: "10m" }
      );

      console.log("[AS] Sending TGT back to client.");
      res.json({ 
        message: "Login successful (AS Step Completed)",
        tgt 
      });
    } else {
      console.log("[AS] Login failed: Invalid credentials.");
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  /**
   * STEP 2: Ticket Granting Server (TGS)
   * The client sends the TGT to ask for a Service Ticket for a specific service.
   */
  app.post("/api/tgs/ticket", (req, res) => {
    const { tgt, serviceId } = req.body;
    console.log(`\n[TGS] Received request for service: ${serviceId}`);

    try {
      // TGS verifies the TGT using its own secret key.
      const decodedTgt: any = jwt.verify(tgt, TGS_SECRET);
      console.log(`[TGS] TGT is valid for user: ${decodedTgt.username}`);

      // If TGT is valid, TGS creates a Service Ticket encrypted with the Service's secret key.
      const serviceTicket = jwt.sign(
        { 
          username: decodedTgt.username, 
          serviceId: serviceId,
          type: "ServiceTicket",
          timestamp: Date.now()
        }, 
        SERVICE_SECRET, 
        { expiresIn: "5m" }
      );

      console.log("[TGS] Generated Service Ticket. Sending to client.");
      res.json({ 
        message: "Service Ticket issued (TGS Step Completed)",
        serviceTicket 
      });
    } catch (err: any) {
      console.log("[TGS] Error verifying TGT:", err.message);
      res.status(403).json({ error: "Invalid or expired TGT" });
    }
  });

  /**
   * STEP 3: Service Server (Protected Resource)
   * The client presents the Service Ticket to access the actual data.
   */
  app.post("/api/service/data", (req, res) => {
    const { serviceTicket } = req.body;
    console.log("\n[Service Server] Received request with Service Ticket.");

    try {
      // The Service Server verifies the ticket using the secret key it shares with the TGS.
      const decodedTicket: any = jwt.verify(serviceTicket, SERVICE_SECRET);
      console.log(`[Service Server] Ticket valid for user: ${decodedTicket.username}`);

      // Grant access to protected data
      res.json({
        message: "Access Granted (Service Step Completed)",
        data: {
          secretInfo: "This is top secret data protected by Kerberos!",
          timestamp: new Date().toISOString(),
          requestedBy: decodedTicket.username
        }
      });
    } catch (err: any) {
      console.log("[Service Server] Error verifying Service Ticket:", err.message);
      res.status(403).json({ error: "Invalid or expired Service Ticket" });
    }
  });

  // --- Vite Middleware ---

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
    console.log(`\n--- Kerberos Simulation Initialized ---`);
    console.log(`1. AS (Auth Server) ready at /api/as/login`);
    console.log(`2. TGS (Ticket Granting Server) ready at /api/tgs/ticket`);
    console.log(`3. Service Server ready at /api/service/data`);
    console.log(`---------------------------------------\n`);
  });
}

startServer();
