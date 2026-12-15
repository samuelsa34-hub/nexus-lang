const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"),os=require("node:os"),path=require("node:path");
const {spawnSync}=require("node:child_process");
const {compile,execute}=require("../src/core");
const rust=require("../src/rust");
const {services,fetchText}=require("../src/services");
function output(src,host={}){
  const lines=[];
  execute(compile(src),{...host,print:x=>lines.push(x)});
  return lines.join("\n");
}
const source=name=>fs.readFileSync("examples/"+name+".nx","utf8");
test("SQLite local",()=>assert.equal(output(source("base"),services({})),"central 125 EUR"));
test("SQLite parameters",()=>{
  const db=services({});
  db.put("';","value");assert.equal(db.get("';"),"value");
  assert.throws(()=>services({}).get("';"),/absente/);
});
test("regression",()=>assert.match(output(source("regression")),/x = 3 7/));
test("archive round trip",t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"nx-"));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const svc=services({read:dir,write:dir});
  output(source("archive"),svc);
  assert.equal(output(source("lecture"),svc),"Vitesse = 75 km/h");
  assert.throws(()=>output(source("archive"),svc),/EEXIST/);
  assert.throws(()=>svc.unpack("../note.txt.gz"),/autoris/);
  assert.throws(()=>services({}).pack("a.txt.gz","x"),/autoris/);
});
test("JSON and API simulated",async()=>{
  const payload=await fetchText("https://example.org",async(url,options)=>{
    assert.equal(options.redirect,"error");
    return new Response('{"full_name":"sample"}');
  });
  assert.equal(output(source("api"),services({payload})),"sample");
  assert.throws(()=>output(source("api"),services({})),/--get/);
  assert.throws(()=>output('field("{}", "constructor")'),/absent/);
});
test("network limits",async()=>{
  await assert.rejects(fetchText("http://example.org"),/HTTPS/);
  await assert.rejects(fetchText("https://example.org",async()=>new Response("",{status:404})),/404/);
  await assert.rejects(fetchText("https://example.org",async()=>new Response("x".repeat(1000001))),/longue/);
});
test("graph",()=>{
  const v=[];
  output(source("tableau"),{bar:(s,n)=>v.push(n)>0,key:()=>"",pointer:()=>""});
  assert.deepEqual(v,[25,55,85]);
  assert.throws(()=>output('bar("a",101)',{bar(){}}),/100/);
});
test("devices without permission",()=>assert.throws(()=>output(source("materiel")),/indisponible/));
test("Rust subset",()=>{
  assert.match(rust(compile(source("natif"))),/finite\(v0 \/ v1\)/);
  assert.throws(()=>rust(compile(source("vitesse"))),/Rust/);
  assert.throws(()=>rust(compile(source("factorielle"))),/Rust/);
});
test("Rust native parity",{skip:!process.env.NX_RUST},t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"rustnx-"));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const file=path.join(dir,"main.rs"),exe=path.join(dir,"demo"+(process.platform==="win32"?".exe":""));
  fs.writeFileSync(file,rust(compile(source("natif"))));
  const result=spawnSync("rustc",[file,"-o",exe],{encoding:"utf8"});
  assert.equal(result.status,0,result.stderr);
  assert.equal(spawnSync(exe,[],{encoding:"utf8"}).stdout.trim(),output(source("natif")));
});
