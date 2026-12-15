const fs=require("node:fs");
const examples={};
for(const name of ["vitesse","change","call","factorielle","systeme","regression","tableau","materiel","natif"])
  examples[name]=fs.readFileSync("examples/"+name+".nx","utf8");
const html=fs.readFileSync("src/template.html","utf8")
  .replace("/*LAB*/",()=>fs.readFileSync("src/lab.js","utf8"))
  .replace("/*ENGINE*/",()=>fs.readFileSync("src/core.js","utf8").replace(/<\/script/gi,"<\\/script"))
  .replace("/*EXAMPLES*/",()=>JSON.stringify(examples).replace(/</g,"\\u003c"));
fs.writeFileSync("Nexus-Studio.html",html);
fs.writeFileSync("docs/Presentation.html",fs.readFileSync("src/presentation.html","utf8")
  .replace("/*ENGINE*/",()=>fs.readFileSync("src/core.js","utf8").replace(/<\/script/gi,"<\\/script")));
