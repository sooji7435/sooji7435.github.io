// 툴박스 안에서 바로 도는 웹앱 두 개
import{$,h,svg,U,load,save,open,toast,copy,today,uid}from'./core.js';

/* 데모 1: 포모도로 */
const M={f:'집중',s:'짧은 휴식',l:'긴 휴식'};
let T={mode:'f',end:0,left:1500,done:0,day:today(),len:25,...load('timer',{})},running='',snd;
const total=()=>({f:T.len,s:5,l:15})[T.mode]*60, left=()=>T.end?Math.max(0,Math.ceil((T.end-Date.now())/1000)):T.left;
const mmss=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
const mode=m=>{T.mode=m;T.end=0;T.left=total()};
function beep(){try{[0,.25,.5].forEach(t=>{const o=snd.createOscillator(),g=snd.createGain(),n=snd.currentTime+t;o.frequency.value=t===.5?880:660;g.gain.setValueAtTime(.18,n);g.gain.exponentialRampToValueAtTime(.001,n+.22);o.connect(g).connect(snd.destination);o.start(n);o.stop(n+.23)})}catch{}}
function finish(){const was=T.mode;if(was==='f'){T.done++;mode(T.done%4?'s':'l')}else mode('f');save('timer',T);beep();toast(was==='f'?`집중 완료. ${M[T.mode]} 시간입니다`:'휴식 끝. 다시 집중할 시간입니다');if(running==='focus')focusApp()}
function focusApp(){if(T.day!==today()){T.day=today();T.done=0}
 $('#app').innerHTML=`<div class="seg">${Object.entries(M).map(([k,n])=>`<button data-act="tmode" data-id="${k}" aria-pressed="${T.mode===k}">${n}</button>`).join('')}</div>
 <div class="dial"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="88" fill="none" stroke-width="13" style="stroke:light-dark(#f6cfc6,#5a2419)"/><circle id="ring" cx="100" cy="100" r="88" fill="none" stroke-width="13" stroke-linecap="round" pathLength="100" transform="rotate(-90 100 100)" style="stroke:light-dark(#d2371e,#ff6a4d)"/></svg><div><b id="clock" role="timer"></b><span>오늘 ${T.done}번 집중</span></div></div>
 <div class="ctl"><button data-act="treset">초기화</button><button class="play" data-act="tplay">${T.end?'일시정지':left()<total()?'계속':'시작'}</button><button data-act="tskip">건너뛰기</button></div>
 <div class="len"><span>집중 시간</span><div><button data-act="tlen" data-n="-5" aria-label="5분 줄이기">−</button><b>${T.len}분</b><button data-act="tlen" data-n="5" aria-label="5분 늘리기">+</button></div></div>`;tick()}
function tick(){if(T.end&&left()<=0)return finish();const c=$('#clock');if(!c||running!=='focus')return;c.textContent=mmss(left());$('#ring').style.strokeDasharray=`${100*left()/total()} 200`}
setInterval(tick,250);

/* 데모 2: 메모 */
let notes=load('notes',null),open1='',nq='';
if(!Array.isArray(notes))notes=[{id:'n1',t:'출시 전 확인할 것\n아이콘 크기, 개인정보 처리방침 링크, 다크 모드 화면',at:Date.now()-3600e3},{id:'n2',t:'앱 아이디어\n영수증을 찍으면 월별로 모아 주는 웹앱',at:Date.now()-90000e3}];
const when=t=>new Date(t).toLocaleString('ko-KR',{month:'long',day:'numeric',hour:'numeric',minute:'2-digit'});
function noteList(){const l=notes.filter(n=>n.t.toLowerCase().includes(nq.toLowerCase())).sort((a,b)=>b.at-a.at);$('#notes').innerHTML=l.map(n=>{const[a,...b]=n.t.trim().split('\n');return `<button data-act="nopen" data-id="${h(n.id)}"><b>${h(a)||'새 메모'}</b><span>${h(b.join(' ').trim())||'추가 내용 없음'}</span><span>${when(n.at)}</span></button>`}).join('')||`<p class="dim" style="text-align:center;padding:40px 0">${nq?'찾는 메모가 없습니다':'첫 메모를 적어 보세요'}</p>`}
function memoApp(){const n=notes.find(n=>n.id===open1);
 if(n){$('#app').innerHTML=`<div class="tools"><button class="pill big" data-act="nback">목록</button><span style="display:flex;gap:8px"><button class="pill big" data-act="ncopy">복사</button><button class="pill big bad" data-act="ndel">삭제</button></span></div><textarea id="note" aria-label="메모 내용" placeholder="첫 줄이 제목이 됩니다">${h(n.t)}</textarea><p class="dim small" id="nst">${n.t.length}자 · 자동 저장</p>`;$('#note').focus()}
 else{$('#app').innerHTML=`<div class="tools"><h2>메모</h2><button class="pill main" data-act="nnew">새 메모</button></div><label class="find" style="flex:none;margin-top:12px">${svg('<circle cx="11" cy="11" r="7"/><path d="M16.500 16.500 21 21"/>')}<input id="nq" type="search" placeholder="메모 검색" aria-label="메모 검색" value="${h(nq)}"></label><div class="notes" id="notes"></div>`;noteList()}}
const dropEmpty=()=>{notes=notes.filter(n=>n.t.trim());open1='';save('notes',notes)};
export function run(a){if(!a?.demo_key)return;running=a.demo_key;const d=$('#run');d.className=a.demo_key;d.innerHTML=`<div class="status"><span>${h(a.name)}</span><button class="x" data-act="close" aria-label="앱 닫기">${svg(U.x)}</button></div><div class="app" id="app"></div>`;open('#run');a.demo_key==='focus'?focusApp():memoApp()}
$('#run').addEventListener('close',()=>{if(running==='memo')dropEmpty();running=''});

export const demoActions={
 tmode:i=>{mode(i);save('timer',T);focusApp()},treset:()=>{mode(T.mode);save('timer',T);focusApp()},
 tskip:()=>{mode(T.mode==='f'?'s':'f');save('timer',T);focusApp()},
 tplay:()=>{if(T.end){T.left=left();T.end=0}else{T.end=Date.now()+T.left*1000;try{snd=snd||new AudioContext();snd.resume()}catch{}}save('timer',T);focusApp()},
 tlen:(i,n)=>{const fresh=!T.end&&T.mode==='f'&&T.left===total();T.len=Math.min(60,Math.max(5,T.len+n));if(fresh)T.left=total();else if(T.mode==='f'){mode('f')}save('timer',T);focusApp()},
 nnew:()=>{const n={id:uid(),t:'',at:Date.now()};notes.push(n);open1=n.id;nq='';memoApp()},nopen:i=>{open1=i;memoApp()},nback:()=>{dropEmpty();memoApp()},
 ncopy:()=>copy($('#note').value,'메모를 복사했습니다'),
 ndel:()=>{const b=notes;notes=notes.filter(n=>n.id!==open1);open1='';save('notes',notes);memoApp();toast('메모를 삭제했습니다',()=>{notes=b;save('notes',notes);if(running==='memo')memoApp()})}
};
export function demoInput(t){
 if(t.id==='nq'){nq=t.value;noteList()}
 if(t.id==='note'){const n=notes.find(n=>n.id===open1);n.t=t.value;n.at=Date.now();save('notes',notes);$('#nst').textContent=`${n.t.length}자 · 자동 저장`}
}
