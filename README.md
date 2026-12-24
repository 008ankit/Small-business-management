# Bizora – Universal Business Management Platform

## 1. Project Name and Description

**Bizora** is a web-based Universal Business Management Platform designed to help small businesses manage their daily business operations through a single application.

The application provides a centralized system for managing products, customers, sales, purchases, expenses, inventory, and business reports. It helps business owners maintain organized records, monitor business performance, and manage their operations efficiently.

Bizora also supports user authentication and account-specific data management, ensuring that each registered user can access and manage their own business information.

## 2. Features and Functionality

### User Authentication
- User registration and login.
- Secure password hashing.
- JWT-based authentication.
- Protected frontend routes and backend API endpoints.
- Logout functionality.
- Separate business data for different user accounts.

### Dashboard
- Overview of total products and customers.
- Total sales and revenue statistics.
- Purchase amount and total expenses.
- Inventory valuation.
- Low-stock product alerts.
- Recent sales overview.

### Product Management
- Add new products.
- View all available products.
- Update product information.
- Delete products.
- Manage product categories, prices, and quantities.
- Track minimum stock levels.
- SKU-based product identification.

### Customer Management
- Add and manage customer information.
- Store customer names, phone numbers, email addresses, and addresses.
- View, update, and delete customer records.
- Prevent duplicate phone numbers within an account.

### Sales Management
- Create sales transactions.
- Select customers and products.
- Calculate item subtotals and total amounts.
- Support multiple payment methods.
- Automatically update product stock after a sale.
- Generate unique invoice numbers.

### Purchase Management
- Record product purchases.
- Manage supplier information.
- Calculate purchase totals.
- Update inventory quantities automatically.
- Maintain purchase transaction records.

### Expense Management
- Record business expenses.
- Categorize expenses such as rent, electricity, transportation, salary, maintenance, and marketing.
- Track payment methods and expense dates.
- Update and delete expense records.

### Reports and Analytics
- View total sales and revenue.
- Analyze purchase expenditure.
- Monitor total business expenses.
- Calculate inventory value.
- View product-wise sales reports.
- Analyze category-wise expenses.
- View current inventory information.
- Monitor overall business cash flow.

### Business Settings
- Manage business profile information.
- Update business name and owner details.
- Maintain contact information and business address.
- Store GSTIN information.
- Configure low-stock alert thresholds.

## 3. Technologies Used

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Axios
- React Router DOM
- Lucide React

### Backend
- Node.js
- Express.js
- REST API
- JWT (JSON Web Token)
- bcryptjs

### Database
- MongoDB Atlas
- Mongoose ODM

### Development Tools
- Visual Studio Code
- Postman
- MongoDB Atlas
- npm
- Git and GitHub

## 4. Application Architecture

Bizora follows a client-server architecture using the MERN stack.

The frontend communicates with the backend through REST APIs. The backend handles authentication, business logic, data validation, and database operations. MongoDB Atlas stores user accounts and business records.

### Architecture Overview

```text
                 BIZORA APPLICATION
                         |
              +----------+----------+
              |                     |
         React Frontend         User Interface
              |
         Axios API Client
              |
         HTTP Requests
              |
         Express.js Server
              |
       JWT Authentication
              |
       Backend Controllers
              |
        Mongoose Models
              |
         MongoDB Atlas
              |
       Business Data Storage
```

### Project Structure

```text
Bizora/
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── services/
│       ├── styles/
│       ├── App.jsx
│       └── main.jsx
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── server.js
│   ├── .env
│   └── package.json
│
└── README.md
```

### Data Security

- Passwords are hashed using bcryptjs before storage.
- JWT tokens are used to authenticate API requests.
- Protected routes prevent unauthorized access.
- Each business record is associated with its respective user account.
- Backend queries restrict access to the authenticated user's records.

## 5. Setup and Installation Instructions

### Prerequisites

Install the following before setting up the project:

- Node.js (LTS version recommended).
- npm.
- MongoDB Atlas account.
- Visual Studio Code.
- Git (optional).

### Step 1: Clone the Repository

```bash
git clone <https://github.com/008ankit/Bizora.git>
```

Navigate to the project directory:

```bash
cd small-business-management-starter
```

### Step 2: Install Backend Dependencies

