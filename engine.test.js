const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const soc = require('./engine.js');
const sample = JSON.parse(fs.readFileSync('sample.json','utf8'));
test('sample detection and summary', () => { const e=soc.validate(sample); const s=soc.summary(e); assert.equal(s.total,7);assert.equal(s.failed,6);assert.equal(s.accepted,1);assert.equal(s.alerts.length,1);assert.equal(s.alerts[0].source,'192.0.2.10'); });
test('sorts events and detects boundary in time window', () => {const e=soc.validate(sample.slice(0,5).reverse());assert.equal(soc.detect(e).length,1);assert.equal(e[0].timestamp,'2026-11-12T09:00:00.000Z')});
test('does not flag events outside window', () => { const e=sample.slice(0,5).map((x,i)=>({...x,timestamp:`2026-11-12T09:${String(i*11).padStart(2,'0')}:00Z`}));assert.equal(soc.detect(soc.validate(e)).length,0) });
test('rejects invalid imports', () => {assert.throws(()=>soc.validate([]));assert.throws(()=>soc.validate([{...sample[0],timestamp:'yesterday'}]));assert.throws(()=>soc.validate([{...sample[0],outcome:'unknown'}]))});
test('export preserves analyst note and avoids raw events',()=>{const r=soc.makeReport(soc.validate(sample),'Follow up','Sample dataset');assert.equal(r.analyst_note,'Follow up');assert.equal(r.counts.events,7);assert.equal(r.events,undefined)});

test('imports companion SOC analyzer JSON with explicit UTC assumption',()=>{const report={events:[{timestamp:'2026-11-12T09:05:00',source_ip:'198.51.100.5',account:'alice',outcome:'Accepted'}]};assert.throws(()=>soc.prepareImport(report),/no time zone/);const parsed=soc.prepareImport(report,true);assert.equal(parsed[0].timestamp,'2026-11-12T09:05:00.000Z');assert.equal(parsed[0].source,'198.51.100.5');assert.equal(parsed[0].outcome,'accepted')});
test('imports event arrays without changing timezone-aware values',()=>{assert.equal(soc.prepareImport(sample)[0].timestamp,'2026-11-12T09:00:00.000Z')});


test('source summary groups counts and accounts accurately',()=>{const rows=soc.sourceSummary(soc.validate(sample));assert.deepEqual(rows[0],{source:'192.0.2.10',total:5,failed:5,accepted:0,users:['admin','root','test']});assert.equal(rows.length,3)});
test('CSV quotes fields and neutralizes spreadsheet formulas',()=>{const csv=soc.eventsCsv([{timestamp:'2026-01-01T00:00:00.000Z',outcome:'failed',user:'=1+1',source:'hello,"world"'}]);assert.match(csv, /"'=1\+1"/);assert.match(csv, /"hello,""world"""/);assert.ok(csv.endsWith('\r\n'))});

test('configurable thresholds affect findings and exported rule consistently',()=>{const e=soc.validate(sample);assert.equal(soc.summary(e,10,10).alerts.length,0);const report=soc.makeReport(e,'','Sample dataset',3,5);assert.equal(report.alerts.length,1);assert.match(report.rule,/3 failed.*5 minutes/);assert.equal(report.alerts[0].count,3)});
