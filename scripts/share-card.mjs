import { inspect } from './local-browser.mjs';

// Render the actual hero with the same locally hosted fonts and portrait.
await inspect(async (browser,base) => {
  const page = await browser.newPage({viewport:{width:1200,height:630},reducedMotion:'reduce'});
  await page.goto(base);
  await page.addStyleTag({content:`
    .masthead, body>footer, .skip, main>section:not(.introduction),
    .profile .lead, .profile .social, .profile .actions, .profile .topics, main .down {display:none!important}
    main .introduction {height:630px;width:1200px;padding:0 40px}
    main .intro-grid {grid-template-columns:37% 61%;gap:2%;margin:auto}
    main .profile h1 {font-size:60px;margin-block:24px 12px}
    main .profile .eyebrow {font-size:15px}
    main .profile .discipline {font-size:36px}
    main .profile::after {content:"francesc-catala.com";display:block;color:var(--olive);margin-top:42px;font-size:23px}
  `});
  await page.evaluate(async () => {
    await document.fonts.ready;
    await document.querySelector('.portrait img').decode();
  });
  await page.screenshot({path:'public/og-image.png'});
});
