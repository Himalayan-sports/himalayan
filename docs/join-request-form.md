# Join request form

The form is for adults, but the site does not explain this; the age field handles it. The site says "Join Us" / "join request" (not any other term).

## Fields
- name
- age
- email
- phone
- sport
- team preference: red, blue, or no preference
- years played
- level

## Required checkbox
- Privacy consent, with a link to `/privacy`

There is no separate "18 years or older" checkbox; the age field covers it.

## Spam protection
A hidden honeypot field. If it is filled, the request is dropped silently.

## Age rule
If the age is under 18, a short inline message appears next to the age field: "Under 18? Please contact the club officials." Nothing is sent. The server repeats the check and rejects the request.

## Messages
- Success: a short confirmation that the request was received and will be reviewed. (Exact wording to be written in Phase 3.)
- Error: a short message that something went wrong and the visitor can try again later or contact the club.

## Who sees requests
Only the coach of the requested sport and admins. Status flow: `pending_review` -> `approved` | `rejected`. On approval a Users row is created with status `invited`. See `google-sheets-plan.md`.
