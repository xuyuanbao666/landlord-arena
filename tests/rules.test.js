const test=require('node:test'),assert=require('node:assert/strict'),R=require('../rules.js');
const deck=R.deck();function cards(rs){const c=Array(15).fill(0);return rs.map(r=>deck.filter(x=>x.r===r)[c[r]++]);}
const cases=[[[0],'single'],[[0,0],'pair'],[[0,0,0],'triple'],[[0,0,0,1],'tripleSingle'],[[0,0,0,1,1],'triplePair'],[[0,1,2,3,4],'straight'],[[0,0,1,1,2,2],'doubleStraight'],[[0,0,0,1,1,1],'plane'],[[0,0,0,1,1,1,2,3],'planeSingle'],[[0,0,0,1,1,1,2,2],'planeSingle'],[[0,0,0,1,1,1,2,2,3,3],'planePair'],[[0,0,0,0,1,1],'fourSingle'],[[0,0,0,0,1,1,2,2],'fourPair'],[[0,0,0,0],'bomb'],[[13,14],'rocket']];
test('54 unique cards',()=>{assert.equal(deck.length,54);assert.equal(new Set(deck.map(c=>c.id)).size,54)});
for(const [rs,type] of cases)test('pattern '+type+' '+rs.join(','),()=>assert.equal(R.classify(cards(rs)).type,type));
test('reject invalid and compare same-length only',()=>{assert.equal(R.classify(cards([8,9,10,11,12])),null);assert.equal(R.classify(cards([0,1,2,4,5])),null);assert.equal(R.classify(cards([0,0,0,1,2])),null);assert.equal(R.beats(R.classify(cards([1,2,3,4,5,6])),R.classify(cards([0,1,2,3,4]))),false);assert.equal(R.beats(R.classify(cards([0,0,0,0])),R.classify(cards([14]))),true);assert.equal(R.beats(R.classify(cards([13,14])),R.classify(cards([12,12,12,12]))),true);assert.equal(R.beats(R.classify(cards([1,1])),R.classify(cards([0,0]))),true)});
test('legalMoves matches classifier exhaustively on random 12-card hands',()=>{let seed=23;const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);for(let i=0;i<10;i++){const h=R.shuffle(deck,rand).slice(0,12),actual=new Set(R.legalMoves(h).map(m=>R.counts(m.cards).join(''))),expected=new Set();for(let mask=1;mask<(1<<h.length);mask++){const a=h.filter((_,j)=>mask&(1<<j));if(R.classify(a))expected.add(R.counts(a).join(''))}assert.deepEqual(actual,expected)}});
test('100 complete simulated AI rounds: legal plays, no card loss, termination',()=>{let seed=92;const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);for(let round=0;round<100;round++){const d=R.shuffle(deck,rand),landlord=round%3,h=[d.slice(0,17),d.slice(17,34),d.slice(34,51)];h[landlord].push(...d.slice(51));let turn=landlord,trick=null,passes=0,steps=0,played=[];while(h.every(a=>a.length)){assert.ok(++steps<200,'round must finish');const team=turn!==landlord?[0,1,2].find(s=>s!==turn&&s!==landlord):null;const m=R.chooseMove(h[turn],trick?.pattern||null,{teammateLeading:team!==null&&trick?.seat===team,teammateRemaining:team===null?17:h[team].length,opponentMin:turn===landlord?Math.min(...h.filter((_,i)=>i!==landlord).map(x=>x.length)):h[landlord].length});if(m){assert.ok(R.beats(R.classify(m.cards),trick?.pattern||null));const ids=new Set(m.cards.map(c=>c.id));assert.ok(m.cards.every(c=>h[turn].some(x=>x.id===c.id)));played.push(...m.cards);h[turn]=h[turn].filter(c=>!ids.has(c.id));trick={seat:turn,pattern:m.pattern};passes=0;turn=(turn+1)%3;}else{assert.ok(trick,'cannot pass when leading');if(++passes===2){turn=trick.seat;trick=null;passes=0;}else turn=(turn+1)%3;}}assert.equal(new Set([...played,...h.flat()].map(c=>c.id)).size,54);assert.equal(played.length+h.flat().length,54)}});

test('yield to a teammate with one or two cards left, even on easy', () => {
  const lead = R.classify(cards([1]));
  for (const difficulty of ['easy', 'normal']) {
    for (const teammateRemaining of [1, 2]) {
      assert.equal(R.chooseMove(cards([3, 6, 8]), lead, {
        teammateLeading: true, teammateRemaining, difficulty
      }), null);
    }
  }
});

test('go out immediately even when a teammate is leading', () => {
  const move = R.chooseMove(cards([4, 4]), R.classify(cards([3, 3])), {
    teammateLeading: true, teammateRemaining: 1
  });
  assert.equal(move.pattern.type, 'pair');
  assert.equal(move.cards.length, 2);
});

test('block an opponent with one remaining card using the highest available single', () => {
  const hand = cards([3, 6, 8]);
  const lead = R.classify(cards([0]));
  assert.equal(R.chooseMove(hand, lead, { opponentMin: 1 }).pattern.rank, 8);
  assert.equal(R.chooseMove(hand, lead, { opponentMin: 3 }).pattern.rank, 3);
});

test('lead a pair instead of giving the last opponent a single', () => {
  const move = R.chooseMove(cards([2, 2, 8]), null, { opponentMin: 1 });
  assert.equal(move.pattern.type, 'pair');
  assert.equal(move.pattern.rank, 2);
});
