# Reader engagement: claps and comments

Readers can clap for an article without signing in, and can leave a comment after signing in. They sign in with LinkedIn, with Google, or with a six-digit code sent to their email. Every comment waits for the owner to approve it before anyone else sees it. The owner reviews everything at `/admin/engagement/`.

The owner's setup steps are in [Setting up reader sign-in](#setting-up-reader-sign-in) below. Any one of the three ways to sign in is enough to open comments.

## Which articles take part

Every published article under `/writing/` and `/climb/`. The list is written to `src/server/published-slugs.js` each time `npm run build` runs (by `scripts/build-published-slugs.mjs`), from the same reading library the site is built from. A draft is not on the list, so it cannot receive claps or comments. Publishing a new article and deploying adds it automatically.

Requests name an article by its slug, the last part of its address: `vital-signs` for `/writing/vital-signs/`, `adapt-dont-pivot` for `/climb/adapt-dont-pivot/`. The longer forms `writing/vital-signs` and `/writing/vital-signs/` are also accepted and mean the same article. Replies always use the slug. Two published articles may not share a slug; the build stops with a clear message if they do.

## Endpoints

Public, no sign-in. These live under `/engage/` because `/api/` sits behind Cloudflare Access on hardeepanand.com.

| Request | What it does |
| --- | --- |
| `GET /engage/reactions?article=<slug>` | Returns `{ "article", "claps", "mine" }`: the article's total and this visitor's own count. |
| `POST /engage/reactions` with `{ "article": "<slug>", "add": 1-10 }` | Adds claps for this visitor, up to 10 per article in total. Returns the same shape. |
| `GET /engage/comments?article=<slug>&cursor=` | Returns `{ "comments": [{ "id", "name", "body", "createdAt" }], "cursor" }`. Approved comments only, newest first. Pass `cursor` back to get the next page; `null` means there are no more. |
| `GET /api/comments?article=<slug>&cursor=` | The older address for the same list. Still works where `/api/` is reachable. |

Reader sign-in. These live under `/community/` and must be open to everyone, like `/engage/`. The site runs its own sign-in here; Cloudflare Access is not involved and the old `COMMENTS_ACCESS_AUD` setting is no longer read.

| Request | What it does |
| --- | --- |
| `GET /community/session` | Always 200: `{ "authenticated": true or false, "name"?, "provider"?: "google", "linkedin" or "email", "providers": { "google", "linkedin", "email" } }`. `providers` says which ways to sign in are switched on, so the page shows only those buttons. The reader's email is never in this reply. |
| `GET /community/login?provider=<google or linkedin>&article=<slug>` | 302 to Google or LinkedIn with a random `state`. The state and the article to come back to are kept in a signed cookie (`ha_reader_state`, ten minutes, not readable by page scripts, sent only to the callback address). If that provider is not switched on, the reader goes back to the article with `?signin=failed`. Without `provider`, it sends the reader straight to the article's comments (303), as the older link did. |
| `GET /community/callback/google` and `GET /community/callback/linkedin` | Where the provider sends the reader back. The site checks the state against the cookie, exchanges the one-time code with the provider from the server, reads the reader's name and email, sets the session cookie and sends the reader to the article's `#comments` (302). On any failure the reader goes back to the article with `?signin=failed#comments`; the provider's own error text is never shown. |
| `POST /community/email/start` with `{ "email", "article" }` | Emails a six-digit code. Replies `{ "ok": true }` for any well-formed address, whether or not the site has seen it before. 400 for something that is not an address, 404 for an unpublished article, 429 when one network address asks too often, 502 if the mail service refuses or cannot be reached, 503 if email sign-in is not set up. |
| `POST /community/email/verify` with `{ "email", "code", "name"? }` | Checks the code. On success sets the session cookie and replies `{ "ok": true, "name" }`. A wrong, used, expired or never-sent code all get the same 401. 400 if the code is not six digits. |
| `POST /community/signout` | Clears the session cookie. Replies `{ "ok": true }`. |
| `POST /community/comments` with `{ "article", "name", "body" }` | Needs a signed-in reader (401 otherwise). Saves the comment for review. Returns 201 with `{ "ok": true, "status": "pending", "comment": { "id", "name", "body", "createdAt" } }`. Name up to 60 characters, comment up to 2,000. If `name` is left out, the name from sign-in is used. |

The session cookie is `ha_reader`: a signed token (HMAC-SHA256) holding how the reader signed in, a stable id, their display name, their email and an expiry thirty days out. It is `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`. Changing or forging it breaks the signature. Every `POST` must come from this website (the `Origin` header is checked). The page a reader returns to after signing in is always looked up in the published article list, never taken from the request, so nobody can be bounced to another website; anything else goes to the home page.

