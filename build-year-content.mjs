import fs from 'node:fs';
import vm from 'node:vm';
const root=new URL('./',import.meta.url),read=p=>fs.readFileSync(new URL(p,root),'utf8');
const parse=p=>read(p).trim().split(/\r?\n/).map(x=>x.split('|'));
const order='creation eden noah babel abraham jacobdream jacobreunion joseph mosesbaby exodus joshua ruth samuel david davidfriend solomon elijahfood elijahquiet elishaoil naaman nehemiah esther daniel jonah christmas egyptflight templeboy baptism temptation fishers cana paralytic well rock mustard storm walkingwater loaves samaritan martha sheep prodigal lepers jesus blind zacchaeus easter thomas pentecost philip paulcall lydia'.split(' ');
const oldTestament=order.slice(0,24);
const types={jacobdream:['garden','stars','garden'],samuel:['indoor','indoor','indoor'],joshua:['water','water','garden'],baptism:['water','blessing','water'],fishers:['lake','lake','lake'],walkingwater:['lake','lake','lake'],elijahquiet:['garden','garden','garden'],naaman:['garden','water','garden'],well:['garden','water','garden'],philip:['garden','garden','water'],lydia:['water','water','indoor'],egyptflight:['indoor','garden','garden'],cana:['indoor','indoor','indoor'],martha:['indoor','indoor','indoor'],paralytic:['garden','indoor','garden'],thomas:['indoor','blessing','indoor']};
const hotspots=Object.fromEntries(parse('src/year-hotspots.txt').map(([id,...rows])=>[id,rows.map(r=>{const [x,y,...rest]=r.split(',');return {emoji:'✦',x:Number(x),y:Number(y),words:rest.join(','),sound:'chime'}})]));
const extra=parse('src/year-stories.txt').map(row=>{
 if(row.length!==7)throw Error('Story data invalid: '+row[0]);
 const [id,name,sub,verse,...scenes]=row;
 return {id,name,sub,verse,cover:id+'-1',scenes:scenes.map((item,i)=>{
 const [title,text,hint]=item.split('~');
 if(!title||!text||!hint||!hotspots[id]?.[i]?.words)throw Error('Scene data invalid: '+id);
 return {img:id+'-'+i,ambient:types[id]?.[i]||'garden',title,text,hint,h:[hotspots[id][i]]};
 })};
});
const depth=Object.fromEntries(parse('src/year-depth.txt').map(row=>{
 if(row.length!==9)throw Error('Age data invalid: '+row[0]+' '+row.length);
 const [id,...notes]=row;
 return [id,{notes:notes.slice(0,6),message:notes[3],task:notes[6],prayer:notes[7]}];
}));
if(order.length!==52||new Set(order).size!==52||extra.length!==33||Object.keys(depth).length!==52||order.some(id=>!depth[id]))throw Error('Content incomplete');
let app=read('dist/app.js');
const block='// BEGIN GENERATED YEAR CONTENT\nconst yearOrder='+JSON.stringify(order)+';\nconst yearOldTestament='+JSON.stringify(oldTestament)+';\nconst yearDepth='+JSON.stringify(depth)+';\nconst newYearStories='+JSON.stringify(extra)+';\nstories.push(...newYearStories);\nstories.sort((a,b)=>yearOrder.indexOf(a.id)-yearOrder.indexOf(b.id));\n// END GENERATED YEAR CONTENT\n';
if(app.includes('// BEGIN GENERATED YEAR CONTENT'))app=app.replace(/\/\/ BEGIN GENERATED YEAR CONTENT[\s\S]*?\/\/ END GENERATED YEAR CONTENT\n/,block);
else app=app.replace('function escapeHtml(s)',block+'function escapeHtml(s)');
fs.writeFileSync(new URL('dist/app.js',root),app);
const all=vm.runInNewContext(app.slice(app.indexOf('const H='),app.indexOf('function escapeHtml'))+'\nstories');
if(all.length!==52||all.some((s,i)=>s.id!==order[i]))throw Error('Story ordering mismatch');
console.log('Compiled',all.length,'stories with',all.reduce((a,s)=>a+s.scenes.length,0),'scenes and',Object.keys(depth).length*6,'age-specific discoveries');
