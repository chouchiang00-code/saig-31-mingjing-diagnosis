'use strict';
// Keep the standalone file in sync with the web app, including script order.
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, 'web', file), 'utf8').replace(/\r\n/g, '\n');
const icon = 'data:image/svg+xml;base64,' + Buffer.from(read('brand.svg')).toString('base64');
const policy = "default-src 'none'; connect-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; font-src data:; object-src 'none'; base-uri 'none'; form-action 'none'";
const scripts = [];
const page = read('index.html')
  .replace('<meta name="referrer"', '<meta http-equiv="Content-Security-Policy" content="' + policy + '">\n  <meta name="referrer"')
  .replace(/<link rel="stylesheet" href="([\w.-]+)">/g, (_, css) => '<style>\n' + read(css) + '\n</style>')
  .replace(/^  <script defer src="([\w.-]+)"><\/script>\n/gm, (_, js) => {
    scripts.push('<script>\n' + read(js).replace(/<\/script/gi, '<\\/script') + '\n</script>\n');
    return '';
  })
  .replace('</body>', () => scripts.join('') + '</body>')
  .replaceAll('brand.svg', icon)
  .replace("const service=location.protocol.startsWith('http');", "const service=false;");
if (!scripts.length || /<script defer|<link rel="stylesheet"/.test(page)) throw new Error('Check standalone assets');
fs.writeFileSync(path.join(__dirname, '..', '01_双击打开企业AI诊断.html'), page.replace(/\n/g, '\r\n'));
