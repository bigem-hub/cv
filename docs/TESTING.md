# CVNepal Testing Checklist

Use this checklist before launch and after any payment/admin change. Test on a desktop browser and a phone (real device if possible).

## 0. Setup

- [ ] Backend is running and reachable (default: `http://localhost:3001`).
- [ ] Frontend is running (default: `http://localhost:5173`).
- [ ] Environment variables are set:
  - [ ] `ADMIN_PASSWORD` is set to a strong password (min 6 chars).
  - [ ] Payment QR/config values are set (Phase 3).
- [ ] Database file exists and is writable by the server process.
- [ ] `server/uploads/` (or the configured uploads dir) exists and is writable.

## 1. Create CV (builder)

- [ ] Open the landing page and click the main CTA.
- [ ] Fill personal details (name, phone, email, address).
- [ ] Add at least 1 education entry.
- [ ] Add at least 1 experience entry with bullets.
- [ ] Add skills and languages.
- [ ] Switch templates (Classic/Modern/Minimal) and confirm preview updates.
- [ ] Refresh the page and confirm the draft is restored from local storage.
- [ ] Confirm no console errors during editing.

## 2. Free download (watermarked)

- [ ] From the builder/preview, choose the free download option.
- [ ] PDF downloads successfully.
- [ ] PDF opens on phone and desktop.
- [ ] Watermark text is visible (`Made with CVNepal`).
- [ ] Content is readable and not cut off (A4 layout).
- [ ] Photo (if uploaded) appears correctly.

## 3. Manual payment submission

- [ ] Choose the paid/clean PDF option.
- [ ] Payment screen shows NPR 150 and payment instructions/QR.
- [ ] Submit a payment with:
  - [ ] method (eSewa/Khalti/Bank)
  - [ ] amount (150)
  - [ ] transaction ID
  - [ ] phone number
  - [ ] screenshot upload
- [ ] Submission shows a clear "pending verification" message.
- [ ] Payment record appears in the database with `status = pending`.
- [ ] Screenshot file is saved and the path is stored.

## 4. Admin review

- [ ] Go to `/admin`.
- [ ] Wrong password is rejected.
- [ ] Correct `ADMIN_PASSWORD` logs in.
- [ ] Stats header loads (CVs created, payments received, revenue, pending).
- [ ] Payments table shows the new pending payment.
- [ ] Filter by Pending/Approved/Rejected works.
- [ ] Screenshot viewer opens the uploaded screenshot.
- [ ] Approve the payment:
  - [ ] status becomes `approved`
  - [ ] an `unlockToken` is generated
  - [ ] pending count decreases
  - [ ] revenue increases by NPR 150
- [ ] Reject flow works (status becomes `rejected`, note saved).
- [ ] Admin page is usable on a phone (buttons tappable, no horizontal overflow).

## 5. Clean download (after approval)

- [ ] Customer uses the unlock token / approved flow (Phase 3 payment UI).
- [ ] Clean PDF downloads successfully.
- [ ] Clean PDF has no watermark.
- [ ] Unlock token does not work for a rejected payment.
- [ ] Invalid unlock token shows a clear error.

## 6. Safety & edge cases

- [ ] Login rate limit triggers after repeated wrong passwords (wait window resets).
- [ ] Admin routes reject requests without a valid token.
- [ ] Large/invalid screenshot upload is rejected gracefully.
- [ ] Backend restart does not lose payments (SQLite persisted).
- [ ] Draft still loads after browser refresh.
- [ ] App works on slow mobile data (no huge blocking assets).

## 7. Pre-launch smoke test

- [ ] Create a real CV for yourself.
- [ ] Complete one real NPR 150 payment.
- [ ] Approve it from `/admin`.
- [ ] Confirm the clean PDF is good enough to send to an employer.
- [ ] Back up the database file.
