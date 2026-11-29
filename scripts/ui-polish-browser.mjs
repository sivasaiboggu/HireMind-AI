import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';

const [tab] = await fetch('http://127.0.0.1:9222/json/list').then(response => response.json());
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
  await send('Page.navigate', {url: `http://127.0.0.1:${port}/?shot=${sequence}#/${route}`});
  await wait(`document.querySelector('h1')?.textContent === ${JSON.stringify(heading)}`);
}
const output = resolve(process.env.HIREMIND_SCREENSHOTS || 'docs/ui-polish');
await mkdir(output, {recursive: true});
async function screenshot(version, screen, width) {
  await page('document.activeElement?.blur(); window.scrollTo(0, 0); document.fonts.ready.then(() => true)');
  await pause(280);
  const {data} = await send('Page.captureScreenshot', {format: 'webp', quality: 79});
  await writeFile(`${output}/${version}-${screen}-${width}.webp`, Buffer.from(data, 'base64'));
}
const sample = 'Alex Morgan\n alex@example.com\n Experience\n Built a React dashboard with TypeScript and SQL. Reduced report refresh time by 28 percent and helped six developers ship improvements.\n Education\n Bachelor of Science in Computer Science.\n Skills\n React, JavaScript, TypeScript, SQL, HTML, CSS and Git.';
const job = 'Frontend engineer with React, TypeScript, accessibility, testing, and GraphQL experience.';
function input(selector, value) {
  return page(`(() => {
    const element = document.querySelector(${JSON.stringify(selector)});
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), 'value').set.call(element, ${JSON.stringify(value)});
    element.dispatchEvent(new Event('input', { bubbles: true }));
  })()`);
}
await send('Page.enable');
const runs = process.argv.includes('--after-only') ? [['after', 4175]] : [['before', 4173], ['after', 4175]];
for (const [version, port] of runs) {
  for (const [width,height] of [[1440,900],[768,900],[390,844]]) {
    await send('Emulation.setDeviceMetricsOverride', {width,height,deviceScaleFactor:1,mobile:false});
    await send('Storage.clearDataForOrigin', {origin:`http://127.0.0.1:${port}`,storageTypes:'local_storage'});
    await open(port, 'dashboard', 'Career overview');
    if (version === 'after') {
      assert(await page('document.documentElement.scrollWidth === document.documentElement.clientWidth'));
      if (width === 390) {
        assert.equal(await page("document.querySelector('.mobile-nav').children.length"), 5);
        await page("document.querySelector('.mobile-nav button').focus(); document.querySelector('.mobile-nav button').click()");
        assert(await page("document.querySelector('dialog').open"));
        await send('Input.dispatchKeyEvent', {type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
        await wait("!document.querySelector('dialog')");
        assert(await page("document.activeElement === document.querySelector('.mobile-nav button')"));
      }
      await page("document.querySelectorAll('.history-controls .tabs button')[1].click()");
      await wait("location.hash.includes('saved=interview')");
      await page("document.querySelectorAll('.history-controls .tabs button')[0].click()");
      await wait("location.hash.includes('saved=resume')");
    }
    await screenshot(version, 'dashboard', width);
    await open(port, 'resume', 'Resume review');
    if (version === 'after') {
      assert(await page('document.documentElement.scrollWidth === document.documentElement.clientWidth'));
      assert(await page("document.querySelector('button[type=submit]').getBoundingClientRect().bottom < 800") || width < 1280);
    }
    await screenshot(version, 'upload', width);
    await input('input[placeholder="Frontend engineer"]', 'Frontend engineer');
    if (version === 'after') {
      await page("document.querySelector('button[type=submit]').click()");
      await wait("document.querySelector('textarea').getAttribute('aria-invalid') === 'true'");
      assert(await page("document.activeElement === document.querySelector('textarea')"));
      await page(`(() => {
        const zone = document.querySelector('.upload-field');
        const payload = new DataTransfer();
        payload.items.add(new File(['invalid'], 'resume.txt', {type:'text/plain'}));
        zone.dispatchEvent(new DragEvent('drop', {bubbles:true,dataTransfer:payload}));
      })()`);
      await wait("document.querySelector('.resume-upload [role=alert]')?.textContent.includes('Choose a PDF')");
    }
    await input('textarea', sample);
    if (version === 'after') await page("document.querySelector('details').open = true");
    await input('textarea[placeholder*="job description"]', job);
    await page("document.querySelector('button[type=submit]').click()");
    await wait("document.querySelector('h1')?.textContent === 'Resume results'");
    await page("document.querySelectorAll('.workspace-toast button').forEach(button => button.click())");
    await screenshot(version, 'results', width);
    if (version === 'after') {
      assert(await page('document.documentElement.scrollWidth === document.documentElement.clientWidth'));
      assert(await page("document.querySelectorAll('.review-score meter').length === 3"));
      assert(await page("document.body.innerText.includes('Local ATS audit')"));
      await page("Array.from(document.querySelectorAll('button')).find(button => button.textContent.includes('Find matching roles')).click()");
      await wait("document.body.innerText.includes('Retry role search')");
      assert(await page("Array.from(document.querySelectorAll('[role=alert]')).some(el => el.textContent.trim().length > 0)"));
      await page("Array.from(document.querySelectorAll('button')).find(button => button.textContent.includes('Retry role search')).click()");
      await wait("document.body.innerText.includes('Retry role search')");
    }
    console.log(`${version} ${width}px: dashboard, upload, local audit results`);
  }
}
const fixture = {
  atsScore: 74, contentScore: 82, formatScore: 91, overallScore: 79,
  sections: [{name:'Experience',score:82,status:'warn',feedback:['Quantify the delivery improvement.']}],
  recommendations: [{id:'measure',title:'Include a measurable result',description:'Add the change in report refresh time.',priority:'HIGH'}],
  matchedKeywords: ['TypeScript', 'React'], missingKeywords: ['GraphQL', 'Accessibility'],
  atsChecklist: [{label:'Contact details included',checked:true}],
  rewrites: [{original:'Built dashboards.',improved:'Built a React dashboard that reduced report refresh time by 28%.'}],
};
await send('Page.addScriptToEvaluateOnNewDocument', {source: `(() => {
  const original = window.fetch.bind(window);
  window.fetch = (resource, options) => {
    const url = new URL(typeof resource === 'string' || resource instanceof URL ? resource : resource.url, location.href);
    if (url.hostname === 'generativelanguage.googleapis.com') {
      return new Promise(resolve => setTimeout(() => resolve(new Response(JSON.stringify({
        candidates: [{content: {role:'model',parts:[{text:${JSON.stringify(JSON.stringify(fixture))}}]},finishReason:'STOP'}]
      }), {headers:{'Content-Type':'application/json'}})), 850));
    }
    return original(resource, options);
  };
})()`});
await send('Emulation.setEmulatedMedia', {features:[{name:'prefers-reduced-motion',value:'reduce'}]});
await send('Emulation.setDeviceMetricsOverride', {width:390,height:844,deviceScaleFactor:1,mobile:false});
await send('Storage.clearDataForOrigin', {origin:'http://127.0.0.1:4175',storageTypes:'local_storage'});
await open(4175, 'resume', 'Resume review');
await page("localStorage.setItem('hiremind_gemini_api_key', 'fixture-key')");
await page("document.querySelector('[aria-label=\"Use dark theme\"]').click()");
await wait("document.documentElement.dataset.theme === 'dark'");
await input('input[placeholder="Frontend engineer"]', 'Frontend engineer');
await input('textarea', sample);
await page("document.querySelector('button[type=submit]').click()");
await wait("document.querySelector('.review-loading [aria-hidden=true]') && document.querySelector('.review-loading').textContent.includes('Reviewing your resume')");
assert(await page("parseFloat(getComputedStyle(document.querySelector('.busy-mark')).animationDuration) < 0.01"));
await wait("document.querySelector('h1')?.textContent === 'Resume results'");
assert(await page("document.querySelector('.review-score meter').value === 74 && document.body.innerText.includes('GraphQL') && document.body.innerText.includes('Built a React dashboard that reduced report refresh time by 28%.')"));
assert(await page("document.documentElement.scrollWidth === document.documentElement.clientWidth"));
const checked = await page("(() => {const box = document.querySelector('label input[type=checkbox]'); box.click(); return box.checked})()");
assert(checked);
await page("Array.from(document.querySelectorAll('button')).find(button => button.textContent === 'Review another resume').click()");
await wait("document.querySelector('h1')?.textContent === 'Resume review'");
assert.equal(await page("document.querySelector('textarea').value"), '');
console.log('after 390px: dark theme, reduced motion, delayed AI response, keyword gaps, rewrite, checklist, and new review');
const sessionDirectory = await mkdtemp(join(tmpdir(), 'hiremind-browser-'));
const samplePdf = join(sessionDirectory, 'resume.pdf');
const damagedPdf = join(sessionDirectory, 'damaged.pdf');
const content = 'BT /F1 12 Tf 24 740 Td (Alex Morgan builds React applications with TypeScript and SQL. Their projects include accessible dashboards, reusable components, and automated tests for six developers.) Tj ET';
const objects = [
  '<< /Type /Catalog /Pages 2 0 R >>',
  '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
  '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 1100 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
  '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
];
let pdf = '%PDF-1.4\n';
const offsets = objects.map((object, index) => {
  const offset = pdf.length;
  pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  return offset;
});
const xref = pdf.length;
pdf += `xref\n0 6\n0000000000 65535 f \n${offsets.map(offset => `${String(offset).padStart(10, '0')} 00000 n `).join('\n')}\ntrailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
await writeFile(samplePdf, pdf);
await writeFile(damagedPdf, 'invalid PDF');
await page(`(() => {
  const NativeWorker = window.Worker;
  window.Worker = class extends NativeWorker {
    constructor(url, options) {
      super(String(url).startsWith('blob:') ? '/pdf.worker.mjs' : url, options);
    }
  };
})()`);
async function chooseFile(file) {
  const {root} = await send('DOM.getDocument');
  const {nodeId} = await send('DOM.querySelector', {nodeId:root.nodeId,selector:'input[type=file]'});
  await send('DOM.setFileInputFiles', {files:[file],nodeId});
}
await chooseFile(damagedPdf);
await wait("document.querySelector('.upload-field').getAttribute('aria-busy') === 'true'");
assert(await page("document.querySelector('button[type=submit]').disabled"));
await wait("document.querySelector('.resume-upload [role=alert]')?.textContent.includes('Couldn’t read this PDF')");
await chooseFile(samplePdf);
await wait("document.querySelector('textarea').value.includes('Alex Morgan builds React')");
assert(await page("document.querySelector('.upload-field').textContent.includes('resume.pdf')"));
assert(await page("!document.querySelector('.resume-upload [role=alert]')"));
await rm(sessionDirectory, {recursive:true,force:true});
console.log('after 390px: PDF parsing status, damaged file error, and successful replacement with selectable text');
await send('Emulation.setDeviceMetricsOverride', {width:844,height:390,deviceScaleFactor:1,mobile:false});
assert(await page("document.documentElement.scrollWidth === document.documentElement.clientWidth"));
await send('Emulation.setDeviceMetricsOverride', {width:375,height:812,deviceScaleFactor:1,mobile:false});
await page("document.documentElement.style.fontSize = '20px'");
assert(await page("document.documentElement.scrollWidth === document.documentElement.clientWidth"));
console.log('after 844x390 landscape and 375px with 125% root text: no horizontal scroll');

for (const [width, height] of [[1440, 900], [768, 900], [390, 844]]) {
  await send('Emulation.setDeviceMetricsOverride', {width,height,deviceScaleFactor:1,mobile:false});
  for (const [route, heading] of [['hiring','Hiring pipeline'], ['roadmap','Study plan'], ['quiz','Practice lab'], ['interview','Mock interview']]) {
    await open(4175, route, heading);
    assert(await page('document.documentElement.scrollWidth === document.documentElement.clientWidth'));
  }
  console.log(`after ${width}px: hiring, study plan, practice lab, and mock interview rendered`);
}
await send('Emulation.setDeviceMetricsOverride', {width:1280,height:800,deviceScaleFactor:1,mobile:false});
await send('Storage.clearDataForOrigin', {origin:'http://127.0.0.1:4175',storageTypes:'local_storage'});
await open(4175, 'dashboard', 'Career overview');
assert(await page("document.querySelector('.overview-intro .primary-button').getBoundingClientRect().bottom < 800"));
await open(4175, 'resume', 'Resume review');
assert(await page("document.querySelector('button[type=submit]').getBoundingClientRect().bottom < 800"));
console.log('after 1280x800: dashboard and resume primary actions visible');
socket.close();
