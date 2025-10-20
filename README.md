# URL Shortener Project

A Node.js-based URL shortener application built with Express.js, PostgreSQL, and Drizzle ORM. This project allows users to create shortened URLs, manage their URL codes, and redirect to original URLs.

## 🚀 Features

- **User Authentication**: Sign up and login with JWT tokens
- **URL Shortening**: Create short codes for long URLs
- **Custom Short Codes**: Option to provide custom short codes
- **URL Management**: View and delete your shortened URLs
- **URL Redirection**: Automatic redirection to original URLs
- **Password Security**: Salted password hashing with HMAC-SHA256
- **Input Validation**: Request validation using Zod schemas

## 🛠️ Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: Zod
- **Password Hashing**: Node.js crypto module (HMAC-SHA256)
- **Package Manager**: pnpm
- **Containerization**: Docker Compose

## 📋 Prerequisites

- Node.js (v18 or higher)
- pnpm package manager
- Docker and Docker Compose (for database)
- PostgreSQL (if not using Docker)

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone <repository-url>
cd URL-Shortner-project
```

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Environment Setup

Create a `.env` file in the root directory with the following variables:

```env
DATABASE_URL=postgresql://postgres:admin@localhost:5432/postgres
JWT_SECRET=your-super-secret-jwt-key-here
PORT=8000
```

### 4. Database Setup

#### Option A: Using Docker Compose (Recommended)

```bash
docker-compose up -d
```

#### Option B: Manual PostgreSQL Setup

1. Install PostgreSQL
2. Create a database named `postgres`
3. Update the `DATABASE_URL` in your `.env` file

### 5. Database Migration

```bash
pnpm run db:push
```

### 6. Start the Development Server

```bash
pnpm run dev
```

The server will start on `http://localhost:8000` (or the port specified in your `.env` file).

## 📊 Database Schema

### Users Table

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name VARCHAR(55) NOT NULL,
  last_name VARCHAR(55),
  email VARCHAR(255) NOT NULL UNIQUE,
  password TEXT NOT NULL,
  salt TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP
);
```

### URLs Table

```sql
CREATE TABLE urls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(155),
  target_url TEXT NOT NULL,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP
);
```

## 🔌 API Endpoints

### Base URL

```
http://localhost:8000
```

### Health Check

#### GET /

Check if the server is running.

**Response:**

```json
{
  "status": "Server is up and running ..."
}
```

---

### User Authentication

#### POST /user/signup

Create a new user account.

**Request Body:**

```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "password": "password123"
}
```

**Response (201):**

```json
{
  "status": "success",
  "user": "user-uuid-here"
}
```

**Error Response (400):**

```json
{
  "error": "User with email: john.doe@example.com already exists!"
}
```

#### POST /user/login

Authenticate user and get JWT token.

**Request Body:**

```json
{
  "email": "john.doe@example.com",
  "password": "password123"
}
```

**Response (200):**

```json
{
  "token": "jwt-token-here"
}
```

**Error Response (400):**

```json
{
  "error": "User with email: john.doe@example.com does not exists"
}
```

---

### URL Management

#### POST /shorten

Create a shortened URL. **Requires Authentication.**

**Headers:**

```
Authorization: Bearer <jwt-token>
```

**Request Body:**

```json
{
  "url": "https://www.example.com/very/long/url/path",
  "code": "custom-code" // Optional - if not provided, auto-generated
}
```

**Response (201):**

```json
{
  "id": "url-uuid-here",
  "shortCode": "custom-code",
  "targetURL": "https://www.example.com/very/long/url/path"
}
```

#### GET /codes

Get all shortened URLs for the authenticated user. **Requires Authentication.**

**Headers:**

```
Authorization: Bearer <jwt-token>
```

**Response (200):**

```json
{
  "codes": [
    {
      "id": "url-uuid-1",
      "shortCode": "abc123",
      "targetURL": "https://example.com",
      "userId": "user-uuid",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": null
    }
  ]
}
```

#### DELETE /:id

Delete a shortened URL by ID. **Requires Authentication.**

**Headers:**

```
Authorization: Bearer <jwt-token>
```

**Response (200):**

```json
{
  "deleted": true
}
```

#### GET /:shortCode

Redirect to the original URL using the short code. **No authentication required.**

**Response:**

- **302 Redirect** to the original URL
- **404 Not Found** if short code doesn't exist

---

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

### Token Structure

```json
{
  "id": "user-uuid",
  "iat": 1234567890,
  "exp": 1234567890
}
```

## 🛡️ Security Features

- **Password Hashing**: Uses HMAC-SHA256 with random salt
- **JWT Authentication**: Secure token-based authentication
- **Input Validation**: All requests are validated using Zod schemas
- **SQL Injection Protection**: Uses Drizzle ORM with parameterized queries
- **CORS Ready**: Express.js setup ready for CORS configuration

## 📝 Available Scripts

```bash
# Start development server with auto-reload
pnpm run dev

