# E-Commerce REST API

A production-oriented E-Commerce REST API built with Java, Spring Boot, Spring Security, JWT, Spring Data JPA/Hibernate, and PostgreSQL.

The project demonstrates a layered backend architecture with authentication, role-based authorization, product/category management, shopping cart, transactional checkout, inventory updates, DTO validation, and centralized exception handling.

> Demo approach: the project is designed to be demonstrated locally through Postman. No paid hosting is required.

## Table of Contents

- Project Overview
- Features
- Tech Stack
- Architecture
- Project Structure
- Authentication and Authorization
- Business Workflow
- API Documentation
- Postman Demo Workflow
- Database Model
- Configuration
- Running Locally
- Testing
- Error Handling
- Security Design
- Git Development History
- Interview Talking Points
- Future Improvements

## Project Overview

```text
Client / Postman
       |
       v
+-----------------------+
| Spring Boot REST API  |
+-----------------------+
       |
       +--> Spring Security + JWT
       +--> Controllers
       +--> DTOs + Validation
       +--> Service Layer
       +--> Spring Data JPA
       |
       v
   PostgreSQL
```

Core business flow:

```text
Register/Login -> JWT -> Browse Products -> Cart -> Checkout
                                      -> validate stock
                                      -> calculate total
                                      -> create order + items
                                      -> decrease stock
                                      -> clear cart
```

## Features

### Authentication
- User registration
- BCrypt password hashing
- Email/password login
- JWT generation and validation
- Stateless Spring Security authentication
- Bearer-token authentication

### Authorization
- USER and ADMIN roles
- Method-level security with `@PreAuthorize`
- ADMIN-only product creation/update/deletion
- ADMIN-only category creation
- Authenticated product/category reads
- User-owned carts
- User-owned order access

### Products and Categories
- Create/update/delete products
- Get all products
- Get product by ID
- Filter products by category
- Create category
- Get categories

### Cart
- Get current user's cart
- Add item
- Update quantity
- Remove item
- Calculate total
- Associate cart with authenticated user

### Orders
- Place order from cart
- Reject empty carts
- Validate stock
- Calculate totals
- Create order items
- Decrease inventory
- Clear cart after successful checkout
- Get user's orders
- Get individual order
- Prevent cross-user order access

### API Quality
- DTO-based API contracts
- Jakarta Bean Validation
- Layered architecture
- Transactional service methods
- Centralized exception handling
- PostgreSQL persistence

## Tech Stack

| Technology | Purpose |
|---|---|
| Java | Backend |
| Spring Boot | Application framework |
| Spring Web | REST APIs |
| Spring Security | Authentication/authorization |
| JJWT | JWT tokens |
| Spring Data JPA | Persistence |
| Hibernate | ORM |
| PostgreSQL | Database |
| Jakarta Validation | Request validation |
| Lombok | Boilerplate reduction |
| Maven | Build |
| Git/GitHub | Version control |
| Postman | API testing/demo |

## Architecture

```text
HTTP Request
     |
     v
Controller
     |
     v
DTO / Validation
     |
     v
Service
     |
     v
Repository
     |
     v
PostgreSQL
```

Security flow:

```text
Authorization: Bearer <JWT>
          |
          v
JwtAuthenticationFilter
          |
          +--> extract email
          +--> load user
          +--> validate JWT
          +--> create Authentication
          |
          v
SecurityContext
          |
          v
Controller
          |
          v
@PreAuthorize (where required)
```

## Project Structure

```text
src/main/java/com/jayesh/ecommerce_api
├── config
│   └── SecurityConfig.java
├── controller
│   ├── AuthController.java
│   ├── UserController.java
│   ├── CategoryController.java
│   ├── ProductController.java
│   ├── CartController.java
│   └── OrderController.java
├── dto
│   ├── LoginRequest.java
│   ├── LoginResponse.java
│   ├── RegisterRequest.java
│   ├── UserResponse.java
│   ├── CategoryRequest.java
│   ├── CategoryResponse.java
│   ├── ProductRequest.java
│   ├── ProductResponse.java
│   ├── AddToCartRequest.java
│   ├── UpdateCartItemRequest.java
│   ├── CartItemResponse.java
│   ├── CartResponse.java
│   ├── OrderItemResponse.java
│   └── OrderResponse.java
├── entity
│   ├── User.java
│   ├── Role.java
│   ├── Category.java
│   ├── Product.java
│   ├── Cart.java
│   ├── CartItem.java
│   ├── Order.java
│   ├── OrderItem.java
│   └── OrderStatus.java
├── repository
├── security
│   └── JwtAuthenticationFilter.java
├── service
├── service/impl
└── exception
    ├── GlobalExceptionHandler.java
    └── ErrorResponse.java
```

