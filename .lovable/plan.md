Google Search Console is now connected. To finish verification I need build mode to make one small edit, then publish.

## Steps

1. **Add the verification meta tag** to `src/routes/__root.tsx` (inside the root route's `meta` array, so it renders in the SSR `<head>` on every page):
   ```tsx
   { name: "google-site-verification", content: "U6SVaOCJD3oCwZZjCmK_KMy0Ws8gYZvIKYUFcZCbDGc" },
   ```

2. **You publish** the project so the tag goes live at https://patterra.app/.

3. **I call Google's verify endpoint** for `https://patterra.app/` — a 200 means the property is verified under the Google account you just authorized.

4. **Register the verified site** in Search Console (`PUT /webmasters/v3/sites/...`) so it appears in your property list.

5. **Submit `/sitemap.xml`** so Google starts crawling.

After approval, switch to build mode and I'll run steps 1, 3, 4, and 5 — you only need to click Publish between steps 2 and 3.