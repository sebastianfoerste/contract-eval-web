import assert from 'node:assert/strict';
import fs from 'node:fs';
import {test} from 'node:test';
import {localizedReadout} from '../lib/presentation.ts';
import {applyScenario,scenarios,scoreReview} from '../lib/scoring.ts';
import {editionChip,label,metricTitle,scenarioTitle} from '../lib/i18n.ts';
const benchmark=JSON.parse(fs.readFileSync(new URL('../lib/benchmark.json',import.meta.url)));
test('locale changes presentation without changing finding identity, priority or metric meaning',()=>{
  for(const item of benchmark.cases) for(const scenario of Object.keys(scenarios)){
    const review=applyScenario(item.review,scenario),scores=scoreReview(item.source,item.gold,review);
    const before=JSON.stringify({review,scores});
    const english=localizedReadout(item.gold,review,scores,'en'),german=localizedReadout(item.gold,review,scores,'de');
    assert.deepEqual(german.map(({metric,tone,findings})=>({metric,tone,findings})),english.map(({metric,tone,findings})=>({metric,tone,findings})));
    assert.equal(JSON.stringify({review,scores}),before);
    for(const point of german) assert.ok(metricTitle('de',point.metric)!==point.metric);
    for(const key of item.gold.clause_types) assert.ok(label('de',key)!==key);
    assert.ok(scenarioTitle('de',scenario)!==scenario);
  }
});
test('the edition chip names the scoring edition, harness version and source commit the export carries',()=>{
  const commit=benchmark.sourceCommit.slice(0,7);
  const english=editionChip('en',benchmark),german=editionChip('de',benchmark);
  for(const chip of [english,german]) for(const text of [chip.text,chip.hint]) for(const part of [benchmark.scoringEdition,benchmark.version,commit]) assert.ok(text.includes(part),`${part} missing in: ${text}`);
  assert.ok(!english.text.includes(benchmark.sourceCommit));
  assert.notEqual(german.text,english.text);
  assert.notEqual(german.hint,english.hint);
  const next=editionChip('en',{scoringEdition:'v1',version:'0.8.0',sourceCommit:'a'.repeat(40)});
  assert.ok(next.text.includes('0.8.0')&&next.text.includes('aaaaaaa')&&!next.text.includes(commit));
});
test('hidden text in list rows and grid cells is positioned inside them and cannot widen or lengthen the page',()=>{
  const css=fs.readFileSync(new URL('../app/globals.css',import.meta.url),'utf8');
  for(const name of ['entry-copy','grid-cell']) assert.match(css.match(new RegExp(`^\\.${name} \\{([^}]*)\\}`,'m'))?.[1]??'',/position: relative;/,`.${name}`);
});
