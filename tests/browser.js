const fs=require("node:fs"),{pathToFileURL}=require("node:url");
const {execFileSync}=require("node:child_process");
function inspect(name,script){
  const target="browser-check.html";
  fs.writeFileSync(target,fs.readFileSync(name,"utf8").replace("</body>","").replace("</html>","<script>"+script+"</script></html>"));
  try{
    const dom=execFileSync("google-chrome",["--headless","--disable-dev-shm-usage","--dump-dom",pathToFileURL(target).href],{encoding:"utf8",timeout:30000});
    if(!dom.includes('data-result="passed"'))throw Error("Échec du navigateur "+name);
  }finally{fs.unlinkSync(target);}
}
inspect("Nexus-Studio.html",[
  '$("go").click();if(!$("out").textContent.includes("50 km/h"))throw Error("vitesse");',
  'samples.value="tableau";samples.onchange();$("go").click();',
  'if(document.querySelectorAll("meter").length!==3)throw Error("barres");',
  'document.body.dataset.result="passed";'
].join("\n"));
inspect("docs/Presentation.html",[
  'if(articles.length!==12)throw Error("pages");',
  'const expected=["50 km/h","75 km/h","284 EUR","0 EUR","Web navigateur",null,"250","7",null,null,"13 EUR",null];',
  'articles.forEach((a,i)=>{show(i); if(expected[i]&&a.querySelector("output").textContent!==expected[i])throw Error("slide "+i);});',
  'document.body.dataset.result="passed";'
].join("\n"));
