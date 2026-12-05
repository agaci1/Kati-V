package io.kativ.game;

import java.util.Objects;

public record Player(String id, PlayerType type) {
    public Player {
        if (Objects.requireNonNull(id).isBlank()) {
            throw new IllegalArgumentException("Player ID must be nonblank");
        }
        Objects.requireNonNull(type);
    }
}
