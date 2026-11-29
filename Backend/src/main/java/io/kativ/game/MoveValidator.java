package io.kativ.game;

import java.util.List;

public final class MoveValidator {
    private MoveValidator() {}

    public static boolean isLegal(List<Card> hand, Trick trick, Card card) {
        if (!hand.contains(card)) {
            return false;
        }
        if (trick.plays().isEmpty()) {
            return true;
        }
        Suit leadingSuit = trick.plays().getFirst().card().suit();
        return card.suit() == leadingSuit
                || hand.stream().noneMatch(held -> held.suit() == leadingSuit);
    }
}
