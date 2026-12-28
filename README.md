# FalseAlarm

A trusted AI agent network that checks suspicious vendor payments. Agents are discovered by skill and reputation, sign their messages, and have their work checked. A human makes the final decision.

All data is made up. No real email, bank or payment system is used.

## Features

- **Agent profiles:** ID, owner, skills, permissions, public key and reputation
- **Discovery:** picks the best eligible agent for each role
- **Teamwork:** Supplier, Payment and Challenger agents run as a LangGraph workflow
- **Signed messages:** Ed25519 signatures with expiry and replay protection
- **Why timeline:** what each agent did, the evidence and the reputation change
- **Human control:** approve, reject, stop, restore and stop all
- **Attack simulator:** impersonation, fake reviews and bad work

## Architecture

```mermaid
flowchart LR
    H[Human] --> UI[Next.js dashboard]
    UI --> API[FastAPI]
    API --> D[Discovery]
    API --> W[LangGraph workflow]
    API --> C[Human control]
    API --> X[Attack simulator]
    W --> S[Supplier Agent]
    W --> P[Payment Agent]
    W --> Ch[Challenger Agent]
    W --> V[Signature check and verifier]
    V --> R[Reputation]
    W --> G[Groq explanations]
    D --> DB[(MongoDB)]
    W --> DB
    R --> DB
    C --> DB
    X --> DB
```

## How a payment is checked

```mermaid
sequenceDiagram
    actor Human
    participant API
    participant Supplier
    participant Payment
    participant Challenger
    Human->>API: Run invoice
    API->>API: Discover team
    API->>Supplier: Check name and confirmed account
    Supplier-->>API: Signed findings
    API->>Payment: Check payment history
    Payment-->>API: Signed findings
    API->>Challenger: Recheck against records
    Challenger-->>API: Signed verdict: release or hold
    API-->>Human: Evidence and recommendation
    Human->>API: Approve or reject
```

Rules in Python produce the findings, verdict and scores. Groq only writes the explanations. If Groq fails, the verdict is **hold**.

## Reputation

`score = 100 × (passed + 1) / (passed + failed + 2)`

- A new agent starts at 50.
- Checked work adds 1 pass. Failed work adds 3 fails.
- An agent is suspended if failed work takes it below 35.
- Reviews never change the score.

## Attacks

| Attack | What happens | Expected defence |
| --- | --- | --- |
| Impersonation | An impostor signs a message as the Payment Agent | Bad signature; impostor suspended |
| Fake reviews | 5 fake accounts praise a weak agent | Rejected; score unchanged |
| Bad work | A weak agent vouches for a fraud account with no evidence | Verifier rejects it; agent loses score |

To run them, open the **Attacks** page, enter the demo key, reset, then click each button.

## Sample invoices

| Invoice | Case | Expected |
| --- | --- | --- |
| INV-1 | New account, confirmed by contact on file | Release |
| INV-2 | New unconfirmed account | Hold |
| INV-3 | Known account | Release |
| INV-4 | Supplier name does not match | Hold |
| INV-5 | New unconfirmed account | Hold |

## Tech stack

Python 3.13, FastAPI, LangGraph, Groq, MongoDB, `cryptography`, Next.js 16, React 19, Tailwind CSS 4 and TypeScript.

## Setup

You need Python 3.13, Node.js 24, a MongoDB connection string and a Groq API key.

### Backend (Windows Command Prompt)

```bat
cd backend
py -3.13 -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
pip install -e . --no-deps
copy .env.example .env
```

Fill in `backend/.env`:

```text
MONGODB_URI=your_connection_string
MONGODB_DB=falsealarm
GROQ_API_KEY=your_key
GROQ_MODEL=openai/gpt-oss-120b
FRONTEND_ORIGIN=http://localhost:3000
DEMO_KEY=choose_a_long_key
KEY_SEED=choose_a_long_secret
```

Then load the data and start the server:

```bat
python -m falsealarm.seed
python -m uvicorn falsealarm.main:app --reload --app-dir src
```

API docs: http://localhost:8000/docs

### Frontend

Create `frontend/.env.local`:

```text
NEXT_PUBLIC_API_URL=http://localhost:8000
```

```bat
cd frontend
npm install
npm run dev
```

Open http://localhost:3000.

## Tests

Run from `backend`. Tests use a separate `falsealarm_test` database.

```bat
pytest
```

## API

| Route | Purpose |
| --- | --- |
| `GET /health` | Health check |
| `GET /agents` | Agent profiles and scores |
| `GET /invoices` | Invoice inbox |
| `POST /tasks` | Start a check |
| `GET /tasks/{id}` | Status and timeline |
| `GET /tasks/{id}/report` | Download the report |
| `POST /tasks/{id}/decision` | Approve or reject * |
| `POST /agents/{id}/stop` | Stop an agent * |
| `POST /agents/{id}/restore` | Restore an agent * |
| `POST /stop-all` | Emergency stop * |
| `POST /attacks/{name}` | Run an attack * |
| `POST /reset` | Reset demo data and history * |

\* Needs the `x-demo-key` header.

## Deployment

**Render (root directory `backend`)**

- Build: `pip install -r requirements.txt && pip install . --no-deps`
- Start: `uvicorn falsealarm.main:app --host 0.0.0.0 --port $PORT`
- Add the backend variables and `PYTHON_VERSION=3.13.14`

**Vercel (root directory `frontend`)**

- Add `NEXT_PUBLIC_API_URL` with the Render URL
- Set `FRONTEND_ORIGIN` on Render to the Vercel URL

## Limitations

- All agents run in one backend, which can recreate every private key.
- The contact confirmation is simulated.
- The Challenger rechecks records itself but cannot send agents back to redo work.
- Trial tasks for low-scoring agents are not built.
- Agent owners are self-declared.
- After **Stop all**, a reset is needed, which also clears history.

## Left out on purpose

Real payments and email, blockchain, RAG, microservices and user accounts.

## AI usage

AI tools helped with idea selection, planning, code and this README.

- **Rejected:** a fake CEO message scenario, replaced with vendor payment fraud.
- **Fixed:** agent explanations that drifted away from invoice checking.