## Authentication and Authorization

Public endpoints:

```text
POST /api/auth/register
POST /api/auth/login
```

Registration intentionally creates `USER` accounts. Clients cannot self-register as ADMIN.

Login returns:

```json
{
  "token": "<JWT>",
  "tokenType": "Bearer"
}
```

The JWT contains the authenticated user's identity and role.

Method-level authorization is enabled with:

```java
@EnableMethodSecurity
```

Administrative operations use:

```java
@PreAuthorize("hasRole('ADMIN')")
```

Therefore:

```text
USER  -> POST /api/products -> 403 Forbidden
ADMIN -> POST /api/products -> 201 Created
```

## Business Workflow

### Customer workflow

```text
Login
  |
  v
JWT
  |
  v
Browse Products
  |
  v
Add to Cart
  |
  v
Place Order
  |
  +--> Validate cart
  +--> Validate stock
  +--> Calculate total
  +--> Create Order
  +--> Create OrderItems
  +--> Decrease stock
  +--> Clear cart
  |
  v
Order persisted
```

### Checkout

Checkout is transactional. The service validates the cart and inventory, calculates totals, creates the order and order items, decreases stock, saves the order, and clears the cart.

## API Documentation

Local base URL:

```text
http://localhost:8080
```

The Postman collection is:

```text
postman/E-Commerce-API.postman_collection.json
```

### Authentication

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/users/me` | Authenticated |

### Categories

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/categories` | ADMIN |
| GET | `/api/categories` | Authenticated |
| GET | `/api/categories/{id}` | Authenticated |

### Products

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/products` | ADMIN |
| GET | `/api/products` | Authenticated |
| GET | `/api/products/{id}` | Authenticated |
| PUT | `/api/products/{id}` | ADMIN |
| DELETE | `/api/products/{id}` | ADMIN |
| GET | `/api/products/category/{categoryId}` | Authenticated |

### Cart

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/cart` | Authenticated |
| POST | `/api/cart/items` | Authenticated |
| PUT | `/api/cart/items/{productId}` | Authenticated |
| DELETE | `/api/cart/items/{productId}` | Authenticated |

### Orders

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/orders` | Authenticated |
| GET | `/api/orders` | Authenticated |
| GET | `/api/orders/{id}` | Authenticated / owner only |

## Postman Demo Workflow

Import `postman/E-Commerce-API.postman_collection.json`.

Use:

```text
{{baseUrl}}
{{token}}
```

The collection's Login request can save the returned JWT into the collection variable.

### Recommended demo

1. Login -> receive JWT.
2. `GET /api/users/me` -> `200`.
3. USER `POST /api/products` -> `403`.
4. ADMIN `POST /api/products` -> `201`.
5. `GET /api/products` -> show product data.
6. `POST /api/cart/items` -> add a product.
7. `GET /api/cart` -> show cart and total.
8. `POST /api/orders` -> place order.
9. `GET /api/products/1` -> show stock decreased.
10. `GET /api/cart` -> show cart cleared.
11. `GET /api/orders` -> show persisted order.
12. Call an invalid resource such as `GET /api/products/99999` -> demonstrate centralized error handling.

This workflow demonstrates both technical design and real business behavior.

## Database Model

```text
User 1 ---- 1 Cart
User 1 ---- N Order

Category 1 ---- N Product

Cart 1 ---- N CartItem N ---- 1 Product

