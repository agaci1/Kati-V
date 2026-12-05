# KATI V development and release guide

KATI V brings Peskatesh, the traditional Albanian card game, to iOS and Android. This guide records what the project already has and what remains between the current offline game and a public store release. Project status and store requirements were checked on 5 December 2026.

## 1. Define the game and the first release

Use the [v1.0 game rules](game-design.md) as the source of truth. KATI V supports three-player and four-player free-for-all, plus four-player 2v2 with opposite-seat partners. Every floor starts with a cut. The seat clockwise from the cutter receives the first card and opens the first trick. Subsequent trick openers rotate clockwise independently of who won. Players follow suit when able. The highest cumulative score wins after five floors, with extra floors while the lead remains tied.

A practical first-release candidate is local pass-and-play in Albanian and English. Confirm that scope before preparing the listings. The current app also has preview screens for online play, bots, accounts, progression, and the Veagle shop. For an offline launch, remove preview-only features from the public navigation and store screenshots. If online play or monetization is in the launch scope, complete and test the relevant services before submitting the build.

| Area | Current status |
| --- | --- |
| Java backend | Java 21 rules engine, JUnit tests, and Spring Boot entry point |
| Mobile client | Expo SDK 54, React Native, TypeScript, Expo Router, and local session state |
| Offline gameplay | Interactive cutting, private handoffs, legal moves, scoring, floor results, and overtime in all three formats |
| Match lifetime | In memory while the local table session is open. Seat 1 uses the local profile, and the other seats use numbered names |
| Connected features | Online play, bots, accounts, and Veagle transactions are preview or roadmap features |
| Verification | 39 Java tests and 13 frontend tests passed. TypeScript, lint, and iOS and Android Expo exports passed. Device play and signed store builds remain unverified |

## 2. Develop the rules and mobile app

1. Resolve ambiguous gameplay decisions in the rules document before implementing them. Keep the Java core independent of networking, databases, and UI.
2. Use the [shared fixtures](fixtures/core-rules-v1.json) to replay recorded decks in Java and TypeScript. When changing rules, verify seating, cutter and opener rotation, following suit, score totals, and overtime in both engines.
3. Keep gameplay decisions in the [offline engine](../Frontend/src/offline.ts). The [table and results flow](../Frontend/src/play.tsx) renders public plays, handoffs, and the current player's legal actions. Keep private hands out of public views.
4. Develop each release feature through its normal entry point. Run the existing checks on each change, and add targeted regression coverage when the current tests cannot catch the failure.
5. Review the diff before committing. Keep credentials and generated builds out of Git. The project requires explicit approval before committing or pushing. See the [repository instructions](../AGENTS.md).

From the repository root, use JDK 21, Maven 3.9 or newer, and Node.js 22.18 or newer.

```sh
mvn -f Backend/pom.xml clean verify
cd Frontend
npm ci
npm run typecheck
npm run lint -- --max-warnings 0
npm test
npx expo export --platform all --output-dir /tmp/kativ-export
npm start
```

Use the local Expo server for development and a signed standalone build for release testing. See the [mobile setup guide](../Frontend/README.md).

## 3. Finish and test the release scope

- [ ] Play complete matches on physical iOS and Android devices in all three table formats. Verify cuts at both valid boundaries, clockwise play, disabled illegal moves, trick winners, and both ordinary and overtime finishes.
- [ ] Pass a device between players and verify the outgoing hand disappears before the next player can reveal theirs. Exercise back navigation, rapid taps, backgrounding, and reopening the app. Make the in-memory match behavior clear to players if resume support is outside scope.
- [ ] Check both languages, readable card symbols, small screens, larger text, screen readers, and reduced motion. The current configuration enables iPad support, so include an iPad in the device matrix or revisit that setting before launch. See [Expo app configuration](../Frontend/app.json).
- [ ] Review rights to ship the icon, crest, portraits, card art, fonts, and any audio. Capture store screenshots from the finished build.
- [ ] Install the release candidate fresh and verify the offline flow in airplane mode. For a later update, also test installing over the previous public build.
- [ ] If the release includes online play, deploy and test the Spring Boot service separately. Use authenticated WebSocket commands, seat-specific views, and server validation. Exercise reconnects, repeated requests, room joining, and authoritative results in staging. Set up backups and operational monitoring before production. See the [architecture](architecture.md).
- [ ] If the release includes bots, progression, or Veagle, test each feature end to end. Give bots only the information available to their seats. Base online rewards on trusted match records and test transaction retries. Review both stores' payment rules before selling digital currency or cosmetics. [Apple App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) · [Google Play payments policy](https://support.google.com/googleplay/android-developer/answer/9858738)

## 4. Configure signing and build the release candidate

