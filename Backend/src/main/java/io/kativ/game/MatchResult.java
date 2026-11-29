package io.kativ.game;

import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

/** Competitor IDs represent players in free-for-all and teams in team mode. */
public record MatchResult(Map<String, Integer> scores, Set<String> leaders) {
    public MatchResult {
        scores = Map.copyOf(scores);
        leaders = Set.copyOf(leaders);
        if (!leaders.equals(highestScorers(scores))) {
            throw new IllegalArgumentException("Leaders must match the highest scores");
        }
    }

    public static MatchResult fromScores(Map<String, Integer> scores) {
        return new MatchResult(scores, highestScorers(scores));
    }

    private static Set<String> highestScorers(Map<String, Integer> scores) {
        int highest = scores.values().stream().mapToInt(Integer::intValue).max()
                .orElseThrow(() -> new IllegalArgumentException("At least one score is required"));
        return scores.entrySet().stream()
                .filter(entry -> entry.getValue() == highest)
                .map(Map.Entry::getKey)
                .collect(Collectors.toSet());
    }

    public boolean tied() {
        return leaders.size() > 1;
    }
}
