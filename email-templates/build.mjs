// Builds the FutureTech Africa emails into dist/.
//   node build.mjs
// Reads config.json (falls back to config.example.json), puts the signature into the
// email, fills in the sender details and writes HTML and plain-text versions.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const read = (path) => readFileSync(join(root, path), 'utf8');

const configFile = existsSync(join(root, 'config.json')) ? 'config.json' : 'config.example.json';
const config = JSON.parse(read(configFile));

const escapeHtml = (value) => String(value)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// A value still in [brackets] is a placeholder: show it as text, not as a broken link.
const isPlaceholder = (value) => /^\[.*\]$/.test(String(value).trim());

const link = (href, label, color) => (isPlaceholder(label)
  ? escapeHtml(label)
  : `<a href="${escapeHtml(href)}" style="color:${color};text-decoration:none;">${escapeHtml(label)}</a>`);

// Same WhatsApp links as the website's contact page.
const whatsappHref = (number) => `https://wa.me/${String(number).replace(/\D/g, '')}`;
const phones = config.phones || [];
const address = String(config.address || '').trim();

const phoneLines = (color) => phones
  .map(({ label, number }) => `${escapeHtml(label)}: ${link(whatsappHref(number), number, color)}`)
  .join('<br>\n        ');

const htmlValues = {
  ...Object.fromEntries(Object.entries(config)
    .filter(([, value]) => typeof value !== 'object')
    .map(([key, value]) => [key, escapeHtml(value)])),
  emailLink: link(`mailto:${config.email}`, config.email, '#77CEFB'),
  phoneLines: phoneLines('#77CEFB'),
  addressLine: address
    ? `\n      <p style="margin:6px 0 0 0;font-size:12px;line-height:18px;color:#C2C5D6;">${escapeHtml(address)}</p>`
    : '',
  footerEmailLink: link(`mailto:${config.email}`, config.email, '#FFFFFF'),
  footerPhoneLines: phoneLines('#FFFFFF'),
  footerAddressLine: address ? `<br>\n                    ${escapeHtml(address)}` : '',
};

const textValues = {
  ...config,
  phoneText: phones.map(({ label, number }) => `${label}: ${number}`).join('\n'),
  addressText: address ? `\n${address}` : '',
};

const fill = (template, values) => template.replace(/\{\{(\w+)\}\}/g, (match, key) => {
  if (!(key in values)) throw new Error(`No value for {{${key}}} in ${configFile}`);
  return values[key];
});

// Drop the explanatory comment at the top of the signature source.
const signatureHtml = fill(read('src/signature.html').replace(/^<!--[\s\S]*?-->\s*/, ''), htmlValues).trim();
const signatureText = fill(read('src/signature.txt'), textValues).trim();

const emailHtml = fill(read('src/project-update.html'), htmlValues).replace('<!-- @signature -->', signatureHtml);
const emailText = fill(read('src/project-update.txt'), textValues).replace('@signature', signatureText);

// The signature on its own, as a page you can open, select and paste into a mail client's signature settings.
const signaturePage = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>FutureTech Africa email signature</title>
</head>
<body style="margin:0;padding:32px;background-color:#FFFFFF;">
<!-- Signature start -->
${signatureHtml}
<!-- Signature end -->
</body>
</html>
`;

mkdirSync(join(root, 'dist'), { recursive: true });
const outputs = {
  'project-update.html': emailHtml,
  'project-update.txt': emailText,
  'signature.html': signaturePage,
  'signature.txt': `${signatureText}\n`,
};
for (const [name, content] of Object.entries(outputs)) {
  writeFileSync(join(root, 'dist', name), content);
}

const left = [...new Set(Object.values(outputs).join('\n').match(/\{\{\w+\}\}/g) || [])];
if (left.length) throw new Error(`Unfilled tokens: ${left.join(', ')}`);

console.log(`Built ${Object.keys(outputs).length} files into dist/ using ${configFile}.`);