Owner only. Needs the owner's studio sign-in, the same check as the content and analytics pages.

| Request | What it does |
| --- | --- |
| `GET /api/admin/engagement` | Claps per article, comments of every status (newest first), comment counts, and newsletter sign-up counts. Each comment also carries `provider` (how the reader signed in) and `email`; both are `null` for comments saved before the site had its own sign-in. This is the only route that returns a reader's email. Optional: `status=pending|approved|hidden`, `limit` (1-100, default 50), `cursor`, and `only=comments` to skip claps and sign-ups. |
| `POST /api/admin/engagement` with `{ "action": "approve" | "hide" | "delete", "article", "id" }` | Changes one comment. Returns `{ "ok": true, "action", "article", "id", "status" }` where status is `approved`, `hidden` or `deleted`. |

Common replies: 404 for an article that is not published, 403 for a request that did not come from this website, 429 when a visitor is going too fast, and 503 with a plain message when storage or the reader sign-in is not set up yet.

## Limits

- Claps: 10 per visitor per article. 60 clap requests per visitor per ten minutes. Request body up to 1 KB.
- Comments: 5 per signed-in reader and 10 per network address per ten minutes. Request body up to 12 KB.
- Sign-in codes: 3 emails per address and 10 requests per network address per ten minutes. Past the per-address limit the reply stays `{ "ok": true }` and no further email goes out, so the reply never reveals anything about an address. A code lasts ten minutes, works once, and is thrown away after 5 wrong tries. Checking codes: 30 tries per network address per ten minutes.
- The limits use a simple counter in storage. They slow down abuse; they are not exact when many requests arrive at the same instant.

## Where things are stored

Everything is in the existing `ENGAGE` key-value store, except the audit trail.

| Key | Holds |
| --- | --- |
| `claps/v1/<slug>/<sha256 of IP>` | One visitor's clap count for one article (1-10). The count is also kept in the key's metadata so a total needs only a key listing. |
| `clap-rate/<sha256 of IP>` | Short-lived counter for the clap limit. Expires after ten quiet minutes. |
| `comments/v1/<slug>/<id>` | One comment: display name, text, time, status, how the reader signed in, their email (owner only) and a SHA-256 code of that email. Metadata holds its status. |
| `signin-code/v1/<sha256 of email>` | A sign-in code that is waiting to be used: a keyed hash of the six digits, the number of wrong tries, and when it runs out. Never the code itself. Removed when used, after 5 wrong tries, or after ten minutes. |
| `signin-rate/email/<sha256 of email>`, `signin-rate/ip/<sha256 of IP>` and `signin-rate/verify/<sha256 of IP>` | Short-lived counters for the sign-in limits. |
| `comment-rate/author/<sha256 of email>` and `comment-rate/ip/<sha256 of IP>` | Short-lived counters for the comment limit. |
| `analytics:v2:visit:<date>:<random id>` | One page visit: path, country and region, referrer source, campaign, device type, and a code that tells visitors apart for that one day. The same details are kept in the key's metadata, so the owner's analytics page adds up a month from key listings. Kept for 400 days. |
| `analytics:v1:day:<date>` | Daily totals written before visits had keys of their own. Still read, no longer written. |
| `engagement/audit/v1/<time>-<id>.json` (in the private `IDEAS` bucket) | One line per approve, hide or delete: which comment, old and new status, who, when. The comment text is not copied. |

A comment's status is `pending`, `approved` or `hidden`. Comments saved before review existed have no status and are treated as approved, so nothing already public disappears.

## Privacy

- No raw IP address is stored or logged. Visitors are told apart by a SHA-256 code of their address. Be aware this code is not secret-proof: someone who could read the store could work an address back out by trying every possibility, so treat the store as private.
- A network address is not a person. People sharing one address (an office, a household) share one clap allowance.
- A clap record holds only the count. No time, no browser details.
- A visit record holds no IP address and no time of day. Its visitor code is a hash of a random id kept in that browser and of the date, so it changes every day. Visits used to be added into one record per day; that record lost visits whenever two arrived within the same second, because Cloudflare allows one write a second to a key.
- A browser driven by a script (`navigator.webdriver`) does not report a visit.
- Deleting a comment removes it from the store, email included. Hiding keeps it, out of public view.
- The owner page shows newsletter sign-up counts only. It never returns newsletter names or email addresses.

