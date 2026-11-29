package io.kativ.game;

import java.security.SecureRandom;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Random;
import java.util.Set;

/** Mutable match aggregate. Its host serializes commands and authenticates seat ownership. */
public final class Match {
    private final String id;
    private final List<Player> players;
    private final GameMode mode;
    private final Set<Team> teams;
    private final Random random;
    private final PlayerPosition initialCutter;
    private final List<String> competitorBySeat;
    private final Map<String, Integer> scores = new LinkedHashMap<>();
    private final Map<String, Integer> floorScores = new LinkedHashMap<>();
    private final List<List<Card>> hands = new ArrayList<>();
    private final List<GameEvent> events = new ArrayList<>();
    private final List<Trick.Play> plays = new ArrayList<>();
    private int floorNumber = 1;
    private int trickNumber;
    private GameState state;
    private Deck pendingDeck;
    private MatchResult result;

    /** List order is the fixed clockwise seating. The initial cutter is selected randomly. */
    public Match(String id, List<Player> players, GameMode mode, Set<Team> teams) {
        this(id, players, mode, teams, new SecureRandom());
    }

    /** A seeded source makes both initial cutter selection and shuffling repeatable. */
    public Match(String id, List<Player> players, GameMode mode, Set<Team> teams, Random random) {
        this(id, players, mode, teams, random, randomCutter(players, random));
    }

    private static PlayerPosition randomCutter(List<Player> players, Random random) {
        GameRules.cardsPerPlayer(players.size());
        return new PlayerPosition(random.nextInt(players.size()));
    }

    /** Replay fixtures with a recorded initial cutter independently of the shuffle seed. */
    Match(String id, List<Player> players, GameMode mode, Set<Team> teams, Random random,
          PlayerPosition initialCutter) {
        if (Objects.requireNonNull(id).isBlank()) {
            throw new IllegalArgumentException("Match ID must be nonblank");
        }
        this.id = id;
        this.players = List.copyOf(players);
        this.mode = Objects.requireNonNull(mode);
        this.teams = Set.copyOf(teams);
        this.random = Objects.requireNonNull(random);
        GameRules.cardsPerPlayer(this.players.size());
        this.initialCutter = Objects.requireNonNull(initialCutter);
        if (initialCutter.index() >= this.players.size()) {
            throw new IllegalArgumentException("Initial cutter must occupy a seat");
        }

        var playersByPosition = new LinkedHashMap<PlayerPosition, Player>();
        var playerIds = new HashSet<String>();
        for (int index = 0; index < this.players.size(); index++) {
            Player player = this.players.get(index);
            if (!playerIds.add(player.id())) {
                throw new IllegalArgumentException("Each seat needs a different player");
            }
            playersByPosition.put(new PlayerPosition(index), player);
            hands.add(new ArrayList<>());
        }
        competitorBySeat = competitors();
        competitorBySeat.forEach(competitor -> scores.put(competitor, 0));
        events.add(new GameEvent.MatchStarted(id, mode, playersByPosition, this.teams, initialCutter));
        prepareFloor();
    }

    private List<String> competitors() {
        if (mode == GameMode.FREE_FOR_ALL) {
            if (!teams.isEmpty()) {
                throw new IllegalArgumentException("Free-for-all cannot have teams");
            }
            return players.stream().map(Player::id).toList();
        }
        if (players.size() != 4 || teams.size() != 2) {
            throw new IllegalArgumentException("2v2 requires four seats and two teams");
        }
        var teamBySeat = new HashMap<PlayerPosition, String>();
        var teamIds = new HashSet<String>();
        for (Team team : teams) {
            if (!teamIds.add(team.id())) {
                throw new IllegalArgumentException("Team IDs must be distinct");
            }
            for (PlayerPosition position : team.positions()) {
                if (teamBySeat.putIfAbsent(position, team.id()) != null) {
                    throw new IllegalArgumentException("Teams cannot share a seat");
                }
            }
        }
        var competitors = new ArrayList<String>();
        for (int index = 0; index < players.size(); index++) {
            competitors.add(teamBySeat.get(new PlayerPosition(index)));
        }
        return List.copyOf(competitors);
    }

    private void prepareFloor() {
        trickNumber = 1;
        floorScores.clear();
        scores.keySet().forEach(competitor -> floorScores.put(competitor, 0));
        pendingDeck = Deck.standard(players.size()).shuffled(random);
        state = GameState.AWAITING_CUT;
        events.add(new GameEvent.CutRequested(floor(), pendingDeck.cards().size()));
    }

