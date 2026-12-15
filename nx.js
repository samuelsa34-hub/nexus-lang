#!/usr/bin/env node
"use strict";
const fs=require("node:fs"),path=require("node:path");
const {compile,execute}=require("./src/core");
const {services,fetchText}=require("./src/services");
const usage="node nx.js run|check fichier.nx [--read dossier] [--write dossier] [--steps entier] [--get URL]\nnode nx.js native fichier.nx sortie.rs\nnode nx.js build fichier.nx sortie.cjs";
function host(options){
  function target(dir,name){
    if(!dir)throw Error("Dossier non autorisé");
    if(!/^[A-Za-z0-9_-][A-Za-z0-9_.-]{0,119}\.txt$/i.test(name)||
       /^(con|prn|aux|nul|com\d|lpt\d)\./i.test(name))
      throw Error("Nom .txt simple requis");
    return path.join(dir,name);
  }
  return {
    os:()=>({win32:"Windows",linux:"Linux",darwin:"macOS"}[process.platform]||process.platform),
    arch:()=>process.arch,
    list(){
      if(!options.read)throw Error("Dossier non autorisé");
      return fs.readdirSync(options.read,{withFileTypes:true}).filter(x=>x.isFile()&&/\.txt$/i.test(x.name)).map(x=>x.name).sort().join("\n");
    },
    read(name){
      const file=target(options.read,name),stat=fs.lstatSync(file);
      if(!stat.isFile()||stat.size>1000000||stat.nlink!==1)throw Error("Fichier refusé");
      return fs.readFileSync(file,"utf8");
    },
    write(name,text){
      if(Buffer.byteLength(text)>1000000)throw Error("Fichier trop long");
      fs.writeFileSync(target(options.write,name),text,{flag:"wx",mode:0o600});
      return true;
    }
  };
}
async function main([command,file,...rest]){
  if(command==="--help"||!command)return console.log(usage);
  if(!file||!["check","run","build","native"].includes(command))throw Error(usage);
  const ir=compile(fs.readFileSync(file,"utf8"));
  if(command==="check"&&!rest.length)return console.log("OK");
  if(command==="native"&&rest.length===1&&rest[0].endsWith(".rs")){
    fs.writeFileSync(rest[0],require("./src/rust")(ir),{flag:"wx"});
    return;
  }
  if(command==="build"&&rest.length===1&&rest[0].endsWith(".cjs")){
    const engine=fs.readFileSync(path.join(__dirname,"src/core.js"),"utf8");
    const header='const fs=require("node:fs"),path=require("node:path");\n';
    fs.writeFileSync(rest[0],engine+"\n"+header+host.toString()+"\nexecute("+JSON.stringify(ir)+",host({}));\n",{flag:"wx"});
    return;
  }
  if(command!=="run")throw Error(usage);
  const options={steps:100000};
  while(rest.length){
    const key=rest.shift(),value=rest.shift();
    if(!value)throw Error(usage);
    if(key==="--steps"&&/^[1-9]\d*$/.test(value)&&Number(value)<=10000000)options.steps=Number(value);
    else if(key==="--get")options.url=value;
    else if(key==="--read"||key==="--write"){
      const dir=fs.realpathSync(value);
      if(!fs.statSync(dir).isDirectory())throw Error("Dossier attendu");
      options[key.slice(2)]=dir;
    }else throw Error(usage);
  }
  if(options.url)options.payload=await fetchText(options.url);
  execute(ir,{...host(options),...services(options)},options.steps);
}
main(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=1;});
