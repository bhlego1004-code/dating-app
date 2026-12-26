// claude.ai 밖에서 열었을 때 AI 호출을 우리 서버(/api/sample)로 보낸다.
(()=>{if(window.claude)return;
const b64=blob=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok({type:blob.type||'image/jpeg',data:r.result.split(',')[1]});r.onerror=no;r.readAsDataURL(blob)});
async function sample(input,opts={}){
  const res=await fetch('/api/sample',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({prompt:String(input),images:await Promise.all((opts.images||[]).map(b64))})});
  if(!res.ok)throw new Error('ai '+res.status);
  return res.json();
}
sample.json=async(input,opts)=>{const {text}=await sample(input,opts);return JSON.parse(text.slice(text.search(/[[{]/),Math.max(text.lastIndexOf('}'),text.lastIndexOf(']'))+1))};
window.claude={use:async name=>name==='sample'?sample:null};
})();
