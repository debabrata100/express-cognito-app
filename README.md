# Express-cognito-app

A Node.js/Express backend for an e-commerce platform with AWS Cognito authentication, PostgreSQL database, and flyway migrations.

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Local Setup](#local-setup)
- [AWS Setup](#aws-setup)
- [Environment Variables](#environment-variables)
- [Database Migrations](#database-migrations)
- [Running the Application](#running-the-application)
- [API Endpoints](#api-endpoints)
- [Project Structure](#project-structure)
- [AWS CLI Commands](#aws-cli-commands)
- [Troubleshooting](#troubleshooting)

## Overview

This is a production-ready e-commerce backend that provides:
- User authentication and authorization via AWS Cognito
- User management
- Product catalog management
- Role-based access control (RBAC)
- PostgreSQL database with Flyway migrations
- Docker containerization for easy deployment

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js v5.2.1
- **Database**: PostgreSQL v16
- **Authentication**: AWS Cognito Identity Provider
- **Migrations**: Flyway
- **Container**: Docker & Docker Compose
- **Package Manager**: pnpm v10.10.0

### Key Dependencies

- `@aws-sdk/client-cognito-identity-provider` - AWS Cognito SDK
- `express` - Web framework
- `pg` - PostgreSQL client
- `jsonwebtoken` - JWT handling
- `jwks-rsa` - JWKS client
- `dotenv` - Environment variable management

## Prerequisites

Before you begin, ensure you have the following installed:

- [Node.js](https://nodejs.org/) v18+ (check with `node --version`)
- [pnpm](https://pnpm.io/) v10.10.0+ (install with `npm install -g pnpm`)
- [Docker](https://www.docker.com/) and Docker Compose
- [AWS CLI](https://aws.amazon.com/cli/) v2 configured with credentials
- AWS Account with permissions to create Cognito resources

Verify installations:
```bash
node --version
pnpm --version
docker --version
docker compose --version
aws --version
```

## Local Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd ecommerce-backend
```

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Set Up Environment Variables

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Or manually create `.env` with the following variables:

```env
# Application
PORT=3000
NODE_ENV=development

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=ecommerce
DB_USER=postgres
DB_PASSWORD=postgres

# AWS Region
AWS_REGION=us-east-1

# AWS Cognito
COGNITO_ENDPOINT=http://localhost:9229  # Local testing endpoint (optional)
COGNITO_USER_POOL_ID=<your-user-pool-id>
COGNITO_CLIENT_ID=<your-client-id>
COGNITO_REGION=us-east-1
```

### 4. Start Docker Services

Start PostgreSQL and Flyway (for database migrations):

```bash
docker compose up -d
```

Verify containers are running:
```bash
docker compose ps
```

Expected output:
```
CONTAINER ID   IMAGE              COMMAND                  STATUS
...            postgres:16        "docker-entrypoint..."   Up 2 seconds
...            flyway/flyway      "-connectRetries=10..."  Exited 0
```

The Flyway container should exit after successful migration. Verify the database:

```bash
docker exec -it ecommerce-postgres psql -U postgres -d ecommerce -c "\dt"
```

### 5. Verify Database Connection

```bash
pnpm start
# or for development with auto-reload:
pnpm dev
```

The server should start on `http://localhost:3000` with message: `Server running on port 3000`

Check health endpoint:
```bash
curl http://localhost:3000/health
# Expected response: {"status":"ok"}
```

## AWS Setup

### Prerequisites

Ensure you have AWS CLI configured:
```bash
aws configure
# Enter your AWS Access Key ID, Secret Access Key, and default region
```

Verify your AWS credentials:
```bash
aws sts get-caller-identity
```

### 1. Create Cognito User Pool

```bash
# Set variables
USER_POOL_NAME="ecommerce-user-pool"
REGION="us-east-1"

# Create User Pool
aws cognito-idp create-user-pool \
  --pool-name $USER_POOL_NAME \
  --region $REGION \
  --policies '{"PasswordPolicy":{"MinimumLength":8,"RequireUppercase":false,"RequireLowercase":false,"RequireNumbers":false,"RequireSymbols":false}}' \
  --email-configuration SourceArn=arn:aws:ses:${REGION}:ACCOUNT_ID:identity/YOUR_EMAIL
```

Save the returned `Id` (User Pool ID).

### 2. Create App Client

```bash
# Set your User Pool ID from the previous step
USER_POOL_ID="us-east-1_xxxxxxxxx"
CLIENT_NAME="ecommerce-app-client"

aws cognito-idp create-user-pool-client \
  --user-pool-id $USER_POOL_ID \
  --client-name $CLIENT_NAME \
  --region us-east-1 \
  --explicit-auth-flows USER_PASSWORD_AUTH ADMIN_NO_SRP_AUTH \
  --generate-secret
```

Save the returned `ClientId` and `ClientSecret`.

### 3. Get User Pool Details

```bash
USER_POOL_ID="us-east-1_xxxxxxxxx"

# Get User Pool details
aws cognito-idp describe-user-pool \
  --user-pool-id $USER_POOL_ID \
  --region us-east-1

# Get App Client details
aws cognito-idp describe-user-pool-client \
  --user-pool-id $USER_POOL_ID \
  --client-id your-client-id \
  --region us-east-1
```

### 4. Update Environment Variables

Update your `.env` file with the values from above:

```env
COGNITO_USER_POOL_ID=us-east-1_xxxxxxxxx
COGNITO_CLIENT_ID=your-client-id
COGNITO_REGION=us-east-1
```

### 5. Enable User Pool Authentication Flow

```bash
USER_POOL_ID="us-east-1_xxxxxxxxx"
CLIENT_ID="your-client-id"

aws cognito-idp update-user-pool-client \
  --user-pool-id $USER_POOL_ID \
  --client-id $CLIENT_ID \
  --explicit-auth-flows USER_PASSWORD_AUTH ADMIN_NO_SRP_AUTH \
  --region us-east-1
```

## Environment Variables

Required environment variables for the application to run:

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Environment mode | `development` or `production` |
| `DB_HOST` | PostgreSQL host | `localhost` |
| `DB_PORT` | PostgreSQL port | `5432` |
| `DB_NAME` | Database name | `ecommerce` |
| `DB_USER` | Database user | `postgres` |
| `DB_PASSWORD` | Database password | `postgres` |
| `AWS_REGION` | AWS region | `us-east-1` |
| `COGNITO_USER_POOL_ID` | Cognito User Pool ID | `us-east-1_xxxxxxxxx` |
| `COGNITO_CLIENT_ID` | Cognito App Client ID | `xxxxxxxxxxxxx` |
| `COGNITO_REGION` | Cognito region | `us-east-1` |
| `COGNITO_ENDPOINT` | Cognito endpoint (optional) | `http://localhost:9229` |

## Database Migrations

Migrations are managed using [Flyway](https://flywaydb.org/) and are automatically executed when Docker Compose starts.

### Migration Files Location

```
flyway/sql/
├── V1__initial_schema.sql
├── V2__create_users_table.sql
└── V3__create_products_table.sql
```

### Creating New Migrations

1. Create a new SQL file in `flyway/sql/` with the naming convention: `V{version}__{description}.sql`
   ```bash
   # Example
   touch flyway/sql/V4__create_orders_table.sql
   ```

2. Write your SQL migration:
   ```sql
   CREATE TABLE orders (
     id SERIAL PRIMARY KEY,
     user_id INTEGER NOT NULL REFERENCES users(id),
     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
   );
   ```

3. Restart the Flyway container:
   ```bash
   docker compose up flyway
   ```

### Running Migrations Manually

```bash
# Run Flyway migration
docker compose up flyway

# Check migration history
docker exec ecommerce-postgres psql -U postgres -d ecommerce -c "SELECT * FROM flyway_schema_history;"
```

## Running the Application

### Development Mode (with auto-reload)

```bash
pnpm dev
```

Server will restart automatically when files change.

### Production Mode

```bash
pnpm start
```

### Docker Containers Status

```bash
# View running containers
docker compose ps

# View logs
docker compose logs -f

# View specific service logs
docker compose logs -f postgres
docker compose logs -f flyway
```

## API Endpoints

### Health Check
- **GET** `/health` - Check server status
  ```bash
  curl http://localhost:3000/health
  ```

### Authentication
- **POST** `/auth/signup` - Register new user
  ```bash
  curl -X POST http://localhost:3000/auth/signup \
    -H "Content-Type: application/json" \
    -d '{"email":"user@example.com","password":"Password123!"}'
  ```

- **POST** `/auth/login` - Login user
  ```bash
  curl -X POST http://localhost:3000/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"user@example.com","password":"Password123!"}'
  ```

### Users
- **GET** `/users` - Get all users
- **GET** `/users/:id` - Get specific user
- **PUT** `/users/:id` - Update user
- **DELETE** `/users/:id` - Delete user

### Products
- **GET** `/products` - Get all products
- **GET** `/products/:id` - Get specific product
- **POST** `/products` - Create product (requires authentication)
- **PUT** `/products/:id` - Update product (requires authentication)
- **DELETE** `/products/:id` - Delete product (requires authentication)

## Project Structure

```
ecommerce-backend/
├── src/
│   ├── app.js                    # Express app setup
│   ├── config/
│   │   ├── aws.config.js         # AWS SDK configuration
│   │   └── db.js                 # PostgreSQL connection
│   ├── controllers/              # Request handlers
│   │   ├── auth.controller.js
│   │   ├── product.controller.js
│   │   └── user.controller.js
│   ├── middleware/               # Express middleware
│   │   ├── auth.middleware.js
│   │   ├── load-user.middleware.js
│   │   └── role.middleware.js
│   ├── repositories/             # Data access layer
│   │   ├── product.repository.js
│   │   └── user.repository.js
│   ├── routes/                   # API routes
│   │   ├── auth.routes.js
│   │   ├── product.routes.js
│   │   └── user.routes.js
│   └── services/                 # Business logic
│       ├── cognito.service.js
│       ├── product.service.js
│       └── user.service.js
├── flyway/
│   ├── conf/
│   │   └── flyway.conf           # Flyway configuration
│   └── sql/                      # Database migrations
│       ├── V1__initial_schema.sql
│       ├── V2__create_users_table.sql
│       └── V3__create_products_table.sql
├── docker-compose.yml            # Docker services
├── server.js                      # Application entry point
├── package.json                  # Project dependencies
└── README.md                      # This file
```

## AWS CLI Commands

### Cognito User Pool Management

#### List User Pools
```bash
aws cognito-idp list-user-pools --max-results 10 --region us-east-1
```

#### Describe User Pool
```bash
USER_POOL_ID="us-east-1_xxxxxxxxx"
aws cognito-idp describe-user-pool \
  --user-pool-id $USER_POOL_ID \
  --region us-east-1
```

#### List App Clients
```bash
USER_POOL_ID="us-east-1_xxxxxxxxx"
aws cognito-idp list-user-pool-clients \
  --user-pool-id $USER_POOL_ID \
  --max-results 10 \
  --region us-east-1
```

#### Update User Pool Password Policy
```bash
USER_POOL_ID="us-east-1_xxxxxxxxx"
aws cognito-idp update-user-pool \
  --user-pool-id $USER_POOL_ID \
  --policies '{"PasswordPolicy":{"MinimumLength":12,"RequireUppercase":true,"RequireLowercase":true,"RequireNumbers":true,"RequireSymbols":true}}' \
  --region us-east-1
```

### User Management

#### Create User (Admin)
```bash
USER_POOL_ID="us-east-1_xxxxxxxxx"
aws cognito-idp admin-create-user \
  --user-pool-id $USER_POOL_ID \
  --username testuser \
  --user-attributes Name=email,Value=testuser@example.com Name=email_verified,Value=true \
  --temporary-password TempPassword123! \
  --region us-east-1
```

#### Set Permanent Password
```bash
USER_POOL_ID="us-east-1_xxxxxxxxx"
aws cognito-idp admin-set-user-password \
  --user-pool-id $USER_POOL_ID \
  --username testuser \
  --password NewPassword123! \
  --permanent \
  --region us-east-1
```

#### List Users
```bash
USER_POOL_ID="us-east-1_xxxxxxxxx"
aws cognito-idp list-users \
  --user-pool-id $USER_POOL_ID \
  --region us-east-1
```

#### Get User
```bash
USER_POOL_ID="us-east-1_xxxxxxxxx"
aws cognito-idp admin-get-user \
  --user-pool-id $USER_POOL_ID \
  --username testuser \
  --region us-east-1
```

#### Delete User
```bash
USER_POOL_ID="us-east-1_xxxxxxxxx"
aws cognito-idp admin-delete-user \
  --user-pool-id $USER_POOL_ID \
  --username testuser \
  --region us-east-1
```

#### Add User to Group
```bash
USER_POOL_ID="us-east-1_xxxxxxxxx"
aws cognito-idp admin-add-user-to-group \
  --user-pool-id $USER_POOL_ID \
  --username testuser \
  --group-name admin \
  --region us-east-1
```

#### Remove User from Group
```bash
USER_POOL_ID="us-east-1_xxxxxxxxx"
aws cognito-idp admin-remove-user-from-group \
  --user-pool-id $USER_POOL_ID \
  --username testuser \
  --group-name admin \
  --region us-east-1
```

### User Groups

#### Create Group
```bash
USER_POOL_ID="us-east-1_xxxxxxxxx"
aws cognito-idp create-group \
  --group-name admin \
  --user-pool-id $USER_POOL_ID \
  --description "Administrator group" \
  --region us-east-1
```

#### List Groups
```bash
USER_POOL_ID="us-east-1_xxxxxxxxx"
aws cognito-idp list-groups \
  --user-pool-id $USER_POOL_ID \
  --region us-east-1
```

#### Delete Group
```bash
USER_POOL_ID="us-east-1_xxxxxxxxx"
aws cognito-idp delete-group \
  --group-name admin \
  --user-pool-id $USER_POOL_ID \
  --region us-east-1
```

### User Pool Client Management

#### Create App Client
```bash
USER_POOL_ID="us-east-1_xxxxxxxxx"
aws cognito-idp create-user-pool-client \
  --user-pool-id $USER_POOL_ID \
  --client-name my-app \
  --explicit-auth-flows USER_PASSWORD_AUTH ADMIN_NO_SRP_AUTH \
  --region us-east-1
```

#### Update App Client
```bash
USER_POOL_ID="us-east-1_xxxxxxxxx"
CLIENT_ID="xxxxxxxxx"
aws cognito-idp update-user-pool-client \
  --user-pool-id $USER_POOL_ID \
  --client-id $CLIENT_ID \
  --explicit-auth-flows USER_PASSWORD_AUTH ADMIN_NO_SRP_AUTH \
  --region us-east-1
```

#### Delete App Client
```bash
USER_POOL_ID="us-east-1_xxxxxxxxx"
CLIENT_ID="xxxxxxxxx"
aws cognito-idp delete-user-pool-client \
  --user-pool-id $USER_POOL_ID \
  --client-id $CLIENT_ID \
  --region us-east-1
```

### Authentication

#### Initiate Auth (User Password Auth)
```bash
CLIENT_ID="xxxxxxxxx"
aws cognito-idp initiate-auth \
  --auth-flow USER_PASSWORD_AUTH \
  --client-id $CLIENT_ID \
  --auth-parameters USERNAME=testuser@example.com,PASSWORD=Password123! \
  --region us-east-1
```

#### Admin Initiate Auth
```bash
USER_POOL_ID="us-east-1_xxxxxxxxx"
CLIENT_ID="xxxxxxxxx"
aws cognito-idp admin-initiate-auth \
  --user-pool-id $USER_POOL_ID \
  --client-id $CLIENT_ID \
  --auth-flow ADMIN_NO_SRP_AUTH \
  --auth-parameters USERNAME=testuser@example.com,PASSWORD=Password123! \
  --region us-east-1
```

#### Change User Password
```bash
aws cognito-idp change-password \
  --access-token YOUR_ACCESS_TOKEN \
  --previous-password OldPassword123! \
  --proposed-password NewPassword123! \
  --region us-east-1
```

### Cleanup Commands

#### Delete User Pool (WARNING: Irreversible)
```bash
USER_POOL_ID="us-east-1_xxxxxxxxx"
aws cognito-idp delete-user-pool \
  --user-pool-id $USER_POOL_ID \
  --region us-east-1
```

## Troubleshooting

### Database Connection Issues

**Error**: `PostgreSQL connection refused`
```bash
# Check if containers are running
docker compose ps

# Restart containers
docker compose down
docker compose up -d

# Check logs
docker compose logs postgres
```

### Flyway Migration Issues

**Error**: `Flyway migration failed`
```bash
# View migration history
docker exec ecommerce-postgres psql -U postgres -d ecommerce -c "SELECT * FROM flyway_schema_history;"

# Check flyway logs
docker compose logs flyway
```

### AWS Cognito Errors

**Error**: `Invalid client id`
- Verify `COGNITO_CLIENT_ID` in `.env`
- Confirm User Pool and App Client exist in AWS Cognito

**Error**: `User does not exist`
- Check username/email is correct
- Create user in Cognito or via signup endpoint

**Error**: `Access Denied`
- Verify AWS credentials are configured: `aws configure`
- Check IAM permissions for your AWS account

### Environment Variable Issues

**Error**: `Cannot find module` or `undefined variables`
```bash
# Verify .env file exists and is in root directory
ls -la .env

# Check all required variables are set
env | grep AWS_
env | grep COGNITO_
env | grep DB_
```

### Port Already in Use

**Error**: `Port 3000 already in use`
```bash
# Kill process using port 3000
lsof -i :3000
kill -9 <PID>

# Or use different port
PORT=3001 pnpm dev
```

## Development Workflow

1. **Start development environment**
   ```bash
   docker compose up -d
   pnpm dev
   ```

2. **Create feature branch**
   ```bash
   git checkout -b feature/feature-name
   ```

3. **Make changes and test**
   ```bash
   # Test with curl or Postman
   curl -X POST http://localhost:3000/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"user@example.com","password":"Password123!"}'
   ```

4. **Commit changes**
   ```bash
   git add .
   git commit -m "Add feature description"
   ```

5. **Push and create pull request**
   ```bash
   git push origin feature/feature-name
   ```

## Performance Tips

- Use connection pooling: PostgreSQL connection pool is configured in `src/config/db.js`
- Enable query caching for frequently accessed products
- Use database indexes on frequently queried columns
- Implement API rate limiting for authentication endpoints
- Consider Redis for session caching

## Security Best Practices

- Never commit `.env` files to version control
- Use strong passwords for database and Cognito users
- Rotate AWS credentials regularly
- Enable MFA in AWS Cognito for user accounts
- Use HTTPS in production
- Implement request validation and sanitization
- Use environment-specific configurations
- Keep dependencies up to date: `pnpm audit`

## Support & Documentation

- [Express.js Documentation](https://expressjs.com/)
- [AWS Cognito Documentation](https://docs.aws.amazon.com/cognito/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Flyway Documentation](https://flywaydb.org/documentation/)
- [AWS SDK for JavaScript](https://docs.aws.amazon.com/AWSJavaScriptSDK/latest/)

---

**Last Updated**: 2026-06-17
**Version**: 1.0.0
