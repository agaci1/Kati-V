# KATI V core domain model

The Java 21 package `io.kativ.game` applies the [v1.0 game rules](game-design.md). The core has no runtime framework dependencies.

| Concept | Responsibility |
| --- | --- |
| `Card`, `Suit`, `Rank`, `Deck` | Immutable cards and decks, table-specific composition, seeded or secure shuffle, and a rotation cut. |
| `Player`, `PlayerType`, `PlayerPosition`, `Team`, `GameMode` | Stable human or bot identity, fixed clockwise table position, and valid free-for-all or opposite-seat teams. |
| `Match`, `Floor`, `Trick`, `Turn`, `GameState` | Match lifecycle, cutter, opening seat, clockwise plays, and command validation. |
| `GameRules`, `MoveValidator`, `TrickResolver`, `ScoreCalculator` | Rotation formulas, legal moves, leading-suit winner, and exclusive card penalties. |
| `MatchResult` | Score map and highest-scoring competitor IDs. A competitor is a player in free-for-all and a team in 2v2. |
| `GameEvent` | Accepted start, cut, play, trick result, floor result, overtime, and completion events. Trick results record cards, positions, winner, and credited competitor. Floor results record floor-only and cumulative standings. |
| `MatchStatistics`, `TrickStatistics` | Per-seat trick wins, cards captured, captured danger cards, captured Kings of Spades, and trick points, separately projected for regular floors and overtime. Seats with no trick wins are absent from the projection. |
| `AchievementScope`, `AchievementEvaluator` | Evaluation windows and completed-match awards. Award keys combine match ID, achievement, subject type, and subject ID. |

## Match lifecycle

1. Create a match with a host-assigned stable ID, the occupied seats in clockwise order, the mode, and any teams. The engine copies and validates the lineup and randomly selects the initial cutter. The start event records the selected seat, which anchors the formula indices without moving any player.
2. In `AWAITING_CUT`, publish the cutter, floor number, and deck size. Accept the active floor and cutter's split. The shuffled deck stays private inside the match. Deal clockwise from the seat after the current floor’s cutter, then transition to `PLAYING` with that recipient as the first trick opener.
3. In `PLAYING`, check the active `Turn` and card before mutating state. Credit each completed trick and advance to the next formula-based leader. After a floor, advance to another cut through Floor 5. From Floor 5 onward, advance only while the highest cumulative score is tied.
4. At a unique lead after a completed Floor 5 or later, emit `MatchFinished` and enter `COMPLETE`. Commands after completion are rejected.

## Host integration

The host authenticates players, serializes commands against each match, and sends each participant only their permitted view of hands and events. The default shuffle uses a secure random source. Seeded shuffles are available for tests. A bot driver can use the same legal-move and play APIs as human players.

The host supplies previous, verified, subject-specific trick history when evaluating career windows. Resolve historical seats against their original lineup before combining them with current-match data. The core exposes game events and produces award records, with duplicate suppression within one evaluator instance. A future verified progression service must enforce award-key uniqueness durably and use trusted completion records. The core does not perform reward transactions, manage progression balances, or authenticate offline client events.

## Shared test fixtures

The [versioned JSON fixtures](fixtures/core-rules-v1.json) cover deck composition and totals, leader and cutter rotation, legal moves, trick scoring, and full-match outcomes. Seat indices are zero-based. Card codes use `SUIT:RANK`, matching the Java enum names.

For full matches, use `postCutDecks` in floor order. Each string is a space-delimited deck from top to bottom. Use the recorded initial cutter to rotate the cutter on each floor. Deal round-robin starting with the seat after the current cutter. The `firstRecipients` array records the expected starting seat and first trick opener on every floor. On each turn, pick the first legal card in dealt hand order. Players have IDs `p0` through `pN`. Team `A` has seats 0 and 2, and team `B` has seats 1 and 3. Compare cumulative standings starting at Floor 5. The TypeScript runner can replay the deck strings without reproducing Java's seeded shuffle. Java replays these decks using `javaSeed` for shuffling with a split index of 7. The fixture supplies the initial cutter independently of the shuffle seed.
