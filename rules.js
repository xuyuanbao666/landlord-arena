/* 斗地主：纯规则引擎，同时支持浏览器与 Node.js。 */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.DDZ=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const ranks=['3','4','5','6','7','8','9','10','J','Q','K','A','2','小王','大王'];
const suits=['♠','♥','♣','♦'];
const labels={single:'单张',pair:'对子',triple:'三张',tripleSingle:'三带一',triplePair:'三带二',straight:'顺子',doubleStraight:'连对',plane:'飞机',planeSingle:'飞机带单',planePair:'飞机带对',fourSingle:'四带二单',fourPair:'四带二对',bomb:'炸弹',rocket:'王炸'};
function deck(){return ranks.flatMap((label,r)=>r<13?suits.map((suit,s)=>({id:r*4+s,r,label,suit})): [{id:52+r-13,r,label,suit:'★'}]);}
function sort(cards){return [...cards].sort((a,b)=>a.r-b.r||a.id-b.id);}
function shuffle(cards,rand=Math.random){const a=[...cards];for(let i=a.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function counts(cards){const c=Array(15).fill(0);for(const x of cards)c[x.r]++;return c;}
function classify(cards){
  const n=cards.length;if(!n)return null;
  if(new Set(cards.map(x=>x.id)).size!==n||cards.some(x=>!Number.isInteger(x.r)||x.r<0||x.r>14))return null;
  const c=counts(cards);if(c.some((v,r)=>v>(r<13?4:1)))return null;
  const keys=c.map((v,r)=>v?r:-1).filter(r=>r>=0),by=k=>keys.filter(r=>c[r]===k);
  const result=(type,rank,span=1)=>({type,rank,span,length:n,label:labels[type]});
  const consecutive=ks=>ks.length>0&&ks[ks.length-1]<=11&&ks.every((r,i)=>r===ks[0]+i);
  if(n===2&&c[13]===1&&c[14]===1)return result('rocket',14);
  if(keys.length===1){const names={1:'single',2:'pair',3:'triple',4:'bomb'};return names[n]?result(names[n],keys[0]):null;}
  if(n===4&&by(3).length===1)return result('tripleSingle',by(3)[0]);
  if(n===5&&by(3).length===1&&by(2).length===1)return result('triplePair',by(3)[0]);
  if(n>=5&&keys.length===n&&consecutive(keys))return result('straight',keys.at(-1),n);
  if(n>=6&&n%2===0&&keys.length===n/2&&by(2).length===keys.length&&consecutive(keys))return result('doubleStraight',keys.at(-1),keys.length);
  if(n>=6&&n%3===0&&keys.length===n/3&&by(3).length===keys.length&&consecutive(keys))return result('plane',keys.at(-1),keys.length);
  for(const [wing,type] of [[1,'planeSingle'],[2,'planePair']]){
    if(n%(3+wing))continue;const span=n/(3+wing);if(span<2||span>12)continue;
    for(let start=12-span;start>=0;start--){const end=start+span-1;if(!Array.from({length:span},(_,i)=>c[start+i]===3).every(Boolean))continue;
      const rest=c.filter((_,r)=>r<start||r>end);
      // 单翅允许同点数两张，不允许翅膀使用飞机主体点数。
      if(wing===1&&rest.reduce((a,b)=>a+b,0)===span)return result(type,end,span);
      if(wing===2&&rest.every(x=>x===0||x===2)&&rest.filter(x=>x===2).length===span)return result(type,end,span);
    }
  }
  if(n===6&&by(4).length===1)return result('fourSingle',by(4)[0]);
  if(n===8&&by(4).length===1&&by(2).length===2)return result('fourPair',by(4)[0]);
  return null;
}
function beats(next,prev){if(!next)return false;if(!prev)return true;if(next.type==='rocket')return prev.type!=='rocket';if(prev.type==='rocket')return false;if(next.type==='bomb'&&prev.type!=='bomb')return true;if(prev.type==='bomb'&&next.type!=='bomb')return false;return next.type===prev.type&&next.length===prev.length&&next.span===prev.span&&next.rank>prev.rank;}
function legalMoves(hand,prev=null){
  const groups=Array.from({length:15},()=>[]);sort(hand).forEach(c=>groups[c.r].push(c));
  const out=[],seen=new Set(),pick=(r,n)=>groups[r].slice(0,n),rks=groups.map((g,r)=>g.length?r:-1).filter(r=>r>=0);
  function add(cards){const p=classify(cards);if(!beats(p,prev))return;const key=counts(cards).join('');if(seen.has(key))return;seen.add(key);out.push({cards:sort(cards),pattern:p});}
  // Enumerate rank multisets, not card identities. Suits never affect legality.
  function wings(base,amount,pair){const forbidden=new Set(base.map(c=>c.r));const allowed=rks.filter(r=>!forbidden.has(r)&&groups[r].length>=(pair?2:1));
    function walk(i,left,extra){if(!left){add([...base,...extra]);return;}if(i===allowed.length)return;const r=allowed[i],max=pair?1:Math.min(left,groups[r].length);for(let n=0;n<=Math.min(max,left);n++)walk(i+1,left-n,[...extra,...pick(r,n*(pair?2:1))]);}
    walk(0,amount,[]);
  }
  for(const r of rks){const size=groups[r].length;for(let k=1;k<=size;k++)add(pick(r,k));
    if(size>=3){const base=pick(r,3);wings(base,1,false);wings(base,1,true);}
    if(size===4){const base=pick(r,4);wings(base,2,false);wings(base,2,true);}
  }
  if(groups[13].length&&groups[14].length)add([...groups[13],...groups[14]]);
  for(const [width,min] of [[1,5],[2,3],[3,2]])for(let start=0;start<=11;start++){
    let base=[];for(let end=start;end<=11&&groups[end].length>=width;end++){
      base=[...base,...pick(end,width)];const span=end-start+1;if(span<min)continue;add(base);
      if(width===3){if(hand.length>=span*4)wings(base,span,false);if(hand.length>=span*5)wings(base,span,true);}
    }
  }
  return out;
}
function chooseMove(hand,prev,context={}){
  const moves=legalMoves(hand,prev);if(!moves.length)return null;
  const finish=moves.find(m=>m.cards.length===hand.length);if(finish)return finish;
  const {teammateLeading=false,opponentMin=17,difficulty='normal',teammateRemaining=17}=context;
  if(prev&&teammateLeading){if(teammateRemaining<=2)return null;if(difficulty!=='easy')return null;}
  const c=counts(hand);
  function score(m){const p=m.pattern,n=m.cards.length,t=counts(m.cards);const bomb=p.type==='bomb'||p.type==='rocket';let s=n*(prev?2:5)-p.rank*(prev?0.85:0.35);
    if(bomb)s-=opponentMin<=2?3:24;
    for(let r=0;r<15;r++)if(t[r]){if(c[r]===4&&t[r]<4)s-=8;if(c[r]===3&&t[r]<3)s-=3;if(c[r]===2&&t[r]===1)s-=2;if(r>=12&&p.type!=='rocket')s-=2;}
    if(!prev&&opponentMin===1&&p.type==='single')s-=18;
    if(prev&&opponentMin===1&&p.type==='single')s+=p.rank*2.2;
    if(hand.length-n<=2)s+=12;
    return s;
  }
  if(difficulty==='easy'){moves.sort((a,b)=>b.cards.length-a.cards.length||a.pattern.rank-b.pattern.rank);return moves[0];}
  return moves.sort((a,b)=>score(b)-score(a))[0];
}
function bidStrength(hand){const c=counts(hand);let s=c[14]*4+c[13]*3+c[12]*2+c[11]*0.6;for(let r=0;r<=12;r++)if(c[r]===4)s+=4;else if(c[r]===3)s+=0.8;if(c[13]&&c[14])s+=3;return s;}
return {ranks,suits,labels,deck,sort,shuffle,counts,classify,beats,legalMoves,chooseMove,bidStrength};
});
