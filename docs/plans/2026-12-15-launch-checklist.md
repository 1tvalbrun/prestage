# Launch checklist: waitlist and invitations

Production steps only you can do, in release order.
Menu names marked (?) are from memory, not confirmed in the vendor's docs.

Checked on 2026-12-15: the live app is served at prestageprep.ai. app.prestageprep.ai points at Vercel but no project serves it.

## A. OpenAI and Resend accounts

1. OpenAI: create the new account, add credits, and create an API key.
2. Resend: add a sending subdomain such as updates.prestageprep.ai, add its DNS records, and wait for it to verify.
3. Resend: create a segment (its new name for audiences) called Waitlist, and copy its ID.
4. Resend: create an API key with Full access. A sending-only key cannot add or delete contacts.
5. Resend: add the Prestage name and logo to the unsubscribe page. Put your postal address and {{{RESEND_UNSUBSCRIBE_URL}}} in the broadcast footer.

## B. Clerk, production instance, before the release

6. Email: on, with email verification code as the sign-in method.
7. Password: off. Sign-up otherwise stops at a password the app has no sign-in for.
8. Google: on, with your own Google OAuth client. Add the redirect URI Clerk shows to that client.
9. JWT templates, convex: confirm the claims include email. Account deletion uses it to find the Resend contact.
10. Webhooks: add <production Convex site URL, ending .convex.site>/webhooks/clerk, subscribed to waitlistEntry.created only. Copy its signing secret.
11. Emails (?): set the waitlist invitation's subject, sender name, logo and wording.

## C. Convex, production environment variables

12. Set OPENAI_API_KEY to the new key.
13. Set OPENAI_MODEL_FAST to gpt-6-luna.
14. Set OPENAI_MODEL_QUALITY to gpt-6.1-terra.
15. Set CLERK_WEBHOOK_SECRET.
16. Set RESEND_API_KEY.
17. Set RESEND_AUDIENCE_ID.
18. Confirm CLERK_JWT_ISSUER_DOMAIN and RUNWAYML_API_SECRET are still set.

## D. Vercel

19. App project: confirm CONVEX_DEPLOY_KEY is the production key, limited to the Production environment.
20. App project: confirm NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY and CLERK_SECRET_KEY (production instance), NEXT_PUBLIC_CLERK_SIGN_IN_URL (/sign-in), RUNWAYML_API_SECRET and ASSEMBLYAI_API_KEY. Nothing new is needed.
21. App project: add the domain app.prestageprep.ai. Keep prestageprep.ai on it for now.
22. Site project: NEXT_PUBLIC_APP_URL, NEXT_PUBLIC_CTA_MODE and NEXT_PUBLIC_WAITLIST_URL can stay unset. If set: https://app.prestageprep.ai, waitlist, and https://app.prestageprep.ai/waitlist.

## E. Release

23. Test the new models on development first: autofill, pre-read, audit, a live session and its debrief.
24. Merge to main at a quiet time. The app's production build runs npx convex deploy itself (apps/app/vercel.json), so don't run it separately.
25. Check the app deployment succeeded, and that Convex production lists the uploads and emailRemovals tables.
26. Tell testers to refresh. A setup page open during the release has its uploads refused until then.
27. Check https://app.prestageprep.ai/sign-in, /sign-up and /waitlist load.

## F. Clerk, production instance, once the app is live there

28. Paths (?): sign-in https://app.prestageprep.ai/sign-in, sign-up https://app.prestageprep.ai/sign-up, waitlist https://app.prestageprep.ai/waitlist. Without the sign-up one, approved people land on Clerk's hosted page (confirmed on development).
29. Access mode: switch to Waitlist.

## G. Test, then open the site

30. Confirm privacy@, legal@, hello@ and security@prestageprep.ai all receive mail.
31. Join the waitlist with your own address. Check it appears in Clerk and in the Resend segment.
32. Clerk, Webhooks: resend that event. It should succeed and leave the contact unchanged.
33. Approve yourself, open the email, and check you land on /sign-up and then /welcome. Then sign out, and sign in with Google using the same address: it should open the same account. Use an address that has a Google account.
34. Upload a file and run a practice through to the debrief.
35. Delete that account in Settings. Check its contact is gone from Resend and the Convex emailRemovals table is empty. Your sign-in account at Clerk is deleted too, once the rest of your data is gone: check the user is gone from Clerk's Users list and that `deletion:status` shows the job done.
36. Vercel: move prestageprep.ai (and www) from the app project to the site project. Tell testers the app is now at app.prestageprep.ai; old links and bookmarks will not work.

## Keeping the privacy policy true (by hand, monthly)

37. Clerk: delete declined waitlist entries within 90 days, and delete the same people from Resend.
38. Resend and Clerk: when someone emails privacy@prestageprep.ai to be removed, delete them from both. Deleting an app account removes them from Resend by itself.
39. Convex, emailRemovals table: a row older than an hour means Resend is refusing a removal; the logs give the status.

## After launch

40. Google button on Clerk's forms: its outline is very faint, because Clerk overrides the border set in apps/app/src/components/auth/siteClerkAppearance.ts (socialButtonsBlockButton). Fix it the way the email field was, with a "&&&" rule. Invited people may never see this button, so check where it appears first.