```bash
cd backend
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file inside the backend directory.

Add the following configuration:

```env
PORT=5000
MONGO_URL=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Replace the placeholder values with your MongoDB Atlas connection string and a secure JWT secret.

**Important:** Never upload your `.env` file or database credentials to GitHub.

### Step 4: Install Frontend Dependencies

Open another terminal:

```bash
cd frontend
npm install
```

## 6. Instructions to Run the Application

Both frontend and backend servers must be running.

### Start the Backend Server

Open a terminal:

```bash
cd backend
npm run dev
```

The backend server will run at:

```text
http://localhost:5000
```

### Start the Frontend Server

Open another terminal:

```bash
cd frontend
npm run dev
```

The frontend development server will usually run at:

```text
http://localhost:5173
```

### Access the Application

Open your browser and visit:

```text
http://localhost:5173
```

Register a new account or log in with an existing account to access the Bizora dashboard.

## 7. Screenshots and Demonstration

Add screenshots of the actual application to the repository to demonstrate its functionality.

Suggested screenshots:
![Landing Page](image.png)
![Features](image-1.png)
| Screenshot | Description |
|---|---|
| Landing Page | Application introduction and navigation |
| Signup Page | New user registration |
| Login Page | User authentication |
| Dashboard | Business overview and statistics |
| Products Page | Product and inventory management |
| Customers Page | Customer management |
| Sales Page | Sales transaction management |
| Purchases Page | Purchase and supplier management |
| Expenses Page | Expense tracking |
| Reports Page | Business analytics and reports |
| Settings Page | Business profile configuration |

### Adding Screenshots

Create a folder in the project root:

```text
screenshots/
```

Save your application screenshots inside it.

Then embed them in this README using Markdown:

```markdown
![Bizora Dashboard](screenshots/dashboard.png)

![Products Management](screenshots/products.png)

![Business Reports](screenshots/reports.png)
```

### Project Demonstration

Add your project demonstration video link here:

[Watch Bizora Demonstration](<your-demo-video-link>)

---

## 8. AI Development Experience – Code0

My overall experience using Code0 during the development of this project was good. It is an easy-to-use tool with several useful features that make the development process more convenient and efficient. One of its main advantages is its quick response and scanning time. It provides explanations in a clear, accurate, and well-structured manner, making it easier to understand different parts of the code.

However, I did experience some limitations, especially when explaining and reviewing code. Sometimes, the explanations did not cover the complete logic or the relationship between different files and components. During code reviews, it could occasionally overlook small errors, miss certain edge cases, or suggest changes without fully considering the existing project structure. In some situations, I also needed to provide additional instructions to get the exact explanation or modification I wanted.

Despite these limitations, its overall responses were helpful and generally well-organized. Another useful feature is its built-in ability to ask the user whether any changes are required. This makes the interaction more convenient, as users can request modifications and refine the results according to their requirements.

Overall, Code0 was a helpful AI development assistant that made coding, understanding code, and reviewing different parts of the project easier. Its simple interface, useful features, quick responses, and structured explanations contributed positively to my development experience.

## 9. Specific Tasks Performed Using Code0

I used Code0 for the following five major tasks during the development of this project:

1. **Code Review and File Integration:** Used Code0 to review project files, check the integration between frontend and backend components, and identify possible disconnections or inconsistencies between different files and modules.

2. **Error Analysis and Debugging:** Used Code0 to analyse errors encountered during development, identify their possible causes, suggest appropriate solutions, and assist in debugging.

3. **Database Integration and Technical Clarification:** Used Code0 to assist with database integration, verify communication between the application and the database, and clarify technical doubts related to code, functionality, and project implementation.

4. **Code Suggestions and Development:** Used Code0 to suggest suitable code snippets, functions, and implementation approaches for different features, helping me write code and develop new functionalities.

5. **Code Correction and Improvement:** Used Code0 to identify issues in existing code, suggest corrected versions, and improve the code to meet the project's requirements and work properly.
---

## Conclusion

Bizora provides a centralized platform for managing essential small-business operations. By combining inventory management, customer management, sales, purchases, expenses, and business analytics, the application aims to simplify everyday business activities and improve operational efficiency.

The project demonstrates the practical implementation of full-stack web development using React.js, Node.js, Express.js, and MongoDB.