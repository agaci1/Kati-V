# KATI V architecture

| Area | Technology and responsibility |
| --- | --- |
| Online backend | Java 21, Spring Boot, Maven, and JUnit 5. `io.kativ.game` owns the rules. `io.kativ.KatiVApplication` is the Spring Boot entry point. |
| Mobile | React Native, Expo, and TypeScript for Android and iOS. The future offline engine will replay the same shared JSON fixtures as Java. |
| Persistence | PostgreSQL is the planned durable store for accounts, match records, and progression. |
| Live play | WebSocket is the planned transport for authenticated commands and match updates. Add Redis when the backend needs coordinated live state across instances. |

## Authority and visibility

The online server creates the match, picks the initial cutter, shuffles privately, validates cut and play commands, computes scores, and records results. Client messages express intent. The host authenticates the acting seat and serializes commands against each match. The server accepts the split index for an animated cut and applies it to its own deck.

Construct views for each authenticated seat. Share public moves, seating, current turns, and standings, plus the recipient's own hand. Keep opponents' hands, deck order, and random seeds within the authoritative process. Treat the match aggregate and its hand lookup as trusted-side APIs. Bots receive only the information available to a human in their seat.

For verification and progression, consume events from authoritative completed matches. The offline client can use the same rules for local play and local statistics. Unverified offline client events cannot authorize competitive rewards or Veagle transactions.

## Phase boundary

The backend currently boots a Spring application context around a framework-independent rules package. Transport, durable storage, distributed state, AI strategies, and the mobile client enter in later phases. Use the [shared fixtures](fixtures/core-rules-v1.json) as the cross-engine gameplay contract.
