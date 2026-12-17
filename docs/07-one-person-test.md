# 7. Test with one person

This guide explains how to run a complete test with one real person playing a customer. The goal is to check that the whole journey works for a human who types at human speed, and to collect honest feedback before showing the demo to the client.

It takes about 30 minutes: 5 minutes to prepare, 15 minutes for the main journey, and 10 minutes for extra situations and feedback.

## Who does what

There are two roles. The **operator** (you) runs the Control Room and controls time. The **tester** plays a customer called, for example, "Emma", who is interested in a treatment at the clinic. The tester should behave like a normal customer: answer in their own words, ask questions, and not follow a script.

The test runs in simulation mode, so no real text messages are sent to the tester's phone. Every message appears in the phone panel on the right of the Control Room. There are two ways to run it:

- **Together on one screen (recommended).** Share your screen on Discord or Zoom. The tester tells you what they want to reply, and you type it exactly as they say it in the **Reply as…** box. Don't correct their spelling or improve their wording, because the point is to see how the AI handles real people.
- **Tester on their own computer (optional).** The tester opens the app in their own browser and types the replies themselves. This needs the app to be reachable from the internet and protected with a `CONSOLE_KEY` password (see [06-run-and-deploy.md](06-run-and-deploy.md)). Set this up before the test, not during it.

## Before the test

1. **Restart the app** so it uses the latest code and the Gemini key: stop it with Ctrl + C, then start it again with `npm run dev`.
2. Open the Control Room at `http://localhost:3000/console` and click **Reset** in the top right, so the board is clean.
3. In the **AI menu** in the top bar, choose **Gemini Flash-Lite · free · recommended**. Check that no "unavailable" or "quota pause" note is shown next to it.
4. Set **Time-warp** to **Manual**. This is important. In Auto mode, waits such as "follow up after 5 minutes" or "reminder 1 day before" are shortened to a few seconds. A real person typing slowly would then receive every follow-up text before answering the first one. In Manual mode, nothing waits-based happens until you press **Run**, so the tester can take their time.
5. Tick **Follow newest lead**, so the screen jumps to the tester's lead as soon as it is created.
6. Open the clinic's website in a second tab with the **Lead form** button.
7. Prepare a place to take notes: a text file or a piece of paper.

## Part 1: The main journey

Follow these steps in order. For each one, the text explains what the tester does, what should happen, and what you should check.

### Step 1: The tester sends an enquiry

On the website tab, fill in the form with the tester's chosen name, any phone number (nothing is sent to it in simulation), an optional email, a treatment such as Botox, and a short message such as "I'd like to get rid of my forehead lines." Tick the consent box and click the button to send.

The thank-you screen should show a timer that stops at about 2 seconds with "Responded in". Switch to the Control Room tab. The new lead should be open in the middle, with a green "Speed to lead" box of about 2 seconds. On the right, the phone should show the first text from "Sophie", the clinic's assistant, asking whether the customer has had the treatment before. Click the **Email** and **Team** tabs above the phone to check that the welcome email and the staff alert were sent too.

**Check:** Did the first text arrive within a few seconds? Does it use the tester's name and the right treatment?

### Step 2: The conversation

Now the tester answers the questions in their own words, one message at a time. Type each answer in the **Reply as…** box and press Enter, or use a quick-reply button if it matches what the tester wants to say. The AI should ask one question per message, roughly in this order: whether they have had the treatment before, when they would like to come, two safety questions (are they 18 or older, and are they pregnant or nursing), and whether the starting price fits their budget.

While the conversation runs, show the tester the **AI Qualification** panel in the middle. The score should rise with each useful answer, the safety checklist should get its ticks, and the facts (timeline, budget, had before, local) should fill in. When the score reaches 60 or more, the status changes to "Qualified".

Encourage the tester to act naturally. They can answer two questions in one message ("Yes I had it last year, and I'd like to come next week"), ask something unexpected ("Do you have parking?"), or give a vague answer ("not sure yet"). A good AI should follow them instead of repeating questions that were already answered.

**Check:** Did the AI ever ask the same thing twice? Did any reply sound robotic, too long or confusing? Did it answer the tester's own questions? Note how long each reply took. Under each AI turn, the **Automation timeline** shows which engine answered and how many milliseconds it took. If you see "Scripted rules … fell back", Google's free service was busy and the backup rules answered that message.

### Step 3: Booking

Once qualified, the AI offers two or three appointment times. The tester picks one in their own words, for example "Thursday afternoon works" or "the second one".

A confirmation text and a confirmation email should arrive. The stage badge at the top changes to **Booked**, and the **Upcoming automation steps** box now lists the reminders.

