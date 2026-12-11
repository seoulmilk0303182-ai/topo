const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); const errs=[];
  p.on('pageerror', e => errs.push(e.message));
  const [id, ...pats] = process.argv.slice(2);
  await p.goto('http://localhost:4173/#/crag/' + id); await p.waitForTimeout(1800);
  const t = await p.evaluate(() => document.body.innerText);
  const re = new RegExp(pats.join('|'));
  console.log('==', id, 'errors:', errs.length);
  console.log(t.split('\n').filter(l => re.test(l)).slice(0, 10).map(l => l.slice(0, 160)).join('\n'));
  await b.close();
})();