    public String id() {
        return id;
    }

    public GameState state() {
        return state;
    }

    public Floor floor() {
        return new Floor(floorNumber, tableSeat(GameRules.cutter(floorNumber, players.size()).index()));
    }

    public Optional<Turn> turn() {
        if (state != GameState.PLAYING) {
            return Optional.empty();
        }
        int nextIndex = (leader().index() + plays.size()) % players.size();
        return Optional.of(new Turn(floorNumber, trickNumber, new PlayerPosition(nextIndex)));
    }

    public List<Card> hand(PlayerPosition position) {
        if (position.index() >= players.size()) {
            throw new IllegalArgumentException("Position must occupy a seat");
        }
        return List.copyOf(hands.get(position.index()));
    }

    public MatchResult standings() {
        return MatchResult.fromScores(scores);
    }

    public Optional<MatchResult> result() {
        return Optional.ofNullable(result);
    }

    public List<GameEvent> events() {
        return List.copyOf(events);
    }

    /** The client supplies a split, while the host keeps the shuffled card order private. */
    public void cut(Floor requestedFloor, PlayerPosition actor, int splitIndex) {
        if (state != GameState.AWAITING_CUT || !floor().equals(requestedFloor)
                || !floor().cutter().equals(actor)) {
            throw new IllegalStateException("The active floor is awaiting its cutter");
        }
        List<Card> cards = pendingDeck.cut(splitIndex).cards();
        int firstRecipientIndex = leader().index();
        for (int index = 0; index < cards.size(); index++) {
            int recipientIndex = (firstRecipientIndex + index) % players.size();
            hands.get(recipientIndex).add(cards.get(index));
        }
        pendingDeck = null;
        events.add(new GameEvent.DeckCut(floor(), splitIndex));
        state = GameState.PLAYING;
    }

    public List<Card> legalMoves(Turn turn) {
        requireCurrentTurn(turn);
        List<Card> hand = hands.get(turn.position().index());
        Trick trick = currentTrick();
        return hand.stream().filter(card -> MoveValidator.isLegal(hand, trick, card)).toList();
    }

    public void play(Turn turn, Card card) {
        requireCurrentTurn(turn);
        List<Card> hand = hands.get(turn.position().index());
        if (!MoveValidator.isLegal(hand, currentTrick(), card)) {
            throw new IllegalArgumentException("Card is not a legal move");
        }
        hand.remove(card);
        plays.add(new Trick.Play(turn.position(), card));
        events.add(new GameEvent.CardPlayed(turn, card));
        if (plays.size() == players.size()) {
            finishTrick();
        }
    }

    private void requireCurrentTurn(Turn requested) {
        if (!turn().orElseThrow(() -> new IllegalStateException("No active turn")).equals(requested)) {
            throw new IllegalStateException("Turn is stale or belongs to another seat");
        }
    }

    private PlayerPosition leader() {
        return tableSeat(GameRules.trickLeader(floorNumber, trickNumber, players.size()).index());
    }

    // Rule positions are anchored at the initial cutter, while table seats remain fixed.
    private PlayerPosition tableSeat(int ruleIndex) {
        return new PlayerPosition((initialCutter.index() + ruleIndex) % players.size());
    }

    private Trick currentTrick() {
        return new Trick(trickNumber, leader(), plays);
    }

    private void finishTrick() {
        Trick trick = currentTrick();
        PlayerPosition winner = TrickResolver.winner(trick, players.size());
        String competitor = competitorBySeat.get(winner.index());
        int score = ScoreCalculator.trickScore(trick);
        floorScores.merge(competitor, score, Integer::sum);
        scores.merge(competitor, score, Integer::sum);
        events.add(new GameEvent.TrickWon(floorNumber, trick, winner, competitor, score));
        plays.clear();
        if (trickNumber == GameRules.cardsPerPlayer(players.size())) {
            finishFloor();
        } else {
            trickNumber++;
        }
    }

    private void finishFloor() {
        MatchResult standings = standings();
        events.add(new GameEvent.FloorFinished(floorNumber, MatchResult.fromScores(floorScores), standings));
        if (floorNumber >= GameRules.STANDARD_FLOORS) {
            if (!standings.tied()) {
                result = standings;
                state = GameState.COMPLETE;
                events.add(new GameEvent.MatchFinished(floorNumber, result));
                return;
            }
            events.add(new GameEvent.OvertimeRequired(floorNumber, standings));
        }
        floorNumber++;
        prepareFloor();
    }
}