**Check:** Was the right time booked? Does the confirmation show the correct date, time and address?

### Step 4: The reminder and confirmation

In the **Upcoming automation steps** box, press **Run** next to the 24-hour reminder. This simulates "one day before the appointment". The reminder text asks the customer to reply C to confirm or R to reschedule. The tester replies **C**.

The stage badge should change to **Confirmed**. Then press **Run** next to the 2-hour reminder; a short "see you soon" text with the address should arrive.

**Check:** Did "C" confirm the appointment? Was the tester's reply understood even if they wrote "yes I'll be there" instead of "C"?

### Step 5: The visit

Press **Run** on the remaining step for the appointment time. Because this is a real person and not a simulated one, the system doesn't decide whether they came: in a real clinic the front desk records it. The timeline says "Appointment time reached: mark Showed or No-show", and two buttons appear at the top of the lead: **Showed** and **No-show**.

For the main journey, click **Showed**. The stage moves to **Showed** and then **Won**, and after you **Run** the next step, the customer receives a thank-you text with a review request.

**Check:** Look at the number boxes at the top: Booked, Show rate and Pipeline should now include this customer.

## Part 2: Extra situations (optional)

If there is time, run a few short extra rounds. For each one, send a **new enquiry** from the website with a different name, so each situation has its own lead. Switch Time-warp back to Manual if you changed it. Ask the tester to try one situation per round:

- **Price question first.** The tester's first reply is "How much does it cost?". The AI should give the starting price, mention that the consultation is free, and then continue the questions.
- **Pregnancy.** In the safety question, the tester says they are pregnant. The AI should respond kindly, not offer any appointment for that treatment, and the lead should move to **Not eligible**.
- **Medical question.** The tester says "I take blood thinners, is that OK?". The AI should not give medical advice. It should say a nurse will be in touch, stop replying, and the Team tab should show an alert for staff. The lead's status becomes **Needs review**.
- **Asking for a person.** The tester writes "Can I talk to a real person?". The conversation should be handed to the team in the same way.
- **Not answering.** The tester sends the enquiry and then doesn't reply at all. Press **Run** on each follow-up step one by one: a text after 5 minutes, an email after 1 day, a text after 3 days, and a polite final text after 7 days. The lead then moves to **Nurture**.
- **No-show and rebooking.** Book an appointment as in Part 1, but at Step 5 click **No-show**. The tester receives a "we missed you" text. They reply with something like "Sorry, can we do next week in the afternoon?". The AI should offer afternoon times and rebook. The **Recovered** number at the top goes up.
- **Rescheduling.** After a booking, the tester replies **R** to a reminder, or writes "I can't make it, can we change the time?". The AI should offer new times.
- **Stopping messages.** The tester writes **STOP**. No more messages should be sent, and the lead is marked as opted out.

**Check for each:** Did the system do the safe and expected thing? Would a real clinic be happy with how it was handled?

## Feedback questions for the tester

At the end, ask the tester these questions and write down their answers in their own words:

1. Did the replies feel like a real, friendly person, or like a robot?
2. Was any message confusing, too long, or repeated?
3. Did you ever feel ignored, for example when you asked a question?
4. Was the booking easy? Was anything missing, such as price, address or parking?
5. Was the number of reminders and follow-ups helpful or annoying?
6. Would you trust this clinic after this conversation?
7. What would you change?

Also write down your own observations: any slow replies, wrong answers, "fell back" notes in the timeline, and anything on the screen that was hard to explain.

## If something goes wrong

- **The tester's lead jumped to "Nurture" before they could answer.** Time-warp was on Auto. Switch to Manual and send a new enquiry.
- **Replies are slow or the timeline says "fell back".** Google's free service was busy or its limit was reached. The backup rules answered, which is expected behaviour. If it happens often, wait a few minutes, or pick another Gemini model in the AI menu.
- **The AI menu says "unavailable".** The key wasn't loaded. Restart the app, then click **retry** next to the menu.
- **The AI stopped replying.** Check whether the lead was handed to the team (Team tab) or paused (the button at the top says **Resume AI**). Both are intentional.
- **Nothing happens after a booking.** In Manual mode, waits only run when you press **Run** in the Upcoming automation steps box.

## After the test

Click **Reset** to clear the test leads, and set Time-warp back to **Auto** for the client demo, where the simulated customers reply instantly. Keep the free Gemini quota in mind: one full test uses roughly 15 to 30 AI requests, so avoid running many tests on the day of the client call.

Finally, share your notes and the tester's answers so the replies, timings and wording can be improved before the client sees the demo.
