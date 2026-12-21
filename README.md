# AI Rules Now

A small static website. Visitors use it to:

1. **Find their two U.S. senators and their U.S. representative** from their street address.
2. **Pick their main AI concerns**, such as data centers, state preemption, frontier AI safety, kids and chatbots, jobs, deepfakes, civil rights, and national security.
3. **Get a personalized letter for each member**, with one-click copy, a link to that member's official contact form, a phone number, and a printable version for mail.

It has no server, no build step, and no API keys, so it runs on free GitHub Pages hosting.

---

## Publish it on GitHub Pages (about 5 minutes)

1. Sign in at github.com, then click **New repository**. Name it something like `ai-guardrails-letters` and make it **Public**.
2. On the new repo page, click **"uploading an existing file"**. Drag in everything from this folder, including the `fonts` folder: `index.html`, `styles.css`, `app.js`, `concerns.js`, `README.md`, `.nojekyll`, `flyer.html`, `qr.js`, `icons.js`, `fonts/`. Then click **Commit changes**.
3. Go to **Settings → Pages**. Under "Build and deployment", set **Source: Deploy from a branch**, then **Branch: `main` / `(root)`**, and click **Save**.
4. After a minute or two the site is live at `https://YOUR-USERNAME.github.io/ai-guardrails-letters/`.

This site's address is **ai-rules-now.org**. The `CNAME` file in this folder tells GitHub Pages to use that address. Keep it in the repo.

To connect the address (bought on Cloudflare):
1. GitHub repo → **Settings → Pages** → **Custom domain**: `ai-rules-now.org` → **Save**.
2. Cloudflare → `ai-rules-now.org` → **DNS → Records**. Add four **A** records named `@` pointing to `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`, plus a **CNAME** named `www` pointing to `YOUR-GITHUB-USERNAME.github.io`. Set every record to **DNS only** (gray cloud), not Proxied.
3. Once GitHub shows a green check, turn on **Enforce HTTPS**.

---

## How it finds the right members

| Piece | Source | Notes |
|---|---|---|
| Current senators and representatives, with contact form URL, phone, and D.C. office | [`@unitedstates/congress-legislators`](https://github.com/unitedstates/congress-legislators) (public domain), loaded **live** each visit | Volunteers maintain this list and update it shortly after members are sworn in, so the site picks up the **new Congress (Jan 3, 2027)** without any changes from you. |
| Address → congressional district | [U.S. Census Bureau Geocoder](https://geocoding.geo.census.gov/geocoder/) (free, no key) | The site automatically uses the newest congressional-district layer the Census offers. Visitors can always pick their representative by hand, and there's a link to house.gov's official finder. |

**Why not email addresses?** Members of Congress don't publish public email addresses. Every office takes messages through an official web contact form that checks you're a constituent. This site writes the letter, copies it, and opens the correct form. Visitors paste the letter and submit.

**Privacy:** the address goes only to the Census geocoder. Nothing is stored, logged, or sent anywhere else.

### Things to know around January 3, 2027
- Until the new Congress is sworn in, the site shows a "timing note" telling visitors that a departing member may receive their letter.
- After Jan 3, if the public member list still includes members whose terms have ended, a yellow banner asks visitors to double-check at senate.gov and house.gov. The banner disappears once the data is updated.
- Several states redrew their House districts for 2026. If the Census geocoder hasn't published the new district layer yet, a visitor in one of those states may be matched to an old district number. The "Choose from your state's House members" dropdown lets them correct it.

---

## Make it yours

- **Header and "Why we built this":** open `index.html` and look for the `HEADER` and `WHY WE BUILT THIS` sections near the top. Change the words to fit your group. For example, sign it with your group's name or your first names and your town.
- **Keep it simple:** everything on the site is written at about a 6th–8th grade reading level. If you add text, use short sentences and everyday words.

## Turn on your GoatCounter visit counter

1. Open `concerns.js` on GitHub and click the ✏️ pencil.
2. Near the top, find `goatcounter: ""` and put your GoatCounter site code between the quotes. If your dashboard is at `https://maryj.goatcounter.com`, the line becomes `goatcounter: "maryj",`.
3. Click **Commit changes**. Visits start showing up in your GoatCounter dashboard within a minute.

GoatCounter doesn't use cookies or collect personal information. The page footer tells visitors that you count visits anonymously.

Besides page visits, the site also counts the key steps people take. These show up as **events** in your dashboard, so you can see how many people actually acted, not just visited:

| Event | What it means |
|---|---|
| `found-members` | Someone entered their address and found their members of Congress |
| `letters-written` | Someone wrote their letters (title shows how many) |
| `issue-kids`, `issue-datacenters`, … | Which issues people chose |
| `letter-copied` | Someone copied a letter to send it |
| `form-opened-sen` / `form-opened-rep` | Someone opened a senator's or representative's message form, which is the best sign a letter was sent |
| `letter-printed` | Someone printed a letter to mail |
| `letter-sent-sen` / `letter-sent-rep` | Someone tapped **"I sent it"** after sending a letter. This is your best count of letters actually sent. |
| `all-letters-sent` | Someone finished sending all of their letters |
| `share-text`, `share-email`, `share-facebook`, `share-copy-link`, `share-copy-message` | How people are passing it on |
| `print-flyer` | Someone printed a flyer |

Only the step is counted, never what anyone typed: no names, addresses, or letter text.

## After you change any file

Browsers save copies of the site's files to load faster. That means your changes might not show up right away. To make sure everyone gets the newest version:

1. In `index.html`, near the top and bottom, find `?v=20261221g` (it appears 4 times). Change it to something new, like `?v=20261221g`, everywhere it appears. Do the same in `flyer.html`.
2. On your own computer, press **Ctrl+Shift+R** (Windows) or **Cmd+Shift+R** (Mac) to reload the page fresh.

## Fixing a member's message-form link

Step 3 sends people straight to each member's message form when the public data includes one (most senators). For House members, it opens their website's **Contact** page, which leads to the message form. If a link goes to the wrong place, open `concerns.js`, find `CONTACT_OVERRIDES` at the bottom, and add a line with the member's ID and the right link, for example `"B001234": "https://example.house.gov/contact/email-me",`. You can look up IDs at bioguide.congress.gov.

## Keeping the content current

All issue text and news lives in **`concerns.js`**, which is plain text you can edit right on github.com (click the file, then the ✏️ pencil):

- `SITE.asOf`: the "Updated …" date.
- `NEWS`: the timeline under "What's happening now".
- `SITE.shareMessage`: the message people copy for texts, emails, church bulletins, and group chats.
- `CONCERNS`: each issue's title, "what's happening" text, source links, and the paragraph it adds to the letter. To add an issue, copy an existing `{ ... },` block and change it. Give it a new `id`. To give it a picture, add a matching entry in `icons.js`. Without one, it shows a plain circle.

Commit the change and the live site updates within a minute or two.

## Files

```
index.html   page structure
styles.css   look and feel
app.js       lookup + letter logic (no dependencies)
concerns.js  ← the content you'll edit
.nojekyll    tells GitHub Pages to serve files as-is
flyer.html   printable one-page flyer with a QR code
icons.js     the little pictures on each concern box
qr.js        makes the QR code (MIT license, Kazuhiko Arase)
fonts/       Lora + Fira Sans (free, open license), hosted with the site
```
