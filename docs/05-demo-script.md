# 5. Demo script (client call, ~20 minutes)

**Goal of the call:** show, not tell, that every item in the client's scope works end to end, on GoHighLevel, with AI and no manual steps. End with an agreed next step.

## Scope coverage (keep this table open)

| Client's scope item | Where it is shown |
|---|---|
| Speed to lead: respond within 60 seconds | Live form submit → **Speed-to-lead** timer, WF1 |
| Automated SMS and email follow-ups | Ghost scenario (5 min → 7-day sequence), WF1 |
| AI conversations to assess eligibility and qualify | Any scenario → **AI qualification** panel, WF2 |
| Book appointments | AI offers real calendar times and books → GHL calendar, WF2/WF4 |
| Confirmations and reminders | Confirmation + 24h ("Reply C") + 2h reminders, WF4/WF5 |
| CRM and pipeline management | **Pipeline** tab ↔ GHL *Patient Acquisition* pipeline, custom fields, tags, WF3 |
| Lead reactivation | **Reactivation campaign** button, WF7 |
| No-show recovery and rescheduling | No-show scenario / **No-show** button → AI rebooks, WF6 |
| GHL workflows, integrations, AI agents | **Automations** tab (WF1–WF8 + architecture) |
| Minimal manual intervention | Only humans: nurse handoff + marking Showed/No-show |

## Pre-flight (do this the day before and again 15 minutes before)

- [ ] `npm run build && npm start` (production build, no dev overlay). For live mode: the public URL is up and `npm run ghl:check` is all ✓.
- [ ] Console AI menu shows the model you want (e.g. **Gemini Flash-Lite · free · recommended**), with no "unavailable" or "quota pause" note. Send one test message to warm it up. On the free tier, don't rehearse right before the call: keep the daily quota for the demo.
- [ ] GHL: all 8 workflows **Published**. Your test contact deleted (or *Allow re-entry* ON).
- [ ] **Reset** the console. Time-warp **Auto**. **Follow newest lead** ✓.
- [ ] Browser tabs, in order: ① landing page `/`, ② console `/console`, ③ GHL (Contacts, Opportunities, Calendar), ④ your email inbox.
- [ ] Screen share at 1440×900 or larger. Close notifications.
- [ ] Phone ready if you have an SMS-capable setup. Otherwise use the chat widget on the landing page.

## Run of show

### 1. Frame it (1 min)
> "You described a system that answers every lead in under a minute, qualifies them with AI, books them, and keeps chasing until they show up, all on GoHighLevel. I'll run it live, then show what's behind it."

### 2. Speed to lead, live (3 min)
1. On the landing page, fill the form with **your real email** (and phone if SMS works) → submit.
2. The response timer runs on the thank-you screen → switch to the console: the new lead appears, **Speed-to-lead ~2–5 s**.
3. Open the timeline: *Form submitted → Contact created in GHL → Tagged lead-new → WF1 instant SMS + email*.
4. Show your inbox: the welcome email has already arrived. Show GHL: the contact and the **New Lead → Contacted** opportunity.
> "That's the first touch, before most businesses have even seen the notification."

### 3. AI qualification (4 min)
1. Reply as the lead (chat widget in live mode, or the console phone in simulation): "*first time, I'd like it in the next couple of weeks*".
2. Point at **AI qualification**: answers extracted, eligibility checklist ticking, score rising, next best action.
3. In GHL, open the contact: **AI Lead Score**, **AI Summary** and tag **ai-qualified** are written in real time. **WF3** moved the opportunity to **Qualified**.
> "The AI only extracts facts. The safety rules are hard-coded, so it can never talk itself into booking someone it shouldn't."

### 4. Booking + confirmation (2 min)
1. Answer the safety and price questions. The AI offers **real open slots from the GHL calendar**. Pick one.
2. Show the appointment in the **GHL calendar**, the confirmation SMS/email (WF4) and the reminder steps queued (WF5).

### 5. The hard cases, side by side (3 min)
Launch **Not eligible** and **Nurse review** from *Launch a test lead*:
- Pregnant lead → politely declined, offered a safe alternative, moved to **Not Eligible**, 90-day nurture.
- Blood thinners → **handed to a nurse**, AI paused, staff alert + task.
> "This is where most AI bots are dangerous. Here the edge cases are designed in."

### 6. Reminders and no-show recovery (3 min)
Launch **No-show**. With time-warp on, the timeline runs: booked → 24h reminder → 2h reminder → **no-show** → "we missed you" → the lead replies → **AI rebooks** → **Recovered** KPI ticks up.
In live mode, set an appointment to **No-show** in GHL (or use the console button) to trigger WF6 for real.

### 7. Reactivation (2 min)
Click **Reactivation campaign**: 8 cold leads from months ago get the offer. Some reply and book, one says STOP (honoured instantly). Watch **Reactivated $** and the **Pipeline** tab fill.
> "This is often the fastest ROI: revenue from leads the business already paid for."

### 8. Under the hood (2 min)
**Automations** tab: the architecture strip plus the WF1–WF8 cards, each with "Covers: …" matching the scope. Then flip to GHL → Workflows to show they're real.

### 9. Close (1 min)
> "For production we'd: (1) build this into your GHL agency as a snapshot, (2) connect your A2P-registered number so SMS goes live, (3) load your real services, prices and calendar, (4) optionally add an AI voice callback for leads who don't reply. Which client would you like to launch first?"

## If something breaks

| Symptom | Recovery (keep talking while you do it) |
|---|---|
| Live lead doesn't appear | The tunnel or URL changed. Switch to the console and run **Ideal client**: "Let me show the same flow in the simulator." |
| AI badge says *Scripted* | Fine: the fallback follows the same playbook. Click **retry** later. |
| Steps feel slow | Time-warp **Manual** → **Run** each step on cue. |
| GHL webhook errors | Set `DEMO_MODE=simulation` and restart; everything is emulated in-process. |

## Questions the client may ask

- **"Why not just GHL's Conversation AI?"** "It's supported: one setting (`native` mode). The middleware adds deterministic safety rules, transparent scoring and full control of the AI model. Both write into the same GHL fields."
- **"What does it cost to run?"** GHL plan + SMS/email usage + AI usage. AI cost per conversation is small at low effort, and you can measure it per client.
- **"Can it work for other niches?"** Yes. The business profile, treatments and screening rules live in one file (`src/lib/business.ts`) plus the prompt. Home services, legal intake and dental follow the same pattern.
- **"SMS in the demo?"** "Fully built. Going live only needs your A2P-registered number. Carriers require that registration for every US business texting customers."
- **"Medical data / HIPAA?"** For production with health information, use GHL's HIPAA-compliant setup and confirm the AI provider's terms cover it before going live. The demo uses fictional data only.
