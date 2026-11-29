package io.kativ.game;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestFactory;
import org.junit.jupiter.api.DynamicTest;

import java.io.IOException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.Set;
import java.util.stream.IntStream;
import java.util.stream.StreamSupport;

import static org.junit.jupiter.api.Assertions.*;

class CoreRulesTest {
    private static final JsonNode FIXTURE = fixture();

    private static JsonNode fixture() {
        try (var stream = CoreRulesTest.class.getResourceAsStream("/fixtures/core-rules-v1.json")) {
            return new ObjectMapper().readTree(stream);
        } catch (IOException exception) {
            throw new ExceptionInInitializerError(exception);
        }
    }

    @TestFactory
    List<DynamicTest> deckInvariants() {
        var tests = new ArrayList<DynamicTest>();
        for (JsonNode example : FIXTURE.get("decks")) {
            int seats = example.get("seats").asInt();
            tests.add(DynamicTest.dynamicTest(seats + " seats", () -> {
                Deck standard = Deck.standard(seats);
                Set<Card> cards = Set.copyOf(standard.cards());
                assertEquals(example.get("cards").asInt(), standard.cards().size());
                assertEquals(cards.size(), standard.cards().size());
                var expected = new HashSet<>(Deck.standard(4).cards());
                for (JsonNode excluded : example.get("excluded")) {
                    expected.remove(card(excluded.asText()));
                }
                assertEquals(expected, cards);
                assertEquals(example.get("tricks").asInt(), GameRules.cardsPerPlayer(seats));
                assertEquals(example.get("dangerCards").asInt(),
                        cards.stream().filter(card -> ScoreCalculator.cardValue(card) < 0).count());
                int penalty = cards.stream().mapToInt(ScoreCalculator::cardValue).sum();
                assertEquals(example.get("cardPenalty").asInt(), penalty);
                int total = 2 * GameRules.cardsPerPlayer(seats) + penalty;
                assertEquals(example.get("floorTotal").asInt(), total);
                assertEquals(example.get("fiveFloorTotal").asInt(), total * 5);
            }));
        }
        return tests;
    }

    @Test
    void cardValuesAreExclusiveAndRanksAreOrdered() {
        assertEquals(List.of(Rank.TWO, Rank.THREE, Rank.FOUR, Rank.FIVE, Rank.SIX, Rank.SEVEN,
                Rank.EIGHT, Rank.NINE, Rank.TEN, Rank.JACK, Rank.QUEEN, Rank.KING, Rank.ACE),
                List.of(Rank.values()));
        for (Suit suit : Suit.values()) {
            for (Rank rank : Rank.values()) {
                int expected = switch (suit) {
                    case HEARTS -> rank == Rank.QUEEN ? -6 : -2;
                    case SPADES -> rank == Rank.KING ? -16 : rank == Rank.QUEEN ? -4 : 0;
                    default -> rank == Rank.QUEEN ? -4 : 0;
                };
                assertEquals(expected, ScoreCalculator.cardValue(new Card(suit, rank)));
            }
        }
        var allDanger = new Trick(1, pos(0), List.of(
                new Trick.Play(pos(0), card("SPADES:KING")),
                new Trick.Play(pos(1), card("SPADES:QUEEN")),
                new Trick.Play(pos(2), card("HEARTS:QUEEN"))));
        assertEquals(-24, ScoreCalculator.trickScore(allDanger));
    }

    @Test
    void seededShuffleAndCutAreDeterministicAndImmutable() {
        Deck standard = Deck.standard(3);
        Deck shuffled = standard.shuffled(new Random(192));
        assertEquals(shuffled.cards(), standard.shuffled(new Random(192)).cards());
        assertNotEquals(standard.cards(), shuffled.cards());
        var cut = shuffled.cut(7).cards();
        assertEquals(shuffled.cards().subList(7, 51), cut.subList(0, 44));
        assertEquals(shuffled.cards().subList(0, 7), cut.subList(44, 51));
        assertThrows(UnsupportedOperationException.class, () -> cut.removeFirst());
        assertThrows(IllegalArgumentException.class, () -> shuffled.cut(0));
        assertThrows(IllegalArgumentException.class, () -> shuffled.cut(51));
    }

    @TestFactory
    List<DynamicTest> rotationFixtures() {
        return StreamSupport.stream(FIXTURE.get("rotation").spliterator(), false)
                .map(example -> DynamicTest.dynamicTest(example.toString(), () -> {
                    int seats = example.get("seats").asInt();
                    int floor = example.get("floor").asInt();
                    int trick = example.get("trick").asInt();
                    assertEquals(pos(example.get("cutter").asInt()), GameRules.cutter(floor, seats));
                    assertEquals(pos(example.get("leader").asInt()), GameRules.trickLeader(floor, trick, seats));
                })).toList();
    }

