E-Commerce Backend API

A RESTful backend for an e-commerce application built with Node.js, Express, and Prisma ORM (SQLite database). Supports user authentication, product management, cart, orders, and invoice generation.

Features
-User registration and login with role-based access (USER / ADMIN)
-Admin-only product creation, update, and deletion
-Product listing for all users
-Cart functionality for authenticated users
-Order creation with transactional inventory management
-Automatic invoice generation (PDF) for completed orders
-Full API response standardization (success, data, message)


Tech Stack

-Backend: Node.js, Express
-Database: SQLite (via Prisma ORM)
-Authentication: JWT (JSON Web Tokens)
-Testing Tools: Thunder Client / Postman
-Other Libraries: bcrypt, uuid, dotenv, nodemon

Project Structure
ecommerce-backend/
├─ src/
│  ├─ controllers/       # API logic
│  ├─ routes/            # Route definitions
│  ├─ middlewares/       # Auth & admin middleware
│  ├─ db/                # Prisma client setup
│  ├─ utils/             # Helpers (e.g., invoice generation)
│  └─ server.js          # App entry point
├─ prisma/
│  └─ schema.prisma      # Database schema
├─ .env                  # Environment variables
├─ package.json
└─ README.md

Installation & Setup
1. Clone the repository:
git clone <your-github-repo-url>
cd ecommerce-backend

2. Install dependencies:
npm install

3. Set up environment variables:
Create a .env file at the project root:
DATABASE_URL="file:./dev.db"
JWT_SECRET="your_jwt_secret_key"

4. Set up the database:
npx prisma migrate dev --name init
npx prisma generate

5. Run the development server:
npm run dev
Server runs at: http://localhost:4000

API Endpoints
Health Check
GET /health
Response: { success: true, uptime: <number>, time: <ISO string> }

Authentication
POST /api/auth/register
POST /api/auth/login

Products
GET    /api/products        # List all products
POST   /api/products        # Create product (Admin only)
PUT    /api/products/:id    # Update product (Admin only)
DELETE /api/products/:id    # Delete product (Admin only)

Cart
GET  /api/cart               # Get current user’s cart
POST /api/cart               # Add item to cart
PUT  /api/cart/:id           # Update cart item
DELETE /api/cart/:id         # Remove item from cart

Orders
POST /api/orders/checkout    # Create order from cart
GET  /api/orders             # List current user orders
GET  /api/admin/orders       # List all orders (Admin only)
GET  /api/orders/:id         # Get order details

Testing
-Use Thunder Client or Postman.
-Add Authorization: Bearer <JWT> header for protected endpoints.

Example flow:
-Register a new user / login
-Add products (admin)
-Add items to cart
-Checkout order
-Fetch order and invoice

Notes
-Admin-only endpoints are protected using JWT and role-based middleware.
-Inventory is automatically decremented on checkout.
-Invoices are stored in /invoices folder as PDF files.
-Tokens expire in 1 hour; re-login to generate a new token.

License
This project is open-source and free to use.