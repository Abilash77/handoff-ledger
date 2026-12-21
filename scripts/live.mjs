import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const profile=mkdtempSync(join(tmpdir(),'ledger-live-'));
try{
const url='https://abilash77.github.io/handoff-ledger/?v=3.1.0';
const html=execFileSync(process.env.BROWSER_PATH,['--headless=new','--disable-gpu','--no-first-run','--user-data-dir='+profile,'--virtual-time-budget=8000','--dump-dom',url],{encoding:'utf8',windowsHide:true,timeout:40000,stdio:['ignore','pipe','ignore']});
for(const marker of ['data-page="simulator"','data-page="backup"','id="tour"','<h1','Synthetic data</span>'])if(!html.includes(marker))throw Error('Missing '+marker+' '+html.match(/<title>.*?<\/title>/)?.[0]);
console.log('Live Chrome smoke passed',url,new Date().toISOString());
}finally{rmSync(profile,{force:true,recursive:true,maxRetries:5})}
