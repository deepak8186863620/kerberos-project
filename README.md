# Mini Kerberos Authentication System

This project is an academic demonstration of the **Kerberos Authentication Flow**. It is built using Node.js, Express, and JSON Web Tokens (JWTs) to simulate Kerberos tickets.

It comes with a fully functioning backend API and a **beautiful React-based visualization frontend** to help you understand the flow step-by-step.

## How Kerberos Works (Simplified)
1. **AS (Authentication Server)**: Verifies your credentials and issues a **Ticket Granting Ticket (TGT)**.
2. **TGS (Ticket Granting Server)**: Verifies your TGT and issues a **Service Ticket** for the specific service you want to access.
3. **SS (Service Server)**: Validates your Service Ticket and grants you access to the protected resource.

## How to Run in VS Code

1. Open this folder (`mini-kerberos-auth-system`) in VS Code.
2. Open the terminal in VS Code (`Ctrl + \`` or `View > Terminal`).
3. Install the dependencies by running:
   ```bash
   npm install
   ```
4. Start the server by running:
   ```bash
   npm start
   ```
5. You should see logs indicating the server is running on port `3000`.

## Testing the Application

### Option 1: Frontend Visualizer (Recommended!)
We have included a stunning React visualizer to test the flow interactively.
Open your browser and navigate to:
**http://localhost:3000/**

You can login with the test credentials:
- **Username**: `alice`
- **Password**: `password123`
*(Or try `bob` with `securepass`)*

### Option 2: Postman / API Testing
If you want to test the raw API endpoints, follow these steps:

#### Step 1: Login (Get TGT)
- **POST** `http://localhost:3000/as/login`
- **Body** (JSON):
  ```json
  {
      "username": "alice",
      "password": "password123"
  }
  ```
- *Copy the `tgt` from the response.*

#### Step 2: Request Service Ticket
- **POST** `http://localhost:3000/tgs/request-service`
- **Body** (JSON):
  ```json
  {
      "tgt": "<PASTE_TGT_HERE>",
      "serviceName": "data-service"
  }
  ```
- *Copy the `serviceTicket` from the response.*

#### Step 3: Access Protected Service
- **GET** `http://localhost:3000/service/data`
- **Headers**:
  - `Authorization`: `Bearer <PASTE_SERVICE_TICKET_HERE>`

Enjoy exploring the Kerberos flow!
