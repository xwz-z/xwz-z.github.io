// HTML only. No build-time dependencies or client-side templating.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const pages = {en: 'index.html', zh: 'zh.html'};
const downloads = {en: 'Weize-Xie-EN.pdf', zh: 'Weize-Xie-ZH.pdf'};
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;')
  .replaceAll('>','&gt;').replaceAll('"','&quot;');

function render(locale, options = {}) {
  assert(Object.hasOwn(pages, locale), 'Unsupported locale');
  const {
    template = fs.readFileSync(path.join(__dirname, 'page.html.tmpl'), 'utf8'),
    content = JSON.parse(fs.readFileSync(path.join(__dirname, 'content.json'), 'utf8')),
    files = pages, assetRoot = 'assets', degreeExtra = '',
    pdf = assetRoot + '/downloads/' + downloads[locale], downloadName = ''
  } = options;
  const languages = {en: 'en', zh: 'zh-CN'};
  const languageLinks = Object.keys(languages).map(key => {
    const lang = languages[key];
    const label = key === 'en' ? 'English' : '中文';
    return key === locale
      ? `<span lang="${lang}" aria-current="page">${label}</span>`
      : `<a lang="${lang}" hreflang="${lang}" href="${escape(files[key])}">${label}</a>`;
  }).join('');
  const fields = {
    ...content, lang: languages[locale], pages: files, assetRoot, pdf, languageLinks,
    downloadName: downloadName ? '="' + escape(downloadName) + '"' : '',
    interestLang: locale === 'zh' ? ' lang="zh-CN"' : '',
    degreeExtra: degreeExtra ? degreeExtra + ' ' : ''
  };
  // Double braces escape text. Triple braces are for trusted inline markup.
  const html = template.replace(/({{{?)([\w.]+)(}}}?)/g, (match, rich, key, close) => {
    assert.equal(rich.length, close.length, 'Unbalanced template expression: ' + key);
    let value = fields;
    for (const part of key.split('.')) value = value?.[part];
    if (typeof value === 'object') value = value?.[locale];
    assert(typeof value === 'string' && (value.trim() || ['downloadName','interestLang','degreeExtra'].includes(key)), 'Missing ' + locale + ': ' + key);
    return rich.length === 3 ? value : escape(value);
  });
  assert(!html.includes('{{'), 'Unresolved template expression');
  return html;
}

function publicPages() {
  return Object.entries(pages).map(([locale, file]) => {
    const html = render(locale);
    return [file, html];
  });
}

module.exports = {render, pages, downloads, publicPages};
if (require.main === module) {
  const check = process.argv.includes('--check');
  for (const [file, html] of publicPages()) {
    const target = path.resolve(__dirname, '..', file);
    if (check) assert(fs.readFileSync(target, 'utf8') === html, 'Out of date: ' + file);
    else fs.writeFileSync(target, html);
    console.log(check ? 'Verified' : 'Generated', file);
  }
}
