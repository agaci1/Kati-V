# KATI V roadmap

1. **Core and backend foundation.** Establish the Java 21 engine, authoritative match state transitions, Spring Boot entry point, JUnit 5 coverage, and shared gameplay fixtures.
2. **Offline rules parity.** Implement the TypeScript engine and replay the shared decks and expected outcomes. Add single-device pass-and-play and offline bot support in the Expo client, including interactive cutting.
3. **Online play.** Add authenticated match commands and seat-specific views over WebSocket. Support public matchmaking and private rooms with unique, shareable invite codes, joining by code, ready status, four-seat format selection (free-for-all or 2v2), team and seat configuration, and bot fill. Use PostgreSQL for durable records and add Redis when distributed live state requires it.
4. **Bot strategies and progression.** Add Easy, Medium, Hard, and Expert. Advanced strategies track public plays, remaining danger cards and inferred suit shortages, avoid dangerous tricks, eliminate suits, transfer the King of Spades, and recognize whether a partner or opponent is currently winning. Use only a human-equivalent view. Add verified achievement, challenge, rating, streak, and leaderboard services.
5. **Veagle and cosmetic systems.** Add wallets, configurable online table entry fees, match and daily rewards, cosmetics, and a durable transaction history.

The current phase covers step 1. See the [architecture](architecture.md), [achievements](achievements.md), and [economy](economy.md) for integration boundaries.
