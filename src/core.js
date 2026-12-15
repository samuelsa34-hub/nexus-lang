"use strict";
// Front end: tokens retain source positions for both syntax and runtime errors.
function fail(t, message) {
  throw Error("Ligne " + t.line + ", colonne " + t.col + " — " + message);
}
function lex(source) {
  const tokens = [];
  const pattern = /\s+|\/\/[^\n]*|"(?:\\.|[^"\\\n])*"|\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|[a-zA-Z_]\w*|==|!=|<=|>=|&&|\|\||[-+*/%<>=!(){},;]/y;
  let line=1, col=1, i=0;
  while (i<source.length) {
    pattern.lastIndex=i;
    const match=pattern.exec(source);
    if (!match) fail({line,col},"Caractère inattendu ou chaîne non fermée");
    const s=match[0];
    if (!/^\s|^\/\//.test(s)) tokens.push({s,line,col});
    for (const c of s) {
      if(c==="\n"){line++;col=1;} else col++;
    }
    i=pattern.lastIndex;
  }
  tokens.push({s:"<fin>",line,col});
  return tokens;
}
const priorities=new Map([
  ["||",1],["&&",2],["==",3],["!=",3],["<",4],[">",4],["<=",4],[">=",4],
  ["+",5],["-",5],["*",6],["/",6],["%",6]
]);
const arities=new Map(Object.entries({
  put:2,get:1,api:0,pack:2,unpack:1,text:1,field:2,
  bar:2,key:0,pointer:0,device:1,gpu:0,
  print:-1,assert:1,abs:1,sqrt:1,exp:1,log:1,min:2,max:2,pow:2,round:2,
  os:0,arch:0,list:0,read:1,write:2,fx:3
}));
const units=["km","h","EUR","USD","GBP"];
const keywords=["true","false","fn","return","let","if","else","while",...units];

