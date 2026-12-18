# Expense Tracker – MERN Stack

A simple and responsive Expense Tracker application built using the MERN stack. It helps users manage their income and expenses, track their balance, and perform CRUD operations.

## Features

- Add income and expense transactions.
- View all transactions.
- Edit existing transactions.
- Delete transactions with confirmation.
- Automatically calculate total income, total expenses, and balance.
- Store transaction data in MongoDB.
- Validate transaction details on the backend.
- Display error messages when API requests fail.
- Responsive user interface.

## Technology Stack

**Frontend**

- React.js
- Vite
- Axios
- HTML
- CSS
- JavaScript

**Backend**

- Node.js
- Express.js
- Mongoose

**Database**

- MongoDB

**Development Tools**

- Visual Studio Code
- Code0 AI extension
- Postman
- MongoDB Compass
- Git and GitHub

## Project Structure

```text
Frigga_MERN_Assessment/
│
├── backend/
│   ├── models/
│   │   └── Transaction.js
│   ├── routes/
│   │   └── transactionRoutes.js
│   ├── .env
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   └── package.json
│
└── README.md
```

## Application Architecture

The application follows a client-server architecture.

1. The user interacts with the React frontend.
2. Axios sends HTTP requests to the Express backend.
3. Express handles API requests through transaction routes.
4. Mongoose communicates with MongoDB.
5. MongoDB stores transaction records.
6. The backend sends responses to the frontend, which updates the UI.

## Installation and Setup

### Prerequisites

Install the following before running the project:

- Node.js and npm
- MongoDB Community Server
- Visual Studio Code

### 1. Clone the repository

````bash
git clone https://github.com/sahupratima1322/Expense-Tracker-MERN.git
cd Expense-Tracker-MERN

### 2. Backend setup

Open a terminal:

```bash
cd backend
npm install
````

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/expense_tracker
```

Start the backend:

```bash
node server.js
```

Expected console messages:

```text
Server is running on port 5000
MongoDB Connected Successfully!
```

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
npm install axios
npm run dev
```

Open the Vite URL displayed in the terminal, usually:

```text
http://localhost:5173
```

## API Endpoints

Base URL:

```text
http://localhost:5000/api/transactions
```

| Method | Endpoint                | Description            |
| ------ | ----------------------- | ---------------------- |
| GET    | `/api/transactions`     | Fetch all transactions |
| POST   | `/api/transactions`     | Add a transaction      |
| PUT    | `/api/transactions/:id` | Update a transaction   |
| DELETE | `/api/transactions/:id` | Delete a transaction   |

### Transaction Data

```json
{
  "description": "Monthly Salary",
  "amount": 50000,
  "type": "income"
}
```

The transaction type must be either `income` or `expense`.

## Validation and Error Handling

- Description is required and cannot be empty.
- Amount must be a valid number greater than zero.
- Transaction type must be `income` or `expense`.
- Invalid MongoDB transaction IDs are rejected.
- Missing transactions return an appropriate not-found response.
- Backend errors are handled and returned as JSON responses.

## Testing

The following functionality was manually tested during development:

- Fetching transactions using GET.
- Adding transactions using POST.
- Updating transactions using PUT.
- Deleting a transaction using DELETE.
- Connecting the backend to MongoDB.
- Displaying saved transaction data in the React frontend.
- Updating the transaction form and summary after editing.

Additional testing checklist areas prepared with Code0 include invalid inputs, API error scenarios, database connectivity, and responsive UI checks.

## Code0 AI Usage

Code0 was used as an AI-assisted development and review tool during the project.

### Activity 1: Backend Code Review

**Prompt used:**

"Review my Expense Tracker backend code in transactionRoutes.js. Analyze all four APIs: GET, POST, PUT and DELETE. Check validation, error handling, security and code quality. Explain any issues and suggest improvements. Do not modify my code automatically."

**How it helped:**

- Reviewed all four CRUD APIs.
- Identified validation and error-handling improvements.
- Highlighted security considerations such as authentication and ownership checks.
- Suggested improvements for code quality.

**Independent verification:** Reviewed the suggestions and manually tested the CRUD APIs using Postman.

### Activity 2: Frontend Code Review

**Prompt used:**

"Review my React Expense Tracker frontend in App.jsx. Analyze form validation, API integration using Axios, state management, error handling, edit and delete functionality, and component structure. Identify bugs and suggest improvements. Do not modify my code automatically."

**How it helped:**

- Reviewed React state management and form handling.
- Analyzed Axios API integration.
- Identified possible improvements in error handling and loading states.
- Suggested improvements for edit and delete functionality and component structure.

**Independent verification:** Reviewed the existing React code and manually verified the application in the browser.

### Activity 3: Testing Checklist

**Prompt used:**

"Analyze my Expense Tracker MERN project and prepare a practical testing checklist for all CRUD APIs and frontend functionality. Include positive test cases, negative test cases, validation tests, MongoDB connectivity checks, and expected results. Do not modify any files or code."

**How it helped:**

- Generated a practical testing checklist.
- Suggested positive and negative API test cases.
- Included MongoDB connectivity checks.
- Suggested frontend and validation test scenarios.

**Independent verification:** Used the checklist as a testing reference and manually verified the main CRUD functionality.

**Note:** Code0 was used for code review and testing guidance. The application code was reviewed and implemented independently.

## Current Limitations

- This is a single-user demonstration application.
- User authentication and authorization are not implemented.
- The frontend currently uses a local backend URL.
- Pagination and transaction filtering are not implemented.

## Future Improvements

- Add user registration and login.
- Add user-specific transaction records.
- Add transaction filtering by date and type.
- Add charts and monthly expense reports.
- Deploy the application online.

## Author

Developed as part of the Software Developer Intern technical assessment.

**Project:** Expense Tracker  
**Technology:** MERN Stack
