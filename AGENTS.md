# KATI V project instructions

- Follow the [official v1.0 game rules](docs/game-design.md). Surface unresolved business rules before encoding them.
- Work in the existing checkout. Keep the Java 21 backend in `Backend/`, future Expo and TypeScript code in `Frontend/`, and shared gameplay fixtures in `docs/fixtures/`.
- Keep `io.kativ.game` independent of Spring Boot, transport, persistence, and UI. Use Maven and JUnit 5. Run `mvn -f Backend/pom.xml clean verify` for backend changes.
- Deal the first card of every floor to the seat clockwise from the current cutter. That seat opens the first trick. Apply the same rule in overtime.
- Preserve fixture parity between the Java core and future TypeScript engine. Test scoring invariants, fixed seating, clockwise leadership, and cumulative overtime when changing game rules.
- For online play, authenticate seats, validate commands on the server, and project player-specific views. Exclude opponents' hands and hidden deck information from clients and bots. Use trusted match records for progression and reward decisions.
- Keep the initial phase focused on the core and documentation. Defer mobile UI, production persistence, WebSocket networking, and economy transactions.
- Commit or push only with explicit user approval.
