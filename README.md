# 🔗 RevConnect — Advanced Microservices Social Platform

A production-ready, full-stack social networking application built with Spring Boot microservices and Angular.

---

## 🏗️ Architecture

```
Frontend (Angular)  →  API Gateway (8080)  →  Microservices
                              ↕
                      Discovery (Eureka)
```

### Microservices
| Service | Port | Description |
|---|---|---|
| API Gateway | 8080 | CORS fix, JWT auth, routing |
| Auth Service | 8081 | Register/Login (username+email), JWT tokens |
| User Service | 8082 | Profile management (Personal/Creator/Business) |
| Post Service | 8083 | Create, view, delete posts |
| Network Service | 8084 | Follow/unfollow, connections |
| Notification Service | 8085 | Real-time notifications with read/unread/delete |
| Interaction Service | 8086 | Likes, comments |
| Discovery Server | 8761 | Eureka service registry |

---

## 🐛 Bugs Fixed

### 1. CORS Duplicate Header (Critical)
**Problem:** `Access-Control-Allow-Origin` had two values, blocking all requests.
**Fix:** Removed `globalcors` from `application.yml`. Only `CorsWebFilter` bean is used now — single source of CORS headers.

### 2. 403 Forbidden on Profile/Network Endpoints
**Problem:** JWT token didn't pass `X-User-Id` header properly, or services rejected requests.
**Fix:** `AuthenticationFilter` now parses and forwards `X-User-Id`, `X-User-Email`, `X-Username`, and `X-User-Role` headers. User service now uses `X-User-Id` (not email) for profile lookup.

### 3. Posts Not Loading on Refresh
**Problem:** Auth service used `create-drop` H2 — data wiped on restart. Frontend expected `data.content` wrapper that didn't exist.
**Fix:** Changed all services to persistent `H2 file` DB. Frontend services now handle the actual response shape from each microservice.

### 4. Profile Section Not Displaying
**Problem:** `GET /api/users/{id}` returned 403 because user-service looked up by email from header, but `X-User-Email` wasn't being sent for cross-user lookups.
**Fix:** User service `getUserById` now uses path variable ID directly. Only `getCurrentUserProfile` uses the header.

### 5. Notification Count Mismatch
**Problem:** Notification service used `countByUserId` method that didn't exist in repository.
**Fix:** Added `countByUserId` to `NotificationRepository` and proper ownership validation on delete.

---

## ✨ Advanced Features Added

### Notifications (Full Feature Set)
- 🔔 Real-time badge with unread count on navbar
- Auto-polling every 30 seconds
- Click notification to mark as read + navigate
- ✕ Remove individual notifications
- "Mark all read" button
- "Clear all" button (DELETE /api/notifications/clear-all)
- Visual read/unread distinction (blue border + background)
- Type-specific icons and colors

### User Accounts
- 👤 **Personal** — standard social networking
- 🎨 **Creator** — display name, category, contact info
- 🏢 **Business** — all creator fields + business address
- Login by **username OR email**
- Role badge displayed in navbar and profile

### Profile
- Edit profile with role-specific fields
- Follower/following counts
- Follow/Unfollow with instant UI feedback
- Posts displayed on profile with like/comment

---

## 🚀 Running Locally

### Quick Start
```bash
# Start all services
docker-compose up --build

# Frontend: http://localhost:4200
# API Gateway: http://localhost:8080
# Eureka Dashboard: http://localhost:8761
```

### Manual Start (Development)
```bash
# 1. Start discovery server
cd discovery-server && mvn spring-boot:run

# 2. Start API gateway
cd api-gateway && mvn spring-boot:run

# 3. Start all services (each in new terminal)
cd auth-service && mvn spring-boot:run
cd user-service && mvn spring-boot:run
cd post-service && mvn spring-boot:run
cd network-service && mvn spring-boot:run
cd notification-service && mvn spring-boot:run
cd interaction-service && mvn spring-boot:run

# 4. Start frontend
cd frontend && npm install && ng serve
```

---

## ☁️ AWS Deployment (Future-Ready)

### Environment Variables for AWS RDS
```bash
# Override database URLs for production
AUTH_DB_URL=jdbc:postgresql://your-rds-endpoint:5432/authdb
USER_DB_URL=jdbc:postgresql://your-rds-endpoint:5432/userdb
POST_DB_URL=jdbc:postgresql://your-rds-endpoint:5432/postdb
# ... etc
```

### AWS Services Integration Plan
| Component | AWS Service |
|---|---|
| Backend Services | ECS Fargate / ECS EC2 |
| Databases | RDS PostgreSQL |
| File Storage (profile pics) | S3 + CloudFront |
| Load Balancer | ALB |
| Service Discovery | Eureka on ECS (or AWS Cloud Map) |
| CI/CD | GitHub Actions → ECR → ECS |
| Monitoring | CloudWatch |

### S3 Profile Picture Upload (Add When Ready)
```java
// In user-service: inject AmazonS3 bean and upload profilePicture
// Return CloudFront URL and save as profilePictureUrl
@Value("${aws.s3.bucket:}")
private String s3Bucket;

public String uploadProfilePicture(MultipartFile file, Long userId) {
    String key = "profiles/" + userId + "/" + UUID.randomUUID();
    s3Client.putObject(s3Bucket, key, file.getInputStream(), metadata);
    return "https://your-cdn.cloudfront.net/" + key;
}
```

---

## 🧪 Key API Endpoints

### Auth
```
POST /api/auth/register    → { username, email, password, firstName, lastName, role }
POST /api/auth/login       → { usernameOrEmail, password }
POST /api/auth/refresh     → { refreshToken }
POST /api/auth/logout
```

### Users
```
GET  /api/users/profile       → Current user full profile
PUT  /api/users/profile       → Update profile
GET  /api/users/{id}          → Get user by ID
GET  /api/users/search?q=...  → Search users
```

### Posts
```
POST /api/posts               → Create post
GET  /api/posts/user/{id}     → Get user posts (paginated)
GET  /api/posts/feed          → Get feed (paginated)
DELETE /api/posts/{id}        → Delete post
```

### Notifications
```
GET    /api/notifications              → All notifications
GET    /api/notifications/count        → Unread count
PUT    /api/notifications/{id}/read    → Mark one as read
PUT    /api/notifications/read-all     → Mark all as read
DELETE /api/notifications/{id}         → Delete one
DELETE /api/notifications/clear-all    → Clear all
```

### Network
```
POST   /api/network/follow/{userId}    → Follow user
DELETE /api/network/follow/{userId}    → Unfollow user
GET    /api/network/is-following/{id}  → Check if following
GET    /api/network/follower-count/{id}
GET    /api/network/following-count/{id}
```