1. Establish the owner accounts in Apple Developer, App Store Connect, Google Play Console, and Expo. Create the store records and confirm ownership and availability of the planned iOS bundle ID and Android package, both currently `io.kativ.mobile`. Use the same identifiers on subsequent updates.
2. Decide who manages the iOS distribution certificate and provisioning profile and the Android upload key. Use Play App Signing for Android and store access credentials and recovery material securely.
3. Confirm both store requirements against the actual build toolchain before freezing dependencies. Apple currently requires Xcode 26 or later with the iOS 26 SDK or newer for iOS uploads. Google Play requires new phone apps and updates to target Android 16 (API 36) or higher. Verify the EAS build image and generated Android target. Upgrade Expo or its native configuration if needed and rerun device QA after any change. [Apple SDK minimums](https://developer.apple.com/support/upcoming-requirements/requirement-20260428a) · [Google Play target API requirements](https://support.google.com/googleplay/android-developer/answer/11926878)
4. Configure EAS from `Frontend/`. Review the generated `eas.json`, choose a production store build profile, and set the marketing version and monotonically increasing iOS build number and Android version code. Record the source commit and both EAS build IDs. [Expo Build setup](https://docs.expo.dev/build/setup/)
5. Build the signed iOS `.ipa` and Android `.aab`. Expo export checks bundling and assets. EAS Build produces the signed store artifacts.

```sh
# Run from Frontend/ when the owner accounts and signing setup are ready.
npx eas-cli@latest login
npx eas-cli@latest build:configure
npx eas-cli@latest build --platform ios --profile production
npx eas-cli@latest build --platform android --profile production
```

## 5. Prepare both store listings

Write descriptions and release notes for the features included in the build. Prepare the app icon, required screenshots, support contact, privacy policy URL, age or content ratings, and distribution regions. Add Albanian and English listing content where the store supports those locales. Audit the data collected by the app and its SDKs before completing Apple's App Privacy and Google's Data safety disclosures. If the release adds sign-in, prepare the reviewer access instructions and check each store's account-deletion requirements. [Apple submission guidance](https://developer.apple.com/app-store/submitting/) · [Google Play app setup](https://support.google.com/googleplay/android-developer/answer/9859152)

## 6. Publish on the Apple App Store

1. Upload the tested signed iOS build to App Store Connect with EAS Submit. Select the intended build by version and build number.
2. Distribute it to testers through TestFlight. Run the device checklist on that build and upload a new build number for any fixes.
3. In App Store Connect, select the final processed build for the app version. Complete App Privacy, export compliance, ratings, screenshots, and App Review information. For an offline build, give reviewers the path to start and play a local match.
4. Add the version for review, submit it, and resolve any review feedback. Choose manual release if the launch needs to be coordinated with Android, then release once approved. Confirm the listing and install from the App Store in an intended region. [Expo submission guide](https://docs.expo.dev/deploy/submit-to-app-stores/) · [Apple App Review submission](https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-an-app)

```sh
npx eas-cli@latest submit --platform ios
```

## 7. Publish on Google Play

1. Upload the first signed Android App Bundle manually in Play Console and configure Play App Signing. Start with an internal test, then use closed testing as appropriate. Once the first manual upload and Google API credentials are in place, EAS Submit can upload later builds to the configured track. [Expo submission guide](https://docs.expo.dev/deploy/submit-to-app-stores/)
2. For personal developer accounts created after 13 November 2023, run a closed test with at least 12 testers opted in continuously for at least 14 days, then apply for production access. An internal test can catch build problems before the closed test begins. [Google Play personal-account testing requirements](https://support.google.com/googleplay/android-developer/answer/14151465)
3. Complete the store listing, App content declarations, Data safety, content rating, ads declaration, and reviewer access instructions as applicable. Review the pre-launch report and test the Play-delivered build on supported Android devices.
4. Select the tested bundle for the production release, choose countries and regions, submit for review, and publish after approval. Confirm the listing and install from Google Play in an intended region. [Google Play release and rollout guide](https://support.google.com/googleplay/android-developer/answer/9859348)

```sh
# For later uploads, after the first manual upload and credential setup.
npx eas-cli@latest submit --platform android
```

## 8. Operate the released game

Record the public store URLs, approved versions, build IDs, source commit, and release date. Monitor store reviews, crash reports, and Android vitals. Triage scoring, handoff, and match-loss issues before adding more features. Ship fixes with incremented build numbers and clear release notes. For a later online release, deploy compatible server changes ahead of the client, test that older clients still work, and keep a backend rollback plan.

The [product roadmap](roadmap.md) covers follow-up work on bots, online rooms and matchmaking, progression, and Veagle.