    @TestFactory
    List<DynamicTest> trickFixtures() {
        return StreamSupport.stream(FIXTURE.get("tricks").spliterator(), false)
                .map(example -> DynamicTest.dynamicTest(example.toString(), () -> {
                    int seats = example.get("seats").asInt();
                    int leader = example.get("leader").asInt();
                    var plays = new ArrayList<Trick.Play>();
                    for (JsonNode played : example.get("plays")) {
                        plays.add(new Trick.Play(pos((leader + plays.size()) % seats), card(played.asText())));
                    }
                    var trick = new Trick(1, pos(leader), plays);
                    assertEquals(pos(example.get("winner").asInt()), TrickResolver.winner(trick, seats));
                    assertEquals(example.get("score").asInt(), ScoreCalculator.trickScore(trick));
                    assertEquals(pos(example.get("nextLeader").asInt()), GameRules.trickLeader(1, 2, seats));
                })).toList();
    }

    @TestFactory
    List<DynamicTest> moveFixtures() {
        return StreamSupport.stream(FIXTURE.get("moves").spliterator(), false)
                .map(example -> DynamicTest.dynamicTest(example.toString(), () -> {
                    JsonNode leading = example.get("lead");
                    var plays = leading.isNull() ? List.<Trick.Play>of()
                            : List.of(new Trick.Play(pos(1), card(leading.asText())));
                    var hand = StreamSupport.stream(example.get("hand").spliterator(), false)
                            .map(value -> card(value.asText())).toList();
                    assertEquals(example.get("legal").asBoolean(),
                            MoveValidator.isLegal(hand, new Trick(1, pos(1), plays), card(example.get("card").asText())));
                })).toList();
    }

    @Test
    void validatesTableConfigurationAndProtectsMatchState() {
        assertThrows(IllegalArgumentException.class, () -> match(2, false, 0));
        assertThrows(IllegalArgumentException.class, () -> match(5, false, 0));
        assertThrows(IllegalArgumentException.class, () -> match(3, true, 0));
        assertThrows(IllegalArgumentException.class, () -> new Team("adjacent", Set.of(pos(0), pos(1))));
        var players = players(4);
        assertThrows(IllegalArgumentException.class, () -> new Match("match", players, GameMode.TEAMS,
                Set.of(new Team("A", Set.of(pos(0), pos(2))), new Team("B", Set.of(pos(0), pos(2))))));
        assertThrows(IllegalArgumentException.class, () -> new Match("match", players, GameMode.FREE_FOR_ALL,
                Set.of(new Team("A", Set.of(pos(0), pos(2))))));
        assertThrows(IllegalArgumentException.class, () -> new Match("match",
                List.of(players.get(0), players.get(1), players.get(0)), GameMode.FREE_FOR_ALL, Set.of()));

        var match = match(3, false, 0);
        Floor first = match.floor();
        assertTrue(match.hand(pos(0)).isEmpty());
        assertInstanceOf(GameEvent.CutRequested.class, match.events().getLast());
        assertThrows(IllegalStateException.class, () -> match.cut(first, pos(1), 7));
        assertThrows(IllegalArgumentException.class, () -> match.cut(first, pos(0), 0));
        assertEquals(2, match.events().size());
        match.cut(first, pos(0), 7);
        assertInstanceOf(GameEvent.DeckCut.class, match.events().getLast());
        assertThrows(IllegalStateException.class, () -> match.cut(first, pos(0), 7));
        Turn firstTurn = match.turn().orElseThrow();
        assertEquals(pos(1), firstTurn.position());
        assertThrows(IllegalArgumentException.class, () -> match.play(firstTurn, card("SPADES:TWO")));
        assertThrows(UnsupportedOperationException.class, () -> match.hand(pos(0)).clear());
        assertEquals(17, match.hand(pos(0)).size());
        match.play(firstTurn, match.legalMoves(firstTurn).getFirst());
        assertThrows(IllegalStateException.class, () -> match.play(firstTurn, card("SPADES:TWO")));
        assertEquals(pos(2), match.turn().orElseThrow().position());
    }

