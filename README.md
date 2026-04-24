# Apex

iOS workout + readiness app. Built with Expo (React Native), SQLite, and the WHOOP API.

- **Data lives on your phone** — SQLite via `expo-sqlite`. No cloud user DB.
- **WHOOP integration** — OAuth 2.0. One tiny Cloudflare Worker holds the `client_secret` (required; WHOOP does not support PKCE for public clients).
- **Design system** — 7 palettes (Signal, Ember, Mono, Clinic, Solar, Glacier, Plasma), 3 densities. Live-switchable.

---

## First-time setup

### 1. Install Node.js + the Expo CLI

Node 20+. If you're on macOS:
```bash
brew install node
```
On Windows, download from [nodejs.org](https://nodejs.org). Then:
```bash
npm install -g expo
```

### 2. Install dependencies

```bash
cd apex-app
npm install
```

### 3. Install Expo Go on your phone

- iOS: [App Store link](https://apps.apple.com/app/expo-go/id982107779)
- Sign in with the same Expo account you'll use to run `expo start`

### 4. Create a WHOOP developer app

1. Go to [developer.whoop.com](https://developer.whoop.com) and sign in with your WHOOP account.
2. **Create New App**. Fill in:
   - **Name**: `Apex` (or anything)
   - **Redirect URIs** — add both:
     - `apex://oauth/whoop` (for production builds)
     - `https://auth.expo.io/@your-expo-username/apex-app` (for Expo Go dev — replace `your-expo-username`)
   - **Scopes**: check `offline`, `read:recovery`, `read:cycles`, `read:sleep`, `read:workout`, `read:profile`, `read:body_measurement`
3. Copy the **Client ID** and **Client Secret** — you'll need both.

### 5. Deploy the WHOOP token-exchange proxy

The `client_secret` must not live in the mobile app. We run it as a Cloudflare Worker — free, no cold starts, deploys in 30 seconds.

```bash
npm install -g wrangler
cd worker
wrangler login                                 # opens browser
```

Edit `worker/wrangler.toml` and replace `REPLACE_ME` with your WHOOP **Client ID**. Then:

```bash
wrangler secret put WHOOP_CLIENT_SECRET        # paste the secret when prompted
wrangler deploy
```

Wrangler prints a URL like `https://apex-whoop-proxy.YOUR-SUBDOMAIN.workers.dev`. Copy it.

### 6. Configure the mobile app

```bash
cd ..
cp .env.example .env
```

Edit `.env`:
```
EXPO_PUBLIC_WHOOP_CLIENT_ID=<your client id>
EXPO_PUBLIC_WHOOP_TOKEN_PROXY=https://apex-whoop-proxy.YOUR-SUBDOMAIN.workers.dev
```

### 7. Run it

```bash
npm run start
```

Scan the QR code with your phone camera → Expo Go opens. Tap Settings → **Connect WHOOP**. You'll get redirected to WHOOP's consent page, then bounced back to the app. Home screen will light up with your live recovery.

---

## Project structure

```
apex-app/
├── app/                  expo-router routes (file-based navigation)
│   ├── _layout.tsx       root layout (DB init, theme hydration)
│   ├── (tabs)/           bottom tab screens
│   └── oauth/whoop.tsx   OAuth callback deep link
├── src/
│   ├── tokens.ts         palettes, density, muscle colors
│   ├── theme.ts          useTheme() hook
│   ├── store/            zustand stores (settings)
│   ├── db/               SQLite schema, client, repositories, seed data
│   ├── whoop/            OAuth flow, API client, sync engine
│   ├── components/       UI primitives (Card, H, Num, Ring, Bar, Spark)
│   ├── screens/          screen components (Home, Settings)
│   └── hooks/            data hooks (useRecovery, …)
└── worker/               Cloudflare Worker for WHOOP token exchange
    ├── whoop-proxy.ts
    └── wrangler.toml
```

## Data model (SQLite)

| Table | Purpose |
|---|---|
| `profile` | Single user row — name, weight, height, units preference |
| `exercises` | Seed catalog + custom lifts |
| `workouts` / `sets` | Session + set log, derived volume + RPE |
| `prs` | Explicit PR records for fast feed rendering |
| `recovery_snapshots` | One row per day, synced from WHOOP (recovery / HRV / RHR / sleep / strain) |
| `body_comp` | Weight, body fat %, lean mass over time |
| `goals` | Target lifts, body comp targets, with priority + ETA |

All writes go through `src/db/repos.ts`. No SQL in the UI layer.

## Built so far

- Expo project scaffold with expo-router, TypeScript strict mode, new arch on
- 7 palettes + 3 densities, live-switchable, persisted to AsyncStorage
- SQLite with migrations, foreign keys, WAL, seed exercises
- Full WHOOP OAuth round-trip via Cloudflare Worker proxy, token refresh on expiry
- WHOOP sync engine: recovery + sleep + cycle → one row per day in `recovery_snapshots`
- Home screen: live readiness ring, 14-day recovery + HRV sparklines, session placeholder
- Settings screen: WHOOP connect / sync / disconnect, palette picker
- Library / Progress tabs scaffolded with placeholder cards

## Built next

1. **Workout flow** — active session UI, set logger, rest timer, RPE slider
2. **Lifts catalog** — render all exercises with last weight, 1RM estimate, muscle chips
3. **Progress dashboard** — body comp trend, PR feed, recovery-weighted volume
4. **Program engine** — today's session comes from a persisted program, not a placeholder
5. **HealthKit + iCloud backup** — later, for sharing with friends via TestFlight

## Troubleshooting

- **"WHOOP not configured"** — `.env` is missing values, or you forgot to restart `expo start` after editing it.
- **Token exchange 400** — the `redirect_uri` registered on WHOOP doesn't match the one the app sends. Make sure you registered both the `apex://` URI and the `auth.expo.io` URI.
- **Sync returns 0 days** — your WHOOP app is missing scopes. Add them in the WHOOP developer dashboard and re-connect.
