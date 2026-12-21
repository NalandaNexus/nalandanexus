# Nexus Quest — LMS integration (staging first)

This branch adds a native Quest Manager to the existing admin portal (Management → Nexus Quests) and a native, responsive shrine-trail game to the existing student course page. The standalone prototype is still available separately. No external game services, API keys, or new paid libraries needed.

## Daily publishing workflow

1. Open Admin → Nexus Quests. Choose the course and its daily module.
2. Add questions (2–4 choices, mark the correct answer). Or load Alphabet Adventure, or import a JSON file. Both the standalone prototype's `pass/q/answer` fields and the API's `passingScore/prompt/correctIndex` fields are supported.
3. Set the badge name, passing percentage and XP (default example 80%, Alphabet Master, 100 XP).
4. Save draft. Check the content. Publish only after checking student impact: publication immediately makes this quest mandatory for subsequent modules, regardless of ordinary module gating toggles.
5. Enrolled students complete all published lessons in the module, or acknowledge viewing the published module video if the module has no lessons. Then they can visit shrines, answer, submit and retry.
6. A pass clears the quest gate. Existing assignments, quizzes, lesson gates and manual locks still apply; this feature does not replace them.
7. Archive or save as draft to remove the gate. Edits and archival preserve earlier passes and rewards. A module holds one quest; create a new module for each new daily quest. Scheduled publishing and arbitrary executable uploads are intentionally not included.

## Storage and security

- Student-service MongoDB collections: NexusQuest and NexusQuestPass. Deterministic IDs prevent duplicate quests / passes. A version check rejects stale question sets and conflicting edits. No answer keys in student payloads; no client-supplied score/XP.
- Admin route uses existing `courses.manage` permission, internal service key bridge, and audit records. Student routes use existing login, student role, profile and active enrollment guards. Student quest IDs and progression are course scoped.
- Module gating checks all earlier unpassed published quests, and the course content endpoint withholds their subsequent modules' video URLs and lesson text. Existing signed URLs already issued before publication cannot be revoked by this code; external/unlisted videos remain shareable. Other existing LMS endpoints retain their previous policies.
- Pass, XP ledger, profile XP, activity event, notification, and badge write share one MongoDB transaction. **MongoDB replica set (including Atlas) or sharded cluster required**; do not deploy on standalone MongoDB. Confirm collections/indexes are initialized. A retry cannot grant another reward for the same quest. Failed attempts return score, but are not persisted. Snapshot is rebuilt after commit; the existing recalculation can repair a failed snapshot refresh. No quest-specific real-time socket broadcast.
- Lesson completion / video acknowledgment is not proof of full watch time. It uses the existing student's mark-complete mechanism; no claim of DRM or video watch verification.

## Staging checklist (not executed against production)

- Install existing locked dependencies and run student backend tests, admin backend tests, both Vite builds. Run pure quest tests with `cd student/backend && node --test tests/nexusQuest.rules.test.js`.
- Start staging student and admin services and UIs with existing configuration; use a replica-set staging DB and separate test accounts.
- Create a course with two modules and an enrolled student. Publish a draft then verify the next module locks, its content response lacks quest-blocked video/text, and a student cannot mark its lesson complete.
- Verify non-enrolled, incomplete-profile, teacher and unauthenticated users cannot submit; test admin without courses.manage cannot save. Check answer keys absent from student responses.
- Complete prerequisites, fail at least once, retry with sufficient answers, verify one pass and one 100-XP award, badge, leaderboard and unlock. Submit concurrently/repeatedly and verify no duplicate reward; simulate transaction failure and verify all writes roll back.
- Test stale revision, archive/unpublish, prior pass survives edits, modules without quests, modules without lessons, mobile touch / keyboard, admin JSON import and multiple courses. Verify next-module assignment/quiz gates still work.
- Review existing student impact and notify before publication. Merge/deploy only after review and staging tests, outside this change.
