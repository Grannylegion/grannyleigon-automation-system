'use strict';
const fs=require('node:fs');
const {createDraft,approveDraft,prepareVendorHandoff}=require('./draft');
const [command,input,output,...args]=process.argv.slice(2);
try {
  if(!input||!output||input===output) throw new Error('Usage: draft|approve|export <input.json> <new-output.json> [reviewer --confirm]');
  if(fs.statSync(input).size>100000) throw new Error('Input too large');
  const data=JSON.parse(fs.readFileSync(input,'utf8'));
  let result;
  if(command==='draft'&&args.length===0) result=createDraft(data);
  else if(command==='approve'&&args.length===2&&args[1]==='--confirm') result=approveDraft(data,args[0],true);
  else if(command==='export'&&args.length===0) result=prepareVendorHandoff(data);
  else throw new Error('Invalid command or missing manual approval; publishing is not supported');
  fs.writeFileSync(output,JSON.stringify(result,null,2)+'\n',{flag:'wx',mode:0o600});
  console.log('Saved new file. No network calls or publishing performed.');
} catch(error) {
  console.error(error.message);
  process.exitCode=1;
}
