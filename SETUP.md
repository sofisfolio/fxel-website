# Setup and deployment

## 1. Supabase (database, login, storage)

Project: `fxel-website` (ref `mgbvqbojxenukwpouzhz`, region Mumbai).
The schema is in `supabase/migrations/0001_init_fxel_content.sql`.

Create the first admin:

1. In Supabase, open Authentication → Users → Add user, and create an email and password.
2. Turn off public sign-ups: Authentication → Providers → Email → disable "Allow new users to sign up".
3. Copy that user's ID, then run in the SQL editor:

   ```sql
   insert into public.admins (user_id) values ('PASTE-USER-ID-HERE');
   ```

Add more admins the same way.

## 2. Local development

```bash
npm install
cp .env.example .env.local   # then paste the publishable key into it
npm run dev
```

Open http://localhost:5173 for the site and http://localhost:5173/admin for the admin.

## 3. Deploy to a free subdomain (Cloudflare Pages)

1. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git → choose `sofisfolio/fxel-website`.
2. Build command: `npm run build`. Build output directory: `dist`.
3. Environment variables (Production and Preview):
   - `VITE_SUPABASE_URL` = `https://mgbvqbojxenukwpouzhz.supabase.co`
   - `VITE_SUPABASE_PUBLISHABLE_KEY` = the `sb_publishable_...` key from Supabase → Project Settings → API Keys.
4. Save and deploy. You get a free address such as `your-name.pages.dev`.
5. In Supabase → Authentication → URL Configuration, add that address to "Site URL" and "Redirect URLs" so sign-in works.

## Notes

- Only the publishable key goes in the frontend. Never put the `service_role` key in this repo.
- Scheduling: set a status of `published` with a future "Publish at" time. The site shows the item once that time passes.
- Images are added by URL for now. Uploading files to Supabase Storage can be added next.
