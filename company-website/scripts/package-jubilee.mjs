// Builds the site and packs it for Jubilee (Apache / cPanel) hosting.
// Run with: npm run package:jubilee   ->   jubilee-upload.zip, ready for cPanel's File Manager.
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, rmSync } from 'node:fs';
import process from 'node:process';

const run = (command, args) => execFileSync(command, args, { stdio: 'inherit' });

if (!existsSync('.env.production.local') && !existsSync('.env.production') && !existsSync('.env')) {
  console.warn('\nWarning: no .env file found, so the contact form will not be able to send email.\n');
}

run(process.execPath, ['node_modules/vite/bin/vite.js', 'build']);
run(process.execPath, ['scripts/seo.mjs']);
copyFileSync('jubilee/.htaccess', 'dist/.htaccess');

rmSync('jubilee-upload.zip', { force: true });
// Windows and macOS ship a "tar" that writes real zip files. Use that one by full path on Windows,
// because other programs (Git Bash, for example) put a different tar earlier on the PATH.
const tar = process.platform === 'win32' ? `${process.env.SystemRoot}\\System32\\tar.exe` : 'tar';
run(tar, ['-a', '-c', '-f', 'jubilee-upload.zip', '-C', 'dist', '.']);
console.log('\nReady: jubilee-upload.zip (upload it to public_html and extract it there).');
