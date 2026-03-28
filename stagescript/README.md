# 🎭 StageScript — Collaborative Playwriting Platform
**ET2 Project | Spring Boot + React + MySQL**

---

## Project Structure

```
stagescript/
├── backend/               ← Spring Boot (Maven)
│   ├── pom.xml
│   └── src/main/java/com/stagescript/
│       ├── StagescriptApplication.java
│       ├── config/        ← CORS, GlobalExceptionHandler
│       ├── controller/    ← CharacterController, ScriptController, RoleAssignmentController
│       ├── model/         ← Character, Script, RoleAssignment
│       ├── repository/    ← JPA Repositories
│       └── service/       ← Business logic
│
└── frontend/              ← React (Create React App)
    ├── package.json
    └── src/
        ├── App.js
        ├── index.js / index.css
        ├── components/    ← Header
        ├── pages/         ← Editor, Characters, Roles
        ├── services/      ← api.js (Axios)
        └── hooks/         ← useToast
```

---

## Prerequisites

| Tool | Version |
|------|---------|
| Java | 17+ |
| Maven | 3.8+ |
| Node.js | 18+ |
| MySQL | 8.0+ |
| Eclipse IDE | 2023-09+ (optional) |

---

## Backend Setup

### 1. Create MySQL Database
```sql
CREATE DATABASE stagescript_db;
```

### 2. Configure credentials
Edit `backend/src/main/resources/application.properties`:
```properties
spring.datasource.username=root
spring.datasource.password=YOUR_PASSWORD
```

### 3. Run the backend
```bash
cd backend
mvn spring-boot:run
```
The API starts on **http://localhost:8080**

### Using Eclipse IDE
1. `File → Import → Existing Maven Projects`
2. Select the `backend/` folder
3. Right-click project → `Run As → Spring Boot App`

---

## Frontend Setup

```bash
cd frontend
npm install
npm start
```
React app starts on **http://localhost:3000** and proxies `/api/*` to `localhost:8080`.

---

## REST API Endpoints

### Scripts
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/scripts` | List all scripts |
| GET | `/api/scripts/{id}` | Get script by ID |
| GET | `/api/scripts/search?title=` | Search by title |
| POST | `/api/scripts` | Create script |
| PUT | `/api/scripts/{id}` | Update script |
| DELETE | `/api/scripts/{id}` | Delete script |

### Characters
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/characters` | List all characters |
| GET | `/api/characters/script/{scriptId}` | Characters in script |
| GET | `/api/characters/{id}` | Get by ID |
| POST | `/api/characters?scriptId={id}` | Create character |
| PUT | `/api/characters/{id}` | Update character |
| DELETE | `/api/characters/{id}` | Delete character |

### Role Assignments
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/roles` | List all roles |
| GET | `/api/roles/script/{scriptId}` | Roles for script |
| POST | `/api/roles?characterId=&scriptId=` | Assign role |
| PUT | `/api/roles/{id}` | Update role |
| DELETE | `/api/roles/{id}` | Remove role |

---

## Features

- 📝 **Script Editor** — Parchment-themed editor with scene headings, dialogue lines, and stage directions. Inline editing, word count, TXT export.
- 🎭 **Character Registry** — Full CRUD with color-coded avatars, role types, actor assignments.
- 🎪 **Role Assignments** — Assign troupe members to characters per scene with role type badges.
- 🔌 **Demo Mode** — Works standalone (mock data) even without the backend running.
- 🌐 **REST API** — Clean Spring Boot backend with MySQL persistence, JPA, and validation.

---

## Technologies Used

- **Backend**: Spring Boot 3.2, Spring Data JPA, Hibernate, MySQL, Lombok, Maven
- **Frontend**: React 18, React Router, Axios, CSS Modules
- **IDE**: Eclipse (Maven project import)
- **DB**: MySQL 8 (`stagescript_db`)
