package io.kativ.game;

import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import static io.kativ.game.CoreRulesTest.*;
import static org.junit.jupiter.api.Assertions.*;

class MatchEdgeCasesTest {
    @Test
    void rejectsOutOfTurnUnownedAndReplayedCardsWithoutMutation() {
        Match match = match(3, false, 0);
        match.cut(match.floor(), match.floor().cutter(), 7);
        Turn lead = match.turn().orElseThrow();
        Card held = match.hand(lead.position()).getFirst();
        PlayerPosition nextSeat = pos((lead.position().index() + 1) % 3);
        Card otherCard = match.hand(nextSeat).getFirst();
        List<GameEvent> beforePlay = match.events();

        assertThrows(IllegalStateException.class,
                () -> match.play(new Turn(1, 1, nextSeat), otherCard));
        assertThrows(IllegalArgumentException.class, () -> match.play(lead, otherCard));
        assertEquals(beforePlay, match.events());
        assertEquals(lead, match.turn().orElseThrow());
        assertTrue(match.hand(lead.position()).contains(held));

        match.play(lead, held);
        Turn next = match.turn().orElseThrow();
        List<GameEvent> afterPlay = match.events();
        assertThrows(IllegalArgumentException.class, () -> match.play(next, held));
        assertEquals(afterPlay, match.events());
        assertEquals(next, match.turn().orElseThrow());
        assertFalse(match.hand(lead.position()).contains(held));
    }

    @Test
    void matchRejectsDiscardWhileSuitIsHeld() {
        Match match = match(4, false, 0);
        match.cut(match.floor(), match.floor().cutter(), 7);
        Turn opener = match.turn().orElseThrow();
        var follower = pos((opener.position().index() + 1) % 4);
        List<Card> hand = match.hand(follower);
        Card lead = match.hand(opener.position()).stream()
                .filter(card -> hand.stream().anyMatch(held -> held.suit() == card.suit()))
                .filter(card -> hand.stream().anyMatch(held -> held.suit() != card.suit()))
                .findFirst().orElseThrow();
        Card discard = hand.stream().filter(card -> card.suit() != lead.suit()).findFirst().orElseThrow();

        match.play(opener, lead);
        Turn turn = match.turn().orElseThrow();
        var before = match.events();
        assertFalse(match.legalMoves(turn).contains(discard));
        assertThrows(IllegalArgumentException.class, () -> match.play(turn, discard));
        assertEquals(hand, match.hand(follower));
        assertEquals(before, match.events());
        assertEquals(turn, match.turn().orElseThrow());
    }

    @Test
    void rejectsCutFromAnEarlierFloorEvenWhenTheCutterReturns() {
        Match match = match(3, false, 0);
        Floor first = match.floor();
        for (int floor = 1; floor <= 3; floor++) {
            playFloor(match);
        }
        Floor fourth = match.floor();
        assertEquals(4, fourth.number());
        assertEquals(first.cutter(), fourth.cutter());
        List<GameEvent> before = match.events();
        assertThrows(IllegalStateException.class, () -> match.cut(first, first.cutter(), 7));
        assertEquals(before, match.events());
        assertEquals(GameState.AWAITING_CUT, match.state());
        assertTrue(match.hand(fourth.cutter()).isEmpty());
        match.cut(fourth, fourth.cutter(), 7);
        assertEquals(17, match.hand(fourth.cutter()).size());
    }

    @Test
    void completedTrickMustHaveUniqueCardsAndOnePlayPerSeatInOrder() {
        var first = new Trick.Play(pos(1), card("CLUBS:ACE"));
        var second = new Trick.Play(pos(2), card("CLUBS:TWO"));
        var third = new Trick.Play(pos(0), card("CLUBS:THREE"));
        assertEquals(pos(1), TrickResolver.winner(new Trick(1, pos(1), List.of(first, second, third)), 3));
        for (var plays : List.of(List.of(first, second), List.of(first, second, second),
                List.of(first, third, second), List.of(first, second, new Trick.Play(pos(0), first.card())))) {
            assertThrows(IllegalArgumentException.class,
                    () -> TrickResolver.winner(new Trick(1, pos(1), plays), 3));
        }
        assertThrows(IllegalArgumentException.class,
                () -> TrickResolver.winner(new Trick(1, pos(3), List.of(first, second, third)), 3));
    }

    @Test
    void teamStatisticsCreditTheWinningSeatSeparatelyAcrossOvertime() {
        Match match = match(4, true, 114);
        for (int floor = 1; floor <= 7; floor++) {
            playFloor(match);
        }
        assertEquals(GameState.COMPLETE, match.state());
        MatchStatistics statistics = MatchStatistics.from(match);
        for (int seat = 0; seat < 4; seat++) {
            PlayerPosition position = pos(seat);
            var won = MatchStatistics.tricks(match).stream()
                    .filter(trick -> trick.winner().equals(position)).toList();
            assertCapturedCards(won.stream().filter(trick -> trick.floorNumber() <= 5).toList(),
                    statistics.regular().get(position));
            assertCapturedCards(won.stream().filter(trick -> trick.floorNumber() > 5).toList(),
                    statistics.overtime().get(position));
        }
    }

    private static void assertCapturedCards(List<GameEvent.TrickWon> won, TrickStatistics statistics) {
        if (won.isEmpty()) {
            assertNull(statistics);
            return;
        }
        var cards = won.stream().flatMap(trick -> trick.trick().plays().stream())
                .map(Trick.Play::card).toList();
        Card king = card("SPADES:KING");
        assertEquals(won.size(), statistics.tricksWon());
        assertEquals(cards.size(), statistics.cardsCaptured());
        assertEquals(cards.stream().filter(king::equals).count(), statistics.kingsOfSpades());
        assertEquals(cards.stream().filter(card ->
                card.suit() == Suit.HEARTS || card.rank() == Rank.QUEEN || card.equals(king)).count(),
                statistics.dangerCards());
        assertEquals(won.stream().mapToInt(GameEvent.TrickWon::score).sum(), statistics.trickPoints());
    }

    @Test
    void matchResultsAndSnapshotsCannotRepresentMutatedOrContradictoryStandings() {
        var scores = new HashMap<>(Map.of("a", -2, "b", -2, "c", -7));
        var leaders = new HashSet<>(Set.of("a", "b"));
        var result = new MatchResult(scores, leaders);
        scores.clear();
        leaders.clear();
        assertTrue(result.tied());
        assertEquals(Set.of("a", "b"), result.leaders());
        assertThrows(UnsupportedOperationException.class, () -> result.scores().clear());
        assertThrows(IllegalArgumentException.class, () -> new MatchResult(result.scores(), Set.of("c")));
        assertThrows(IllegalArgumentException.class, () -> MatchResult.fromScores(Map.of()));

        var lineup = new ArrayList<>(players(3));
        var match = new Match("snapshots", lineup, GameMode.FREE_FOR_ALL, Set.of());
        lineup.clear();
        var started = assertInstanceOf(GameEvent.MatchStarted.class, match.events().getFirst());
        assertEquals(3, started.players().size());
        assertThrows(UnsupportedOperationException.class, () -> started.players().clear());
        assertThrows(IllegalArgumentException.class, () -> match.hand(pos(3)));
        var eventSnapshot = match.events();
        playFloor(match);
        assertEquals(2, eventSnapshot.size());
        assertThrows(UnsupportedOperationException.class, eventSnapshot::clear);
    }
}
