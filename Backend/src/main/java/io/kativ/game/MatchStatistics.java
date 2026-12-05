package io.kativ.game;

import java.util.List;
import java.util.Map;

public record MatchStatistics(Map<PlayerPosition, TrickStatistics> regular,
                              Map<PlayerPosition, TrickStatistics> overtime) {
    public MatchStatistics {
        regular = Map.copyOf(regular);
        overtime = Map.copyOf(overtime);
    }

    public static MatchStatistics from(Match match) {
        List<GameEvent.TrickWon> tricks = tricks(match);
        var regular = tricks.stream()
                .filter(trick -> trick.floorNumber() <= GameRules.STANDARD_FLOORS).toList();
        var overtime = tricks.stream()
                .filter(trick -> trick.floorNumber() > GameRules.STANDARD_FLOORS).toList();
        return new MatchStatistics(TrickStatistics.bySeat(regular), TrickStatistics.bySeat(overtime));
    }

    static List<GameEvent.TrickWon> tricks(Match match) {
        return match.events().stream().filter(GameEvent.TrickWon.class::isInstance)
                .map(GameEvent.TrickWon.class::cast).toList();
    }
}
