# KATI V mobile client

Expo and React Native frontend for iOS and Android. The app starts in Albanian. Open Settings → Language to switch to English.

## Run on a phone

Use Node.js 22.18 or newer and npm.

```sh
cd Frontend
npm ci
npm start
```

- **iPhone:** The project uses Expo SDK 54. For a physical iPhone, use a matching Expo Go build distributed through TestFlight via `eas go` (requires Apple Developer Program membership), or install a signed KATI V development build. With a matching Expo Go build, connect your phone and Mac to the same Wi-Fi and scan the terminal QR code with Camera.
- **Android:** Install the SDK 54-compatible Expo Go. If the Play Store build does not match, use the [official Expo Go SDK selector](https://expo.dev/go). Scan the QR code from Expo Go on the same Wi-Fi network.
- If your network blocks direct connections, try `npx expo start --tunnel`. For an installed simulator or emulator, use `npm run ios` or `npm run android`.

See [Expo's device compatibility instructions](https://docs.expo.dev/troubleshooting/expo-go-version-mismatch/) for available Expo Go builds and development-build options.

## Screens

1. Splash
2. Welcome and onboarding
3. Sign in and registration
4. Profile and customization
5. Home
6. Game mode selection
7. Game configuration
8. Game table
9. Floor results
10. Match results
11. Challenges and achievements
12. Veagle wallet and shop
13. Level and EXP progression
14. Leaderboard
15. Friends and invitations
16. Tournaments
17. Settings
18. Help and game rules
19. About KATI V

## Files

| Path | Purpose |
| --- | --- |
| `app/` | Expo Router entry points and native stack |
| `src/navigation.tsx` | Splash, onboarding, auth, profile, home, modes, setup |
| `src/play.tsx`, `src/table.tsx` | Table flow, result screens, cards, hands, seats, scoreboard and animations |
| `src/community.tsx` | Challenges, shop, progression, leaderboard, friends, tournaments, settings, help and about |
| `src/ui.tsx`, `src/theme.ts` | Shared controls, layout, typography, gradients, texture and motion tokens |
| `src/copy.ts`, `src/state.ts` | Albanian and English copy and in-memory Zustand session |
| `src/match.ts`, `src/offline.ts`, `src/demo.ts` | Player views, offline rules engine and scripted demo data |
| `assets/` | Crest, app icon and four portrait crops from the approved reference |
| `tests/` | Shared fixture replays, offline command validation and demo checks |
| `app.json`, `package.json`, `package-lock.json`, `tsconfig.json`, `eslint.config.js`, `.gitignore` | App, toolchain and dependency configuration |

Shared UI includes KatiLogo, GoldButton, BurgundyButton, GameBackground, ScreenHeader, BottomNavigation, PlayerAvatar, PlayerSeat, PlayingCard, CardBack, CardHand, GameTable, Scoreboard, FloorIndicator, VeagleBalance, AchievementBadge, ProgressBar, LeaderboardRow, ShopItemCard, GameModal, LoadingIndicator, EmptyState and ErrorState.

## Visual assets

The [approved reference](../docs/design/kati-v-ui-reference.png) supplies the crest, including the crown, aces, burgundy banner, laurel and spade, plus the app icon and four portraits. The screens use native buttons, text, lists and layouts, with emerald gradients, woven textures, gold borders, serif headings, colored menu tiles and felt tables. The crest retains the dark backdrop from its source. Production assets still needed include a transparent high-resolution crest, larger portrait masters, illustrated court-card faces, and standalone trophy and achievement illustrations. The current deck uses native rank and suit artwork, and the current badges use gold-framed icon glyphs.

## Functional and demo behavior

- Navigation, onboarding, guest access, session profile and avatar edits, language switching, game setup, friend search, leaderboard filtering, modal details and card selection work locally.
- Choose Offline, select a table format, and start a local match. Seat 1 uses your session profile. The other seats use numbered player names. The current cutter chooses a split, then each player confirms the device handoff before revealing their hand. The engine enforces legal play, scores each trick, and continues through five floors and any overtime. The match is held in memory for the current table session.
- Other modes show scripted table and results previews, including a 2v2 overtime example.
- Sign in, registration, online multiplayer, bots, challenges, shop, wallet, EXP, friends, invitations and tournaments use preview data or status messages. Sound and notification switches retain an in-session preference. No purchase, reward, connection or credential submission occurs.
- `MatchSession` defines the integration boundary for future Java-backed and offline adapters. Match projections carry the viewer's hand, public plays and opponents' counts. The preview contains no private opponent cards or shuffled deck.

## Verify

```sh
npm run typecheck
npm run lint -- --max-warnings 0
npm test
npx expo install --check
npx expo export --platform all --output-dir /tmp/kativ-export
npm ls --depth=0
```

Use the lockfile for exact installed versions. The offline engine replays the shared match fixtures. Device testing on physical iOS and Android, offline bots, and the authenticated Java adapter remain follow-up work. The [v1.0 rules](../docs/game-design.md) and [shared fixtures](../docs/fixtures/core-rules-v1.json) define expected gameplay.
