import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { canonicalClause, riskFindings } from '../lib/inspection.ts';
import { applyScenario, scenarios, scoreReview } from '../lib/scoring.ts';
import { itemView, methodView, parseView, provenanceHeading, viewQuery } from '../lib/view.ts';
const benchmark = JSON.parse(fs.readFileSync(new URL('../lib/benchmark.json', import.meta.url)));
const catalog = {cases:[{id:'nda', keys:['term','notices'], quotations:{baseline:['term','notices'],'no-evidence':[]}},{id:'saas',keys:['fees'],quotations:{baseline:['fees'],'no-evidence':[]}}],scenarios:['baseline','no-evidence']};
const defaults = {caseId:'nda',scenario:'baseline'};
const empty = {caseId:'nda',scenario:'baseline',compare:'no-evidence',tab:'review',list:'findings',finding:null,quote:null,comparedQuote:null,locale:'en',panel:'list',guided:false,edition:null};
const params = query => Object.fromEntries(new URLSearchParams(query));
test('precise views preserve case, scenario, quotation, comparison, language and reference edition',()=>{
  const view={...empty,caseId:'saas',scenario:'no-evidence',compare:'baseline',tab:'compare',list:'quotations',finding:'fees',comparedQuote:0,locale:'de',panel:'contract',edition:'a'.repeat(40)};
  assert.deepEqual(parseView(params(viewQuery(view,defaults)),catalog),view);
});
test('a link opens the tab for an own review and carries nothing of the review itself',()=>{
  const query=viewQuery({...empty,tab:'own'},defaults);
  assert.deepEqual(parseView(params(query),catalog),{...empty,tab:'own'});
  assert.deepEqual(Object.keys(params(query)),['tab','compare','guide']);
});
test('quotation indices identify exact repeated passages and choose their canonical clause',()=>{
  assert.deepEqual(parseView({quote:'2',finding:'term'},catalog),{...empty,finding:'notices',quote:1,panel:'contract'});
  const exact = {...empty,quote:1,finding:'notices',panel:'contract'};
  assert.deepEqual(parseView(params(viewQuery(exact,defaults)),catalog),exact);
});
test('foreign values and cross-scenario quote indices cannot restore inaccessible evidence',()=>{
  assert.deepEqual(parseView({case:'lease',scenario:'drop-table',tab:'<script>',list:'x',finding:'fees',quote:'999',compare:'baseline',cquote:'-1',lang:'script',edition:'x'},catalog),empty);
  assert.equal(parseView({case:'nda',scenario:'no-evidence',quote:'1'},catalog).quote,null);
  assert.equal(parseView({quote:'1.5'},catalog).quote,null);
  assert.equal(parseView({quote:'0'},catalog).quote,null);
  assert.equal(parseView({case:['saas','nda']},catalog).caseId,'saas');
});
test('old findings and evidence links retain their selected clauses',()=>{
  assert.equal(parseView({tab:'findings',finding:'term'},catalog).finding,'term');
  assert.equal(parseView({tab:'evidence'},catalog).list,'quotations');
  assert.equal(parseView({tab:'evidence',list:'clauses'},catalog).list,'clauses');
});
test('the guide appears for a fresh visit but never overrides a precise shared view',()=>{
  assert.equal(parseView({},catalog).guided,true);
  assert.equal(parseView({lang:'de'},catalog).guided,true);
  assert.equal(parseView({finding:'term'},catalog).guided,false);
  assert.equal(parseView({guide:'0'},catalog).guided,false);
  assert.equal(parseView({guide:'1',case:'saas'},catalog).guided,true);
});
// The selection a reader has open while copying a link to another row.
const busy = {...empty,tab:'method',list:'clauses',finding:'term',quote:0,comparedQuote:0,panel:'contract',guided:true,edition:benchmark.sourceCommit};
test('a copied link opens exactly the finding or quotation of its row in every case, scenario and language',()=>{
  const names = Object.keys(scenarios);
  const full = {scenarios:names,cases:benchmark.cases.map(item=>{
    const canonical = key => canonicalClause(item.gold.clause_aliases,key);
    return {id:item.id,keys:[...new Set([...Object.keys(item.gold.risk_flags),...item.review.risk_flags.map(flag=>canonical(flag.clause_type))])],
      quotations:Object.fromEntries(names.map(name=>[name,applyScenario(item.review,name).citations.map(citation=>canonical(citation.clause_type))]))};
  })};
  let findings = 0, quotations = 0;
  for (const item of benchmark.cases) for (const scenario of names) for (const locale of ['en','de']) {
    const review = applyScenario(item.review,scenario), view = {...busy,caseId:item.id,scenario,locale};
    const opened = {caseId:item.id,scenario,locale,tab:'review',comparedQuote:null,guided:false,edition:benchmark.sourceCommit};
    const open = link => {
      const {compare,...restored} = parseView(params(link),full);
      assert.notEqual(compare,scenario);
      return restored;
    };
    for (const row of riskFindings(item.gold,review,scoreReview(item.source,item.gold,review))) {
      assert.deepEqual(open(itemView(view,{finding:row.key},defaults)),{...opened,list:'findings',finding:row.key,quote:null,panel:'detail'});
      findings++;
    }
    review.citations.forEach((citation,quote)=>{
      assert.deepEqual(open(itemView(view,{quote},defaults)),{...opened,list:'quotations',finding:canonicalClause(item.gold.clause_aliases,citation.clause_type),quote,panel:'contract'});
      quotations++;
    });
  }
  assert.ok(findings > 0 && quotations > 0);
});
test('a copied link carries its own item and nothing from the open selection',()=>{
  const before = JSON.stringify(busy);
  assert.deepEqual(params(itemView(busy,{finding:'notices'},defaults)),{finding:'notices',panel:'detail',guide:'0',edition:benchmark.sourceCommit});
  // The clause of a quotation follows from its index, so the link names only the index.
  assert.deepEqual(params(itemView({...busy,caseId:'saas',scenario:'no-evidence',locale:'de'},{quote:1},defaults)),{case:'saas',scenario:'no-evidence',list:'quotations',quote:'2',lang:'de',panel:'contract',guide:'0',edition:benchmark.sourceCommit});
  assert.equal(JSON.stringify(busy),before);
});
test('the edition link opens the provenance panel for the same contract, scenario and language',()=>{
  const [query,fragment] = methodView({...busy,caseId:'saas',scenario:'no-evidence',locale:'de'},defaults).split('#');
  assert.equal(fragment,provenanceHeading);
  assert.deepEqual(parseView(params(query),catalog),{...empty,caseId:'saas',scenario:'no-evidence',compare:'baseline',tab:'method',locale:'de',edition:benchmark.sourceCommit});
});
