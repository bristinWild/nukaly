# Domain settings for getnukaly.com

The domain and the mailboxes are at GoDaddy. The website and the assessment run on one server. Only three records need to change.

## Point the domain at the server

In GoDaddy, open the domain's DNS page.

| Type | Name | Value | For |
| --- | --- | --- | --- |
| A | `@` | the server's IP address | website |
| CNAME | `www` | `getnukaly.com` (already there) | website |
| A | `check` | the server's IP address | assessment |

- Remove the old A records on `@`, and any forwarding or GoDaddy website on the domain. Otherwise some visitors still land there.
- **Leave every mail record alone:** the MX records, the TXT line that starts with `v=spf1`, `_dmarc`, and any DKIM record. Changing them can stop email.

## Sending the assessment emails

Try the mailbox first, because it needs no new account.

**1. From the `hello@` mailbox.** Copy the outgoing (SMTP) server and port from the mailbox's own settings, then fill in `SMTP_URL`. Write special characters in the password in coded form, such as `%40` for `@`. If the plan doesn't allow other programs to send, use the second way.

**2. From Brevo, or another sending service.** Add only the records it uses to sign mail (DKIM) and to prove the domain is yours. Choose the manual setup, so it doesn't replace records. The domain's DMARC rule is `p=quarantine`, so mail that isn't signed for getnukaly.com goes to spam. Don't add a second SPF or DMARC line.

`hello@` is the sender. Founders' replies go to `REVIEW_EMAIL`.

## Test before going live

1. Open `https://getnukaly.com`, `https://www.getnukaly.com` and `https://check.getnukaly.com/health`.
2. Send an email from each mailbox to a Gmail address and back, to check that nothing broke.
3. Play one assessment round. In Gmail, "Show original" should say PASS for DKIM and DMARC.
