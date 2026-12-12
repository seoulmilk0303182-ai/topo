const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ ...devices['iPhone 13'] }); const p = await ctx.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  const args=process.argv.slice(2);
  for (let i=0;i<args.length;i+=2) { await p.goto('http://localhost:4173/'+args[i]); await p.waitForTimeout(2500); await p.screenshot({path:args[i+1], fullPage:true}); }
  console.log(errs.join('\n')||'no errors'); await b.close();
})();
