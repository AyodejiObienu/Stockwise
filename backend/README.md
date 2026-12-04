# Stockwise Backend

Java 21, Spring Boot, Spring Data JPA, PostgreSQL, Maven.

## Run locally
1. Install PostgreSQL and create an empty database named `stockwise`.
2. In `src/main/resources`, copy `application-local.properties.example` to `application-local.properties`
   and put your own PostgreSQL password in it. This file is ignored by Git. Never commit it.
3. Start `BackendApplication` from IntelliJ, or run `mvnw spring-boot:run` inside `backend`.
4. Tables and sample data are created automatically on first start.
5. The API runs at `http://localhost:8080`. See `docs/api-contracts.md` for endpoints.

## Run tests
Run `mvnw test` inside `backend`.