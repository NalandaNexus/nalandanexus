# Production integration plan (not implemented in this prototype)

Status: isolated review artifact; no existing portal route or database is modified.

## Existing architecture (reviewed on main, ee1c908)

- `student/backend/src/models/Course.js`: existing course/module/lesson hierarchy. The student API alone writes course structure and module videos.
- `student/backend/src/middleware/requireEnrollment.js`: existing enrollment gate.
- `student/backend/src/services/progression/`: existing progression and eligibility services.
- `student/frontend/src/components/student/LessonVideoPlayer.jsx`: existing lesson video player.
- `student/frontend/src/hooks/useProgression.js`: existing student progression data.
- `admin/frontend/src/pages/LessonVideosPage.jsx`: existing module video administration; add a separate "Nexus Quest" nav/page near Module Videos, with a link from the video editor.
- `admin/backend/src/services/courseStructureBridge.service.js`: established admin-to-student bridge pattern; reuse existing admin RBAC and student backend service authentication.

## Proposed production boundaries

1. Admin chooses an actual course ID, actual module/lesson ID, and a validated quest template. No executable HTML/JS uploads. Admin API proxies authorized requests to the student API as source of truth; draft, publish, archive and change history are audited.
2. The student API stores versioned quest definitions and answers in MongoDB, with release timestamps in UTC. It checks that the target course and module exist and that the configured lesson belongs to them. Use stable IDs, not module display order. Protect deletion/reordering consistently with existing course-structure rules.
3. Student portal renders a quest immediately below the corresponding video. An authenticated attempt starts only after active enrollment, progression eligibility, release date and the existing completion policy are checked. YouTube's client telemetry is an estimate, not proof of viewing.
4. Start attempt returns only question/option text and opaque IDs. The server persists a versioned attempt, validates submitted answers against that version, computes the percentage and returns feedback. Never send answer keys to student endpoints.
5. For a passing attempt, atomically grant badge and XP using a unique student/quest reward key and apply existing progression rules. If MongoDB transactions are unavailable, use idempotent operations with reconciliation; no double rewards on retries or concurrent requests. Respect existing stage eligibility rather than bypassing it.
6. Keep every protected lesson/API endpoint fail-closed until prerequisites are met. Revoke access where enrollment has expired or been revoked. Do not unlock modules from a client-supplied score or browser storage.
7. Admin daily workflow: select existing video/module → create from template or import validated JSON → set reward and release date → preview → publish. Draft/archived/unreleased quests remain invisible to students.
8. Before deployment, run existing portal test suites and add integration tests for permissions, active enrollment, unpublished content, incomplete video, failing/passing attempt, concurrent duplicate rewards, lesson/module unlock and correct cross-portal synchronization. Use staging and obtain approval before merging or deployment.

The HTML/CSS/JS demo is intentionally only under prototypes/nexus-quest. It is not a production authorization or grading implementation.
