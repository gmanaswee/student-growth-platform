# Development status

## Completed in this correction pass
- Preserved the existing React + Vite + Supabase architecture and product screens.
- Added paginated table reads so accounts with more than 1,000 records are not silently truncated.
- Improved save/delete error handling and refresh behaviour.
- Added numeric form-value conversion and validation for timetable days, time ranges, semester dates and task duration.
- Added weekly timetable overlap detection and task/milestone goal consistency checks in the UI.
- Improved authentication loading and error handling.
- Improved export metadata and delayed object-URL cleanup.
- Corrected the weekly completion window so future-dated completion timestamps are not counted.
- Added automated tests for the new validation helpers.

## Existing functionality retained
Authentication, academic records, goals, milestones, tasks, timetable slots, weekly reviews, dashboard, data export and account deletion remain in the project.

## Still requires a configured Supabase project
- Run and verify the SQL migration against a real Supabase database.
- Test registration, email confirmation and login.
- Verify every RLS policy with two separate user accounts.
- Test account deletion and cascade behaviour.
- Test create, read, update and delete operations for each table.
- Verify the application in desktop and mobile browsers.

## Known product limitations
Recurring tasks, timetable date overrides, free-slot scheduling, habit/progress-log screens, guided onboarding, monthly review views, per-goal progress and charts are not implemented. The timetable overlap check is client-side; if simultaneous writes or multiple devices are used, database-level scheduling conflict protection would be a future enhancement.

## Commands
```bash
npm ci
npm test
npm run build
npm run dev
```

## Supabase setup
1. Create a Supabase project.
2. Run `supabase/migrations/001_init.sql` once in the SQL Editor.
3. Copy `.env.example` to `.env.local` and add the project URL and anon/publishable key.
4. Restart the Vite development server.
5. Test with two separate accounts before inviting other users.

Never put the Supabase service-role key in frontend environment variables or commit secrets to GitHub.