function compile(source) {
  const tokens=lex(source), functions=new Map(), calls=[];
  let i=0;
  const peek=()=>tokens[i];
  const eat=s=>peek().s===s && tokens[i++];
  function need(s){return eat(s)||fail(peek(),"Attendu "+s);}
  function name(){
    const t=peek();
    if(!/^[A-Za-z_]\w*$/.test(t.s)||keywords.includes(t.s)) fail(t,"Identifiant attendu");
    i++;return t.s;
  }
  function args(parse){
    const values=[];
    if(!eat(")")){
      do {values.push(parse());} while(eat(","));
      need(")");
    }
    return values;
  }
  // Each variable resolves to a slot in a lexical frame.
  function expression(scope, level=1){
    const t=peek();
    let a;
    if(eat("(")){a=expression(scope);need(")");}
    else if(eat("-")||eat("!")) a={t,op:"unary",x:expression(scope,7)};
    else if(/^[0-9"]/.test(t.s)||["true","false"].includes(t.s)){
      i++;
      let value;
      try{value=JSON.parse(t.s);}catch{fail(t,"Littéral invalide");}
      if(typeof value==="number"&&!Number.isFinite(value))fail(t,"Nombre hors limites");
      const unit=typeof value==="number"&&units.includes(peek().s)?tokens[i++].s:"";
      a={t,op:"literal",value,unit};
    }else{
      const id=name();
      if(eat("(")){
        a={t,op:"call",id,items:args(()=>expression(scope))};calls.push(a);
      }else{
        if(!scope.has(id))fail(t,"Variable inconnue "+id);
        a={t,op:"load",slot:scope.get(id)};
      }
    }
    while(priorities.get(peek().s)>=level){
      const op=tokens[i++];
      a={t:op,op:"binary",a,b:expression(scope,priorities.get(op.s)+1)};
    }
    return a;
  }
  function block(parent,inside,root=false){
    const scope=new Map(parent), code=[];
    if(!root)need("{");
    while(peek().s!=="<fin>"&&(root||peek().s!=="}")){
      const t=peek();
      if(root&&eat("fn")){
        const id=name();need("(");
        const params=args(name);
        if(new Set(params).size!==params.length)fail(t,"Paramètre en double");
        if(functions.has(id)||arities.has(id))fail(t,"Fonction déjà définie");
        const slots=new Map(params.map((p,j)=>[p,j]));
        functions.set(id,{params,code:block(slots,true)});
        continue;
      }
      if(eat("if")||eat("while")){
        const test=expression(scope), yes=block(scope,inside);
        const no=t.s==="if"&&eat("else")?block(scope,inside):[];
        code.push({t,op:t.s,test,yes,no});continue;
      }
      if(eat("return")){
        if(!inside)fail(t,"return hors fonction");
        code.push({t,op:"return",x:expression(scope)});
      }else if(t.s==="let"||tokens[i+1]?.s==="="){
        const fresh=eat("let"),id=name();need("=");
        if(fresh&&scope.has(id))fail(t,"Nom déjà déclaré "+id);
        const x=expression(scope);
        if(!scope.has(id))scope.set(id,scope.size);
        code.push({t,op:"store",slot:scope.get(id),x});
      }else code.push({t,op:"drop",x:expression(scope)});
      if(!eat(";")&&peek().line===tokens[i-1].line&&!["}","<fin>"].includes(peek().s))
        fail(peek(),"Saut de ligne ou ; attendu");
    }
    if(!root)need("}");
    return code;
  }
  const main=block(new Map(),false,true);
  for(const c of calls){
    const n=arities.get(c.id)??functions.get(c.id)?.params.length;
    if(n===undefined)fail(c.t,"Fonction inconnue "+c.id);
    if(n!==-1&&n!==c.items.length)fail(c.t,c.id+" attend "+n+" argument(s)");
  }
  return {main,functions:Array.from(functions)};
}

// Structured instruction interpreter. No execution of source as JavaScript.
function execute(program,host={},limit=100000){
  const functions=new Map(program.functions);
  let steps=0,depth=0,printed=0;
  function tick(t){if(++steps>limit)fail(t,"Budget d’étapes dépassé");}
  function number(t,n,u=""){
    if(!Number.isFinite(n))fail(t,"Résultat numérique non fini");
    return {n,u};
  }
  function numeric(t,v){
    if(typeof v!=="object"||!v)fail(t,"Nombre attendu");
    return v;
  }
  function bool(t,v){if(typeof v!=="boolean")fail(t,"Booléen attendu");return v;}
  function string(t,v){if(typeof v!=="string")fail(t,"Texte attendu");return v;}
  function format(v){return typeof v==="object"?v.n+(v.u?" "+v.u:""):String(v);}
  function same(t,a,b){
    if(numeric(t,a).u!==numeric(t,b).u)fail(t,"Unités incompatibles");
  }
  function binary(t,a,b){
    const op=t.s;
    if(op==="=="||op==="!="){
      if(typeof a==="object"&&typeof b==="object")same(t,a,b);
      const eq=typeof a==="object"?a.n===b?.n:a===b;
      return op==="=="?eq:!eq;
    }
    if(op==="+"&&typeof a==="string"){
      if(a.length+string(t,b).length>1000000)fail(t,"Texte trop long");
      return a+b;
    }
    const {n:x,u}=numeric(t,a),{n:y,u:v}=numeric(t,b);
    if(op==="*"){
      if(u&&v)fail(t,"Produit d’unités non pris en charge");
      return number(t,x*y,u||v);
    }
    if((op==="/"||op==="%")&&y===0)fail(t,"Division par zéro");
    if(op==="/"){
      if(!v||u===v)return number(t,x/y,v?"":u);
      if(u==="km"&&v==="h")return number(t,x/y,"km/h");
      fail(t,"Quotient d’unités non pris en charge");
    }
    same(t,a,b);
    switch(op){
      case "+":return number(t,x+y,u);
      case "-":return number(t,x-y,u);
      case "%":return number(t,x%y,u);
      case "<":return x<y;
      case ">":return x>y;
      case "<=":return x<=y;
      case ">=":return x>=y;
    }
  }
  function call(t,id,values){
    const [a,b,c]=values;
    if(functions.has(id)){
      if(++depth>128)fail(t,"Profondeur maximale dépassée");
      const result=run(functions.get(id).code,values);
      depth--;
      if(result===undefined)fail(t,"return manquant dans "+id);
      return result;
    }
    if(id==="print"){
      const line=values.map(format).join(" ");
      if((printed+=line.length+1)>100000)fail(t,"Sortie trop longue");
      (host.print||console.log)(line);return true;
    }
    if(id==="assert"){if(!bool(t,a))fail(t,"Assertion échouée");return true;}
    if(id==="text")return format(a);
    if(id==="field"){
      const obj=JSON.parse(string(t,a)),key=string(t,b);
      if(obj===null||typeof obj!=="object"||!Object.hasOwn(obj,key))fail(t,"Champ absent");
      const v=obj[key];
      if(typeof v==="number")return number(t,v);
      if(typeof v==="string"||typeof v==="boolean")return v;
      return JSON.stringify(v);
    }
    if(id==="bar"){
      if(!host.bar)fail(t,"Graphique réservé à Studio");
      if(numeric(t,b).u||b.n<0||b.n>100)fail(t,"Valeur de 0 à 100 attendue");
      return host.bar(string(t,a),b.n);
    }
    if(["os","arch","list","read","write","put","get","api","pack","unpack","key","pointer","device","gpu"].includes(id)){
      if(!host[id])fail(t,"Accès indisponible : "+id);
      const fields=values.map(v=>string(t,v));
      try{return host[id](...fields);}catch(e){fail(t,e.message);}
    }
    const scalar=v=>{
      if(numeric(t,v).u)fail(t,"Nombre sans unité attendu");
      return v.n;
    };
    const {n,u}=numeric(t,a);
    if(id==="fx"){
      if(!units.slice(2).includes(u)||!units.slice(2).includes(c)||scalar(b)<=0)
        fail(t,"Devise ou taux invalide");
      return number(t,n*b.n,c);
    }
    if(id==="round"){
      const d=scalar(b);
      if(!Number.isInteger(d)||d<0||d>12)fail(t,"Décimales attendues de 0 à 12");
      return number(t,Number(n.toFixed(d)),u);
    }
    if(id==="abs")return number(t,Math.abs(n),u);
    if(id==="min"||id==="max"){same(t,a,b);return number(t,Math[id](n,b.n),u);}
    return number(t,Math[id](...values.map(scalar)));
  }
  function evaluate(e,frame){
    const {t,op}=e;tick(t);
    if(op==="literal")return typeof e.value==="number"?number(t,e.value,e.unit):e.value;
    if(op==="load")return frame[e.slot];
    if(op==="call")return call(t,e.id,e.items.map(x=>evaluate(x,frame)));
    if(op==="unary"){
      const v=evaluate(e.x,frame);
      return t.s==="!"?!bool(t,v):number(t,-numeric(t,v).n,v.u);
    }
    const a=evaluate(e.a,frame);
    if(t.s==="&&")return bool(t,a)&&bool(t,evaluate(e.b,frame));
    if(t.s==="||")return bool(t,a)||bool(t,evaluate(e.b,frame));
    return binary(t,a,evaluate(e.b,frame));
  }
  function run(code,frame){
    for(const s of code){
      tick(s.t);
      if(s.op==="while"||s.op==="if"){
        const test=()=>bool(s.t,evaluate(s.test,frame));
        if(s.op==="while"){
          while(test()){
            const v=run(s.yes,frame);
            if(v!==undefined)return v;
          }
        }else{
          const v=run(test()?s.yes:s.no,frame);
          if(v!==undefined)return v;
        }
      }else{
        const v=evaluate(s.x,frame);
        if(s.op==="return")return v;
        if(s.op==="store")frame[s.slot]=v;
      }
    }
  }
  run(program.main,[]);
  return steps;
}
if(typeof module!=="undefined")module.exports={compile,execute};
