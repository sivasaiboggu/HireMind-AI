const { test } = require('node:test');
const assert = require('node:assert/strict');
const { mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const output = mkdtempSync(path.join(tmpdir(), 'hiremind-parser-tests-'));
process.on('exit', () => rmSync(output, { recursive: true, force: true }));
execFileSync(process.execPath, [require.resolve('typescript/bin/tsc'),
  'src/services/parsers.ts', '--module', 'commonjs', '--target', 'es2022',
  '--skipLibCheck', '--outDir', output]);
const { parseGeminiJson } = require(path.join(output, 'services/parsers.js'));
test('parses plain JSON and surrounding whitespace', () => {
  assert.deepEqual(parseGeminiJson('  {"score": 80}  '), { score: 80 });
});
test('parses JSON and generic markdown fences', () => {
  for (const prefix of ['```json', '```JSON', '```']) {
    assert.deepEqual(parseGeminiJson(prefix + '\n{"ok":true}\n```'), { ok: true });
  }
});
test('invalid JSON never logs or returns private response content', () => {
  const privateText = 'PRIVATE_RESUME_SENTINEL: invalid model response';
  const logged = [];
  const original = console.error;
  console.error = (...args) => logged.push(args.join(' '));
  try {
    assert.throws(() => parseGeminiJson(privateText), {
      message: 'API returned an invalid JSON response structure. Please retry.'
    });
    assert.deepEqual(logged, []);
  } finally { console.error = original; }
});

const {sanitizeRoadmap}=require(path.join(output,'services/parsers.js'));
test('roadmap resources reject executable, credential-bearing and invented links',()=>{
 const input=['javascript:alert(1)','data:text/html,hello','file:///etc/passwd','https://user:secret@example.test','not a url',null,'https://example.test/lesson'];
 const result=sanitizeRoadmap({phases:[{topics:[{resources:input.map(url=>({url}))}]}]});
 assert.deepEqual(result.phases[0].topics[0].resources.map(r=>r.url),['https://example.test/lesson']);
});
test('roadmap preserves zero percentages and bounds finite curriculum numbers',()=>{
 const result=sanitizeRoadmap({totalWeeks:Infinity,skillGaps:[{demandPercentage:0,gapPercentage:0},{demandPercentage:Infinity,gapPercentage:-1},{demandPercentage:200,gapPercentage:'25'}]});
 assert.equal(result.totalWeeks,12);
 assert.deepEqual(result.skillGaps.map(g=>[g.demandPercentage,g.gapPercentage]),[[0,0],[50,0],[100,25]]);
 assert.equal(sanitizeRoadmap({totalWeeks:-2}).totalWeeks,1);
});

const {sanitizeResumeAnalysis,sanitizeAnswerFeedback}=require(path.join(output,'services/parsers.js'));
test('resume missing or malformed scores are not replaced by a fabricated70',()=>{
 const valid={atsScore:0,contentScore:80,formatScore:'90',overallScore:75};
 assert.equal(sanitizeResumeAnalysis(valid).atsScore,0);
 for(const score of [undefined,null,'',true,Infinity,-1,101,'bad']){
  assert.throws(()=>sanitizeResumeAnalysis({...valid,atsScore:score}),/valid scores/);
 }
 assert.throws(()=>sanitizeResumeAnalysis({}),/valid scores/);
});
test('one unscorable section degrades instead of discarding the whole analysis',()=>{
 // A single section with a missing score used to throw and lose the entire
 // AI analysis (falling back to a local audit). Top-level scores are still
 // strict — only the broken section degrades, labelled as unscored.
 const valid={atsScore:82,contentScore:80,formatScore:90,overallScore:84,
  sections:[{name:'Skills',score:90,status:'pass',feedback:['Skills section found.']},{name:'Projects',score:undefined}],
  recommendations:[],matchedKeywords:[],missingKeywords:[],atsChecklist:[],rewrites:[]};
 const out=sanitizeResumeAnalysis(valid);
 assert.equal(out.atsScore,82);
 assert.equal(out.sections[0].score,90);
 assert.equal(out.sections[0].status,'pass');
 assert.equal(out.sections[1].score,0);
 assert.equal(out.sections[1].status,'warn');
 assert.match(out.sections[1].feedback[0],/could not be scored/);
});
test('interview missing or malformed ratings are not replaced by a fabricated5',()=>{
 const valid={overallScore:0,accuracy:8,clarity:'9',depth:7,examples:6};
 assert.equal(sanitizeAnswerFeedback(valid).overallScore,0);
 for(const score of [undefined,null,'',false,Infinity,-1,11,'bad'])assert.throws(()=>sanitizeAnswerFeedback({...valid,accuracy:score}),/valid scores/);
 assert.throws(()=>sanitizeAnswerFeedback({}),/valid scores/);
});

test('parses JSON wrapped in prose or a mid-text fence', () => {
  assert.deepEqual(
    parseGeminiJson('Here is the analysis:\n```json\n{"ok":true}\n```\nLet me know if you need more.'),
    { ok: true });
  assert.deepEqual(
    parseGeminiJson('Sure! {"score": 42, "note": "keeps } braces in strings"} Hope that helps.'),
    { score: 42, note: 'keeps } braces in strings' });
  assert.deepEqual(parseGeminiJson('Result: [1, 2, 3] done.'), [1, 2, 3]);
});
test('prose-wrapped invalid JSON still throws without logging private content', () => {
  const privateText = 'Intro PRIVATE_RESUME_SENTINEL {broken json} outro';
  const logged = [];
  const original = console.error;
  console.error = (...args) => logged.push(args.join(' '));
  try {
    assert.throws(() => parseGeminiJson(privateText), {
      message: 'API returned an invalid JSON response structure. Please retry.'
    });
    assert.deepEqual(logged, []);
  } finally { console.error = original; }
});

test('keywords are cleaned and never listed as both matched and missing',()=>{
 const valid={atsScore:82,contentScore:80,formatScore:90,overallScore:84,sections:[],
  recommendations:[],atsChecklist:[],rewrites:[],
  matchedKeywords:['Python','  SQL  ','','python','React'],
  missingKeywords:['PYTHON','Kubernetes','sql','  ','Docker']};
 const out=sanitizeResumeAnalysis(valid);
 // Case-insensitive de-duplication, blanks dropped, original casing kept.
 assert.deepEqual(out.matchedKeywords,['Python','SQL','React']);
 // A word the model also called matched is not repeated as missing.
 assert.deepEqual(out.missingKeywords,['Kubernetes','Docker']);
});

test('a missing keyword list is an empty list, not a guess',()=>{
 const valid={atsScore:82,contentScore:80,formatScore:90,overallScore:84,sections:[],
  recommendations:[],atsChecklist:[],rewrites:[]};
 const out=sanitizeResumeAnalysis(valid);
 assert.deepEqual(out.matchedKeywords,[]);
 assert.deepEqual(out.missingKeywords,[]);
});