### What is kept about a reader who signs in, and for how long

| What | Where | How long |
| --- | --- | --- |
| Name, email, how they signed in, and an id from the provider | In a signed cookie in the reader's own browser. The site keeps no list of signed-in readers. | Thirty days, or until the reader signs out. Then they sign in again. |
| A sign-in code sent by email | A scrambled form of the code in the site's store. The code itself is only in the email. | Ten minutes, or until it is used, or until 5 wrong tries. |
| Counters that slow down abuse | Scrambled codes of the email and network address, with a count. | Ten quiet minutes. |
| With each comment: display name, comment, time, how the reader signed in, and their email | The site's store. | Until the owner deletes the comment. |

- A reader who signs in but never comments leaves nothing lasting on the site.
- The email is shown to the owner only: on `/admin/engagement/` and in the owner API. It is never part of any public reply. A test (`tests/reader-auth.test.mjs`) reads every public reply and fails if an email appears.
- The site never sees a reader's Google or LinkedIn password. It asks those services only for name and email, uses the one-time access it is given to read them once, and keeps nothing else: no photo, no contacts, no ongoing access.
- Other services keep their own records. Google and LinkedIn know the reader used them to sign in to this site. Resend, which sends the code emails, keeps a log of those emails. Those records follow each service's own rules.

## Setting up reader sign-in

This part is for the owner. No code changes are needed. Until it is done, the comments section and the Comment buttons stay off the page, and nothing else is affected. Claps work without any of it.

**What you need.** One secret that the site uses to sign readers in, plus at least one way for readers to sign in. Any one of the three is enough to open comments. You can add the others later; each button appears on its own once its settings are in place.

| Setting name | What it is | Needed for |
| --- | --- | --- |
| `READER_SESSION_SECRET` | A long random line that you make yourself (step 1). | Always |
| `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` | From Google (step 2). | "Continue with Google" |
| `LINKEDIN_CLIENT_ID` and `LINKEDIN_CLIENT_SECRET` | From LinkedIn (step 3). | "Continue with LinkedIn" |
| `RESEND_API_KEY` and `SIGNIN_FROM_EMAIL` | From Resend, and the address the code emails come from (step 4). | "Email me a code" |

All of these go into Cloudflare as encrypted secrets (step 5). Never put any of them in this repository, in `wrangler.toml`, in an email, or in a chat.

The screens at Google, LinkedIn, Resend and Cloudflare change from time to time. If a label below has moved, look for the nearest match.

### Step 1. Make the session secret

On your Mac, open Terminal and run:

```
openssl rand -base64 48
```

It prints one line of 64 random characters. That line is the value of `READER_SESSION_SECRET`. Copy it straight into Cloudflare in step 5. Do not save it anywhere else. It must be at least 32 characters; the site treats anything shorter as missing and keeps sign-in switched off.

If you ever replace it with a new one, every reader is signed out and simply signs in again. Nothing else is lost.

### Step 2. Google (optional)

1. Go to `console.cloud.google.com` and sign in with the Google account that should own this.
2. Create a project. Any name works, for example "Systems Lens sign-in".
3. Open **Google Auth Platform** (older screens call it **APIs & Services**, then **OAuth consent screen**). Fill in the app name readers will see ("The Systems Lens"), your support email, and choose **External** as the audience.
4. Publish the app, so its status is **In production** and not **Testing**. While it is in testing, only people you list by hand can sign in. The site asks only for a reader's name and email, which does not need Google's long review.
5. Open **Clients** (or **Credentials**), choose **Create client** (or **Create credentials**, then **OAuth client ID**), and pick **Web application**.
6. Under **Authorized redirect URIs**, add exactly:

   ```
   https://hardeepanand.com/community/callback/google
   ```

