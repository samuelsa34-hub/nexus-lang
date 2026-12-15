// Device requests are available only from a dedicated click, never from .nx code.
const sensors=new Map();
let lastKey="aucune",position="inconnue",bars=0;
const zone=$("zone");
zone.onkeydown=e=>{lastKey=e.key;};
zone.onpointermove=e=>{position=Math.round(e.offsetX)+","+Math.round(e.offsetY);};
function bar(label,value){
  if(++bars>50)throw Error("Maximum de 50 barres");
  const row=document.createElement("p"),meter=document.createElement("meter");
  meter.min=0;meter.max=100;meter.value=value;
  row.append(label+" ",meter," "+value+" %");
  $("bars").append(row);
  return true;
}
async function compute(){
  const adapter=await navigator.gpu?.requestAdapter();
  if(!adapter)throw Error("GPU indisponible");
  const dev=await adapter.requestDevice();
  try{
    const storage=dev.createBuffer({size:16,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC});
    const result=dev.createBuffer({size:16,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ});
    const module=dev.createShaderModule({code:
      "@group(0) @binding(0) var<storage,read_write> v:array<u32>;"+
      "@compute @workgroup_size(4) fn main(@builtin(global_invocation_id) id:vec3<u32>){"+
      "let x=id.x+1u; v[id.x]=x*x;}"});
    const pipeline=await dev.createComputePipelineAsync({layout:"auto",compute:{module,entryPoint:"main"}});
    const group=dev.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:storage}}]});
    const encoder=dev.createCommandEncoder(),pass=encoder.beginComputePass();
    pass.setPipeline(pipeline);pass.setBindGroup(0,group);pass.dispatchWorkgroups(1);pass.end();
    encoder.copyBufferToBuffer(storage,0,result,0,16);
    dev.queue.submit([encoder.finish()]);
    await result.mapAsync(GPUMapMode.READ);
    const value=new Uint32Array(result.getMappedRange()).join(", ");
    result.unmap();
    if(value!=="1, 4, 9, 16")throw Error("Calcul invalide");
    return value;
  }finally{dev.destroy();}
}
async function probe(id){
  if(id==="gpu")return compute();
  if(id==="usb")return (await navigator.usb.getDevices()).length+" autorisation(s)";
  if(id==="bluetooth")return await navigator.bluetooth.getAvailability()?"disponible":"indisponible";
  const stream=await navigator.mediaDevices.getUserMedia({video:id==="camera",audio:id==="micro"});
  stream.getTracks().forEach(track=>track.stop());
  return "test réussi, flux fermé";
}
for(const id of ["camera","micro","usb","bluetooth","gpu"]){
  $(id).onclick=async()=>{
    $("probe").textContent="Test en cours";
    let value;
    try{value=await probe(id);}catch(e){value="refus ou indisponibilité ("+e.name+")";}
    sensors.set(id,value);$("probe").textContent=id+" — "+value;
  };
}
const lab={bar,key:()=>lastKey,pointer:()=>position,
  device:id=>sensors.get(id)||"non testé",gpu:()=>sensors.get("gpu")||"non testé"};
