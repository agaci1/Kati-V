package io.kativ.game;

import java.util.Objects;
import java.util.Set;

public record Team(String id, Set<PlayerPosition> positions) {
    public Team {
        if (Objects.requireNonNull(id).isBlank()) {
            throw new IllegalArgumentException("Team ID must be nonblank");
        }
        positions = Set.copyOf(positions);
        if (!positions.equals(Set.of(new PlayerPosition(0), new PlayerPosition(2)))
                && !positions.equals(Set.of(new PlayerPosition(1), new PlayerPosition(3)))) {
            throw new IllegalArgumentException("Teams require two opposite seats");
        }
    }
}
