
# SnapNest

### A Social Media REST API Built with Node.js, Express 5, MongoDB, and AWS S3

SnapNest is a backend REST API for an image-based social media application. It provides the core functionality required to build a platform where users can create accounts, manage profiles, share image-based posts, and interact through comments.

The application is built using **Node.js and Express 5**, with **MongoDB and Mongoose** for data persistence and **AWS S3** for image storage.

It follows a modular backend architecture that separates routes, controllers, services, repositories, middleware, schemas, and configuration. It also includes JWT-based authentication, password management, API documentation, request validation, rate limiting, and automated testing.

---

## Table of Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Project Structure](#project-folder-structure)
- [Installation and Setup](#installation-and-local-setup)
- [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)
- [API Endpoints](#api-endpoints)
- [API Examples](#api-examples)
- [Testing](#testing)
- [Error Handling](#error-handling)
- [Future Improvements](#future-improvements)
- [Contributing](#contributing)
- [License](#license)

---

## Features

### 1. User Authentication and Authorization

- **User Registration:** Allows new users to create accounts using a username, email address, and password.
- **User Login:** Authenticates users using their registered email and password.
- **Password Hashing:** Uses bcrypt to hash passwords before storing them in the database.
- **JWT Authentication:** Uses JSON Web Tokens to authenticate users and protect private API endpoints.
- **Access and Refresh Tokens:** Implements separate access and refresh tokens to manage authenticated sessions.
- **Token Refresh:** Provides an endpoint to obtain a new access token using a valid refresh token.
- **Logout:** Allows users to log out and revoke their refresh token.
- **Session Management:** Stores refresh-token records in MongoDB and supports revoking all refresh tokens belonging to a user.

### 2. User Profile Management

- **Get Profile:** Allows authenticated users to retrieve their profile information.
- **Update Profile:** Allows users to update their username and email address.
- **Change Password:** Allows authenticated users to change their password after providing their current password.
- **Forgot Password:** Provides a password recovery workflow using email.
- **Reset Password:** Allows users to reset their password using a valid password-reset token.
- **Email Integration:** Uses Resend to send password-related emails.

### 3. Post Management

- **Create Posts:** Allows authenticated users to create posts with a caption and image.
- **Image Upload:** Uses Multer to handle incoming image uploads.
- **Cloud Storage:** Stores uploaded post images in AWS S3 instead of storing image files directly in MongoDB.
- **Get All Posts:** Provides an endpoint to retrieve posts.
- **Get Post by ID:** Allows users to retrieve an individual post using its ID.
- **Get User Posts:** Allows authenticated users to retrieve their own posts.
- **Update Posts:** Allows post owners to update their post information and image.
- **Delete Posts:** Allows post owners to delete their posts.

### 4. Comment Management

- **Create Comments:** Allows authenticated users to comment on posts.
- **Get Post Comments:** Retrieves comments associated with a particular post.
- **Get Comment by ID:** Retrieves an individual comment.
- **Update Comments:** Allows comment owners to edit their comments.
- **Delete Comments:** Allows comment owners to delete their comments.
- **Database Relationships:** Uses Mongoose ObjectId references to associate comments with users and posts.

### 5. API Documentation

- Swagger UI integration.
- Interactive API documentation.
- OpenAPI 3.0 specification.
- Documented request parameters, request bodies, and responses.
- JWT Bearer authentication documentation for protected endpoints.

### 6. Validation and Security

- Zod request validation.
- Email normalization and input trimming.
- Password complexity requirements.
- Authentication middleware for protected routes.
- Rate limiting for selected API endpoints.
- Cookie parsing for authentication-related cookies.

### 7. Automated Testing

- Vitest testing framework.
- Supertest for HTTP API testing.
- Automated tests for user authentication, posts, and comments.
- Email service tests.
- Middleware and repository tests.
- V8 test coverage reporting.

---

## Technology Stack

SnapNest uses the following technologies and tools.

### Backend

| Technology              | Purpose                                            |
| ----------------------- | -------------------------------------------------- |
| Node.js                 | JavaScript runtime                                 |
| Express 5               | Backend web framework                              |
| JavaScript (ES Modules) | Application programming language and module system |

### Database and Storage

| Technology | Purpose                        |
| ---------- | ------------------------------ |
| MongoDB    | NoSQL database                 |
| Mongoose   | MongoDB object data modeling   |
| AWS S3     | Cloud image storage            |
| Multer     | Multipart file upload handling |
| Multer-S3  | Multer integration with AWS S3 |

### Authentication and Validation

| Technology         | Purpose                    |
| ------------------ | -------------------------- |
| JSON Web Token     | Token-based authentication |
| bcrypt             | Password hashing           |
| Zod                | Request data validation    |
| express-rate-limit | API rate limiting          |
| cookie-parser      | Cookie parsing             |

### Email Services

| Technology | Purpose                |
| ---------- | ---------------------- |
| Resend     | Email delivery service |

### API Documentation

| Technology         | Purpose                          |
| ------------------ | -------------------------------- |
| Swagger UI Express | Interactive API documentation    |
| swagger-jsdoc      | OpenAPI documentation generation |
| OpenAPI 3.0        | API specification                |

### Testing and Development

| Technology          | Purpose                         |
| ------------------- | ------------------------------- |
| Vitest              | Automated testing               |
| Supertest           | HTTP API testing                |
| @vitest/coverage-v8 | Test coverage reporting         |
| Nodemon             | Automatic server restarting     |
| dotenv              | Environment variable management |

---

## Architecture

SnapNest follows a layered backend architecture that separates application responsibilities.

### Architecture Diagram

```mermaid
flowchart TD
    A[Client] --> B[Express Application]
    B --> C[Routes]
    C --> D[Middleware]
    D --> E[Controllers]
    E --> F[Services]
    F --> G[Repositories]
    G --> H[(MongoDB)]

    F --> I[AWS S3]
    F --> J[Resend Email Service]

    D -.-> K[Authentication]
    D -.-> L[Zod Validation]
    D -.-> M[Rate Limiting]
```

### Architecture Layers

| Layer        | Responsibility                                                         |
| ------------ | ---------------------------------------------------------------------- |
| Routes       | Defines API endpoints and connects them to middleware and controllers. |
| Middleware   | Handles authentication, validation, and rate limiting.                 |
| Controllers  | Receives HTTP requests, calls services, and sends responses.           |
| Services     | Contains application business logic.                                   |
| Repositories | Handles database operations using Mongoose models.                     |
| Schemas      | Defines MongoDB document structures.                                   |
| Validators   | Defines request validation rules using Zod.                            |
| Config       | Contains database, AWS, email, server, and Swagger configuration.      |
| Utils        | Contains reusable helper functions.                                    |

### External Integrations

- **MongoDB:** Stores users, posts, comments, and authentication-related records.
- **AWS S3:** Stores uploaded post images.
- **Resend:** Handles outgoing emails for password recovery.

---

## Project Folder Structure

```text
SnapNest/
│
├── src/
│   ├── app.js
│   ├── index.js
│   │
│   ├── config/
│   │   ├── aws.js
│   │   ├── db.js
│   │   ├── email.js
│   │   ├── multerConfig.js
│   │   ├── serverConfig.js
│   │   └── swagger.js
│   │
│   ├── controller/
│   │   ├── commentController.js
│   │   ├── postContoller.js
│   │   └── userController.js
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── rateLimiter.js
│   │   └── validate.js
│   │
│   ├── repositories/
│   │   ├── commentRepo.js
│   │   ├── passwordResetTokenRepo.js
│   │   ├── postRepo.js
│   │   ├── refreshTokenRepo.js
│   │   └── userRepo.js
│   │
│   ├── routes/
│   │   ├── commentRoutes.js
│   │   ├── postRoutes.js
│   │   └── userRoutes.js
│   │
│   ├── schema/
│   │   ├── comment.js
│   │   ├── passwordResetToken.js
│   │   ├── post.js
│   │   ├── refreshToken.js
│   │   └── user.js
│   │
│   ├── services/
│   │   ├── commentService.js
│   │   ├── emailService.js
│   │   ├── postService.js
│   │   └── userService.js
│   │
│   ├── utils/
│   │   └── token.js
│   │
│   └── validators/
│       └── userValidator.js
│
├── tests/
│   ├── app.test.js
│   ├── comment.test.js
│   ├── emailService.test.js
│   ├── multerConfig.test.js
│   ├── post.test.js
│   ├── refreshTokenRepo.test.js
│   ├── setup.js
│   └── user.test.js
│
├── .env
├── .gitignore
├── package.json
├── package-lock.json
└── vitest.config.js
```

### Folder Responsibilities

| Folder / File     | Description                                                        |
| ----------------- | ------------------------------------------------------------------ |
| `src/app.js`    | Configures Express, middleware, API routes, and Swagger.           |
| `src/index.js`  | Starts the application server.                                     |
| `config/`       | Contains application and external service configurations.          |
| `controller/`   | Handles HTTP requests and responses.                               |
| `middleware/`   | Contains authentication, validation, and rate-limiting middleware. |
| `repositories/` | Handles database queries and operations.                           |
| `routes/`       | Defines user, post, and comment API endpoints.                     |
| `schema/`       | Contains Mongoose schemas and models.                              |
| `services/`     | Contains application business logic.                               |
| `utils/`        | Contains reusable utility functions.                               |
| `validators/`   | Contains Zod validation schemas.                                   |
| `tests/`        | Contains automated test files.                                     |

---

## Installation and Local Setup

Follow these steps to run SnapNest on your local machine.

### Prerequisites

Install or configure the following:

- [Node.js](https://nodejs.org/) (LTS recommended).
- npm.
- [MongoDB Atlas](https://www.mongodb.com/atlas) account or a local MongoDB instance.
- [AWS](https://aws.amazon.com/) account with an S3 bucket.
- [Resend](https://resend.com/) account.
- Git.

### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
```

Navigate to the project directory:

```bash
cd SnapNest
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory.

Configure the required environment variables described in the next section.

### 4. Start the Development Server

```bash
npm run dev
```

Nodemon automatically restarts the application when source files change.

### 5. Start the Application

To start the application without Nodemon:

```bash
npm start
```

### 6. Access the API

The default Swagger configuration uses:

```text
http://localhost:3000
```

Available endpoints include:

| Endpoint          | Description                           |
| ----------------- | ------------------------------------- |
| `/ping`         | Server health check                   |
| `/api-docs`     | Interactive Swagger API documentation |
| `/api/users`    | User authentication and profile APIs  |
| `/api/posts`    | Post management APIs                  |
| `/api/comments` | Comment management APIs               |

### 7. Verify the Server

Open:

```text
http://localhost:3000/ping
```

Expected response:

```json
{
  "success": true,
  "message": "Server is running"
}
```

---

## Environment Variables

SnapNest uses environment variables to manage sensitive credentials and application configuration.

Create a `.env` file in the project root directory.

### Environment Configuration

```env
# MongoDB Configuration
DATABASE_URL=your_mongodb_connection_string

# JWT Authentication
JWT_ACCESS_SECRET=your_access_token_secret

# AWS S3 Configuration
AWS_REGION=your_aws_region
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key
AWS_BUCKET_NAME=your_s3_bucket_name

# Email Configuration
RESEND_API_KEY=your_resend_api_key
EMAIL_FROM=your_verified_sender_email
```

If your server entry point uses a configurable port, add:

```env
PORT=3000
```

### Environment Variable Description

| Variable                  | Description                                                     |
| ------------------------- | --------------------------------------------------------------- |
| `DATABASE_URL`          | MongoDB connection string.                                      |
| `JWT_ACCESS_SECRET`     | Secret used to sign JWT access tokens.                          |
| `AWS_REGION`            | AWS region containing the S3 bucket.                            |
| `AWS_ACCESS_KEY_ID`     | AWS access key ID.                                              |
| `AWS_SECRET_ACCESS_KEY` | AWS secret access key.                                          |
| `AWS_BUCKET_NAME`       | Name of the S3 bucket.                                          |
| `RESEND_API_KEY`        | API key used to authenticate with Resend.                       |
| `EMAIL_FROM`            | Verified sender email address.                                  |
| `PORT`                  | Optional server port, if supported by the server configuration. |

### Important Notes

- Replace placeholder values with your actual credentials.
- Never commit your `.env` file to GitHub.
- Add `.env` to `.gitignore`.
- Use separate credentials for development and production.
- Configure the required AWS S3 permissions.
- Verify your sender email address with Resend.
- Use a strong, randomly generated JWT secret.

You can also create a `.env.example` file with placeholder values and commit it to GitHub. This helps other developers understand which variables they need without exposing credentials.

---

## API Documentation

SnapNest uses Swagger UI and OpenAPI 3.0 to provide interactive API documentation.

Once the server is running, open:

```text
http://localhost:3000/api-docs
```

Swagger UI allows developers to:

- Explore available API endpoints.
- View HTTP methods and endpoint descriptions.
- Understand request parameters and request bodies.
- Review documented response formats and status codes.
- Understand which endpoints require authentication.
- Test API requests through the browser.

### Authentication in Swagger

For protected endpoints:

1. Sign in using the user authentication endpoint.
2. Obtain the access token from the response.
3. Click the **Authorize** button in Swagger UI.
4. Enter the access token in the Bearer authentication field.
5. Execute protected API requests.

The refresh and logout endpoints use the application's refresh-token cookie mechanism.

---

## API Endpoints

Base URL:

```text
http://localhost:3000
```

### User Authentication and Profile APIs

Base path: `/api/users`

| Method | Endpoint                       | Authentication | Description                                |
| ------ | ------------------------------ | -------------- | ------------------------------------------ |
| POST   | `/api/users/signup`          | Public         | Register a new user.                       |
| POST   | `/api/users/signin`          | Public         | Authenticate a user.                       |
| POST   | `/api/users/refresh`         | Refresh token  | Generate a new access token.               |
| POST   | `/api/users/logout`          | Refresh token  | Log out and revoke the refresh token.      |
| GET    | `/api/users/profile`         | Required       | Retrieve the authenticated user's profile. |
| PATCH  | `/api/users/profile`         | Required       | Update profile information.                |
| PATCH  | `/api/users/change-password` | Required       | Change the current password.               |
| POST   | `/api/users/forgot-password` | Public         | Request a password reset email.            |
| POST   | `/api/users/reset-password`  | Reset token    | Reset the account password.                |

### Post APIs

Base path: `/api/posts`

| Method | Endpoint                | Authentication | Description                              |
| ------ | ----------------------- | -------------- | ---------------------------------------- |
| GET    | `/api/posts`          | Public         | Retrieve all posts.                      |
| GET    | `/api/posts/my-posts` | Required       | Retrieve the authenticated user's posts. |
| GET    | `/api/posts/:postId`  | Public         | Retrieve a post by ID.                   |
| POST   | `/api/posts`          | Required       | Create a post with an image.             |
| PATCH  | `/api/posts/:postId`  | Required       | Update an existing post.                 |
| DELETE | `/api/posts/:postId`  | Required       | Delete an existing post.                 |

### Comment APIs

Base path: `/api/comments`

| Method | Endpoint                            | Authentication | Description                   |
| ------ | ----------------------------------- | -------------- | ----------------------------- |
| POST   | `/api/comments/:postId`           | Required       | Create a comment on a post.   |
| GET    | `/api/comments/:postId`           | Public         | Retrieve comments for a post. |
| GET    | `/api/comments/single/:commentId` | Public         | Retrieve a comment by ID.     |
| PATCH  | `/api/comments/:commentId`        | Required       | Update a comment.             |
| DELETE | `/api/comments/:commentId`        | Required       | Delete a comment.             |

**Note:** The endpoint authentication descriptions reflect the route middleware configuration. The refresh and logout endpoints use refresh-token handling rather than the standard access-token middleware.

---

## API Examples

The following examples demonstrate the basic request structure for common SnapNest operations.

### 1. User Signup

**Request**

```http
POST /api/users/signup
Content-Type: application/json
```

**Request Body**

```json
{
  "username": "sampleuser",
  "email": "sample@example.com",
  "password": "Strong@123"
}
```

### 2. User Signin

**Request**

```http
POST /api/users/signin
Content-Type: application/json
```

**Request Body**

```json
{
  "email": "sample@example.com",
  "password": "Strong@123"
}
```

Use the returned access token when calling protected endpoints.

### 3. Create a Post

**Request**

```http
POST /api/posts
Authorization: Bearer YOUR_ACCESS_TOKEN
Content-Type: multipart/form-data
```

**Form Data**

| Field       | Type | Description                   |
| ----------- | ---- | ----------------------------- |
| `caption` | Text | Caption for the post.         |
| `image`   | File | Image uploaded with the post. |

Supported image formats in the current upload configuration:

- JPEG
- PNG
- WEBP

Maximum configured image size: 5 MB.

### 4. Retrieve All Posts

**Request**

```http
GET /api/posts
```

Retrieves the available posts.

### 5. Create a Comment

**Request**

```http
POST /api/comments/POST_ID
Authorization: Bearer YOUR_ACCESS_TOKEN
Content-Type: application/json
```

**Request Body**

```json
{
  "text": "Great post!"
}
```

Replace `POST_ID` with an existing post ID.

### 6. Retrieve Comments for a Post

**Request**

```http
GET /api/comments/POST_ID
```

Retrieves comments associated with the specified post.

### 7. Update a User Profile

**Request**

```http
PATCH /api/users/profile
Authorization: Bearer YOUR_ACCESS_TOKEN
Content-Type: application/json
```

**Request Body**

```json
{
  "username": "updateduser"
}
```

These examples illustrate request formats. Refer to Swagger UI for the documented response schemas and additional endpoint details.

---

## Testing

SnapNest uses Vitest and Supertest for automated testing.

The test suite covers API functionality, middleware, repositories, and application services.

### Run All Tests

```bash
npm test
```

### Run Tests Once

```bash
npm run test:run
```

### Generate Test Coverage

```bash
npm run test:coverage
```

### Test Files

| Test File                    | Description                                             |
| ---------------------------- | ------------------------------------------------------- |
| `app.test.js`              | Tests application-level routes and behavior.            |
| `user.test.js`             | Tests user authentication and profile APIs.             |
| `post.test.js`             | Tests post-related API functionality.                   |
| `comment.test.js`          | Tests comment-related API functionality.                |
| `emailService.test.js`     | Tests email service functionality.                      |
| `multerConfig.test.js`     | Tests image upload configuration.                       |
| `refreshTokenRepo.test.js` | Tests refresh-token repository operations.              |
| `setup.js`                 | Configures the test environment and database lifecycle. |

### Test Results

The current verified test run:

```text
Test Files  7 passed (7)
Tests       116 passed (116)
```

The test environment uses a dedicated test database configured through `TEST_DATABASE_URL`.

Make sure this variable points to a separate test database and never use your production database for automated tests.

---

## Error Handling

SnapNest provides structured JSON responses for API operations.

A successful response generally follows this format:

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}
}
```

An error response generally follows this format:

```json
{
  "success": false,
  "message": "An error occurred"
}
```

Validation errors can also include field-specific details:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

HTTP status codes communicate the result of an API request, including successful operations, invalid requests, authentication failures, missing resources, and server errors.

---

## Future Improvements

Potential enhancements for future versions of SnapNest include:

- Pagination for post and comment listings.
- Like and unlike functionality for posts.
- Follow and unfollow functionality between users.
- User feed based on followed accounts.
- Improved search and filtering.
- Additional integration and end-to-end tests.
- Production monitoring and logging.

---

## Contributing

Contributions, suggestions, and improvements are welcome.

To contribute:

1. Fork the repository.
2. Create a new feature branch.

```bash
git checkout -b feature/your-feature-name
```

3. Make your changes.
4. Run the automated tests.

```bash
npm run test:run
```

5. Commit your changes.

```bash
git commit -m "Add: your feature description"
```

6. Push your branch.

```bash
git push origin feature/your-feature-name
```

7. Open a Pull Request describing your changes.

---

## License

This project is licensed under the ISC License.

See the `LICENSE` file for more information.
