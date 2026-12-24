# Gestione Permessi

[English](README.md) · **Italiano**

Un'app web full-stack per gestire le richieste di permesso. I dipendenti inviano le richieste, i responsabili le approvano o le rifiutano e controllano i totali di ogni persona.

![Gestione Permessi](docs/screenshot.jpg)

## Funzioni

**Dipendenti**

- Registrazione e accesso
- Invio di una richiesta con categoria, date e motivazione
- Modifica delle date o eliminazione, finché la richiesta è in attesa

**Responsabili**

- Vedono le richieste di tutti i dipendenti, le approvano o le rifiutano
- Eliminano le richieste approvate
- Aprono un report per dipendente, filtrato per mese e anno, con i giorni approvati, in attesa e rifiutati

![Report](docs/report.jpg)

L'interfaccia è in italiano, con tema chiaro e scuro.

## Tecnologie

| Parte | Tecnologie |
|---|---|
| `frontend/` | Angular 21, PrimeNG, RxJS |
| `backend/` | Node.js, Express 5, TypeScript, Passport, class-validator |
| Database | MongoDB con Mongoose |

L'accesso usa i JWT: un token di accesso da 15 minuti e uno di rinnovo da 7 giorni, sostituito a ogni utilizzo. Quando il token di accesso scade, il frontend rinnova la sessione da solo.

## Uso in locale

Servono [Node.js](https://nodejs.org/) 22.12 o successivo e MongoDB attivo sul computer.

**1. Backend**

```bash
git clone https://github.com/LorenzoDam99/leave-requests-app.git
cd leave-requests-app/backend
npm install
cp .env.example .env
```

Apri `.env` e imposta `JWT_SECRET` con una stringa lunga e casuale. Poi crea le categorie e avvia il server:

```bash
npm run seed
npm start
```

**2. Frontend**, in un secondo terminale

```bash
cd leave-requests-app/frontend
npm install
npm start
```

Apri `http://localhost:4200` e registrati.

**3. Un account da responsabile**

La pagina di registrazione crea sempre dipendenti. Per creare un responsabile, chiama l'API:

```bash
curl -X POST http://localhost:3000/api/utenti/register \
  -H "Content-Type: application/json" \
  -d '{"firstName":"Giulia","lastName":"Ferri","username":"giulia@example.com","password":"Example-123!","role":"Responsabile"}'
```

## API

| Metodo | Percorso | Chi | Cosa fa |
|---|---|---|---|
| `POST` | `/api/utenti/register` | Chiunque | Crea un account |
| `POST` | `/api/utenti/login` | Chiunque | Accede e restituisce i token |
| `POST` | `/api/utenti/refresh` | Chiunque | Rinnova i token |
| `GET` | `/api/users/me` | Chi ha fatto l'accesso | Utente corrente |
| `GET` | `/api/categorie` | Chi ha fatto l'accesso | Categorie |
| `GET` | `/api/richieste` | Chi ha fatto l'accesso | Le proprie richieste, o tutte per i responsabili |
| `GET` | `/api/richieste/:id` | Autore, responsabili | Una richiesta |
| `POST` | `/api/richieste` | Dipendenti | Nuova richiesta |
| `PUT` | `/api/richieste/:id` | Autore | Cambia le date finché è in attesa |
| `DELETE` | `/api/richieste/:id` | Autore, responsabili | Elimina le proprie in attesa, o le approvate per i responsabili |
| `GET` | `/api/richieste/da-approvare` | Responsabili | Richieste in attesa |
| `PUT` | `/api/richieste/:id/approva` | Responsabili | Approva |
| `PUT` | `/api/richieste/:id/rifiuta` | Responsabili | Rifiuta |
| `GET` | `/api/richieste/aggregato` | Responsabili | Report per dipendente |

## Limiti

Il progetto nasce come simulazione d'esame, quindi non è pronto per un uso reale:

- Chi chiama direttamente l'API di registrazione può scegliere il ruolo di responsabile.
- I giorni sono la differenza tra le due date, quindi una richiesta che inizia e finisce lo stesso giorno vale 0.
- Alcuni errori, come una richiesta inesistente, vengono restituiti con stato 500.
