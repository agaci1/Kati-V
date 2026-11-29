package io.kativ.game;

public final class ScoreCalculator {
    private ScoreCalculator() {}

    public static int cardValue(Card card) {
        if (card.rank() == Rank.KING && card.suit() == Suit.SPADES) {
            return -16;
        }
        if (card.rank() == Rank.QUEEN) {
            return card.suit() == Suit.HEARTS ? -6 : -4;
        }
        return card.suit() == Suit.HEARTS ? -2 : 0;
    }

    public static int trickScore(Trick trick) {
        return 2 + trick.plays().stream().mapToInt(play -> cardValue(play.card())).sum();
    }
}
