"use strict";
// Deliberately small numeric subset. No raw identifiers or strings enter Rust.
module.exports=function emit(ir){
  function reject(node){throw Error("Hors cible Rust, ligne "+node.t.line);}
  function expr(e){
    if(e.op==="literal"&&!e.unit&&typeof e.value==="number")return String(e.value)+"_f64";
    if(e.op==="load")return "v"+e.slot;
    if(e.op==="unary"&&e.t.s==="-")return "(-"+expr(e.x)+")";
    if(e.op==="binary"&&["+","-","*","/","%"].includes(e.t.s))
      return "finite("+expr(e.a)+" "+e.t.s+" "+expr(e.b)+")";
    reject(e);
  }
  if(ir.functions.length)throw Error("Fonctions non prises en charge sur la cible Rust");
  const lines=['fn finite(x:f64)->f64 { assert!(x.is_finite(), "non fini"); x }','fn main(){'];
  for(const s of ir.main){
    if(s.op==="store")lines.push("    let v"+s.slot+" = "+expr(s.x)+";");
    else if(s.op==="drop"&&s.x.op==="call"&&s.x.id==="print"&&s.x.items.length===1)
      lines.push('    println!("{}", '+expr(s.x.items[0])+');');
    else reject(s);
  }
  return lines.join("\n")+"\n}\n";
};
