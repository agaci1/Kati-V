# KATI V Core Game Rules v1.0

KATI V — Peskatesh Card Game is a traditional Albanian card game adapted for Android and iOS. This document defines gameplay for both the online Java core and the future offline TypeScript engine.

## Tables and seats

Online tables have exactly four seats. Players choose 1v1 (four individual players, free-for-all) or 2v2 (two teams of two). Offline tables support three or four seats. Humans and AI bots follow the same rules, and bots can win.

| Format | Seats | Example lineups |
| --- | ---: | --- |
| Free-for-all | 3 | Three humans, one human and two bots, or two humans and one bot |
| Free-for-all | 4 | Four humans, one human and three bots, or two humans and two bots |
| Teams (2v2) | 4 | Two human pairs, a human pair against a bot pair, or mixed pairs |

Human head-to-head play takes place at a populated free-for-all table with bots. The product design includes public online matchmaking, private invitation-code rooms, offline pass-and-play on one device, and offline games against AI. Offline and private-room hosts can arrange seats, select an available format and partners, and fill open seats with bots. Private online rooms use the same four-seat formats as public tables. Public matchmaking may assign teams. Partners sit opposite each other at seats 0 and 2 or seats 1 and 3. Seats and teams stay fixed throughout the match, including overtime.

## Deck, cutting, and dealing

Use a standard deck with no jokers. Ranks in ascending order are 2, 3, 4, 5, 6, 7, 8, 9, 10, J, Q, K, A.

| Seats | Cards used | Cards per seat | Tricks per floor |
| --- | --- | ---: | ---: |
| 3 | 51, with the Two of Spades removed | 17 | 17 |
| 4 | All 52 standard cards | 13 | 13 |

Randomly select an occupied seat as the initial cutter. That seat is logical position 1 (index 0 in the formulas), while the table's selected seating and teams stay fixed. Each floor starts with a fresh shuffle and a cut by that floor's cutter. The client can animate a split between two nonempty piles. The authoritative host holds the shuffled deck, validates the cutter and split, and moves the leading pile to the end.

On every floor, including overtime, deal the first card to the seat immediately clockwise from the current cutter. That player also opens the first trick. Continue dealing one card at a time clockwise until the full deck is distributed. With zero-based table seat indices, the first recipient is `(currentCutterIndex + 1) % playerCount`. Each seat receives the same number of cards.

## Play and rotation

Floor and trick numbers start at 1. Formula indices are zero-based and relative to the initial cutter. Translate them to fixed table seats by adding the initial cutter's table index modulo the number of seats. The cutter rotates clockwise after each floor. The player clockwise from the cutter opens the first trick. Every subsequent trick opens one seat clockwise from the previous opener, independently of who won that trick.

```text
cutterIndex = (floorNumber - 1) % playerCount
firstLeaderIndex = (cutterIndex + 1) % playerCount
trickLeaderIndex = (firstLeaderIndex + trickNumber - 1) % playerCount
```

Play proceeds clockwise. The opening card establishes the leading suit. Each following player must follow suit if they can and may play any card if they cannot. Danger cards are legal on the opening trick whenever they satisfy the normal move rules. The highest rank in the leading suit wins the trick. Off-suit cards cannot win. There is no trump suit.

## Scoring

Each completed trick is worth 2 points plus the sum of its card values. Card penalties are mutually exclusive.

| Card | Value |
| --- | ---: |
| King of Spades | −16 |
| Queen of Hearts | −6 |
| Other queens | −4 |
| Other hearts | −2 |
| All remaining cards | 0 |

The entire trick score goes to the winner in free-for-all or to the winner's team in 2v2. Individual trick statistics still identify the player who won. Collecting every danger card earns no bonus.

Four ordinary cards score +2. Four ordinary hearts score −6. The King of Spades with three ordinary cards scores −14. The King of Spades and Queen of Hearts with two ordinary cards score −20.

| Seats | Danger cards | Card penalties | Total floor score | Total score after five floors |
| --- | ---: | ---: | ---: | ---: |
| 3 | 17 | −58 | −24 | −120 |
| 4 | 17 | −58 | −32 | −160 |

## Match result and overtime

Play five regular floors and compare cumulative numerical scores. The highest score wins. For example, −20 beats −50, 0 beats −10, and +10 beats 0.

A tie for the lead after Floor 5 starts Floor 6. Keep every participant, their existing seat and team, and all cumulative scores. Continue the normal cutter and opener rotation. Add each extra floor's points and compare the cumulative standings again at the end of the floor. Play as many extra floors as needed for a unique leader. A participant who trailed at the start of overtime can win.

## Product systems

See [achievements and progression](achievements.md) for evaluation windows, [Veagle economy](economy.md) for currency, and the [roadmap](roadmap.md) for rooms, matchmaking, and offline play.