    @Test
    void randomInitialCutterDefinesRulePositionOneWithoutChangingSeatsOrTeams() {
        var players = players(4);
        var teams = Set.of(new Team("A", Set.of(pos(0), pos(2))), new Team("B", Set.of(pos(1), pos(3))));
        long seed = 0;
        var replayRandom = new Random(seed);
        int cutter = replayRandom.nextInt(4);
        assertNotEquals(0, cutter);
        var match = new Match("match", players, GameMode.TEAMS, teams, new Random(seed));
        var started = assertInstanceOf(GameEvent.MatchStarted.class, match.events().getFirst());
        assertEquals(teams, started.teams());
        assertEquals(pos(cutter), started.initialCutter());
        assertEquals(new Floor(1, pos(cutter)), match.floor());
        for (int seat = 0; seat < 4; seat++) {
            assertEquals(players.get(seat), started.players().get(pos(seat)));
        }

        assertThrows(IllegalStateException.class, () -> match.cut(match.floor(), pos(0), 7));
        match.cut(match.floor(), pos(cutter), 7);
        List<Card> deck = Deck.standard(4).shuffled(replayRandom).cut(7).cards();
        int firstRecipient = (cutter + 1) % 4;
        assertDeal(match, deck, 4, firstRecipient);
        assertEquals(new Turn(1, 1, pos(firstRecipient)), match.turn().orElseThrow());
        for (int trick = 1; trick <= 13; trick++) {
            for (int offset = 0; offset < 4; offset++) {
                var turn = new Turn(1, trick, pos((cutter + trick + offset) % 4));
                assertEquals(turn, match.turn().orElseThrow());
                match.play(turn, match.legalMoves(turn).getFirst());
            }
        }
        assertEquals(new Floor(2, pos((cutter + 1) % 4)), match.floor());
        assertTrue(match.events().stream().filter(GameEvent.TrickWon.class::isInstance)
                .map(GameEvent.TrickWon.class::cast)
                .allMatch(event -> event.competitorId().equals(event.winner().index() % 2 == 0 ? "A" : "B")));
    }

    @Test
    void highestNumericalScoreWins() {
        assertEquals(Set.of("a"), MatchResult.fromScores(Map.of("a", -20, "b", -50)).leaders());
        assertEquals(Set.of("a"), MatchResult.fromScores(Map.of("a", 0, "b", -10)).leaders());
        assertEquals(Set.of("a"), MatchResult.fromScores(Map.of("a", 10, "b", 0)).leaders());
    }

    @TestFactory
    List<DynamicTest> fullMatchFixtures() {
        return StreamSupport.stream(FIXTURE.get("matches").spliterator(), false)
                .map(example -> DynamicTest.dynamicTest(example.get("name").asText(), () -> playFixture(example)))
                .toList();
    }

    private static void playFixture(JsonNode example) {
        int seats = example.get("seats").asInt();
        boolean teams = example.get("teams").asBoolean();
        int initialCutter = example.get("initialCutter").asInt();
        Match match = match(seats, teams, example.get("javaSeed").asLong(), initialCutter);
        JsonNode expectedStandings = example.get("standingsFromFloorFive");
        int expectedFloors = 4 + expectedStandings.size();
        int tricksPerFloor = seats == 3 ? 17 : 13;
        int totalPerFloor = seats == 3 ? -24 : -32;
        var cumulative = new HashMap<String, Integer>();
        var awardEvaluator = new AchievementEvaluator();
        for (int floorNumber = 1; floorNumber <= expectedFloors; floorNumber++) {
            assertEquals(GameState.AWAITING_CUT, match.state());
            assertTrue(match.result().isEmpty());
            assertTrue(awardEvaluator.finalizeAwards(match).isEmpty());
            Floor floor = match.floor();
            assertEquals(floorNumber, floor.number());
            assertEquals(pos((initialCutter + floorNumber - 1) % seats), floor.cutter());
            match.cut(floor, floor.cutter(), 7);
            String deck = example.get("postCutDecks").get(floorNumber - 1).asText();
            var postCutCards = java.util.Arrays.stream(deck.split(" ")).map(CoreRulesTest::card).toList();
            int firstRecipient = example.get("firstRecipients").get(floorNumber - 1).intValue();
            assertEquals((floor.cutter().index() + 1) % seats, firstRecipient);
            assertDeal(match, postCutCards, seats, firstRecipient);
            assertEquals(new Turn(floorNumber, 1, pos(firstRecipient)), match.turn().orElseThrow());
            for (int trick = 1; trick <= tricksPerFloor; trick++) {
                for (int offset = 0; offset < seats; offset++) {
                    int seat = (floor.cutter().index() + trick + offset) % seats;
                    var expected = new Turn(floorNumber, trick, pos(seat));
                    assertEquals(expected, match.turn().orElseThrow());
                    match.play(expected, match.legalMoves(expected).getFirst());
                }
            }
            var finished = match.events().stream().filter(GameEvent.FloorFinished.class::isInstance)
                    .map(GameEvent.FloorFinished.class::cast).toList().getLast();
            assertEquals(floorNumber, finished.floorNumber());
            assertEquals(match.standings(), finished.cumulativeStandings());
            assertEquals(totalPerFloor, finished.floorResult().scores().values().stream()
                    .mapToInt(Integer::intValue).sum());
            var playedFloor = new ArrayList<GameEvent.TrickWon>();
            for (GameEvent.TrickWon trick : MatchStatistics.tricks(match)) {
                if (trick.floorNumber() == floorNumber) {
                    playedFloor.add(trick);
                }
            }
            assertEquals(tricksPerFloor, playedFloor.size());
            for (int seat = 0; seat < seats; seat++) {
                assertTrue(match.hand(pos(seat)).isEmpty());
            }
            for (var trick : playedFloor) {
                String creditedTo = teams ? (trick.winner().index() % 2 == 0 ? "A" : "B")
                                          : "p" + trick.winner().index();
                assertEquals(creditedTo, trick.competitorId());
                cumulative.merge(creditedTo, trick.score(), Integer::sum);
            }
            assertEquals(totalPerFloor, playedFloor.stream().mapToInt(GameEvent.TrickWon::score).sum());
            assertEquals(totalPerFloor * floorNumber,
                    match.standings().scores().values().stream().mapToInt(Integer::intValue).sum());
            match.standings().scores().forEach((id, score) ->
                    assertEquals(cumulative.getOrDefault(id, 0), score));
            if (floorNumber >= 5) {
                expectedStandings.get(floorNumber - 5).properties().forEach(entry ->
                        assertEquals(entry.getValue().asInt(), match.standings().scores().get(entry.getKey())));
            }
        }
        assertEquals(GameState.COMPLETE, match.state());
        assertEquals(Set.of(example.get("winner").asText()), match.result().orElseThrow().leaders());
        assertEquals(expectedFloors - 5, match.events().stream()
                .filter(GameEvent.OvertimeRequired.class::isInstance).count());
        assertEquals(1, match.events().stream().filter(GameEvent.MatchFinished.class::isInstance).count());
        MatchStatistics stats = MatchStatistics.from(match);
        assertEquals(tricksPerFloor * 5, stats.regular().values().stream().mapToInt(TrickStatistics::tricksWon).sum());
        assertEquals(tricksPerFloor * seats * 5,
                stats.regular().values().stream().mapToInt(TrickStatistics::cardsCaptured).sum());
        assertEquals(tricksPerFloor * seats * (expectedFloors - 5),
                stats.overtime().values().stream().mapToInt(TrickStatistics::cardsCaptured).sum());
        assertEquals(tricksPerFloor * (expectedFloors - 5),
                stats.overtime().values().stream().mapToInt(TrickStatistics::tricksWon).sum());
    }

