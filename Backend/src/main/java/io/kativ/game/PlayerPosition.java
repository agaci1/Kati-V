package io.kativ.game;

public record PlayerPosition(int index) {
    public PlayerPosition {
        if (index < 0 || index > 3) {
            throw new IllegalArgumentException("Seat index must be between 0 and 3");
        }
    }
}
