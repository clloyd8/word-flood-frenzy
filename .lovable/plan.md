# Website contact page

## Current state

- The website has only the homepage and mobile API routes; there is no contact page or app-email template.
- `notify.trekbooker.com` is active in the workspace, but no sender domain is associated with this project yet.
- The existing request middleware applies CSRF protection to server functions only; no current router guard blocks the Lovable email routes.

## Product behavior

- Add a `/contact` page on the website only, using WordFlood's tropical colors, Play font, rounded cards, and responsive layout.
- Include Name, Email, and Message fields, with clear labels, inline validation, a pending state, and success/error feedback. Disable the submit button while a submission is in flight.
- Add a small Contact link below the homepage leaderboard so visitors can reach the page without changing the game controls or game logic.
- Store each genuine submission as a backup copy and send a notification to `nocodecharlie@gmail.com` once the sender domain is associated and email setup is complete.
- Do not add a confirmation email to the visitor, marketing content, phone-app changes, or new mobile API operations.

## Email prerequisite

- During implementation, open the email setup flow and associate `trekbooker.com` (`notify.trekbooker.com`) with this project, then wait for the setup to complete.
- Set up the app-email infrastructure and scaffold the email routes only after that association exists. Install the required email packages.
- If the domain association or verification is not completed, do not wire or claim Gmail delivery; finish the page and stored submissions, and report the email step as pending.

## Technical changes

1. Add a shared client-safe Zod schema for contact input: trimmed name (1–100 characters), valid email (maximum 255), trimmed message (1–2,000), and a hidden honeypot field. Add focused schema tests for valid input, invalid email, length limits, and the honeypot.
2. Add `src/routes/api/contact.ts` as a same-origin POST endpoint. Require JSON, cap the request body, check the Origin host when the header is present, validate on the server, return generic errors without internal details or message contents, and do not enable cross-origin access.
3. Create `public.contact_submissions` with a UUID id, name, email, message, and `created_at` timestamp. Add a `created_at` index, grant access only to the service role, enable row-level security, and add no public read, update, or delete policies. Server code inserts through the generated privileged client loaded inside the handler.
4. Insert the submission before sending email. Use the submission id for the email idempotency key, keep the recipient fixed in server-side template configuration, and never accept a recipient from the browser. Honeypot submissions get a generic success response and do not trigger an owner email.
5. Add a React Email contact-notification template addressed to `nocodecharlie@gmail.com`, register it, and create the branded unsubscribe page at the path reported by the email scaffold. Keep the existing `/lovable/*` routes untouched by application middleware or router guards.
6. Add `src/routes/contact.tsx` with its own title, description, Open Graph, and Twitter metadata. Build the form with the existing Input, Textarea, Button, and Label components; mirror the shared validation on the client for immediate feedback. Add the homepage link without changing `expo/` or `src/routes/api/public/`.

## Verification

- Run the focused validation tests, website typecheck/build, and relevant lint checks.
- In the browser, open `/contact` at desktop and phone widths, verify the homepage link, invalid-input feedback, pending state, and successful submission state.
- After email setup is complete, submit one clearly marked test entry, confirm its stored row, confirm a `sent` email event for the notification, and delete only that test row by its id.
- Verify that anonymous visitors cannot read contact submissions and that no Expo files or mobile API contracts changed.
- If any email or delivery check cannot run, report that limitation rather than calling the Gmail notification complete.
