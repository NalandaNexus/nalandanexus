# Nalanda Nexus Alphabet Adventure
Standalone, dependency-free HTML/CSS/Canvas prototype. Open dist/index.html in a modern browser or serve the dist directory with any static server. No backend, accounts or live LMS calls.

Play: WASD/arrow keys, touch d-pad, or tap the map/shrines. Press E or Interact near a shrine. Answer five questions (20 points each). Four correct answers (80%) clear the quest; retry if you fail. Badge and 100 XP are awarded once per browser profile. Restarting resets the attempt, not previously earned rewards. The next lesson status is a simulation, not real enrollment access. Local storage is editable and must never be trusted for real academic credit.

## LMS integration
Reuse the existing authenticated student session and MongoDB student/course/lesson identifiers. Before opening a quest, the server must check active enrollment, prerequisites and lecture completion. The prototype has no actual video gate.
- Server starts an attempt, returning an attempt ID and question IDs/options, without correct answers.
- Client submits answers; server validates enrollment and the attempt, computes score, and returns explanations/results.
- On first passing attempt, atomically award an Alphabet Master badge and 100 XP using a unique student/quest reward key; write an XP ledger and unlock the next lesson in the existing progression service. Replays must not award extra XP.
- Every protected lesson endpoint must enforce prerequisites server-side. Do not trust client-side results, watch-time events or localStorage.
- Suggested records: questDefinitions, questAttempts, badgeAwards, xpLedger; adapt to existing schemas instead of duplicating students.
- Use student ID from authenticated session, not client-submitted identity.
- Test unauthenticated, unenrolled, failed, passing, repeat and concurrent attempts on staging.

## Daily Quest Manager
Open dist/admin.html. Create a quest, enter five questions, choose stage/subject/lesson, select release date (India time), XP, badge, and pass mark. Save a draft or publish/schedule. The library supports JSON import (one or multiple quest objects, always imports as drafts), JSON export, preview, archive/restore, search/filter and a student view. The same map engine reads each quest's content and has independent progress per quest. The admin prototype uses browser localStorage and is not actual authorization. Use Export library to back up data. It does not upload executable games; author content in the validated reusable template.

Production integration: use existing admin role checks and real course/subject/module/lecture MongoDB IDs; replace localStorage with an authenticated API. Keep quiz answers server-side. Store release timestamps in UTC with an IST scheduler. Publish only after verifying content readiness. Ensure student APIs enforce video completion, enrollment and prerequisite rules. Each quest can be versioned; make grading revisions immutable for active attempts and use a unique reward key for credit.
