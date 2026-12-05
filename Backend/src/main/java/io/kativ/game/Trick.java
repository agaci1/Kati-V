package io.kativ.game;

import java.util.List;
import java.util.Objects;

public record Trick(int number, PlayerPosition leader, List<Play> plays) {
    public Trick {
        if (number < 1) {
            throw new IllegalArgumentException("Trick numbers start at 1");
        }
        Objects.requireNonNull(leader);
        plays = List.copyOf(plays);
    }

    public record Play(PlayerPosition position, Card card) {
        public Play {
            Objects.requireNonNull(position);
            Objects.requireNonNull(card);
        }
    }
}
