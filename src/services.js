"use strict";
const fs=require("node:fs");
const path=require("node:path");
const zlib=require("node:zlib");

async function fetchText(url,request=fetch) {
  const target=new URL(url);
  if(target.protocol!=="https:"||target.username||target.password)
    throw Error("Adresse HTTPS sans identifiants requise");
  const response=await request(target,{redirect:"error",signal:AbortSignal.timeout(8000)});
  if(!response.ok)throw Error("HTTP "+response.status);
  const chunks=[];
  let size=0;
  for await(const part of response.body||[]){
    if((size+=part.length)>1000000)throw Error("Réponse trop longue");
    chunks.push(part);
  }
  return Buffer.concat(chunks).toString("utf8");
}

function services(options){
  let db;
  function database(){
    if(!db){
      const {DatabaseSync}=require("node:sqlite");
      db=new DatabaseSync(":memory:");
      db.exec("CREATE TABLE notes (k TEXT PRIMARY KEY, v TEXT NOT NULL)");
    }
    return db;
  }
  function file(dir,name){
    if(!dir||!/^[a-zA-Z0-9_-]{1,100}\.txt\.gz$/.test(name)||
       /^(con|prn|aux|nul|com\d|lpt\d)\./i.test(name))throw Error("Archive non autorisée");
    return path.join(dir,name);
  }
  return {
    api(){
      if(options.payload===undefined)throw Error("Option --get requise");
      return options.payload;
    },
    put(k,v){
      database().prepare("INSERT OR REPLACE INTO notes VALUES(?,?)").run(k,v);
      return true;
    },
    get(k){
      const row=database().prepare("SELECT v FROM notes WHERE k=?").get(k);
      if(!row)throw Error("Clé absente");
      return row.v;
    },
    pack(name,text){
      if(Buffer.byteLength(text)>1000000)throw Error("Contenu trop long");
      fs.writeFileSync(file(options.write,name),zlib.gzipSync(text),{flag:"wx",mode:0o600});
      return true;
    },
    unpack(name){
      const p=file(options.read,name);
      const st=fs.lstatSync(p);
      if(!st.isFile()||st.nlink!==1||st.size>1010000)throw Error("Archive refusée");
      return zlib.gunzipSync(fs.readFileSync(p),{maxOutputLength:1000000}).toString("utf8");
    }
  };
}
module.exports={services,fetchText};
