# Time Credit Tutor Club

Build "SkillSwap", a responsive Peer Skill Exchange & Time-Credit web app that runs with zero sign-in and persists all state in browser localStorage.

Top Bar & Global Controls:
- Clearly display my roll number "[2601070073]" in the header/landing view.
- Include a "Demo Member" switcher dropdown with 4 fictional members (e.g., Aarav, Priya, Rohan, Meera), each starting with 10 credits.
- Include a "Reset Demo" button that restores initial seeded data and clears custom changes.
- Provide clean navigation between 4 main views plus booking flow: Marketplace, Credit Wallet, My Sessions, and Mentor Desk (and allow booking directly from offer slots).
- Include clear success/error banners and helpful empty states.

Seed Data:
- Seed at least 12 diverse skill offers with: id, title, mentorId, mentorName, category, level ("Beginner" | "Intermediate" | "Advanced"), durationMinutes (30 or 60), creditCost (1 to 5), averageRating, ratingCount, and open slots over the next 7 days (each slot takes 1 learner).
- Include at least one offer that starts as "Fully Booked" (0 open slots) and slots across upcoming times so booking, cancellation, completion, and rating can all be tested.
- Seed initial ledger entries so every member's balance equals 10 + sum(their ledger entries).

Modules to Build:
1. Skill Marketplace: Search by title or mentor name, filter by category and level, sort by credit cost or rating. Show "Fully Booked" when no open slots remain (cannot book) and block booking your own offer with a clear message.
2. Session Booking: Let a learner pick an available slot, show confirmation with a unique booking ID, deduct credits immediately, and record a ledger entry. Block and explain clearly if: (a) insufficient credits, (b) slot is already taken or in the past, (c) learner already has 3 active ("Booked") bookings, (d) learner has another booking overlapping the time window, or (e) learner is booking their own offer.
3. Credit Wallet: Show current balance (always matching 10 + sum of ledger entries) and a full ledger table/list of booking, refund, and earning entries with date, amount, and related session/booking ID.
4. My Sessions: List the active member's learner sessions (booking ID, skill, mentor, time, credits, status: Booked | Completed | Cancelled). Allow cancelling only when status is "Booked": full refund if at least 2 hours before start time, or 50% rounded down (Math.floor(cost * 0.5)) if less than 2 hours before start time; reopen the slot and log a refund ledger entry. Allow rating (1 to 5) ONCE after a session is "Completed", updating the offer's average rating.
5. Mentor Desk: Allow creating a valid offer (title, category, level, duration 30/60, credit cost 1-5, and at least one valid future time slot; reject missing fields, invalid cost, or zero slots). Show bookings on the mentor's offers sorted by start time. Allow marking a "Booked" session as "Completed" ONLY after its start time (never before, never if "Cancelled"), crediting the mentor's wallet and adding an earning ledger entry upon completion.

Make sure the app is mobile- and desktop-friendly and ready to sync cleanly to GitHub.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/1a3f50d5-2c5d-4798-8332-4dc0a8d0b526).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
