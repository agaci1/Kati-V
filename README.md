# KATI V

**Peskatesh Card Game** is a digital adaptation of the traditional Albanian card game for Android and iOS. Three- and four-seat tables support humans and bots, with opposite-seat 2v2 available at four seats. Veagle (VE) is the virtual currency.

## Repository

- [Backend](Backend/pom.xml) contains the Java 21 game core and Spring Boot entry point.
- [Frontend](Frontend/README.md) is reserved for the React Native, Expo, and TypeScript client.
- [Game design and rules](docs/game-design.md) define gameplay and scoring.
- [Domain model](docs/domain-model.md) describes the core and shared fixtures.
- [Architecture](docs/architecture.md) describes trust boundaries and the planned stack.
- [Achievements and progression](docs/achievements.md), [Veagle economy](docs/economy.md), and [roadmap](docs/roadmap.md) describe the remaining product scope.

## Develop

Use JDK 21 and Maven 3.9 or newer. From the repository root, build the backend and run the complete JUnit 5 suite.

```sh
mvn -f Backend/pom.xml clean verify
```

Start the Spring Boot entry point with `mvn -f Backend/pom.xml spring-boot:run`. This phase provides a runnable backend shell and game engine. The shell exits after initialization because it has no network listener.
