(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  let events = [], dataset = 'Sample dataset';
  function text(tag, value, cls) { const el = document.createElement(tag); el.textContent = value; if (cls) el.className = cls; return el; }
  function render() {
    const stats = SOC.summary(events);
    $('total').textContent = stats.total; $('failed').textContent = stats.failed; $('accepted').textContent = stats.accepted; $('alerts-count').textContent = stats.alerts.length;
    $('dataset').textContent = dataset.toUpperCase(); $('updated').textContent = ` · ${stats.sources} SOURCES`;
    const alerts = $('alerts'); alerts.replaceChildren();
    if (!stats.alerts.length) alerts.append(text('p', 'No source reached the threshold in this dataset.', 'sub'));
    for (const alert of stats.alerts) {
      const box = document.createElement('div'); box.className = 'finding';
      box.append(text('strong', `${alert.source}  ·  ${alert.count} failures`), text('p', `Between ${alert.first} and ${alert.last}. Accounts: ${alert.users.join(', ')}. Verify whether this was expected.`)); alerts.append(box);
    }
    const counts = new Map(); for (const e of events) counts.set(e.source, (counts.get(e.source) || 0) + 1);
    const sourceList = $('sources'); sourceList.replaceChildren(); const max = Math.max(1,...counts.values());
    for (const [source, count] of [...counts].sort((a,b) => b[1]-a[1] || a[0].localeCompare(b[0]))) {
      const div = document.createElement('div'); div.className = 'source'; const head = document.createElement('div'); head.className = 'source-head'; head.append(text('span',source),text('span',`${count} events`)); const track = document.createElement('div'); track.className='track'; const bar=document.createElement('div'); bar.className='bar'; bar.style.width = `${100*count/max}%`; track.append(bar); div.append(head,track); sourceList.append(div);
    }
    drawTable();
  }
  function drawTable() {
    const q=$('search').value.toLowerCase(), f=$('filter').value;
    const rows=events.filter(e => (f==='all'||e.outcome===f) && (e.source.toLowerCase().includes(q)||e.user.toLowerCase().includes(q)));
    $('rows').replaceChildren(); for(const event of rows){const row=document.createElement('tr'); row.append(text('td',event.timestamp.replace('T',' ').replace('.000Z',' UTC')), text('td',event.outcome,`outcome-${event.outcome}`),text('td',event.user),text('td',event.source));$('rows').append(row)}
    $('visible').textContent=`SHOWING ${rows.length} OF ${events.length} EVENTS`; $('empty').hidden=rows.length!==0;
  }
  function loadSample(){events=SOC.validate(window.SAMPLE_EVENTS);dataset='Sample dataset';$('error').textContent='';$('file').value='';$('note').value='';$('search').value='';$('filter').value='all';$('assume-utc').checked=false;render()}
  $('sample').addEventListener('click',loadSample);
  $('file').addEventListener('change',async event=>{const file=event.target.files[0]; if(!file)return;try{if(file.size>2*1024*1024)throw new Error('File must be 2 MB or smaller.');const parsed=JSON.parse(await file.text()); const next=SOC.prepareImport(parsed,$('assume-utc').checked); events=next; dataset='Imported dataset';$('note').value='';$('search').value='';$('filter').value='all';$('error').textContent='';render()}catch(error){$('error').textContent=`Import failed: ${error.message}`;event.target.value=''}});
  $('filter').addEventListener('change',drawTable); $('search').addEventListener('input',drawTable);
  $('export').addEventListener('click',()=>{const data=SOC.makeReport(events,$('note').value,dataset);const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)+'\n'],{type:'application/json'}));const link=document.createElement('a');link.href=url;link.download='soc-handoff.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
  loadSample();
})();
