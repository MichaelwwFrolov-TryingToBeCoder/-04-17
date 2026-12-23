const {execFileSync}=require('node:child_process'),fs=require('node:fs'),crypto=require('node:crypto');
const run=(...opts)=>execFileSync(process.execPath,opts,{stdio:'inherit'});
for(let f of ['src/model.js','src/app.js','scripts/release.js'])run('--check',f);
for(let f of ['scripts/build.js','tests/unit.js','tests/experiment.js','tests/browser.js'])run(f);
const hash=crypto.createHash('sha256').update(fs.readFileSync('dist/Efir.html')).digest('hex');
fs.writeFileSync('evidence/verified.txt',hash);console.log('Verified',hash);
