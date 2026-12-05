package io.kativ.game;

import java.util.Map;
import java.util.Set;

/** Events emitted by accepted engine transitions. Trust depends on the host running the engine. */
public sealed interface GameEvent {
    record MatchStarted(String matchId, GameMode mode, Map<PlayerPosition, Player> players,
                        Set<Team> teams, PlayerPosition initialCutter)
            implements GameEvent {
        public MatchStarted {
            players = Map.copyOf(players);
            teams = Set.copyOf(teams);
        }
    }

    record CutRequested(Floor floor, int deckSize) implements GameEvent {}

    record DeckCut(Floor floor, int splitIndex) implements GameEvent {}

    record CardPlayed(Turn turn, Card card) implements GameEvent {}

    record TrickWon(int floorNumber, Trick trick, PlayerPosition winner, String competitorId,
                    int score) implements GameEvent {}

    record FloorFinished(int floorNumber, MatchResult floorResult, MatchResult cumulativeStandings)
            implements GameEvent {}

    record OvertimeRequired(int completedFloors, MatchResult standings) implements GameEvent {}

    record MatchFinished(int completedFloors, MatchResult result) implements GameEvent {}
}
