package io.kativ.game;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Individual trick stats stay attached to the winning seat in every game mode. */
public record TrickStatistics(int tricksWon, int cardsCaptured, int dangerCards, int kingsOfSpades, int trickPoints) {
    public static Map<PlayerPosition, TrickStatistics> bySeat(List<GameEvent.TrickWon> tricks) {
        var totals = new HashMap<PlayerPosition, TrickStatistics>();
        for (GameEvent.TrickWon trick : tricks) {
            int danger = 0;
            int kings = 0;
            for (Trick.Play play : trick.trick().plays()) {
                Card card = play.card();
                if (ScoreCalculator.cardValue(card) < 0) {
                    danger++;
                }
                if (card.suit() == Suit.SPADES && card.rank() == Rank.KING) {
                    kings++;
                }
            }
            var stats = new TrickStatistics(1, trick.trick().plays().size(), danger, kings, trick.score());
            totals.merge(trick.winner(), stats, TrickStatistics::plus);
        }
        return Map.copyOf(totals);
    }

    private TrickStatistics plus(TrickStatistics other) {
        return new TrickStatistics(tricksWon + other.tricksWon, cardsCaptured + other.cardsCaptured,
                dangerCards + other.dangerCards,
                kingsOfSpades + other.kingsOfSpades, trickPoints + other.trickPoints);
    }
}