    private static void assertDeal(Match match, List<Card> deck, int seats, int firstRecipient) {
        int handSize = seats == 3 ? 17 : 13;
        assertEquals(handSize * seats, deck.size());
        var distributed = new HashSet<Card>();
        for (int offset = 0; offset < seats; offset++) {
            int firstCard = offset;
            List<Card> hand = match.hand(pos((firstRecipient + offset) % seats));
            var expected = IntStream.range(0, handSize)
                    .mapToObj(index -> deck.get(firstCard + index * seats)).toList();
            assertEquals(handSize, hand.size());
            assertEquals(expected, hand);
            for (Card card : hand) {
                assertTrue(distributed.add(card), () -> "Card dealt more than once: " + card);
            }
        }
        assertEquals(new HashSet<>(Deck.standard(seats).cards()), distributed);
    }

    @Test
    void finishedMatchRejectsFurtherCommands() {
        Match match = match(3, false, 0);
        while (match.state() != GameState.COMPLETE) {
            playFloor(match);
        }
        assertThrows(IllegalStateException.class, () -> match.cut(match.floor(), match.floor().cutter(), 7));
        assertThrows(IllegalStateException.class, () -> match.play(new Turn(5, 17, pos(0)), card("CLUBS:ACE")));
        assertTrue(match.turn().isEmpty());
    }

    static Match match(int seats, boolean teams, long seed) {
        return match(seats, teams, seed, 0);
    }

    private static Match match(int seats, boolean teams, long seed, int initialCutter) {
        return new Match("match", players(seats), teams ? GameMode.TEAMS : GameMode.FREE_FOR_ALL,
                teams ? Set.of(new Team("A", Set.of(pos(0), pos(2))), new Team("B", Set.of(pos(1), pos(3))))
                      : Set.of(),
                new Random(seed), pos(initialCutter));
    }

    static List<Player> players(int seats) {
        return IntStream.range(0, seats)
                .mapToObj(i -> new Player("p" + i, i == 0 ? PlayerType.HUMAN : PlayerType.BOT)).toList();
    }

    static void playFloor(Match match) {
        match.cut(match.floor(), match.floor().cutter(), 7);
        while (match.state() == GameState.PLAYING) {
            Turn turn = match.turn().orElseThrow();
            match.play(turn, match.legalMoves(turn).getFirst());
        }
    }

    static PlayerPosition pos(int index) {
        return new PlayerPosition(index);
    }

    static Card card(String code) {
        String[] parts = code.split(":");
        return new Card(Suit.valueOf(parts[0]), Rank.valueOf(parts[1]));
    }
}
