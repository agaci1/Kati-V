package io.kativ.game;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/** Evaluates completed matches and issues award records once per key in this registry. */
public final class AchievementEvaluator {
    public enum Achievement {
        ROYAL_ESCAPE, UNTOUCHABLE, ROYAL_PARTNERS, INVISIBLE_DUO;

        public AchievementScope scope() {
            return AchievementScope.REGULAR_FLOORS;
        }
    }

    public enum SubjectType {
        PLAYER, TEAM
    }

    public record Award(String matchId, Achievement achievement, SubjectType subjectType,
                        String subjectId) {}

    private static final TrickStatistics NO_TRICKS = new TrickStatistics(0, 0, 0, 0, 0);
    private final Set<Award> awarded = new HashSet<>();

    /**
     * Call only with a match from a trusted engine if awards feed verified progression.
     * Storage and verification of rewards across processes belong to the host.
     */
    public synchronized List<Award> finalizeAwards(Match match) {
        if (match.state() != GameState.COMPLETE) {
            return List.of();
        }
        var started = (GameEvent.MatchStarted) match.events().getFirst();
        return evaluate(started, MatchStatistics.tricks(match)).stream().filter(awarded::add).toList();
    }

    static List<Award> evaluate(GameEvent.MatchStarted started, List<GameEvent.TrickWon> tricks) {
        var regulation = TrickStatistics.bySeat(
                AchievementScope.REGULAR_FLOORS.windows(tricks, List.of()).getFirst());
        var earned = new ArrayList<Award>();
        started.players().forEach((seat, player) -> {
            TrickStatistics stats = regulation.getOrDefault(seat, NO_TRICKS);
            if (stats.kingsOfSpades() == 0) {
                earned.add(new Award(started.matchId(), Achievement.ROYAL_ESCAPE, SubjectType.PLAYER, player.id()));
            }
            if (stats.dangerCards() == 0) {
                earned.add(new Award(started.matchId(), Achievement.UNTOUCHABLE, SubjectType.PLAYER, player.id()));
            }
        });
        for (Team team : started.teams()) {
            var partners = team.positions().stream().map(seat -> regulation.getOrDefault(seat, NO_TRICKS))
                    .toList();
            if (partners.stream().allMatch(stats -> stats.kingsOfSpades() == 0)) {
                earned.add(new Award(started.matchId(), Achievement.ROYAL_PARTNERS, SubjectType.TEAM, team.id()));
            }
            if (partners.stream().allMatch(stats -> stats.dangerCards() == 0)) {
                earned.add(new Award(started.matchId(), Achievement.INVISIBLE_DUO, SubjectType.TEAM, team.id()));
            }
        }
        return List.copyOf(earned);
    }

}
