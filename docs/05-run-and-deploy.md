# 6. Running and deploying

## Local (simulation: no accounts needed)

```bash
npm install
cp .env.example .env.local      # optional; empty values = simulation mode
npm run dev                     # http://localhost:3000  (console: /console)
```

For the client call, use a production build. It's faster and has no dev overlay:

```bash
npm run build
npm start                       # http://localhost:3000
```

### AI keys

- **Free:** create a Gemini key at aistudio.google.com/apikey and set `GEMINI_API_KEY` in `.env.local`. Check your free limits under *Rate limits* in AI Studio and set `LLM_RPM` to match.
- **Paid:** set `ANTHROPIC_API_KEY` (from console.anthropic.com). Or run `ant auth login` once and set `AI_PROVIDER=claude`.

Then pick the model in the console's AI menu (top bar); the choice is saved. Models without a key show "(add key)". Without any key, the menu shows **Rules only** and everything still works.

## Live mode (GoHighLevel)

1. Finish [01-ghl-setup.md](01-ghl-setup.md) and fill the `GHL_*` variables in `.env.local`.
2. GHL must reach your webhooks, so the app needs a public HTTPS URL. Pick one:

| Option | Stable URL? | Notes |
|---|---|---|
| **Cloudflare quick tunnel** `cloudflared tunnel --url http://localhost:3000` | No: changes on every restart | Free, no account. Good while building; update the GHL webhook URLs whenever it changes. |
| **ngrok** `ngrok http 3000` | With a free static domain | Needs a free ngrok account. |
| **Railway / Render / Fly.io** | Yes | Recommended for the client demo. Deploy as a normal Node service: build `npm run build`, start `npm start`. |

3. Set `PUBLIC_URL` and run `npm run ghl:check`. It prints the exact webhook URL format.
4. Paste the webhook URLs into the workflow actions ([02-workflows.md](02-workflows.md)).

### Hosting requirements

- **One long-running Node process.** The engine keeps demo state in memory (saved to `.data/state.json`) and pushes live updates over Server-Sent Events, so serverless platforms that spin up many short-lived instances (e.g. Vercel functions) are **not** suitable as-is. Run a single instance.
- Mount a persistent volume at `.data/` if you want the board to survive redeploys (optional for a demo).
- Set `CONSOLE_KEY` on any public deployment. The console and its API then need `/console?key=<value>`, because live mode shows real contact names and phone numbers.
- Render's free tier sleeps after inactivity, so the first webhook after a nap is slow. Use a paid instance, or open the console a few minutes before the call.

## Health checks

- `GET /api/health`: mode, AI engine, which GHL variables are set.
- `GET /api/ghl/webhook`: open it in a browser to confirm the public URL reaches the app.
- `npm run ghl:check`: verifies fields, tags, pipeline stages and calendar slots inside GHL.
- `LOG_WEBHOOKS=1`: prints every incoming GHL payload to the server log.

## Switching modes during a call

| Need | Do |
|---|---|
| GHL or the tunnel misbehaves mid-demo | Set `DEMO_MODE=simulation`, restart (about 5 s). Every workflow is emulated in-process. |
| AI is slow, unavailable or out of free quota | Nothing to do: the rules engine answers automatically. **retry** on the AI menu switches back; or pick another model in the menu. |
| Long waits between steps | **Time-warp → Manual**, then use **Run** on each step when you want it. |
| Start clean | **Reset** (clears the board and re-seeds the 8 cold leads used by the reactivation campaign). |
