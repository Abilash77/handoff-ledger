import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {dirname,join,sep} from 'node:path';
const tracked=new Set(execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0'));
let count=0;
for(const file of tracked){
  if(!file.endsWith('.md')) continue;
  const doc=readFileSync(file,'utf8');
  for(const [,link] of doc.matchAll(/\]\(([^)]+)\)/g)){
    if(/^(?:https?:|#)/.test(link))continue;
    const path=join(dirname(file),link.split('#')[0]).split(sep).join('/');
    if(!tracked.has(path))throw Error(file+' links to missing file '+path);
    count++;
  }
}
console.log('Checked '+count+' tracked local documentation links.');
