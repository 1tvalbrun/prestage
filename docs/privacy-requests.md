# Privacy requests runbook

How to handle a privacy or data request sent to **privacy@prestageprep.ai**: access ("send
me my data"), deletion ("delete my account"), correction, or questions about consent.

Status: the mailbox and the operator commands are on the Go-live checklist
(`docs/data-asset-plan.md` §9). Commands marked *(after step X)* do not exist until that step
lands. Response deadlines are **[COUNSEL: e.g. 30 or 45 days]**. Until counsel sets them,
aim to finish within 7 days.

Run every `npx convex` command below from `apps/app`, where the Convex project lives.

## 1. Log the request

Record it as soon as it arrives:

```
npx convex run --prod privacyRequests:open '{"kind":"access","channel":"email","clerkId":"<id once known>"}'
```

*(After step 0.13.)* The log stores a salted hash of the Clerk id, never the id itself, and
no content.

Until 0.13 ships, keep the log in an access-restricted document **outside the repo**. Record
the kind, the date received, the date verified, and the date completed. Never record what
the person's data contains.

## 2. Verify account ownership

Never act on a request you cannot tie to the account.

1. Find the Clerk user whose **primary email** matches the sender:
   `clerk users list --email-address <sender>` (or the Clerk dashboard). No match means no
   action; reply that no account uses that address.
2. Reply **to that account email** (not a different address the person offers) asking them
   to confirm the request.
   - Best: ask them to sign in and do it themselves (step 3a). Signing in is the strongest
     proof of ownership.
3. Requests from someone acting for the user (a lawyer, an employer) need written
   authorization. **[COUNSEL: authorized-agent rules.]**
4. Record the verified date in the log.

## 3. Fulfil the request through the app's own paths

### 3a. Self-service (preferred)

- **Access:** Settings, then "Download my data" *(after step 0.13)*. It builds a JSON file of
  everything tied to the account and gives a download link valid for 7 days.
- **Deletion:** Settings, then "Delete my account and data" (`apps/app/src/app/(app)/settings/page.tsx`).
- **Consent change:** Settings, then "Your data" *(after step 0.3b and the go-live flag)*.

### 3b. Operator-run (the person can't sign in)

Use the same code paths, run from the CLI against **prod**.

Every operator command takes two more fields, and refuses to run without them:
- `operator`: who is running it, e.g. your first name. It is self-declared; the real
  control is who holds a Convex deploy key or dashboard seat.
- `reason`: why, as the request's log id or a ticket number, up to 200 characters. It must
  not contain an email address or a Clerk id (`user_...`): the access log outlives the
  account, and either would undo the deletion.

The command and its entry in `accessLog` commit together, so a command that ran is always
logged. The entry holds the action, the person as a salted hash (never the Clerk id), the
reason, and the time. Commands on a person need `CONSENT_PROOF_SALT` set and refuse to
run without it.

- **Access** *(after step 0.13)*:
  `npx convex run --prod exports:requestForUser '{"clerkId":"<id>"}'`
  - This builds the same export the Settings button produces.
  - Send the file only to the verified account email, as an expiring link. Never paste the
    contents into an email.
- **Deletion** *(after step 0.1)*:
  `npx convex run --prod deletion:requestForUser '{"clerkId":"<id>","operator":"<you>","reason":"<request id>"}'`
  - This runs the same batched cascade as the Settings button. Its final step deletes the
    Clerk user too.
  - It also takes the person off the update emails, without you passing the address. Just
    before deleting the Clerk user, the final step reads the account's primary email from
    Clerk and queues its removal from Resend. The Settings button queues it at the request
    instead, and a job never queues it twice. The address is not logged, and it is held only
    in the `emailRemovals` queue until Resend confirms. A row there older than an hour
    means Resend is refusing the removal; the Convex logs give the status.
  - Check completion with
    `npx convex run --prod deletion:status '{"clerkId":"<id>","operator":"<you>","reason":"<request id>"}'`.
    Each check is logged too.
    A finished job no longer stores the Clerk id, only its salted hash, so the status
    lookup hashes the id you give it to find the job.
    The result includes the job id and, when it failed, the error.
    - `running`: still deleting. Usually seconds. If a step throws, the hourly check resumes
      the job automatically, up to 3 times, and logs each resume as `cron:resumeStalled`.
    - `failed`: the automatic resumes ran out. Some Convex data may remain. Read `error`
      (also in the Convex logs as `[deletion.resumeStalled]`), fix the cause, then run
      `npx convex run --prod deletion:resume '{"jobId":"<jobId>","operator":"<you>","reason":"<request id>"}'`. This restarts its
      automatic-resume budget too. You can also run `resume` on a `running` job that looks
      stuck, without waiting for the hourly check.
    - `clerk`: the Convex data is gone, and the Clerk deletion is in flight.
    - `clerk_failed`: the Convex data is gone but the Clerk user is not. Read `error`
      (also in the Convex logs as `[deletion.deleteClerkUser]`). It is either the email
      lookup ("Clerk refused the lookup") or the delete ("Clerk refused the delete"), or
      "Request to Clerk failed" for either. Fix the cause (usually a missing or wrong
      `CLERK_SECRET_KEY`), then run
      `npx convex run --prod deletion:retryClerk '{"clerkId":"<id>","operator":"<you>","reason":"<request id>"}'`.
      A failed lookup stops the step before the delete, so the retry can still find the
      address.
    - `done`: everything is gone, including the Clerk user.
    - Last resort for the Clerk user: `clerk users delete <id>`. Deleting it by hand skips
      the email lookup, so if the job never queued a removal, also delete the person's
      contact in Resend by hand.
  - Do not report completion to the requester until status is `done`.
- **Correction:** the brief (`practices.scope`) is immutable by design, so a correction is a
  new practice. For a profile field, Clerk is the source of the name and email.
- **Vendors:** Prestage cannot delete copies held by OpenAI, Runway, or AssemblyAI from
  inside the app. Follow each vendor's deletion process where one exists (plan §5), and say
  so in the reply.

Do not edit or delete rows by hand in the Convex dashboard. Hand deletion skips the cascade
and leaves orphans, the exact problem step 0.1 fixes.

## 4. Confirm completion

Reply to the verified account email with:
- what was done, and when
- for access: how to get the file, and when the link expires
- for deletion: that the account data and the sign-in account are gone. Mention the coded
  consent record if D8a is adopted (plan §4), and the vendor copies outside our control.
  Send this reply **before** running the deletion if the confirmation must reach them
  through anything tied to the account.

Then record the completed date in the log:

```
npx convex run --prod privacyRequests:complete '{"requestId":"<id>"}'
```

*(After step 0.13.)*

## 5. Escalate

Escalate to counsel before acting when:
- the request comes from a regulator or law enforcement
- the person disputes what they consented to (the consent proof, plan §11)
- verification fails but the person insists
- the request covers someone else's data inside a user's materials, for example an auditee
  named in an audit-lane upload
