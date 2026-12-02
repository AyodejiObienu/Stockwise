# STOCKWISE | ENGINEERING HANDBOOK

# StockWise

## AI-Assisted Development and Code Integration Guidelines

_A shared engineering standard for a five-person development team_

| Project detail       | Agreed direction / status                                    |
| -------------------- | ------------------------------------------------------------ |
| Project              | StockWise                                                    |
| Team size            | 5 developers                                                 |
| Development approach | Collaborative, incremental development                       |
| Backend language     | Java                                                         |
| Backend framework    | Spring Boot (proposed; confirm lecturer's exact requirement) |
| Frontend             | React + Vite (proposed)                                      |
| Database             | PostgreSQL (proposed)                                        |
| Version control      | Git and GitHub                                               |

> **IMPORTANT**
>
> This document is the team's proposed working standard. Confirm the final stack and any lecturer-specific requirements before treating proposed technologies as mandatory.

---

## Document contents

1. Purpose of this document
2. Project overview
3. Proposed technology stack
4. System architecture
5. Shared coding conventions
6. Proposed project structure
7. Feature ownership and file ownership
8. API and data consistency
9. Rules for using AI coding assistants
10. Standard AI prompt for all developers
11. Git and GitHub collaboration rules
12. Integration rules
13. Definition of Done
14. AI usage and academic responsibility
15. Final instruction

---

## 1. Purpose of this document

All five team members will be using AI tools to assist with software development. While AI can accelerate development, independently generated code can introduce inconsistencies, incompatible interfaces, duplicated functionality, conflicting dependencies and integration problems.

This document establishes a common development standard that every team member must follow when generating, modifying, reviewing or integrating code with AI.

The objective is simple: code developed independently by different team members must remain compatible when integrated into one application.

Every team member is expected to follow these guidelines.

## 2. Project overview

StockWise is a device troubleshooting, diagnostics and repair assistance platform intended to support ordinary device owners and professional repair technicians.

Its major capabilities include:

- Device discovery and identification.
- Troubleshooting guides and repair instructions.
- Technician discovery and repair service requests.
- Device diagnostics and software compatibility.
- Administrative management of the platform.

The initial working version will focus on the core user journeys. Advanced operations such as actual phone flashing will be developed in a later increment.

## 3. Proposed technology stack

All team members must use the final agreed technologies unless the technical lead and team approve a change. The following is the proposed stack, subject to confirmation of the lecturer's exact Java requirement.

| Component         | Proposed technology                                          |
| ----------------- | ------------------------------------------------------------ |
| Frontend          | React + Vite                                                 |
| Frontend language | JavaScript or TypeScript; choose one and use it consistently |
| Backend           | Java                                                         |
| Backend framework | Spring Boot                                                  |
| Database          | PostgreSQL                                                   |
| ORM / persistence | Spring Data JPA / Hibernate                                  |
| Build tool        | Maven                                                        |
| API communication | REST API using JSON                                          |
| Version control   | Git / GitHub                                                 |
| Backend testing   | JUnit                                                        |
| API testing       | Postman                                                      |

Do not introduce another backend framework, database, programming language or major library without approval.

**Clarification required:** confirm whether Java is required specifically for backend and business logic, or whether the lecturer also expects a Java-based frontend or desktop interface. If Java is required only for the backend, React can remain the frontend recommendation.

## 4. System architecture

StockWise will follow a three-layer architecture.

### A. Presentation layer

This is the React frontend. It contains pages, reusable UI components, forms, navigation, user dashboards and API communication. The frontend must not directly access the PostgreSQL database.

### B. Application and business logic layer

This is the Java Spring Boot backend. It contains controllers, services, repositories, entities, DTOs, validation and business rules. The backend receives frontend requests, processes them and communicates with the database.

### C. Data layer

This is PostgreSQL. It stores user accounts, devices, device models, troubleshooting guides, technicians, repair requests and repair records. All database operations must be handled through the backend.

**Standard request flow:**

React frontend → REST API → Controller → Service → Repository → PostgreSQL.

The response travels back through the backend to the frontend.

## 5. Shared coding conventions

### Java conventions

- Use meaningful class and variable names.
- Use PascalCase for class names.
- Use camelCase for methods and variables.
- Use UPPER_SNAKE_CASE for constants.
- Keep classes focused on one responsibility.
- Separate controllers, services, repositories, entities and DTOs.
- Avoid putting business logic inside controllers.
- Avoid unnecessarily large classes and methods.
- Use appropriate access modifiers.
- Validate incoming data and handle errors explicitly.

Example Java file names: `DeviceController.java`, `DeviceService.java`, `DeviceRepository.java`, `Device.java` and `DeviceResponseDTO.java`.

### React conventions

- Use reusable components and consistent naming conventions.
- Keep API calls separate from UI presentation where practical.
- Avoid duplicating components.
- Keep each feature's files within its assigned directory.
- Handle loading, success, empty and error states.
- Do not hardcode backend response assumptions without checking the agreed API contract.

### General conventions

- Do not add unnecessary dependencies or duplicate existing functionality.
- Avoid unexplained magic values.
- Never hardcode passwords, API keys or secrets.
- Do not present fake functionality as a working implementation.
- Do not make unapproved changes to shared configuration files.

## 6. Proposed project structure

The team must agree on the initial project structure before individual implementation begins. This is a starting proposal, not an instruction to restructure an existing repository without coordination.

```text
stockwise/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── features/
│   │   │   ├── devices/
│   │   │   ├── troubleshooting/
│   │   │   ├── repairs/
│   │   │   └── diagnostics/
│   │   └── App.jsx
│   └── package.json
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/stockwise/
│   │   │   │   ├── config/
│   │   │   │   ├── controller/
│   │   │   │   ├── service/
│   │   │   │   ├── repository/
│   │   │   │   ├── entity/
│   │   │   │   ├── dto/
│   │   │   │   └── exception/
│   │   │   └── resources/
│   │   │       └── application.properties
│   │   └── test/
│   └── pom.xml
├── docs/
│   ├── requirements.md
│   ├── api-contracts.md
│   └── architecture.md
├── AI_DEVELOPMENT_GUIDELINES.md
└── README.md
```

## 7. Feature ownership and file ownership

| Team member                 | Assigned feature / responsibility           |
| --------------------------- | ------------------------------------------- |
| Adekunle Oluwanifemi Daniel | Device discovery and selection              |
| Aigbedion John Osasenaga    | Backend infrastructure and database         |
| Ateli Minjiba Emmanuella    | Troubleshooting and repair guides           |
| Obienu Baubajisos Ayodeji   | Technical leadership and device diagnostics |
| Sadela Omobolanle Mary      | Technician directory and repair requests    |

Feature ownership means the assigned member is responsible for implementation and maintenance. It does not mean that only that member may understand or review the feature.

Do not independently modify another member's feature without communicating with them.

Shared files include `pom.xml`, `package.json`, application configuration, shared API service files, database schema, global routing and common CSS/design tokens. Changes to shared files require coordination and approval from the technical lead.

## 8. API and data consistency

All frontend and backend developers must agree on how information is structured before implementation.

Modules must use the same field names and data types.

Example agreed device representation:

```json
{
  "id": 1,
  "manufacturer": "Samsung",
  "model": "Galaxy A15",
  "category": "Smartphone"
}
```

Do not independently rename fields. For example, do not use `deviceId` in one module, `device_id` in another and `id` in a third unless the API contract explicitly defines the difference.

### API endpoint conventions

Use REST conventions. The following are proposed endpoint names; they must be agreed along with their request and response formats before implementation.

```http
GET    /api/devices
GET    /api/devices/{id}
GET    /api/troubleshooting-guides
GET    /api/troubleshooting-guides/{id}
GET    /api/technicians
POST   /api/repair-requests
GET    /api/repair-requests/{id}
PUT    /api/repair-requests/{id}/status
```

Before writing code for an endpoint, document:

1. HTTP method and endpoint URL.
2. Request body, if applicable.
3. Response structure.
4. Expected status codes.
5. Error response structure.
6. Which member owns the implementation.

The backend owner maintains the authoritative API contract in coordination with the technical lead.

## 9. Rules for using AI coding assistants

### Rule 1: Always provide project context

Never ask an AI to generate a feature without explaining that it belongs to StockWise. Provide the project description, technology stack, architecture, assigned responsibility, existing project structure, relevant API contracts and coding conventions.

### Rule 2: Do not allow AI to invent architecture

AI must not independently introduce another database, replace Java with Node.js, change the backend framework, create a second authentication system, invent API conventions, add unnecessary libraries or restructure the entire project. It must work within the established architecture.

### Rule 3: Inspect before generating

Provide the AI with relevant existing files. Ask it to identify existing classes, methods, dependencies, data structures, API endpoints and reusable components. Extend existing implementations where appropriate instead of recreating them.

### Rule 4: Generate small, focused changes

Do not ask AI to build the entire application in one prompt. Work in small steps: entity, repository, service, controller, frontend API service, UI connection and tests. Review each stage before proceeding.

### Rule 5: AI must explain generated code

Ask the AI to explain what each file does, why each class exists, how files interact, required dependencies and how to test the implementation. Every member must understand the code they submit.

### Rule 6: AI must not silently overwrite existing work

When editing an existing project, AI must preserve unrelated functionality and identify files it intends to change before significant edits. If a change affects another member's work, coordinate first.

### Rule 7: Test generated code

AI-generated code is not automatically correct. Check compilation, runtime behaviour, imports, dependencies, API assumptions, invalid data, side effects and regressions.

## 10. Standard AI prompt for all developers

Every developer should adapt the following prompt when working on StockWise. Replace the bracketed sections with the actual task context and provide relevant files.

### Standard prompt

> You are assisting with the development of StockWise, a collaborative university software engineering project.
>
> The application is a device troubleshooting, diagnostics and repair assistance platform.
>
> Our agreed technology stack is:
>
> - React + Vite frontend.
> - Java Spring Boot backend.
> - PostgreSQL database.
> - Spring Data JPA / Hibernate.
> - Maven.
> - REST API communication using JSON.
>
> The project follows a three-layer architecture:
>
> 1. Presentation layer: React frontend.
> 2. Application layer: Java Spring Boot backend.
> 3. Data layer: PostgreSQL database.
>
> My assigned responsibility is:
> [INSERT ASSIGNED FEATURE]
>
> My current task is:
> [DESCRIBE THE SPECIFIC TASK]
>
> The existing project structure is:
> [PASTE RELEVANT DIRECTORY STRUCTURE]
>
> Relevant existing code:
> [PASTE OR ATTACH RELEVANT FILES]
>
> Relevant API contracts and data structures:
> [PASTE AGREED CONTRACTS]
>
> **Development instructions:**
>
> 1. Do not introduce a new technology or dependency without approval.
> 2. Do not change the agreed architecture.
> 3. Do not invent API endpoints, entity fields or data structures.
> 4. Follow the existing naming conventions.
> 5. Reuse existing classes and components where appropriate.
> 6. Do not duplicate functionality already implemented by another team member.
> 7. Do not modify files outside my assigned responsibility unless absolutely necessary and explicitly explained.
> 8. Preserve existing functionality.
> 9. Generate small, modular and maintainable implementations.
> 10. Include appropriate validation and error handling.
> 11. Write tests for the functionality.
> 12. Explain the generated code and how it integrates with the existing application.
>
> **Before generating code:**
>
> - Inspect the provided code and project structure.
> - Identify possible conflicts with existing implementations.
> - Identify missing information.
> - Ask questions if an API contract or requirement is unclear.
> - List the files you intend to create or modify.
>
> **When generating code:**
>
> - Follow the existing architecture.
> - Do not assume that an unimplemented feature already exists.
> - Do not create unnecessary abstractions.
> - Do not silently change shared files.
> - Keep all code compatible with the agreed project conventions.
>
> **After generating code, provide:**
>
> 1. A list of files created or modified.
> 2. A description of each file.
> 3. Required dependencies.
> 4. Instructions for running the implementation.
> 5. Tests to execute.
> 6. Potential integration issues.
> 7. Any assumptions made.
>
> Do not claim that code has been tested unless it has actually been executed and verified.
>
> Your goal is to produce code that integrates cleanly with the existing StockWise codebase and the work of the other four developers.

## 11. Git and GitHub collaboration rules

All development must happen through Git.

### Branching

- `main` contains stable, working code.
- `develop` contains integrated development code.
- Each feature is developed on its own feature branch.

```text
main
develop
feature/device-discovery
feature/backend-api
feature/troubleshooting
feature/repair-services
feature/diagnostics
```

### Development workflow

7. Pull the latest changes from `develop`.
8. Work on your assigned feature branch.
9. Commit changes regularly.
10. Push your branch to GitHub.
11. Open a pull request into `develop`.
12. Request a review.
13. Resolve feedback and conflicts.
14. Merge only after the implementation passes the agreed checks.

Do not merge untested code into `main`. Do not force-push shared branches.

### Commit messages

Use descriptive commit messages. Examples:

```text
feat: add device selection page
feat: implement troubleshooting guide API
fix: correct repair request validation
test: add device service tests
refactor: improve device repository structure
docs: update API documentation
```

If the team uses one shared feature branch per person, create smaller task branches from it when work becomes substantial. Avoid multiple people committing to the same feature branch simultaneously.

## 12. Integration rules

Before merging any feature:

- Confirm that the project builds.
- Confirm that the affected tests pass.
- Confirm that API contracts have not been violated.
- Confirm that no unrelated files were changed.
- Confirm that the feature works with the latest integrated code.

If a merge conflict occurs, do not blindly accept one version. Understand the conflicting changes, communicate with the affected developer and resolve the conflict deliberately. The technical lead coordinates integration.

## 13. Definition of Done

A feature is not complete simply because AI has generated its code. A feature is considered complete when:

15. It meets the agreed requirements.
16. It follows the project architecture.
17. It uses the agreed data structures.
18. It compiles or runs successfully.
19. Its core functionality has been tested.
20. Errors and invalid inputs are handled.
21. It does not break existing functionality.
22. Its developer understands the implementation.
23. It has been committed and submitted for review.
24. Its integration has been verified.

## 14. AI usage and academic responsibility

AI is a development assistant, not a replacement for engineering understanding. Every developer is responsible for the code they submit, regardless of whether it was written manually or generated by AI.

Each pull request should disclose:

- Whether AI was used.
- Which parts were AI-assisted.
- What changes were made after generation.
- Which tests were executed.
- Any limitations that remain.

Do not submit code that you cannot explain. Review AI-generated tests to ensure they genuinely test the required behaviour. Do not expose passwords, private keys, personal data or other sensitive information to AI tools. Follow the lecturer's AI usage and disclosure requirements.

## 15. Final instruction

**CONSISTENCY TAKES PRIORITY OVER INDEPENDENT IMPLEMENTATION SPEED.**

A working feature that follows the shared architecture is more valuable than a sophisticated feature that cannot integrate with the rest of the application.

When uncertain about a requirement, API, shared file or architectural decision, ask the technical lead before generating or modifying code.

**All five developers are contributing to one product. We are not building five separate applications.**
