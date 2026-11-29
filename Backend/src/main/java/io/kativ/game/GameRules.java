package io.kativ.game;

public final class GameRules {
    public static final int STANDARD_FLOORS = 5;

    private GameRules() {}

    public static int cardsPerPlayer(int playerCount) {
        return switch (playerCount) {
            case 3 -> 17;
            case 4 -> 13;
            default -> throw new IllegalArgumentException("A table needs three or four participants");
        };
    }

    public static PlayerPosition cutter(int floorNumber, int playerCount) {
        cardsPerPlayer(playerCount);
        if (floorNumber < 1) {
            throw new IllegalArgumentException("Floor numbers start at 1");
        }
        return new PlayerPosition((floorNumber - 1) % playerCount);
    }

    public static PlayerPosition trickLeader(int floorNumber, int trickNumber, int playerCount) {
        if (trickNumber < 1 || trickNumber > cardsPerPlayer(playerCount)) {
            throw new IllegalArgumentException("Trick number is outside the floor");
        }
        int firstLeaderIndex = (cutter(floorNumber, playerCount).index() + 1) % playerCount;
        return new PlayerPosition((firstLeaderIndex + trickNumber - 1) % playerCount);
    }
}
