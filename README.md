# Ledger — MERN expense tracker

Ledger is a personal expense tracker built with MongoDB, Express, React and Node.js. Track income and expenses in INR, check your monthly balance and see which categories account for the most spending.

![December dashboard with fictional transactions and spending by category](docs/dashboard.png)

## Features

- Add income and expenses with a description, amount in INR, category and date.
- Edit a record or confirm its deletion. The form preserves your entries while you correct validation errors.
- Switch between all time and a month with recorded activity. Balance equals income minus expenses for that period.
- Search descriptions and categories or filter by transaction type. These filters narrow the list on the Transactions screen.
- Compare expense categories by amount and percentage on desktop or mobile.

## Run locally

Use Node.js 24 with npm, Git and Docker Desktop running Linux containers. Docker Compose starts MongoDB 8.0. The API and React app run directly on your computer.

```powershell
git clone https://github.com/sahupratima1322/Expense-Tracker-MERN.git
cd Expense-Tracker-MERN
docker compose up -d
npm.cmd --prefix backend ci
npm.cmd --prefix frontend ci
```

Create `backend/.env` with these two lines. Git ignores this local file.

```dotenv
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/expense_tracker
```

In one terminal at the repository root, start the API.

```powershell
npm.cmd --prefix backend start
```

Once MongoDB connects, start Vite in another terminal at the repository root.

```powershell
npm.cmd --prefix frontend run dev
```

Open the URL printed by Vite, usually [localhost:5173](http://localhost:5173). Add your first transaction to populate the dashboard. If the API fails to connect, run `docker compose ps` and check `backend/.env`. Stop each server with Ctrl+C and use `docker compose stop` to stop MongoDB. The named volume retains the data.

## Architecture

1. React and Vite render the dashboard in `frontend/src/App.jsx`. The editor handles form input and confirmation. `ledger.js` converts amounts to integer paise for totals and groups expenses for the chart. CSS, Lucide icons and locally bundled Manrope provide the interface.
2. Axios sends JSON to the Node.js and Express API at `http://127.0.0.1:5000/api/transactions`. Set `VITE_API_URL` to the full collection URL if changing the API port.
3. Express validates requests in `backend/routes/transactionRoutes.js`. Mongoose applies the transaction schema and timestamps before persisting records in MongoDB. The server waits for the initial database connection before listening.

| Method | Path | Successful response |
| --- | --- | --- |
| GET | /api/transactions | 200 with your records |
| POST | /api/transactions | 201 with the saved record |
| PUT | /api/transactions/:id | 200 with the updated record |
| DELETE | /api/transactions/:id | 200 with confirmation |

Example POST or PUT body

```json
{
  "description": "Weekly groceries",
  "amount": 1850.50,
  "type": "expense",
  "category": "Food",
  "date": "2026-12-19"
}
```

Descriptions must contain 1–100 characters after trimming. Amounts must be positive JSON numbers below ₹1 billion with at most two decimal places. Type must be `income` or `expense`. The API checks supplied calendar dates and categories. Older records without these fields display their creation day and the category Other. Invalid input returns 400, and a missing record returns 404.

## Accounts

POST /api/auth/register accepts name, email and password (8 to 128 characters). POST /api/auth/login accepts email and password. Both return a user and token. Send Authorization: Bearer <token> for transactions, GET or PUT /api/auth/profile and POST /api/auth/logout.

## Testing

With MongoDB running, execute these from the repository root.

```powershell
npm.cmd --prefix backend test
npm.cmd --prefix frontend run lint
npm.cmd --prefix frontend run build
```

The Node integration test creates a uniquely named local test database, exercises CRUD, trimming, malformed IDs, missing records and invalid values, then removes that database.

To reproduce a browser check, start with an empty month. Add ₹1,000 in income and ₹250.50 for Food. Verify a ₹749.50 balance. Open Transactions and search for Food. Return to Overview to check your balance. Edit the expense to ₹300, reload and verify ₹700 remains. Cancel deletion once, then confirm it and verify the balance returns to ₹1,000.

## Local usage

Create a profile with your name, email and password. Use Profile to edit your name or sign out. Sessions last up to 24 hours and use browser session storage. Keep the API and MongoDB on loopback for local development. Records created before accounts were introduced remain in MongoDB without an owner and are hidden from all accounts. The dashboard filters transactions in the browser. Refresh the page to see changes made in another tab.

## Code0 development activities

The [Code0 VS Code extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) supported three development activities.

| Activity | Review focus | Verification |
| --- | --- | --- |
| Backend review | Request validation and error handling across all four transaction routes | Tested create, read, update and delete operations in Postman. |
| React review | Form validation, Axios requests and state updates | Checked transaction creation, editing and deletion in the browser. |
| Test planning | Valid and invalid inputs, API responses and MongoDB connectivity | Used the checklist for manual testing and identified cases for repeat testing. |
