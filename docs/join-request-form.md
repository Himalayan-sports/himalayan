# Join request form

For adults only. The site says "Join Us" / "join request" (not any other term).

## Fields
- name
- age
- email
- phone
- sport
- team preference: red, blue, or no preference
- years played
- level

## Required checkboxes
- "I am 18 years or older"
- Privacy consent, with a link to `/privacy`

## Spam protection
A hidden honeypot field. If it is filled, the request is dropped silently.

## Age rule
If the age is under 18, the form shows: "This form is for players aged 18 and over. For junior players, please contact the club." Nothing is sent. The server repeats the check and rejects the request.

## Messages
- Success: a short confirmation that the request was received and will be reviewed. (Exact wording to be written in Phase 3.)
- Error: a short message that something went wrong and the visitor can try again later or contact the club.

## Who sees requests
Only the coach of the requested sport and admins. Status flow: `pending_review` -> `approved` | `rejected`. On approval a Users row is created with status `invited`. See `google-sheets-plan.md`.
