package io.kativ.game;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Random;

public final class Deck {
    private final List<Card> cards;

    private Deck(List<Card> cards) {
        this.cards = List.copyOf(cards);
    }

    public static Deck standard(int playerCount) {
        GameRules.cardsPerPlayer(playerCount);
        var cards = new ArrayList<Card>();
        for (Suit suit : Suit.values()) {
            for (Rank rank : Rank.values()) {
                if (playerCount == 3 && suit == Suit.SPADES && rank == Rank.TWO) {
                    continue;
                }
                cards.add(new Card(suit, rank));
            }
        }
        return new Deck(cards);
    }

    public Deck shuffled(Random random) {
        var shuffled = new ArrayList<>(cards);
        Collections.shuffle(shuffled, random);
        return new Deck(shuffled);
    }

    public Deck cut(int splitIndex) {
        if (splitIndex < 1 || splitIndex >= cards.size()) {
            throw new IllegalArgumentException("Cut must divide the deck into two nonempty piles");
        }
        var rotated = new ArrayList<>(cards.subList(splitIndex, cards.size()));
        rotated.addAll(cards.subList(0, splitIndex));
        return new Deck(rotated);
    }

    public List<Card> cards() {
        return cards;
    }
}
