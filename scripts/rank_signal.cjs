const fs=require('node:fs'),vm=require('node:vm');
const ops=require('../signal/assets/signal-ops.js');
const html=fs.readFileSync(__dirname+'/../signal/index.html','utf8');
const m=html.match(/const presets=([\s\S]*?)const personaNames=/);
if(!m)throw Error('Cannot locate canonical profiles');
const profiles=vm.runInNewContext('const presets='+m[1]+';JSON.parse(JSON.stringify(presets))');
const input=JSON.parse(fs.readFileSync(0,'utf8'));
process.stdout.write(JSON.stringify({scoringVersion:ops.version,profiles,rankings:ops.rank(input.signals,profiles,input.previous,input.now)}));
