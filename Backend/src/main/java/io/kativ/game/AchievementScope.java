package io.kativ.game;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

public enum AchievementScope {
    SINGLE_TRICK, SINGLE_FLOOR, REGULAR_FLOORS, FULL_MATCH, CAREER;

    /**
     * Produce the windows a rule evaluates. Career history contains earlier verified
     * tricks for the relevant subject, excluding the current match.
     */
    public List<List<GameEvent.TrickWon>> windows(
            List<GameEvent.TrickWon> match, List<GameEvent.TrickWon> careerHistory) {
        return switch (this) {
            case SINGLE_TRICK -> match.stream().map(List::of).toList();
            case SINGLE_FLOOR -> match.stream().collect(Collectors.groupingBy(
                    GameEvent.TrickWon::floorNumber, java.util.TreeMap::new, Collectors.toList()))
                    .values().stream().map(List::copyOf).toList();
            case REGULAR_FLOORS -> List.of(match.stream()
                    .filter(trick -> trick.floorNumber() <= GameRules.STANDARD_FLOORS).toList());
            case FULL_MATCH -> List.of(List.copyOf(match));
            case CAREER -> {
                var all = new ArrayList<>(careerHistory);
                all.addAll(match);
                yield List.of(List.copyOf(all));
            }
        };
    }
}
