# Deployment checklist

1. Install Node.js 20 LTS.
2. Extract ZIP and open the `CloudWise-Assessment-Ready` folder in VS Code.
3. Run `npm install`.
4. Copy `.env.example` to `.env.local`.
5. Create a Supabase Free project. Do not add a card or upgrade.
6. In Supabase SQL Editor, run the complete contents of `supabase/schema.sql`.
7. Add the Supabase URL and anon key to `.env.local`. Add your roll number.
8. Run `npm run dev`; test `http://localhost:3000/api/health`.
9. Test the workload page and `POST /api/estimate`.
10. Push your own commits to a public GitHub repository.
11. Import the repository into Vercel Hobby. Add the same environment variables in Vercel Project Settings.
12. Deploy and test `/api/health`, `/api/estimate`, save scenario and open its share URL.
13. Fill in all README links, make an architecture diagram and record the 2–3 minute demo.
14. Verify all URLs and keep the app live as required by faculty.

**Important:** Vercel URL for Next.js health route is `/api/health` (not `/health`). If the form strictly requires `/health`, add a rewrite in `next.config.mjs` from `/health` to `/api/health` before deployment. Do not assume the evaluator accepts a different path.
