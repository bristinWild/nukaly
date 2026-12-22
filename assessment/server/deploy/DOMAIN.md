# Domain settings for getnukaly.com

Zoho Mail is the inbox. Brevo sends the assessment emails. Both work on the same domain because each signs with its own key, and only Zoho receives.

Copy every value marked "from Zoho" or "from Brevo" from that account. They differ by account and region.

| Type | Name | Value | For |
| --- | --- | --- | --- |
| A | `@`, `www`, `check` | the server's IP address | website and assessment |
| TXT | `@` | verification code from Zoho | proves you own the domain |
| MX (three) | `@` | mail servers from Zoho, such as `mx.zoho.com` | receiving mail |
| TXT | `@` | SPF line from Zoho, such as `v=spf1 include:zohomail.com -all` | sending from Zoho |
| TXT | name from Zoho, such as `zoho._domainkey` | key from Zoho | signs mail from Zoho |
| TXT | `@` | Brevo code from Brevo | proves you own the domain |
| CNAME (two) | DKIM names from Brevo | values from Brevo | signs the assessment emails |
| TXT | `_dmarc` | `v=DMARC1; p=none; rua=mailto:rua@dmarc.brevo.com` | tells inboxes how to treat fakes |

Rules that keep them working together:

- One SPF line only, the one from Zoho. Brevo doesn't need SPF or MX records.
- One DMARC line only.
- Don't switch on Cloudflare Email Routing. It would take over the MX records from Zoho.
- In Cloudflare, set the two Brevo CNAMEs to "DNS only" (grey cloud). Do the same for the three A records, so visitors reach the server directly.
- In Brevo, choose the manual setup, so it doesn't replace records.

Addresses: `bristin@` is the inbox. `hello@` is the sender of the assessment emails; make it a second Zoho user, so mail sent straight to it isn't lost. Founders' replies go to `REVIEW_EMAIL`.

Test before going live: send from Zoho to a Gmail address and back, then play one assessment round. In Gmail, "Show original" should say PASS for DKIM and DMARC on both kinds of email. After a few weeks without trouble, change `p=none` to `p=quarantine`.