# Push database schema changes
pnpm run db:push

# Open Drizzle Studio (database GUI)
pnpm run db:studio

# Run tests (when implemented)
pnpm test
```

## 🐳 Docker Support

The project includes Docker Compose configuration for easy database setup:

```yaml
services:
  db:
    image: postgres
    restart: always
    environment:
      POSTGRES_PASSWORD: admin
      POSTGRES_USER: postgres
      POSTGRES_DB: postgres
    ports:
      - 5432:5432
    volumes:
      - db_data:/var/lib/postgresql/data
```

## 📁 Project Structure

```
URL-Shortner-project/
├── db/
│   └── index.js              # Database connection
├── drizzle/
│   ├── 0000_melted_nebula.sql # Migration files
│   └── meta/                 # Drizzle metadata
├── middleware/
│   └── auth.middleware.js    # Authentication middleware
├── models/
│   ├── index.js              # Model exports
│   ├── user.model.js         # User schema
│   └── url.model.js          # URL schema
├── routes/
│   ├── user.routes.js        # User endpoints
│   └── url.routes.js         # URL endpoints
├── services/
│   ├── user.service.js       # User business logic
│   └── url.service.js        # URL business logic
├── utils/
│   ├── hash.js               # Password hashing utilities
│   └── token.js              # JWT utilities
├── validation/
│   ├── request.validation.js # Request schemas
│   └── token.validaton.js    # Token schemas
├── docker-compose.yml        # Docker configuration
├── drizzle.config.js         # Drizzle configuration
├── index.js                  # Application entry point
└── package.json              # Dependencies and scripts
```

## 🔧 Configuration

### Environment Variables

| Variable       | Description                  | Default  |
| -------------- | ---------------------------- | -------- |
| `DATABASE_URL` | PostgreSQL connection string | Required |
| `JWT_SECRET`   | Secret key for JWT signing   | Required |
| `PORT`         | Server port                  | 8000     |

### Drizzle Configuration

The project uses Drizzle ORM with the following configuration:

- **Dialect**: PostgreSQL
- **Schema Location**: `./models/index.js`
- **Migration Output**: `./drizzle/`

## 🚀 Deployment

### Production Considerations

1. **Environment Variables**: Set secure values for `JWT_SECRET` and `DATABASE_URL`
2. **Database**: Use a managed PostgreSQL service (AWS RDS, Google Cloud SQL, etc.)
3. **Process Manager**: Use PM2 or similar for process management
4. **Reverse Proxy**: Use Nginx or similar for load balancing
5. **HTTPS**: Ensure SSL/TLS certificates are configured
6. **Rate Limiting**: Implement rate limiting for API endpoints
7. **Logging**: Add comprehensive logging and monitoring

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 🆘 Support

If you encounter any issues or have questions, please:

1. Check the existing issues in the repository
2. Create a new issue with detailed information
3. Include error messages, steps to reproduce, and environment details

---

**Happy URL Shortening! 🎉**
