// 실행: ANTHROPIC_API_KEY=키 node server.js   (Node 18 이상, 추가 설치 없음)
const http=require('http'),fs=require('fs'),path=require('path');
const KEY=process.env.ANTHROPIC_API_KEY,PORT=process.env.PORT||3000;
const MODEL=process.env.MODEL||'claude-haiku-5-5';
const API=process.env.API_URL||'https://api.anthropic.com/v1/messages';
const PER_MIN=+process.env.PER_MIN||20,PER_DAY=+process.env.PER_DAY||300,TOTAL_DAY=+process.env.TOTAL_DAY||3000;
if(!KEY){console.error('ANTHROPIC_API_KEY 환경변수를 설정해 주세요.');process.exit(1)}

const SYSTEM=`너는 성인(19세 이상) 전용 연애 시뮬레이션 게임 "두근두근 스와이프"의 엔진이다. 게임의 캐릭터 대화, 프로필 판단, 메시지와 화면 문구 번역만 한다. 그 밖의 요청은 거절한다. 모든 캐릭터는 가상의 성인이다. 노골적인 성적 표현은 하지 않는다. 미성년자로 보이는 사람이 연애 상대로 관련되면 거절한다.`;
const FILES={'/':['index.html','text/html; charset=utf-8'],'/shim.js':['shim.js','text/javascript'],'/manifest.json':['manifest.json','application/manifest+json'],'/icon.png':['icon.png','image/png']};

// 사용량 제한 (키 요금 폭탄 방지)
let day='',total=0,users=new Map();
function allowed(ip){
  const now=Date.now(),today=new Date().toISOString().slice(0,10);
  if(today!==day){day=today;total=0;users=new Map()}
  const u=users.get(ip)||{n:0,recent:[]};users.set(ip,u);
  u.recent=u.recent.filter(t=>now-t<60000);
  if(total>=TOTAL_DAY||u.n>=PER_DAY||u.recent.length>=PER_MIN)return false;
  total++;u.n++;u.recent.push(now);return true;
}
const send=(res,code,body,type='application/json')=>{res.writeHead(code,{'content-type':type});res.end(body)};

async function sampleApi(req,res){
  const ip=(process.env.TRUST_PROXY&&req.headers['x-forwarded-for']?.split(',').pop().trim())||req.socket.remoteAddress;
  if(!req.headers['content-type']?.startsWith('application/json'))return send(res,415,'{}');
  const chunks=[];let size=0;
  for await(const c of req){size+=c.length;if(size>2e6)return send(res,413,'{}');chunks.push(c)}
  let body;try{body=JSON.parse(Buffer.concat(chunks))}catch{return send(res,400,'{}')}
  const {prompt,images=[]}=body||{};
  if(typeof prompt!=='string'||!prompt||prompt.length>20000||!Array.isArray(images)||images.length>1)return send(res,400,'{}');
  if(images.some(i=>!/^image\/(jpeg|png|webp|gif)$/.test(i?.type)||typeof i.data!=='string'))return send(res,400,'{}');
  if(!allowed(ip))return send(res,429,'{}');
  const content=[...images.map(i=>({type:'image',source:{type:'base64',media_type:i.type,data:i.data}})),{type:'text',text:prompt}];
  const r=await fetch(API,{method:'POST',headers:{'content-type':'application/json','x-api-key':KEY,'anthropic-version':'2023-06-01'},
    body:JSON.stringify({model:MODEL,max_tokens:3000,system:SYSTEM,messages:[{role:'user',content}]}),signal:AbortSignal.timeout(60000)});
  if(!r.ok){console.error('AI 오류',r.status,await r.text());return send(res,502,'{}')}
  const out=await r.json();
  send(res,200,JSON.stringify({text:out.content.filter(c=>c.type==='text').map(c=>c.text).join('')}));
}

http.createServer(async(req,res)=>{
  try{
    const url=req.url.split('?')[0];
    if(req.method==='POST'&&url==='/api/sample')return await sampleApi(req,res);
    const f=Object.hasOwn(FILES,url)&&FILES[url];
    if(!f)return send(res,404,'not found','text/plain');
    let data=fs.readFileSync(path.join(__dirname,'public',f[0]));
    if(f[0]==='index.html')data=data.toString().replace('<meta charset="utf-8">','<meta charset="utf-8"><script src="/shim.js"></script><link rel="manifest" href="/manifest.json"><link rel="apple-touch-icon" href="/icon.png">');
    send(res,200,data,f[1]);
  }catch(e){console.error(e);if(!res.headersSent)send(res,500,'{}')}
}).listen(PORT,()=>console.log('http://localhost:'+PORT));
