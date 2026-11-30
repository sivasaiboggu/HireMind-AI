import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const [tab] = await fetch('http://127.0.0.1:9227/json/list').then(response => response.json());
const socket = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise(resolve => socket.addEventListener('open', resolve, { once: true }));
let sequence = 0;
const pending = new Map();
socket.addEventListener('message', ({data}) => {
  const {id, result, error} = JSON.parse(data);
  if (!pending.has(id)) return;
  const {resolve, reject} = pending.get(id);
  pending.delete(id);
  if (error) reject(new Error(error.message));
  else resolve(result);
});
function send(method, params = {}) {
  const id = ++sequence;
  return new Promise((resolve, reject) => {
    pending.set(id, {resolve, reject});
    socket.send(JSON.stringify({id, method, params}));
  });
}
async function page(expression) {
  const {result, exceptionDetails} = await send('Runtime.evaluate', {expression, awaitPromise: true, returnByValue: true});
  if (exceptionDetails) throw new Error(exceptionDetails.exception?.description || exceptionDetails.text);
  return result.value;
}
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
async function wait(expression) {
  for (let attempt = 0; attempt < 150; attempt++) {
    if (await page(expression).catch(() => false)) return;
    await pause(100);
  }
  throw new Error('Timed out: ' + expression + '\n' + await page('document.body.innerText'));
}
async function open(port, route, heading) {
  await send('Page.navigate', {url: `http://127.0.0.1:${port}/?shot=${Date.now()}-${sequence}#/${route}`});
  await wait(`document.querySelector('h1')?.textContent === ${JSON.stringify(heading)}`);
}
const output = resolve(process.env.HIREMIND_SCREENSHOTS || 'docs/logic-review');
await mkdir(output, {recursive: true});
async function screenshot(version, screen, width, selector) {
  const scroll = selector
    ? 'document.querySelector(' + JSON.stringify(selector) + ').scrollIntoView({block: "center"}); '
    : 'window.scrollTo(0, 0); ';
  await page('document.activeElement?.blur(); ' + scroll + 'document.fonts.ready.then(() => true)');
  await pause(280);
  const {data} = await send('Page.captureScreenshot', {format: 'webp', quality: 79});
  await writeFile(`${output}/${version}-${screen}-${width}.webp`, Buffer.from(data, 'base64'));
}
const sample = 'Example resume for browser testing\n example@example.com\n Experience\n Built a React dashboard with TypeScript and SQL. Reduced report refresh time by 28 percent and helped six developers ship improvements.\n Education\n Bachelor of Science in Computer Science.\n Skills\n React, JavaScript, TypeScript, SQL, HTML, CSS and Git.';
const job = 'React, TypeScript, SQL, HTML, CSS, Git, JavaScript and GraphQL.';
function input(selector, value) {
  return page(`(() => {
    const element = document.querySelector(${JSON.stringify(selector)});
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), 'value').set.call(element, ${JSON.stringify(value)});
    element.dispatchEvent(new Event('input', { bubbles: true }));
  })()`);
}
async function click(label) {
  await page("[...document.querySelectorAll('button')].find(button => button.textContent.trim() === " + JSON.stringify(label) + ")?.click()");
}
await send('Page.enable');
await send('Emulation.setEmulatedMedia', {features:[{name:'prefers-reduced-motion',value:'reduce'}]});
for (const [version, port] of [['before', 4183], ['after', 4185]]) {
  for (const [width,height] of [[1440,900],[768,900],[390,844]]) {
    await send('Emulation.setDeviceMetricsOverride', {width,height,deviceScaleFactor:1,mobile:false});
    await send('Page.navigate', {url:'about:blank'});
    await send('Storage.clearDataForOrigin', {origin:'http://127.0.0.1:' + port,storageTypes:'local_storage'});
    await open(port, 'resume', 'Resume review');
    await input('input[placeholder="Frontend engineer"]', 'Frontend engineer');
    await input('textarea', sample);
    await page("document.querySelector('details').open = true");
    await input('textarea[placeholder*="job description"]', job);
    await page("document.querySelector('button[type=submit]').click()");
    await wait("document.querySelector('h1')?.textContent === 'Resume results' && document.body.innerText.includes('Local ATS audit')");
    await click('Find matching roles');
    await wait("document.body.innerText.includes('Retry role search')");
    if (version === 'after') {
      await click('Retry role search');
      await wait("document.body.innerText.includes('Retry role search') && document.body.innerText.includes('Embeddings are unavailable')");
    }
    await page("document.querySelectorAll('.workspace-toast button').forEach(button => button.click())");
    await page("[...document.querySelectorAll('button')].find(button => button.textContent.trim() === 'Retry role search').setAttribute('data-shot-anchor', 'roles')");
    assert(await page('document.documentElement.scrollWidth === document.documentElement.clientWidth'));
    await screenshot(version, 'resume-roles', width, '[data-shot-anchor="roles"]');
    await page("[...document.querySelectorAll('div')].find(element => element.children.length === 0 && element.textContent.trim().startsWith('What to fix next:')).setAttribute('data-shot-anchor', 'next-fix')");
    const nextFix = await page("document.querySelector('[data-shot-anchor=next-fix]').textContent.trim()");
    assert.match(nextFix, version === 'before' ? /missing keywords: graphql/ : /Quantify more achievements/);
    console.log('Next ATS fix', version, width, nextFix);
    await screenshot(version, 'ats-next-fix', width, '[data-shot-anchor="next-fix"]');
    {
      await click('Review another resume');
      await wait("document.querySelector('h1')?.textContent === 'Resume review'");
      await input('input[placeholder="Frontend engineer"]', 'Frontend engineer');
      await input('textarea', sample + '\nProjects\nWrote automated tests.');
      await page("document.querySelector('button[type=submit]').click()");
      await wait("document.querySelector('h1')?.textContent === 'Resume results'");
      await click('Find matching roles');
      await wait("document.body.innerText.includes('Retry role search')");
      if (version === 'after') assert(await page("document.body.innerText.includes('Embeddings are unavailable')"));
    }
    await open(port, 'dashboard', 'Career overview');
    await wait("document.querySelector('.readiness-number')?.textContent.includes('%')");
    assert(await page('document.documentElement.scrollWidth === document.documentElement.clientWidth'));
    await screenshot(version, 'readiness', width, '.readiness-sheet');
    await open(port, 'roadmap', 'Study plan');
    await input('input[placeholder="Frontend engineer"]', 'Frontend engineer');
    await click('Make study plan');
    await wait("document.body.innerText.includes('The AI request could not be completed')");
    assert(await page('document.documentElement.scrollWidth === document.documentElement.clientWidth'));
    await screenshot(version, 'study-plan', width);
    await open(port, 'quiz', 'Practice lab');
    await click('Start practice');
    await wait("document.body.innerText.includes('Question 1 of') && document.body.innerText.includes('Time left:')");
    await page("document.querySelectorAll('.workspace-toast button').forEach(button => button.click())");
    assert(await page('document.documentElement.scrollWidth === document.documentElement.clientWidth'));
    await screenshot(version, 'coding-practice', width);
    console.log(version, width + 'px: resume role error, dashboard readiness, study plan, coding timer');
  }
}
socket.close();
