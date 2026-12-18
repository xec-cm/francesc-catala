import { chromium } from 'playwright';
import { preview } from 'astro';
import { existsSync } from 'node:fs';

export async function inspect(run) {
  const server = await preview({ logLevel:'silent', server:{host:'127.0.0.1', port:4537} });
  const base = 'http://127.0.0.1:' + server.port;
  let browser;
  try {
    browser = await chromium.launch(existsSync(chromium.executablePath()) ? {} : {channel:'chrome'});
    await run(browser,base);
  } finally {
    await browser?.close();
    await server.stop();
  }
}
