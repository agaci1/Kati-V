package io.kativ.game;

import java.util.Comparator;
import java.util.HashSet;

public final class TrickResolver {
    private TrickResolver() {}

    public static PlayerPosition winner(Trick trick, int playerCount) {
        GameRules.cardsPerPlayer(playerCount);
        if (trick.plays().size() != playerCount) {
            throw new IllegalArgumentException("A completed trick needs one play per seat");
        }
        int leaderIndex = trick.leader().index();
        if (leaderIndex >= playerCount) {
            throw new IllegalArgumentException("Trick leader must occupy a seat");
        }
        var cards = new HashSet<Card>();
        for (int offset = 0; offset < playerCount; offset++) {
            Trick.Play play = trick.plays().get(offset);
            if (play.position().index() != (leaderIndex + offset) % playerCount) {
                throw new IllegalArgumentException("Trick plays must follow clockwise seat order");
            }
            if (!cards.add(play.card())) {
                throw new IllegalArgumentException("A card can appear only once in a trick");
            }
        }
        Suit leadingSuit = trick.plays().getFirst().card().suit();
        return trick.plays().stream()
                .filter(play -> play.card().suit() == leadingSuit)
                .max(Comparator.comparing(play -> play.card().rank()))
                .orElseThrow().position();
    }
}
