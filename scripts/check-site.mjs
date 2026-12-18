import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { inspect } from './local-browser.mjs';

const sitemap = await readFile('dist/sitemap-0.xml','utf8');
const paths = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([,u])=>new URL(u).pathname);
assert(paths.includes('/'));
assert.match(await readFile('dist/404.html', 'utf8'), /name="robots" content="noindex"/);
const widths = [1440,1024,768,390,360,320];

await inspect(async (browser,base) => {
  const page = await browser.newPage({ reducedMotion:'reduce' });
  const errors = new Set();
  const links = new Set();
  const descriptions = new Set();
  const targets = new Set();
  const ids = new Set();
  const requests = [];
  page.on('pageerror', e => errors.add(e.message));
  page.on('response', r => {if (r.status()>=400) errors.add(r.status()+' '+r.url())});
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== base || route.request().method() !== 'GET') {
      errors.add('Unexpected request to '+url.origin);
      return route.abort();
    }
    requests.push(url.pathname);
    return route.continue();
  });

  for (const path of paths) {
    requests.length = 0;
    await page.goto(base+path);
    await page.evaluate(()=>document.fonts.ready);
    assert.equal(await page.locator('h1').count(),1,path);
    if (path!=='/' && requests.some(p=>p.includes('/hero-'))) errors.add('Portrait loaded on '+path);
    const description = await page.locator('meta[name=description]').getAttribute('content');
    if (!description || descriptions.has(description)) errors.add('Missing or repeated description on '+path);
    descriptions.add(description);
    const canonical = await page.locator('link[rel=canonical]').getAttribute('href');
    assert.equal(canonical,'https://francesc-catala.com'+path);
    const graph = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
    assert(graph['@graph'].some(n=>n['@type']==='Person'));
    const og = await page.locator('meta[property="og:image"]').getAttribute('content');
    links.add(new URL(og).pathname);
    for (const id of await page.locator('[id]').evaluateAll(nodes=>nodes.map(n=>n.id))) ids.add(path+'#'+id);
    for (const href of await page.locator('a[href]').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')))) {
      const url = new URL(href,base+path);
      if (url.origin!==base) continue;
      if (!url.pathname.endsWith('/') && !url.pathname.endsWith('.pdf')) errors.add('Non-canonical link '+href);
      if (url.pathname.startsWith('/cv/')) errors.add('Retired CV link');
      links.add(url.pathname);
      if (url.hash) targets.add(url.pathname+url.hash);
    }
    // Exercise the long titles, tables, article references and mobile navigation.
    await page.addScriptTag({path:'node_modules/axe-core/axe.min.js'});
    for (const width of widths) {
      await page.setViewportSize({width,height:840});
      const overflow = await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
      if (overflow>1) errors.add(`${path} overflows by ${overflow}px at ${width}px`);
      if (width===1440 || width===390) {
        const issues = await page.evaluate(async ()=>(await window.axe.run(document,{
          runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']},
        })).violations.map(v=>[v.id,v.nodes[0].target.join(' '),v.nodes[0].failureSummary]));
        for (const issue of issues) errors.add(`${path} ${width}px ${issue.join(' ')}`);
      }
    }
  }
  for(const path of paths) if(!links.has(path)) errors.add('Orphan page '+path);
  for(const link of links) {
    const res = await fetch(base+link,{redirect:'manual'});
    if (res.status!==200) errors.add(link+' HTTP '+res.status);
    await res.body?.cancel();
  }
  for(const target of targets) if(!ids.has(target)) errors.add('Missing target '+target);
  console.log(`${paths.length} pages, ${links.size} internal destinations, ${widths.length} widths and two axe runs per page`);
  if(errors.size) console.error([...errors].join('\n'));

  await page.goto(base+'/');
  // The hero fills the first viewport and can grow on short screens.
  await page.evaluate(()=>document.fonts.ready);
  for (const [width,height] of [[1893,831],[1366,768],[768,1024],[390,844],[360,800],[844,390],[320,568]]) {
    await page.setViewportSize({width,height});
    const {projects,contentEnd} = await page.evaluate(() => ({
      projects:document.querySelector('#projects').getBoundingClientRect().top + scrollY,
      contentEnd:document.querySelector('.intro-grid').getBoundingClientRect().bottom + scrollY,
    }));
    assert(projects >= height && projects >= contentEnd, `Hero overflow at ${width}×${height}`);
    if (height >= 768) assert.equal(projects,height,`Unexpected gap at ${width}×${height}`);
  }
  await page.setViewportSize({width:320,height:840});
  await page.locator('#menu-button').press('Enter');
  assert.equal(await page.locator('#menu-button').getAttribute('aria-expanded'),'true');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Escape');
  assert(await page.locator('#navigation').isHidden());
  assert(await page.locator('#menu-button:focus').count());
  const papers = page.locator('#publications-carousel a');
  const linksInCarousel = await papers.evaluateAll(cards => cards.map(a=>a.href).sort());
  assert.equal(await page.locator('#autoplay').innerText(),'Play slideshow');
  await page.locator('#pub-scroll-left').click();
  await page.waitForFunction(count => document.querySelector('#pub-position').textContent === String(count), linksInCarousel.length);
  await page.locator('#pub-scroll-right').click();
  await page.waitForFunction(()=>document.querySelector('#pub-position').textContent==='1');
  await page.getByRole('link',{name:'Example for dar',exact:true}).click();
  await page.waitForSelector('#dar-example[open]');
  for (const id of ['dar','biocroxytest','methylvcf']) {
    await page.goto(base+'/projects/#'+id+'-example');
    await page.waitForSelector('#'+id+'-example[open]');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
  }
  await page.goto(base+'/publications/');
  assert.deepEqual(linksInCarousel,await page.locator('[data-kind] h3 a').evaluateAll(cards=>cards.map(a=>a.href).sort()));
  const total = await page.locator('[data-kind]').count();
  await page.selectOption('[name=type]', 'preprint');
  assert(await page.locator('[data-kind]:visible').count()>0);
  assert.equal(await page.locator('[data-kind]:visible:not([data-kind=preprint])').count(),0);
  await page.selectOption('[name=topic]', 'HIV');
  await page.selectOption('[name=year]', '2026');
  assert(await page.locator('#Main_2026').isVisible());
  // Stub the clipboard, never overwrite the person’s clipboard.
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText: async value=>{window.textCopied=value}}}));
  await page.locator('#Main_2026 button').click();
  assert.match(await page.evaluate(()=>window.textCopied),/10\.21203\/rs\.3\.rs-11706184\/v1/);
  await page.locator('[type=reset]').click();
  await page.waitForFunction(n=>document.querySelectorAll('article:not([hidden])').length===n,total);

  await page.goto(base+'/contact/');
  const form = page.locator('form');
  assert.equal(await form.getAttribute('method'),'post');
  for(const [field,value] of Object.entries({name:'Test',email:'test@example.invalid',subject:'Test',message:'Local check'})) {
    await form.locator('[name='+field+']').fill(value);
  }
  await form.locator('[type=checkbox][required]').check();
  await form.locator('button').click();
  assert.match(await form.locator('[role=status]').innerText(),/No message was sent/);
  assert.equal(page.url(),base+'/contact/');
  const noJS = await browser.newPage({javaScriptEnabled:false, viewport:{width:360,height:800}});
  await noJS.goto(base+'/');
  assert.equal(await noJS.locator('h1').evaluate(e=>getComputedStyle(e).opacity),'1');
  assert(await noJS.locator('#navigation').isVisible());
  await noJS.goto(base+'/contact/');
  assert(await noJS.locator('form').isHidden());
  assert(await noJS.locator('main a[href^="mailto:"]').first().isVisible());
  assert.equal(errors.size,0,'Review site errors above');
  console.log('Navigation, carousel, filters, copy, contact preview and no-JS checks passed.');
});
