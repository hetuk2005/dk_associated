# Email repair and homepage update

## Apply the update

1. Stop the running website with Ctrl+C.
2. Extract this archive directly into the existing project folder and replace matching source files. The archive deliberately excludes every .env file and .env.example file, so your existing API key and email settings are preserved. Keep your existing server/data/db.json and node_modules.
3. In a terminal in that project folder, run:

```powershell
npm run email:setup
npm run email:check
npm run dev
```

The setup command reads the settings you entered in server/.env.example, moves them into the correct private server/.env, fixes the duplicated EMAIL_FROM= prefix, and removes the secret from the example template. Existing private configuration is preserved. You do not need to paste the key again if it is still in the original example file.

The check command sends one configuration test email and displays either an acceptance reference or a clear reason for failure. On an ordinary website submission, failures remain queued for retry; they do not discard the complaint. Restarting after configuration retries notifications previously blocked by missing settings.

## What was found

The Desktop project's email job reported email_not_configured. Credentials were present only in server/.env.example, not in a loaded .env file. Its sender entry contained EMAIL_FROM= twice. Both issues are handled by the repair command and sender normalization.

Correct private configuration looks like:

```env
INTAKE_EMAIL=hetukp12@gmail.com
RESEND_API_KEY=your_actual_key
EMAIL_FROM="DK Associated <onboarding@resend.dev>"
```

The test sender requires the recipient address to match the Resend account email. For other recipients, verify a sending domain with Resend. Official provider documentation: https://resend.com/docs/knowledge-base/403-error-resend-dev-domain

Live sending could not be verified from the assistant's execution environment: its DNS lookup for api.resend.com returned ENOTFOUND. This does not establish that the same problem exists on your computer. Run email:check locally to verify your key, sender and connection. If it reports success, check Inbox and Spam and the Resend Emails dashboard. Provider acceptance is not a guarantee of inbox placement.

## Visual changes

- Prominent oxblood/ivory election-season panel with a working community enquiry button. No unconfirmed election date, office or candidacy is asserted.
- Highlights rotate every 3 seconds, with manual controls, pause on focus/hover and reduced-motion support.
- Footer rebuilt in the homepage's warm paper, oxblood and brass style, with usable navigation and booking/contact links.
- Eight advocate profiles use requested provisional chamber numbers 101–108. They are visibly marked provisional; confirm actual addresses before publication. Shared firm office addresses are retained.

## Verification

Production build, intake tests and configuration migration regression test passed. Chrome checks covered 11 screen widths (320–1440px), automatic rotation/pause/reduced motion, election enquiry and footer booking actions, with no runtime exceptions or horizontal overflow.
