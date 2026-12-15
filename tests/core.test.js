const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),os=require("node:os");
const {spawnSync}=require("node:child_process");
const {compile,execute}=require("../src/core");
function run(source){
  const lines=[];
  execute(compile(source),{print:x=>lines.push(x)});
  return lines.join("\n");
}
for(const [expr,result] of [
  ["2+3*4","14"],["(2+3)*4","20"],["-2*3","-6"],["10%3","1"],
  ["true || 1/0 == 0","true"],["false && 1/0 == 1","false"],
  ["!false","true"],["100 km / 2 h","50 km/h"],["4 EUR / 2 EUR","2"],
  ['fx(10 USD, 2, "EUR")',"20 EUR"],["abs(-2 GBP)","2 GBP"],
  ["sqrt(9)+pow(2,3)","11"],["round(log(exp(2)),2)","2"],
  ["min(2,4)","2"],['"a"+"b"',"ab"],["1e3","1000"]
])test(expr,()=>assert.equal(run("print("+expr+")"),result));
for(const [src,error] of [
  ["1/0","zéro"],["1 USD + 2 EUR","incompatibles"],["if 1 {}","Booléen"],
  ["sqrt(-1)","non fini"],["return 2","hors fonction"],["read(1)","indisponible"],
  ["while true {}","Budget"],["print(x)","inconnue"],["abs()","argument"],
  ["fn f(){return f()}\nf()","Profondeur"],["if true { x=1 }\nprint(x)","inconnue"],
  ["assert(false)","Assertion"],["fn a(){}\na()","manquant"],["x=1\n@","Ligne 2"],
  ["fn f(x,x){}","double"],["if true {","Attendu"],["1 + true","Nombre"],
  ['fx(1 EUR,0,"GBP")',"taux"]
])test(src,()=>assert.throws(()=>run(src),new RegExp(error)));
for(const [name,expected] of Object.entries({vitesse:"50 km/h",factorielle:"720",change:"284 EUR",call:"105 EUR => 0 EUR"})){
  test(name,()=>assert.ok(run(fs.readFileSync("examples/"+name+".nx","utf8")).includes(expected)));
}
const cli=(...args)=>spawnSync(process.execPath,args,{encoding:"utf8"});
test("platform",()=>assert.match(cli("nx.js","run","examples/systeme.nx").stdout,/Linux|macOS|Windows/));
test("filesystem permissions & exclusive create",t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"nx-"));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const cmd=["nx.js","run","examples/fichiers.nx"];
  assert.equal(cli(...cmd).status,1);
  cmd.push("--read","sample","--write",dir);
  assert.equal(cli(...cmd).status,0);
  assert.match(fs.readFileSync(path.join(dir,"rapport.txt"),"utf8"),/Bonjour/);
  assert.equal(cli(...cmd).status,1);
  const src=path.join(dir,"bad.nx");
  fs.writeFileSync(src,'read("../entree.txt")');
  assert.match(cli("nx.js","run",src,"--read",dir).stderr,/simple/);
});
test("build standalone",t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"nx-"));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const out=path.join(dir,"app.cjs");
  assert.equal(cli("nx.js","build","examples/factorielle.nx",out).status,0);
  assert.equal(cli(out).stdout.trim(),"720");
});
test("Studio: examples and diagnostics in simulated DOM",()=>{
  const vm=require("node:vm");
  const html=fs.readFileSync("Nexus-Studio.html","utf8");
  const nodes=new Map();
  const document={getElementById(id){
    if(!nodes.has(id))nodes.set(id,{add(){}});
    return nodes.get(id);
  }};
  vm.runInNewContext(html.split("<script>")[1].split("</script>")[0],{document,Option:function(){}});
  for(const [name,value] of Object.entries({vitesse:"50 km/h",factorielle:"720",change:"284 EUR",call:"15 EUR",systeme:"Web"})){
    nodes.get("samples").value=name;
    nodes.get("samples").onchange();
    nodes.get("go").onclick();
    assert.ok(nodes.get("out").textContent.includes(value));
  }
  nodes.get("editor").value="1 / 0";
  nodes.get("go").onclick();
  assert.match(nodes.get("out").textContent,/zéro/);
});
