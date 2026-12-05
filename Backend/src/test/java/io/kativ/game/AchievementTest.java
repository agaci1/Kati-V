package io.kativ.game;

import org.junit.jupiter.api.Test;

import java.util.EnumSet;
import java.util.List;
import java.util.stream.Collectors;

import static io.kativ.game.AchievementEvaluator.Achievement.*;
import static io.kativ.game.AchievementEvaluator.SubjectType.*;
import static io.kativ.game.CoreRulesTest.*;
import static org.junit.jupiter.api.Assertions.*;

class AchievementTest {
    @Test
    void royalEscapeSurvivesKingOfSpadesInOvertime() {
        var started = started();
        var regular = capture(5, 1, "HEARTS:TWO");
        var overtime = capture(6, 0, "SPADES:KING");
        assertTrue(has(AchievementEvaluator.evaluate(started, List.of(regular, overtime)),
                ROYAL_ESCAPE, PLAYER, "p0"));
        assertFalse(has(AchievementEvaluator.evaluate(started, List.of(capture(5, 0, "SPADES:KING"))),
                ROYAL_ESCAPE, PLAYER, "p0"));
    }

    @Test
    void untouchableSurvivesDangerCardsInOvertime() {
        var started = started();
        var overtime = capture(7, 0, "HEARTS:QUEEN");
        assertTrue(has(AchievementEvaluator.evaluate(started, List.of(overtime)), UNTOUCHABLE, PLAYER, "p0"));
        var regular = capture(5, 0, "HEARTS:QUEEN");
        assertFalse(has(AchievementEvaluator.evaluate(started, List.of(regular, overtime)),
                UNTOUCHABLE, PLAYER, "p0"));
    }

    @Test
    void teamAwardsConsiderBothPartnersAcrossRegulationOnly() {
        var regulation = capture(3, 2, "HEARTS:ACE");
        var overtime = capture(6, 1, "SPADES:KING");
        var earned = AchievementEvaluator.evaluate(started(), List.of(regulation, overtime));
        assertTrue(has(earned, ROYAL_PARTNERS, TEAM, "A"));
        assertTrue(has(earned, ROYAL_PARTNERS, TEAM, "B"));
        assertFalse(has(earned, INVISIBLE_DUO, TEAM, "A"));
        assertTrue(has(earned, INVISIBLE_DUO, TEAM, "B"));
        assertTrue(has(earned, UNTOUCHABLE, PLAYER, "p0"));
        assertFalse(has(earned, UNTOUCHABLE, PLAYER, "p2"));
        var kingInRegulation = AchievementEvaluator.evaluate(started(), List.of(capture(1, 2, "SPADES:KING")));
        assertFalse(has(kingInRegulation, ROYAL_PARTNERS, TEAM, "A"));
    }

    @Test
    void awardsFinalizeOnlyAtCompletionAndCannotBeDuplicated() {
        var evaluator = new AchievementEvaluator();
        Match match = match(4, true, 377);
        for (int floor = 1; floor <= 5; floor++) {
            playFloor(match);
            assertEquals(GameState.AWAITING_CUT, match.state());
            assertTrue(evaluator.finalizeAwards(match).isEmpty());
        }
        playFloor(match);
        var awards = evaluator.finalizeAwards(match);
        assertEquals(0, MatchStatistics.from(match).regular().get(pos(2)).kingsOfSpades());
        assertTrue(MatchStatistics.from(match).overtime().get(pos(2)).kingsOfSpades() > 0);
        assertTrue(has(awards, ROYAL_ESCAPE, PLAYER, "p2"));
        assertEquals(awards.size(), awards.stream().distinct().count());
        assertTrue(evaluator.finalizeAwards(match).isEmpty());

        Match replay = match(4, true, 377);
        for (int floor = 1; floor <= 6; floor++) {
            playFloor(replay);
        }
        assertTrue(evaluator.finalizeAwards(replay).isEmpty());
    }

    @Test
    void configurableScopesProvideDistinctWindows() {
        var earlier = capture(1, 0, "SPADES:KING");
        var first = capture(1, 0, "HEARTS:TWO");
        var second = capture(1, 0, "HEARTS:SIX");
        var overtime = capture(6, 2, "CLUBS:QUEEN");
        var current = List.of(first, second, overtime);
        var past = List.of(earlier);
        assertEquals(List.of(List.of(first), List.of(second), List.of(overtime)),
                AchievementScope.SINGLE_TRICK.windows(current, past));
        assertEquals(List.of(List.of(first, second), List.of(overtime)),
                AchievementScope.SINGLE_FLOOR.windows(current, past));
        assertEquals(List.of(List.of(first, second)), AchievementScope.REGULAR_FLOORS.windows(current, past));
        assertEquals(List.of(current), AchievementScope.FULL_MATCH.windows(current, past));
        assertEquals(List.of(List.of(earlier, first, second, overtime)),
                AchievementScope.CAREER.windows(current, past));
        assertEquals(EnumSet.of(AchievementScope.REGULAR_FLOORS),
                EnumSet.allOf(AchievementEvaluator.Achievement.class).stream()
                        .map(AchievementEvaluator.Achievement::scope).collect(Collectors.toSet()));
    }

    private static GameEvent.MatchStarted started() {
        return (GameEvent.MatchStarted) match(4, true, 0).events().getFirst();
    }

    private static GameEvent.TrickWon capture(int floor, int winner, String cardCode) {
        var winnerSeat = pos(winner);
        var plays = List.of(
                new Trick.Play(winnerSeat, card(cardCode)),
                new Trick.Play(pos((winner + 1) % 4), card("DIAMONDS:TWO")),
                new Trick.Play(pos((winner + 2) % 4), card("DIAMONDS:THREE")),
                new Trick.Play(pos((winner + 3) % 4), card("DIAMONDS:FOUR")));
        var trick = new Trick(1, winnerSeat, plays);
        return new GameEvent.TrickWon(floor, trick, winnerSeat, winner % 2 == 0 ? "A" : "B",
                ScoreCalculator.trickScore(trick));
    }

    private static boolean has(List<AchievementEvaluator.Award> awards,
                               AchievementEvaluator.Achievement achievement,
                               AchievementEvaluator.SubjectType type, String id) {
        return awards.contains(new AchievementEvaluator.Award("match", achievement, type, id));
    }
}