7. Create it. Google shows a **Client ID** and a **Client secret**. Those are `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.

### Step 3. LinkedIn (optional)

1. Go to `linkedin.com/developers` and choose **Create app**.
2. Give it a name readers will recognize ("The Systems Lens"). LinkedIn asks you to attach a LinkedIn Page for a company or organization; use yours. Add a logo if it asks.
3. On the app's **Products** tab, find **Sign In with LinkedIn using OpenID Connect** and choose **Request access**. It is usually granted at once.
4. On the **Auth** tab, under **Authorized redirect URLs for your app**, add exactly:

   ```
   https://hardeepanand.com/community/callback/linkedin
   ```

5. On the same tab, copy the **Client ID** and the **Primary Client Secret**. Those are `LINKEDIN_CLIENT_ID` and `LINKEDIN_CLIENT_SECRET`.

### Step 4. Email codes through Resend (optional)

1. Create an account at `resend.com`.
2. Open **Domains**, choose **Add domain**, and enter the domain the emails should come from: `hardeepanand.com`, or a part of it kept for mail such as `mail.hardeepanand.com`.
3. Resend shows a few DNS records. Add each one where the domain's DNS is managed (Cloudflare, under the domain's **DNS** settings), exactly as shown. Then press **Verify** in Resend and wait until the domain shows **Verified**. This can take from a few minutes to a few hours. Until it is verified, code emails will not be delivered to readers.
4. Open **API Keys**, choose **Create API key**, give it **Sending access** only, and copy the key. That is `RESEND_API_KEY`. Resend shows it once.
5. Choose the address the codes come from. It must be on the domain you verified. You can include a name. For example:

   ```
   Hardeep Anand <signin@hardeepanand.com>
   ```

   That whole line is `SIGNIN_FROM_EMAIL`. The address does not need to be a mailbox you read, but replies to it go nowhere unless it is.

### Step 5. Add the settings in Cloudflare

1. In the Cloudflare dashboard, open **Workers & Pages** and choose the **hardeepanand** project.
2. Open **Settings**, then **Variables and Secrets**. Make sure you are on the **Production** environment.
3. For each setting you have: choose **Add**, set the type to **Secret**, type the setting name exactly as written in the table above (capital letters and underscores), paste the value, and save.
4. Deploy the site again. New settings only take effect on the next deployment.

Whoever deploys from a terminal can add a secret with `npx wrangler pages secret put READER_SESSION_SECRET --project-name hardeepanand` instead; it asks for the value without showing it.

### Step 6. Check that it works

1. **Open the sign-in address in a private browser window:** `https://hardeepanand.com/community/session`. You should see one short line of data that begins `{"authenticated":false,"providers":{`, with `true` next to each way you set up. If you see a Cloudflare sign-in page instead, a Cloudflare Access application is covering `/community/`. Readers must be able to reach it without Access: in Zero Trust, under Access, delete the application that covers `hardeepanand.com/community/*` if you made one for readers earlier, or add a Bypass application for that path, the same way `/engage/*` was opened.
2. **Check `/engage/` the same way:** `https://hardeepanand.com/engage/reactions?article=vital-signs` should show a line such as `{"article":"vital-signs","claps":0,"mine":0}`.
3. **Run one real comment through.** On a published article, scroll to the comments. You should see a button for each way you set up. Sign in with each one in turn. Post a test comment and check that it does not appear on the page. Open `/admin/engagement/`: the comment is under "Waiting for your review" with your name, how you signed in, and your email. Approve it and check that it appears on the article (allow up to a minute) with no email shown. Then delete it.

If something does not work:

- **No comments section on the page at all.** `READER_SESSION_SECRET` is missing or shorter than 32 characters, or the site has not been deployed since the settings were added.
- **One button is missing.** One of that button's two settings is missing or misspelled.
- **Google or LinkedIn shows its own error page about the redirect address.** The address in step 2 or 3 does not match exactly. It must begin with `https://`, use `hardeepanand.com` without `www`, and have no slash at the end.
- **You come back to the article and it says the sign-in did not finish.** Most often the client secret was pasted wrong, or the Google app is still in testing.
- **The code email does not arrive.** Look in spam first. Then open **Emails** in Resend: if the message is not listed there, the API key or the sender address is wrong, or the domain is not verified yet. In that case the article says it could not send the code.

Sign-in works on `hardeepanand.com`. A preview address (one ending in `pages.dev`) has a different callback address, so Google and LinkedIn will refuse sign-in there unless that address is added to their lists too.

## Deployment notes

- `public/_routes.json` sends `/engage/*` and `/community/*` to the site's functions. Before that those addresses were served as plain files, so the comment routes could not run.
- Reader sign-in is the site's own (`src/server/reader-auth.js`). The mail service is behind one function, `sendMail` in `src/server/reader-mail.js`; to use another mail provider, change that function and the two settings it reads.
- The sign-in limits and the five-wrong-tries rule use the same simple counters as claps and comments. They are not exact when many requests arrive at the same instant or at different Cloudflare locations within the same minute.
- The store's free allowance is counted per day. Each article view makes one key listing for claps and one for comments; each batch of claps makes two writes. Worth a look in the Cloudflare dashboard if traffic grows.
- Counts can lag by up to a minute across Cloudflare's locations. The reply to a clap always carries that visitor's fresh count.