Order 1 ---- N OrderItem N ---- 1 Product
```

Important entities:

```text
User: id, name, email, password, role
Product: id, name, description, price, stock, category
CartItem: cart, product, quantity
Order: user, totalAmount, status, createdAt
OrderItem: order, product, productName, price, quantity, subtotal
```

## Configuration

The application reads configuration from environment variables:

```text
DB_URL
DB_USERNAME
DB_PASSWORD
JWT_SECRET
JWT_EXPIRATION
```

Example shape:

```text
DB_URL=jdbc:postgresql://localhost:5432/ecommerce_db
DB_USERNAME=ecommerce_user
DB_PASSWORD=<your-password>
JWT_SECRET=<your-secret>
JWT_EXPIRATION=3600000
```

Never commit real credentials or JWT secrets.

Keep `.env` ignored by Git.

## Running Locally

### Prerequisites

- Java
- PostgreSQL
- Maven (or use Maven Wrapper)
- Postman

### Build

```bash
./mvnw clean package
```

### Run

```bash
./mvnw spring-boot:run
```

The API runs at:

```text
http://localhost:8080
```

Configure the required environment variables before starting the application.

## Testing

A complete smoke test should verify:

```text
JWT login
   |
   +--> USER read access = 200
   +--> USER admin write = 403
   +--> ADMIN admin write = 2xx
   |
   +--> Cart operations
   +--> Checkout
   +--> Stock decreases
   +--> Cart clears
   +--> Order persists
```

## Error Handling

`@RestControllerAdvice` centralizes application errors.

Authorization failures return `403 Forbidden`, for example:

```json
{
  "status": 403,
  "error": "Forbidden",
  "message": "You do not have permission to access this resource",
  "path": "/api/products"
}
```

This prevents access-denied exceptions from being incorrectly exposed as generic `500` responses.

## Security Design

### Passwords

Passwords are encoded using BCrypt.

### JWT

Clients send:

```text
Authorization: Bearer <token>
```

### Sessions

The API uses:

```text
SessionCreationPolicy.STATELESS
```

### Roles

The JWT filter creates authorities such as:

```text
ROLE_USER
ROLE_ADMIN
```

which work with:

```java
hasRole("ADMIN")
```

### Authorization boundary

```text
Public
 ├── register
 └── login

Authenticated
 ├── product reads
 ├── category reads
 ├── cart
 └── orders

ADMIN
 ├── product create/update/delete
 └── category create
```

## Important Implementation Details

### DTOs

Request and response DTOs keep the public API contract separate from JPA entities.

### Service layer

Business logic lives in services rather than controllers.

### Transactional checkout

The checkout service coordinates inventory validation, order creation, order items, stock deduction, and cart clearing inside a transaction.

### Ownership

Individual order access verifies that the authenticated user's ID matches the order's user ID.

## Git Development History

The project was developed incrementally through feature-focused commits:

```text
feat: add user entity and repository
feat: implement user registration
feat: implement JWT authentication
feat: add category and product management
feat: add shopping cart
feat: add order management
feat: add global exception handling
feat: add role-based authorization
```

## Interview Talking Points

### Explain the project

> I built a layered e-commerce REST API using Spring Boot, PostgreSQL, Spring Data JPA and Spring Security. It supports JWT authentication, role-based authorization, product and category management, shopping carts and transactional order checkout. Checkout validates inventory, calculates the total, creates order items, decreases stock and clears the cart. DTOs and centralized exception handling keep the API contract clean and consistent.

### JWT

> After login, the server generates a signed JWT containing the user's identity and role. A custom `OncePerRequestFilter` validates it on subsequent requests and puts the authenticated principal into Spring Security's `SecurityContext`.

### Authorization

> Authentication identifies the user; authorization determines what the user can do. I use method-level security with `@PreAuthorize("hasRole('ADMIN')")` for administrative operations.

### Checkout

> Checkout is transactional. I validate that the cart is not empty and that every requested quantity is available, calculate totals, create the order and order items, decrease inventory, and clear the cart.

### DTOs

> DTOs prevent persistence entities from becoming the API contract and allow request validation and response shaping independently of the database model.

### Order ownership

> When an order is requested by ID, the service verifies that the authenticated user's ID matches the order's user ID before returning it.

## Future Improvements

- Refresh tokens
- Pagination and sorting
- Product search
- Admin order management
- Order cancellation/refunds
- Payment integration
- Flyway/Liquibase migrations
- Unit/integration tests
- Testcontainers
- Docker
- OpenAPI/Swagger
- Structured logging
- Actuator/health checks
- CI/CD
- Production deployment

## Project Status

- [x] User management
- [x] Registration
- [x] JWT authentication
- [x] Role-based authorization
- [x] Categories
- [x] Products
- [x] Shopping cart
- [x] Orders
- [x] Inventory updates
- [x] DTO validation
- [x] Global exception handling
- [x] PostgreSQL persistence
- [x] Postman workflow
- [x] Feature-based Git history

## Demo

Run the application locally and import:

```text
postman/E-Commerce-API.postman_collection.json
```

Then follow the Postman Demo Workflow section.
