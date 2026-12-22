# Assessment server

Keeps the answers, makes the private links and sends the emails. It is one process with one database file.

## Try it on a laptop

```
cd server
npm install
npm run dev
```

Emails are printed in the terminal and saved in `outbox/` instead of being sent. Start a check with:

```
curl -s localhost:8080/api/start -H 'Content-Type: application/json' \
  -d '{"name":"Dana","email":"dana@acme.com","website":"acme.com","title":"Founder"}'
```

Open the `next` address it answers with. Run the tests with `npm test`.

## Settings for the real one

| Setting | What it is |
| --- | --- |
| `BASE_URL` | The public address, such as `https://check.example.com` |
| `SECRET` | At least 32 random characters: `openssl rand -base64 32`. Changing it breaks every link already sent. |
| `WEBSITE` | Where the pop-up form lives, such as `https://example.com`. Separate several with commas. |
| `SMTP_URL` | Email sending, from any provider: `smtps://user:password@host:465` |
| `MAIL_FROM` | Sender, such as `Nukaly <hello@example.com>` |
| `REVIEW_EMAIL` | Who checks each diagnosis before it goes out. Founders' replies go here too. |
| `BOOKING_URL` | Optional calendar link behind the "Book a call" button. Without it, the button asks founders to reply to their email |
| `TRUST_PROXY` | `1` when a web server such as Caddy sits in front |
| `DATABASE` | Where the database file lives. The Docker image uses `/data/nukaly.db`. |

Run it behind something that adds HTTPS, and keep `/data` on a disk that survives restarts. Turn off address logging in that web server, or it will record who opened the team link. Run one copy only.

## The website form

Send `name`, `email`, `website` and `title` as JSON to `BASE_URL/api/start`. It answers `{"next": "https://..."}`: open that page. It's the founder's private page, with the team link on it. Errors answer `{"error": "..."}`, ready to show.

## What is kept, and for how long

- Separate answers: erased when the round closes. No name, address or time is stored with them.
- The diagnosis and the founder's details: 90 days after closing.
- Rounds that never close: 60 days. A round with five or more answers closes itself after a quiet week.
- The rule sheet: a year after its last edit, so a shared link keeps working.
- Backups of `/data` keep erased answers alive. Staff are told backup copies are gone within a week, so never keep one longer.

A diagnosis goes out by itself 22 hours after closing, unless it is sent or held from the review email.

## Putting it online

`deploy/` runs the website at getnukaly.com and the assessment at check.getnukaly.com on one server with Docker.

1. Point `getnukaly.com`, `www` and `check` at the server's IP address.
2. Copy the assessment folder to the server. Put the built website in `server/deploy/site/`.
3. In `server/deploy/`, copy `env.example` to `.env`, fill it in, then run `chmod 600 .env`.
4. Run `docker compose up -d --build` and open `https://check.getnukaly.com/health`. It should say ok.
5. Set the domain records as listed in `deploy/DOMAIN.md`.
6. Play one full round with your own addresses before linking the website.
