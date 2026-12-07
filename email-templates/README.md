# FutureTech Africa email templates

These are a branded "Project Update & Action Required" email and a reusable email signature. Both are written in HTML that works in email apps: the layout uses tables, the styles are inline, and every piece of text is live, so readers can select it and you can edit it. Each one also has a plain-text version.

## Files

| File | What it is |
| --- | --- |
| `src/project-update.html` | Email template: branded header, subject banner, message body, optional action points and branded footer. The signature goes in where the `<!-- @signature -->` marker is. |
| `src/signature.html` | Signature component: logo, name, title, website, email and phone. |
| `src/*.txt` | Plain-text versions of both. |
| `config.example.json` | Sender details. Copy it to `config.json` and fill it in. |
| `build.mjs` | Joins the pieces and writes the finished files to `dist/`. |
| `dist/` | Ready-to-use output: `project-update.html/.txt` and `signature.html/.txt`. |

## Set your details

The company details come from the website and are already filled in: the email `futuretechafrica1.0@gmail.com` and the Uganda and Kenya WhatsApp lines, which link to WhatsApp just as they do on the site's contact page. The site lists no street address, so the address is left empty and its line is hidden. If any of these change on the website, update them in `config.example.json` and run `node build.mjs` again.

The sender's name and job title stay as `[Your Name]` and `[Your Job Title]`, so each person can type their own. The easiest way is to replace them after pasting the signature into Gmail or Outlook. To build a copy with them already filled in, copy `config.example.json` to `config.json`, edit `senderName` and `senderTitle`, and run `node build.mjs`. You need Node 18 or later and nothing else. Git ignores `config.json`, so personal copies stay on that computer.

## Write an email

Open `dist/project-update.html` and replace the per-email fields: `[Recipient Name]`, `[Project Name]` (it appears in the banner, the body and the inbox preview text) and `[Response Date]`. The action-points box is optional: delete everything between the `Action points` and `End action points` comments if you don't need it.

How to send it:

- **Sending system or ESP (Mailchimp, Brevo, SendGrid, EmailJS and similar):** paste the HTML into the HTML editor, and paste `dist/project-update.txt` into the plain-text field so recipients have a plain-text fallback.
- **Gmail or Outlook:** open the HTML file in a browser, select everything (Ctrl+A), copy it and paste it into a new message. The layout and links are kept.

## Use the signature on its own

1. Open `dist/signature.html` in a browser.
2. Select the signature and copy it.
3. Paste it into your mail app's signature settings:
   - **Gmail:** Settings → See all settings → General → Signature.
   - **Outlook:** Settings → Mail → Compose and reply → Email signature.
   - **Apple Mail:** Settings → Signatures.

For plain-text email, use `dist/signature.txt`.

## Notes

- **Logo:** the logo loads from `https://futuretechafrica.vercel.app/apple-touch-icon.png`. Email apps need an absolute address and a PNG, because SVG isn't supported. If the site's address changes, update `logoUrl`.
- **Blocked images:** some apps block images until the reader allows them. The wordmark is live text, so the brand still shows.
- **Fonts:** Fira Sans is used where the reader has it, with Arial as the fallback. Outlook for Windows always uses Arial.
