# PRARAMBH weekly question forms
Season 1 is scheduled for Monday 28 December 2026 through Sunday 21 March 2027 (UTC). Each new form opens Monday at 00:00 UTC (05:30 IST). The original form remains in use through 27 December UTC, so no in-flight or historical attempt changes.

Each of 12 forms has the same blueprint as the original: English, Computer and Cyber each 8 (3 foundation, 3 explorer, 2 guardian); Logic and Analysis each 6 (2 per difficulty); four optional unscored preference questions. 480 fresh challenges total, including 432 scored and 48 reflections. Difficulty changes the order, not the number or weight of items. Parallel forms are designed for comparable content coverage, not psychometrically equated or validated. First-attempt accuracy remains the comparison metric; completion grants the same 100 LMS XP once per weekly attempt.

Keep released IDs and answer option order immutable. The server selects forms from the persisted weekly attempt key; only the current question without answer key is exposed via public state. Original IDs remain indexed for history. After the 12-week schedule, the season cycles as review forms until another season is introduced. New seasons should be appended with unique IDs and dates, not overwrite old forms.

Run `node --test tests/*.test.js` from student/backend for the assessment/state/history/leaderboard logic suite.
