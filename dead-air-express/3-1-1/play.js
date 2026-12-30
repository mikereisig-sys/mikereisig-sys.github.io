const railwayTouchPhone=(/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)||navigator.maxTouchPoints>0||matchMedia('(pointer: coarse)').matches)&&Math.min(screen.width,screen.height)<880;
const TRACKS={"after":"media/after.mp3","call":"media/call.mp3","carbon":"media/carbon.mp3","current":"media/current.mp3","last0":"media/last0.wav","last1":"media/last1.wav","last2":"media/last2.wav","last3":"media/last3.wav","last4":"media/last4.wav","last5":"media/last5.wav","room0":"media/room0.wav","room1":"media/room1.wav","room10":"media/room10.wav","room2":"media/room2.wav","room3":"media/room3.wav","room4":"media/room4.wav","room5":"media/room5.wav","room6":"media/room6.wav","room7":"media/room7.wav","room8":"media/room8.wav","room9":"media/room9.wav","score":"media/score.mp3","slip":"media/slip.mp3","train":"media/train.mp3","voice0":"media/voice0.wav","voice1":"media/voice1.wav","voice10":"media/voice10.wav","voice13":"media/voice13.wav","voice14":"media/voice14.wav","voice15":"media/voice15.wav","voice16":"media/voice16.wav","voice17":"media/voice17.wav","voice18":"media/voice18.wav","voice19":"media/voice19.wav","voice2":"media/voice2.wav","voice20":"media/voice20.wav","voice21":"media/voice21.wav","voice22":"media/voice22.wav","voice23":"media/voice23.wav","voice24":"media/voice24.wav","voice25":"media/voice25.wav","voice26":"media/voice26.wav","voice27":"media/voice27.wav","voice28":"media/voice28.wav","voice29":"media/voice29.wav","voice3":"media/voice3.wav","voice30":"media/voice30.wav","voice33":"media/voice33.wav","voice34":"media/voice34.wav","voice35":"media/voice35.wav","voice36":"media/voice36.wav","voice37":"media/voice37.wav","voice38":"media/voice38.wav","voice39":"media/voice39.wav","voice4":"media/voice4.wav","voice40":"media/voice40.wav","voice41":"media/voice41.wav","voice42":"media/voice42.wav","voice43":"media/voice43.wav","voice44":"media/voice44.wav","voice45":"media/voice45.wav","voice5":"media/voice5.wav","voice6":"media/voice6.wav","voice7":"media/voice7.wav","voice8":"media/voice8.wav","voice9":"media/voice9.wav"};
/* The hand board in Nine's parcel car. Only completed calls appear on
   the referral slip that travels with Twelve. No clock, microphone or network. */
const TrunkLine=(()=>{
 'use strict';
 const stops=[0,3,7],letters='ABCD';
 const titles=['Collect from Clover','The other caller','I’ll accept'];
 const labels=['Mercy Hill','Blackpine line hut','Saltglass exchange'];
 const rules=['Join identical rings.','The hill relay plays each ring backwards. Read the right side from the end.','The bay relay swaps short and long. Keep the order and change every mark.'];
 const names=['match','reverse','invert'];
 const active=s=>s?.rules===21&&s.phase==='report'&&stops.includes(s.i);
 const turn=(k,line)=>k===0?line:k===1?[...line].reverse().join(''):[...line].map(c=>c==='1'?'0':'1').join('');
 function job(seed,k){
  let n=(seed+2719*(k+1))>>>0;
  const pick=size=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return Math.floor(n/4294967296*size)};
  const choose=a=>a.splice(pick(a.length),1)[0];
  const size=k===0?3:4,len=k===0?3:4;
  const bits=Array.from({length:(1<<len)-2},(_,i)=>(i+1).toString(2).padStart(len,'0'));
  const calls=Array.from({length:size},()=>choose(bits));
  // Include at least one ring whose order changes on the hill.
  if(k===1&&calls.every(v=>turn(k,v)===v))calls[0]=choose(bits.filter(v=>turn(k,v)!==v));
  let order;
  do{
   const ix=calls.map((_,i)=>i);
   order=calls.map(()=>choose(ix));
  }while(order.every((v,i)=>v===i));
  const sockets=order.map(i=>turn(k,calls[i]));
  return {size,k,calls,sockets,rule:rules[k],type:names[k],right:calls.map(v=>sockets.indexOf(turn(k,v)))}
 }
 const current=s=>stops.indexOf(s.i);
 const state=(s,k=current(s))=>s.trunk?.[k]||{pairs:Array(k===0?3:4).fill(-1),lit:false,hints:0,send:0};
 const solved=(q,a)=>q.right.every((v,i)=>v===a.pairs[i]);
 const choices=s=>stops.map((_,k)=>state(s,k).send);
 const code=s=>choices(s).reduce((a,n,i)=>a+n*3**i,0);
 const decode=(n=0)=>stops.map((_,i)=>Math.floor(n/3**i)%3);
 const packet=n=>n===undefined||Number.isInteger(n)&&n>=0&&n<27;
 const int=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
 function valid(s){
  if(s.trunk===undefined)return true;
  if(s.rules!==21||!s.trunk||typeof s.trunk!=='object'||Array.isArray(s.trunk))return false;
  for(const [key,a] of Object.entries(s.trunk)){
   if(!/^[012]$/.test(key)||!a||!s.history[stops[+key]]||s.history[stops[+key]].ending)return false;
   const q=job(s.seed,+key);
   if(!Array.isArray(a.pairs)||a.pairs.length!==q.size||!a.pairs.every(v=>int(v,-1,q.size-1)))return false;
   const connected=a.pairs.filter(v=>v>=0);
   if(connected.length!==new Set(connected).size||typeof a.lit!=='boolean'||!int(a.hints,0,q.size)||!int(a.send,0,2)||a.send&&!a.lit||a.lit&&!solved(q,a))return false
  }
  return true
 }
 function patch(s,op,l,r){
  if(!active(s))return false;
  const k=current(s),q=job(s.seed,k),a=state(s);
  if(a.lit||a.send)return false;
  const pair=(i,j)=>{const old=a.pairs.indexOf(j);if(old!==-1)a.pairs[old]=-1;a.pairs[i]=j};
  if(op==='join'&&int(l,0,q.size-1)&&int(r,0,q.size-1))pair(l,r);
  else if(op==='clear')a.pairs.fill(-1);
  else if(op==='guide'){
   const i=q.right.findIndex((v,i)=>a.pairs[i]!==v);
   if(i<0)return false;pair(i,q.right[i]);a.hints=Math.min(q.size,a.hints+1)
  }else if(op==='ring'&&solved(q,a))a.lit=true;
  else return false;
  (s.trunk??={})[k]=a;return true
 }
 const dialog=(s,k=current(s))=>{
  const [a,b]=choices(s);
  const intro=[
   'Mercy Hill. A woman in a red slicker is fishing for a dime in a jar of laundry tokens. The battery will hold for one message.',
   a===1?'Sam Cho, the man who refused the charges, has a second call from Clover. It was placed in 1953.':a===2?'Sam Cho has the laundry address. While he’s writing it down the very same pay phone rings in from 1953.':'Sam Cho, the line foreman, has two calls from the same pay phone in Mercy. One dialled through a switchboard that closed in 1953.',
   b===1?'Sam wants his daughter at the laundry. Through the last circuit out of the bay you hear a snap turning in a dryer.':b===2?'The crew has mended the cable as far as the coin laundry. Sam wants to call his daughter Elsie.':'At Saltglass a man asks for his daughter, Elsie Cho, at the Mercy Hill laundry. He knows the number by heart.'
  ][k];
  const who=k===0?'Elsie Cho':'Sam Cho';
  const quote=[
   'Dad’s at the line hut in Blackpine. Say you have a collect call from Clover. He’ll refuse it. Clover was our cat. It means I’m home safe. Or give him the address. We’ve got six people here who can’t walk down.',
   (a===0?'My girl always calls collect from Clover. I say no. Costs us nothing. ':'')+'That other call’s my wife. Hear her trying to get the dime out? I buried her eleven years ago. I’d like to sit here a minute. Could you leave her on?',
   'My girl used to call collect from Clover. Our cat. I’d refuse the charges and know she was safe. Twenty-two years of Sundays. Tell her this time I’ve got the money.'
  ][k];
  const options=[
   [
    ['Give the name','Keep their Sunday arrangement. Save the line battery.','“Absolutely not,” her father says, much too loudly. He keeps the receiver off the hook long enough for you to hear him call down the hall. “She’s in.”'],
    ['Give the address','Put the six at the laundry on the relief list. Use the line battery.','You give the street and number. Sam spells the name of the street twice. “Did you happen to catch the name of the woman who called?”']
   ],
   [
    ['Leave her on','Let Sam listen. One echo will follow the train.', 'Three sharp clinks. A woman says, “Oh, for heaven’s sake.” Sam laughs until he has to set the phone down. When he picks it up he says, “She used a hairpin.”'],
    ['Patch the line crew','Release the wire for repairs. The crew can spare a fuse.','“Go ahead, repair,” he says. His voice has gone official. A canvas bag comes through the window. There’s a fuse inside, wrapped in the Sunday funnies.']
   ],
   [
    ['Put them through',a===1?'Use the battery you saved at Mercy.':b===2?'The crew has bridged the break. The line is free.':'Fit a spare contact. Costs one part.', '“Did you eat?” he asks. “Have you got your tablets?” she asks at the same time. They try again. Again they get it exactly wrong. You lift your finger off the clock.'],
    ['Call collect from Clover','Let her know he’s safe in the family code. No charge.', '“I won’t accept it,” Elsie says. Then, very quietly, “Do you think you could ask him to ring me again next Sunday?”']
   ]
  ][k];
  if(k===1&&s.parts===12)options[1][1]='Release the wire for repairs. Your parts locker is full.';
  return {intro,who,quote:k===2&&a?'I’ve turned her down every Sunday for twenty-two years. Tell her this time I’ve got the money.':quote,options}
 };
 function terms(s,k,id){
  if(k===1&&id===1)return {delta:{noise:1},lock:s.noise>=5?'Too much echo for an open line':''};
  if(k===1&&id===2)return {delta:{parts:s.parts<12?1:0},lock:''};
  if(k===2&&id===1&&state(s,0).send!==1&&state(s,1).send!==2)return {delta:{parts:-1},lock:s.parts<1?'Needs one spare part':''};
  return {delta:{},lock:''}
 }
 function transmit(s,id){
  if(!active(s)||!int(id,1,2))return false;
  const k=current(s),a=state(s),t=terms(s,k,id);
  if(!a.lit||a.send||t.lock)return false;
  for(const [field,diff] of Object.entries(t.delta))s[field]+=diff;
  a.send=id;
  return true
 }
 function note(n,i){
  const [a,b,c]=decode(n);
  if(i===5&&b)return b===1?'A hairpin lies on the telephone shelf at Blackpine. The tip is bright where it’s been scraping at something.':'The new splice on the cable is wrapped in a page of the Sunday funnies.';
  if(i===8&&a)return a===2?'At Mercy the driver of the relief bus hands you a list of six names. The paper smells of hot cotton.':'A woman in a red slicker is helping six people onto the laundry truck. She has the cat’s name stitched inside her cuff.';
  if(i===9&&b===1)return 'On a stool by the pay phone a young woman is straightening a hairpin. Three sharp clinks. You know what she’s going to say.';
  if(i===18&&c)return c===1?'Two people have run up a telephone bill for an hour and nineteen minutes. The charge clerk has put it down as a test of the line.':'A booking for Sunday waits in the exchange. Neither party will accept the charges. The clerk has given them the same time every week.';
  return ''
 }
 function winter(n){
  const [a,b,c]=decode(n);
  if(!n)return '';
  if(c===1)return 'Sam and Elsie have put in a claim against the company for a dime. Between them they’ve spent sixty-eight cents on stamps. The last letter came with a drawing of the cat.';
  if(c===2)return 'On Sunday at six, the operator puts a call through to each end of the valley. Without fail, two people tell her they can’t afford to talk. She gives them a minute to say so.';
  if(b===1)return 'Sam Cho asks for a copy of just the sound of the hairpin. The lady who does the copying sends him the dime as well.';
  return 'Every telephone on Mercy Hill works again except the one at the laundry. Sam takes his wash there on Sundays. It’s forty miles each way.'
 }
 return {stops,titles,labels,letters,active,current,job,state,choices,patch,solved,dialog,terms,transmit,valid,code,packet,decode,note,winter}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=TrunkLine;

/* Room tone. Order of cuts is order of encounter. A private moment gets
   a line in the notebook and contributes no audio to the player's master. */
const Pocket=(()=>{
 'use strict';
 const ids=[3,4,5,6,7,8,13,15,16,17,18];
 const stops=[0,1,7,3,3,5,0,5,5,20,5];
 const flags=['nell','kit','agnes','mill','rosa','julian'];
 const sheets=[
 {
  title:'All done',start:28,
  action:'Nell has borrowed a basin and a spoon from the dining car. The littlest boy is sitting on the floor beside her, in a shirt long enough to trip him.',
  voice:'He’ll have a fit if you say he’s well enough to leave. “All done” is what we say when we mean that he can go home. Except he can’t, can he?',
  beat:'The boy draws a star in the mist on the window, then lifts a finger like a bandleader. Nell pours a little water and taps the spoon on the rim for him.',
  sound:'Water pours. A spoon rings twice on an enamel basin.',
  take:'Make him a copy',leave:'Give him the spoon',
  first:'He listens with both palms clamped over the earphones. A great deal of water seems to be pouring into his head. He asks for it again.',
  last:'On the second tap the boy lifts his hands and conducts the rest of the train. Nell applauds very quietly with two fingers.',
  private:'He holds the spoon by the wrong end and gives the basin a terrible whack. A little white chip comes off. Nell turns the basin round to hide it from the steward.',
  echo:['In the next delivery of paper cups to Mercy every single rim has the same words on it in blue pencil. ALL DONE.','The steward’s morning count comes in one spoon short. The shortage is charged to the conductor, who tips you a wink.']
 },
 {
  title:'Five after four',start:0,
  action:'Kit slides down in his seat and taps the steam pipe four times with the toe of his boot. A moment later the far end of the coach answers.',
  voice:'That’s Mrs. Pye in the end seat. We’re taking a vote. She wants the heat off. I want it on. There’s just the two of us and she beats me every time.',
  beat:'The fifth knock arrives. Kit pulls his shirt up over his nose to hide a grin.',
  sound:'Four knocks on a hollow panel. A pause. Five knocks come back.',
  take:'Keep the ballot',leave:'Go cast a vote',
  first:'Kit takes the machine down the aisle. You can hear him making a very fair argument that a second Kit is entitled to vote.',
  last:'“I wouldn’t have laid out a whole tape for her,” Kit says. Mrs. Pye’s answer comes out of his shirt pocket.',
  private:'Mrs. Pye hands you her ballot, a hot water bottle with a split in its neck. By the time Kit gets back with a patch you’ve voted twice each way.',
  echo:['At Hartwell somebody has chalked a score on the boiler casing. PYE 10. LYLE 9. ABSTAIN 1.','The patch on the bottle is cut from the inside of an apprentice’s cap.']
 },
 {
  title:'Two kinds of dark',start:28,
  action:'Agnes takes the lamp chimney out of her bag in an old football sock. She rolls it between her palms to warm it.',
  voice:'Cold glass will split when you light the wick. I used to put the glass up my jumper. Oh, I was a picture. Eight years old and shaped like a pear.',
  beat:'She gives you the box of matches and shows you how to feel for the notch without looking.',
  sound:'A rattle and a dry scratch. The glass settles on its brass rim.',
  take:'Keep the lesson',leave:'Try with your eyes shut',
  first:'The matchbox on the tape sounds as big as a coal scuttle. “Good,” says Agnes. “There’s no hearing it up there in the wind.”',
  last:'She makes you play it twice. “That little clink. That’s the bit where you can take both hands away.”',
  private:'“Warmer,” she tells you. “Warmer. Oh, you’ve gone right past it now.” When you open your eyes, she’s holding the lamp a good foot to the left.',
  echo:['The keeper leaves a note in the lantern room. Put a sock on the new chimney. The long blue one.','By the lamp somebody has made a second notch for a left hand.']
 },
 {
  title:'Something square',start:5,
  action:'Vern puts a cedar wedge under the leg of the table. The coffee stops climbing out of the cups. He takes the wedge out and tries again.',
  voice:'Of course it works. Look at the grain, though. Any weight on that tip and it’ll split. I’ll be the first one off this train and you’ll say, where’s that useless bugger with his tools?',
  beat:'He braces the cedar against his thigh and takes a shaving so thin the light comes through it.',
  sound:'The soft rasp of a hand plane, then wood on wood.',
  take:'Record the fitting',leave:'Give him your menu',
  first:'Vern makes you stop the machine so he can sharpen the blade. “You can hear the nick.” He listens again. “Well, I can.”',
  last:'You catch the wedge going in. Vern lays both hands on the table and grins as the silverware rattles on every table but his.',
  private:'He folds the menu into eighths. He shoves it under the short leg with his boot and pockets the cedar. “Don’t let the boys see.”',
  echo:['The school sends a letter of thanks to the man who fixed the scoring table. Vern writes back with a list of all the other things that need doing.','On the gym floor, under the coffee urn, the North Coast Railway is still offering sole in lemon butter.']
 },
 {
  title:'The short way home',start:11,
  action:'Rosa draws a map on the back of a flour sack label. She gives every house two doors. The house beside the church has three.',
  voice:'Here’s the front, here’s the alley. That little one’s for the milk. My dad forgot his key once. My mother stood inside and watched him try to get his shoulders through.',
  beat:'Her pencil goes back to the house. You can see where she has rubbed a hole in the paper.',
  sound:'A pencil scratches in short strokes. Paper opens with a snap.',
  take:'Keep the pencil strokes',leave:'Hold the edges together',
  first:'Rosa counts the strokes on the recording. “You draw a house for him and there he goes trying the milk door again.”',
  last:'A fireman looks round at the sound of the paper tearing. Rosa hands him the map and asks him to check the back lanes. He knows which lanes.',
  private:'You keep the paper taut while she traces the door on your thumb. There’s a little brass hook at the top, just inside. The house is still warm.',
  echo:['Every address in the captain’s notebook has two ways out. One little square by the church has three.','Beneath your thumbnail, even after a good scrub at the school, a pencil line.']
 },
 {
  title:'The blank key',start:31,
  action:'Julian has taken the back off your recorder. One key is shorter than the rest. He tests it with the rubber end of a pencil.',
  voice:'My wife painted this bit white so I could feel the thickness of the paint. Clever woman. I had to pretend it worked for eleven years.',
  beat:'The spring takes its time. He waits with the pencil raised. At last the key jumps up.',
  sound:'A firm mechanical click. A second click. The last one comes late.',
  take:'Keep a test copy',leave:'Paint the key again',
  first:'“Two clicks. Very little in it on that machine.” He will have the back off it again the minute you turn away.',
  last:'The long wait puts a look of enormous satisfaction on his face. “Eleven years,” he says. “And here she is, right again.”',
  private:'You find some white enamel in the washroom. He lets you put on three coats, then shuts his eyes and finds the key every time.',
  echo:['In the relay stores the short key is listed as SERVICEABLE. Someone has gone back and underlined it.','There is a white crescent on Julian’s cuff. He will find it in a week and wonder where he’s been painting.']
 },

 {
  title:'Feathering',start:6,
  action:'June has brought a reel from the boat shop. No label. She runs it between two pencils, pulls off a few inches and lays the dark ribbon over the head of your machine.',
  voice:'There. When he lifts the blade flat it carries water. I kept telling him he’d have to take the turn out of his wrist. He kept getting me wet.',
  beat:'Something knocks on a gunwale. You put out a hand to stop the boat tipping.',
  sound:'Wood knocks against a boat. A little wash of water. Drops fall separately.',
  take:'Keep a few seconds',leave:'Wind it back for her',
  first:'“You can tell which oar it is. I put leather round the other one.” She shows you the pale scar on her wrist where she pulled the awl through.',
  last:'“That’s my bit,” June says when the water starts to drip. “That’s the water running down the back of my shirt.”',
  private:'For six stops of the pencil June follows the movement with her eyes. Then she holds out her hand for the tape. She has fallen asleep before you get the lid back on.',
  echo:['At the ferry slip June rolls the oar a quarter turn and lets the water come off in one long sheet.','Somebody has finally put a label on the reel from the boat shop. AFTERNOON.']
 },
 {
  title:'The old block',start:4,
  action:'Eli lays a small wooden pulley on your knee. Across its cheek, in soft lead, someone has worked out the long division of seven by eleven.',
  voice:'Seven dollars. Eleven men. My first job was a piano on the third floor of the Mercer. We lifted it clean out the front window. Then we had to find out where it was going.',
  beat:'He threads a length of rope through. The pawl sticks until he hits it with his open hand.',
  sound:'The wheel chatters. Rope drags through the block and the catch lets go.',
  take:'Keep the sound of the lift',leave:'Finish the division',
  first:'“You can feel it in your teeth, can’t you? Five of us had our mouths open all the way down. Me, I was praying.”',
  last:'The rope slips freely. Eli turns the pulley over in his hands. “The lady who bought it lived on the fourth.”',
  private:'Sixty-three cents apiece. Seven cents left over. “Good,” says Eli. “We’ve been trying to get that to come out even since the Fourth of July.”',
  echo:['On the notice board at Mercy there is an offer to move a piano. Ground floors preferred.','Rolled in the dinner napkin with your name on it, seven bright pennies.']
 },
 {
  title:'Hold for the caller',start:3,
  action:'Ira asks to borrow the receiver. With two fingers she lifts the little forks it rests on. She puts them down again. They move independently.',
  voice:'The left one told the exchange you were finished. The right one stopped the clock. On Fridays we used to give the men on the hill a minute with their pay still in their pockets.',
  beat:'She presses the right fork. The little brass wheels in the box turn and turn. Then she lets it go.',
  sound:'Two quick clicks and a long one. The little mechanism resets and repeats.',
  take:'Keep the demonstration',leave:'Give her a minute',
  first:'Ira tells you the name of the woman who taught her. You reach for a pencil. She spells it twice and stays to check the spelling.',
  last:'She calls the chief operator an old thief in a tone of deep affection. It occurs to you that she might mean herself.',
  private:'You take her place at the switch. She calls a man in Yakima and listens to him describe, at some length, a pear he has just eaten.',
  echo:['The wall of the exchange carries a new list of operators. At the head of it is a name in Ira’s careful block capitals.','A box of pears arrives from Yakima, each in a twist of green paper. There is one for you.']
 },
 {
  title:'Date received',start:12,
  action:'Hal empties his pockets to find a handkerchief. Out come three rubber stamps in a tobacco tin. He tries each on a clean page of your pad.',
  voice:'My daughter liked the little one. She’d come in Saturdays. Once I got the whole month’s coal signed for by a rabbit named Susan.',
  beat:'Three circles in violet ink. The last one has a break at the bottom. He rubs the gap with his thumb.',
  sound:'Three heavy stamps, each softer than the one before.',
  take:'Keep an impression',leave:'Tear out the page for him',
  first:'On the first blow he bends almost double with laughter. “I paid that invoice. Nobody said a thing.”',
  last:'“That’s the one.” He unscrews the little handle so you can see a small tooth mark. “She’s got two of her own now.”',
  private:'You hand over the sheet. “Thank you.” He folds it twice and slips it behind the photograph in his wallet. His handkerchief is in the other pocket.',
  echo:['The division office receives a request that it search the county fuel records for the signature of Susan Rabbit.','A folded page lies in the tobacco tin. Three violet circles, with long ears added to the smallest.']
 },
 {
  title:'One standing up',start:27,
  action:'Della sets out the good cups. You can tell they’re the good ones because she wipes the lipstick off each rim before it goes down.',
  voice:'When a man went on strike we’d turn his cup over. Kept his place. Some mornings I used to come in and the counter looked like a row of little white bums.',
  beat:'She makes two stacks. One cup stays upright in the gap between them.',
  sound:'A clatter of thick china. A single cup, then the second stack.',
  take:'Keep the counter open',leave:'Ask for a refill',
  first:'“Turn it up.” The plates clatter again. “There’s the Saturday rush. We used to do twelve dozen eggs before the second whistle.”',
  last:'She runs her finger round the rim of the last cup. It has a little chip. “I could pick that one out in my sleep.”',
  private:'Della pours the coffee straight into your old cup and leaves the good one where it is. You sit with her until the coffee goes cold.',
  echo:['The diner reopens with six stools. Seven cups hang from their hooks behind the counter.','Della has put a little strip of tape along the counter. It marks the place where you sat.']
 }
 ];
 const valid=(m,end,last=26)=>m===undefined||Array.isArray(m)&&m.length<=(end?5:6)&&new Set(m.map(v=>v?.id)).size===m.length&&m.every((v,j)=>v&&Number.isSafeInteger(v.id)&&v.id>=(end?6:0)&&v.id<=(end?10:5)&&Number.isSafeInteger(v.cut)&&v.cut>=0&&v.cut<=34&&Number.isSafeInteger(v.stop)&&v.stop>=stops[v.id]&&v.stop<=last&&(!j||v.stop>=m[j-1].stop));
 const all=v=>[...v?.origin?.pocket||[],...v?.pocket||[]];
 const get=(v,id)=>all(v).find(k=>k.id===id);
 // The decisive sound occurs at a different time in each take.
 const boundary=[14,10,10,22,23,19,14,11,21,18,15];
 const message=(id,cut)=>cut===0?sheets[id].private:cut<=boundary[id]?sheets[id].first:sheets[id].last;
 const echo=(v,id)=>{
  const mark=get(v,id);
  return mark?sheets[id].echo[Number(!mark.cut)]:''
 };
 const decision=(a,n,cut,stop)=>{
  if(get(a,n)||!sheets[n]||!Number.isInteger(stop)||!Number.isInteger(cut)||cut<0||cut>34)return false;
  const next=[...(a.pocket||[]),{id:n,cut,stop}];
  if(!valid(next,!!a.origin,stop))return false;
  a.pocket=next;return true
 };
 return {ids,flags,sheets,valid,all,get,message,echo,decision}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Pocket;

/* Westbound Train 12. Each tin is left in the unlocked diesel cage
   on the near platform. These people travel on the other train. */
const Relief=(()=>{
 'use strict';
 const jobs=[
  {i:4,name:'Flood line',fuel:2,people:4,place:'Spillway',letter:'There are four lock keepers on the roof of the pump house. I can come in on the maintenance tracks if you leave us two cans at the dam.',
   dispatch:'Boone leaves two cans behind the wheelhouse. A horn answers across the reservoir.',
   answer:'Four keepers safe. One of them carried a bowl of goldfish up the ladder. Every fish made it.'},
  {i:5,name:'Snow sheds',fuel:3,people:6,place:'Ridge',letter:'Six of the relay crew spent the night shoveling out the cut. Now they can’t feel their hands. We can put a hot car under the shed roof for three cans.',
   dispatch:'Boone slings three cans onto the plow platform. Someone has left a pair of knitted gloves on top.',
   answer:'Six inside. The youngest has his hands around the coffee pot. We’ve put another one on to boil.'},
  {i:6,name:'The quarry school',fuel:4,people:8,place:'Narrows',letter:'Seven pupils and a teacher by the stone loader. They took all the little flags out of the atlas to mark the path. Four cans will get us up the grade.',
   dispatch:'Boone paints a white 12 on all four cans. A tiny paper flag is tucked under one of the caps.',
   answer:'All eight aboard. They’ve put the flags back in the atlas. There’s a new one where the railway meets the sea.'}
 ];
 const at=i=>jobs.find(r=>r.i===i);
 const done=(b,i)=>b?.['special'+i]===true;
 const manifest=b=>jobs.filter(j=>done(b,j.i));
 const safe=b=>manifest(b).reduce((sum,r)=>sum+r.people,0);
 const available=s=>s?.rules===21&&s.phase==='play'&&!!at(s.i);
 const canSend=s=>available(s)&&!done(s.flags,s.i)&&s.fuel>at(s.i).fuel;
 function send(s){
  if(!canSend(s))return false;
  const j=at(s.i);
  s.fuel-=j.fuel;s.flags['special'+s.i]=true;
  return true
 }
 return {jobs,at,done,manifest,safe,available,canSend,send}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Relief;

/* Night Mail. Optional, self-contained inquiries on the same railway.
   The timetable controls the evidence. A passenger can vouch for it,
   or the railway has a written copy if the seat is empty. */
const NightMail=(()=>{
 'use strict';
 const books=[
  {
   name:'The brass swallow',paper:'Works parcel  71',ink:'#982e21',symbol:'bird',
   pitch:'A brass bird keeps turning up in the wrong toolbox. Find its maker.',
   intro:'To the person who taught a lump of brass to fly. No street. No town. There is a very small bird inside the envelope, and a keyhole under one wing.',
   file:[
    [1,'stamp','The tool crib',3,'nell','Nell Ward','The stores ledger',
     'The bird has three stamps under its wing. Five punches hang in the Hartwell tool crib. Put the right three back on the die.',
     'My father took a file to that wing until it balanced on his thumbnail. He kept his punches in the same order every night.',
     'The underside swings open. Inside, in pencil, somebody has written “Upstairs, above the Blackpine laundry.”'],
    [3,'window','The laundry lights',4,'kit','Kit Lyle','The rent collector’s card',
     'The house above the laundry has sixteen identical windows. One of them belongs to the woman who used to wind the bird every evening.',
     'I know that place. We apprentices called it the birdhouse. If the brass bird was at the sash, there would be soup upstairs.',
     'A woman leans out with a watchmaker’s lens. “He made it for the boy on the tunnel shift. His hands shook too hard to whistle.” She drops a strip of music-box paper.'],
    [6,'roll','A song without words',6,'mill','Vern Hale','The tunnel timekeeper’s slip',
     'A set of pins is missing from the bird’s drum. Roll the paper against the punch marks and find the original tune.',
     'I worked below that boy. When he turned the key, you could put a hand on the rail and feel the notes all the way through the mountain.',
     'The bird sings. A gray-haired man gets up in the lamp room. He was the boy. “I’ve got two excellent ears now,” he says. “Give it to somebody who needs it.”']
   ],
   ends:[
    ['The engine shop','Let the fitters copy the tiny governor. They will stay to mend the train.',{hp:2,parts:1},'A better governor',
     'We made your little wheel the size of a dinner plate. The governor holds at last. Your swallow sits on the shelf above the lathe. Every man on the night shift winds it once before he takes his coat off.','The fitters at No. 2'],
    ['The waiting children','Play the bird for the children in the station shelter. The wire quiets down.',{noise:-2},'Where it winters',
     'We decided to leave the window open a little, just in case. This morning the bird was in the same spot. Sam says it has chosen us for the winter. Please tell the man with the good ears.','Alice, on behalf of Room Four']
   ]
  },{
   name:'A place for two',paper:'Returned print  06',ink:'#17655c',symbol:'chair',
   pitch:'A supper photograph comes back with two empty chairs and tomorrow’s postmark.',
   intro:'Please bring the enclosed photograph back to the table where it was taken. The two vacant places are still set. The cook has kept the soup warm since 1953.',
   file:[
    [0,'window','A square of light',2,'','Tomás Reyes','The meal register',
     'The photograph was taken from a Mercy Junction boarding house. Match the window in the corner of the print to the building across the cut.',
     'I carried dinners up those steps when I was a boy. The cook put the same little figures in the panes so we could find the right family.',
     'The landlady sends down a tin of old negatives. The table was at the dam workers’ canteen. There is a place card in the tin, folded twice.'],
    [4,'roll','Two seat checks',7,'rosa','Rosa Bell','The evacuation roll',
     'Half a seat check is stapled to the card. The other half comes from the dam’s evacuation train. Match the punched edges.',
     'We used those checks in the old flood drill. The card went in your pocket. The stub stayed in a box where the water couldn’t reach it.',
     'Two young cooks gave up their seats for a pair of stranded line workers. On the back of the check are the words “Gone downriver by boat. Keep our places.”'],
    [7,'stamp','The last kitchen',5,'agnes','Agnes Ward','The pilot’s kitchen notebook',
     'Every kitchen on the waterfront stamps its lunch tins. Rebuild the sequence on the lid in the photograph and the pilot can find the cooks.',
     'I have been sending a pan down to that kitchen every Sunday. The cooks still argue about who ought to wash up.',
     'The two cooks are alive. They have spent thirty years feeding the search crews. The pilot has room for the cooks or their two full fuel cans on the tender’s last trip.']
   ],
   ends:[
    ['Bring the cooks','Make room at a table in the passenger car.',{people:2},'A place for two',
     'There was more room at the table than we remembered. Somebody had been keeping the chairs apart with a third place setting. We fed that one too. Here is the photograph again. Keep it this time.','Mae and Una'],
    ['Bring the fuel','The cooks stay to feed the pilot crew. Bring back their reserve cans.',{fuel:2},'The pilot’s breakfast',
     'Dear conductor, our canteen has moved to the wheelhouse. Somebody drew our old table on the charts and made everyone sign round the edge. The chairs are spoken for. Come early if you want breakfast.','Mae and Una, afloat']
   ]
  },{
   name:'The thirteenth bell',paper:'Service inquiry  13',ink:'#364c75',symbol:'bell',
   pitch:'An extra bell sounds at midnight. The same fault killed a signalman thirty years ago.',
   intro:'Please strike twelve bells at midnight. If the tower answers with a thirteenth, trace the circuit to its source. Do not send a man up the ladder.',
   file:[
    [2,'roll','The watchman’s strip',4,'kit','Kit Lyle','The bridge watch book',
     'The weigh house has two clock circuits. Match the test strip to the bridge register to see which one is sending a pulse uphill.',
     'I’ve seen a bridge clock lose time in the cold. I’ve never seen one give time back.',
     'The fault is in a circuit marked PRIVATE. The lead leaves the bell tower, crosses the gorge and climbs up to Aerial No. 5.'],
    [5,'stamp','The private line',3,'nell','Nell Ward','The night operator’s index',
     'There are five forwarding marks on a dusty junction box. Restore the three that carried private calls down to the sea.',
     'A child in my ward got to ring his father every midnight. We were told it was a special concession. I never saw it on a bill.',
     'The extra bell is a call from the children’s ward to a signalman at Last Light. A line that was supposed to ring in a bedroom was wired into the tower alarm.'],
    [8,'window','The room by the sea',8,'julian','Julian Ames','The keeper’s circuit map',
     'One bedroom still has a working bell. Locate it in the signalmen’s quarters before the final broadcast.',
     'The tower had a fault all right. Every night a man climbed the ladder to cut the power. Every morning somebody put the line back.',
     'The signalman’s grown son is waiting at the window. He has listened to his own childhood voice for thirty years. “May I take the last call,” he asks, “or shall we let the whole street hear him?”']
   ],
   ends:[
    ['A private line','Connect the room directly. Clear two echo before the final signal.',{noise:-2},'Good night, Dad',
     'The first thing I heard was a small boy saying he was afraid. I wanted to tell him he would grow old. Instead I sat for a while and breathed into the receiver, the way my father used to. The tower has been quiet ever since.','Peter Vale'],
    ['All the windows','Ring the street. The last watchman hears the call and comes aboard.',{people:1},'The answering street',
     'At the thirteenth stroke we all put our lamps in the windows. Up in the tower, Mr. Gray saw them and came down. I had never heard him laugh. Who would have thought it would be such a high sound?','Peter Vale']
   ]
  }
 ];
 const marks=['anchor','fir','star','key','wheel'];
 const num=(k,n)=>((k%n)+n)%n;
 const all=n=>Array.from({length:n},(_,i)=>i);
 function dice(seed,id,step){
  let v=(seed+Math.imul(id*7+step+1,0x9e3779b9))>>>0;
  for(let k=0;k<5;k++)v=(Math.imul(v,1664525)+1013904223)>>>0;
  return n=>{
   v=(Math.imul(v,1664525)+1013904223)>>>0;
   return Math.floor((v/4294967296)*n)
  }
 }
 function shuffle(xs,next){
  const out=xs.slice();
  for(let n=xs.length;n>1;n--){let j=next(n);[out[j],out[n-1]]=[out[n-1],out[j]]}
  return out
 }
 function stamps(next,id){
  let [a,b,c,d,e]=shuffle(all(5),next),rev=next(2),back=next(2);
  const pair=back?[b,a]:[a,b],target=rev?[c,...pair]:[...pair,c];
  const order=back?'right':'left';
  const rule='The '+marks[a]+' goes immediately to the '+order+' of the '+marks[b]+'.';
  const left='The '+marks[c]+' cannot go at the '+(rev?'right':'left')+' end.';
  const skip='Leave out the '+marks[d]+' and the '+marks[e]+'.';
  const clues=id===2?[left,rule,skip]:id===1?[skip,left,rule]:[rule,skip,left];
  return {kind:'stamp',target,clues,hint:'Set the two adjacent stamps down as a pair. There’s only one place the third stamp can go once you know which end is forbidden.'}
 }
 function windows(next,id){
  // Rows are numbered upwards. Each motif occurs once in each row and column.
  const syms=shuffle(all(4),next),cols=shuffle(all(4),next),rows=shuffle(all(4),next);
  const grid=rows.map(a=>cols.map(b=>syms[(a+b)%4]));
  const floor=next(4),row=grid[floor],column=next(4),t=next(4);
  const rise=(floor===3||floor!==0&&next(2))?1:-1,source=floor-rise;
  const step=(column===3||column!==0&&next(2))?1:-1;
  const witness=marks[row[column-step]],anchor=marks[grid[source][t]];
  const instruction='On that floor, take the window immediately '+(step===1?'right':'left')+' of the '+witness+'.';
  const direction=rise>0?'up':'down';
  let words='Find the '+anchor+' in column '+(t+1)+'.';
  let second='Move one floor '+direction+' from there.';
  if(id===2){
   words='Count '+(4-t)+' column'+(t===3?'':'s')+' from the right. Find the '+anchor+' in that column.';
   second='The room is one floor '+(rise===1?'above':'below')+' that mark.'
  }else if(id===0){
   words='The print is reversed. It shows a '+anchor+' in column '+(4-t)+', counting from the left.';
   second='Undo the mirror and find that mark on the building. Go one floor '+direction+'.'
  }
  return {kind:'window',grid,target:[floor*4+column],clues:[words,second,instruction],
   hint:(id===0?'A mirror trades columns 1 and 4, 2 and 3. ':'')+'Find the starting picture in just one column. Count floors from the bottom. On the new floor use the last clue to pick a neighbor.'}
 }
 // Six ten-column strips with no rotational or mirror symmetry.
 const strips=['0000010111','0000100111','0000101011','0001001011','0001001101','0001010011'];
 function read(strip,pose=0){
  return all(10).map(j=>strip[pose<10?num(j-pose,10):num(pose-j-1,10)])
 }
 function roll(next,id){
  const strip=read(strips[next(6)].split('').map(Number),next(20));
  const patterns=all(20).map(k=>read(strip,k));
  let possible=[],fixed;
  // Group the alignments by the exact columns they punch in common.
  // Only offer jobs with a unique physical solution.
  for(let pass=0;pass<25&&!possible.length;pass++){
   let holes=pass===24?[0,1,2,3,5]:shuffle(all(10),next).slice(0,5);
   fixed=all(10).map(j=>+holes.includes(j));
   const overlaps=patterns.map(row=>row.flatMap((v,n)=>v&&fixed[n]?[n+1]:[]).join(','));
   for(let j=1;j<20;j++){
    let key=overlaps[j];
    if(key.split(',').length!==(id===2?3:2)||overlaps.indexOf(key)!==overlaps.lastIndexOf(key))continue;
    possible.push({pose:j,hits:key.split(',').map(Number)})
   }
  }
  if(!possible.length)throw Error('No unique alignment');
  const {pose,hits}=possible[next(possible.length)];
  const order=shuffle(hits,next);
  const clues=[
   'Both strips must be open in exactly '+(id===2?'three':'two')+' columns.',
   'One match is at '+order[0]+'.',
   'The '+(id===2?'other two matches are at '+order[1]+' and '+order[2]:'other match is at '+order[1])+'.'
  ];
  return {kind:'roll',fixed,strip,target:[pose],clues,hint:'Slide the lower strip to put a hole under the first required column. If the other marks never match, flip the strip over. Count only pairs of holes, never two blanks.'}
 }
 const state=id=>({id,log:[],draft:[],hint:false,tries:0,reply:null});
 const stage=m=>books[m.id].file[m.log.length];
 const due=s=>!!s.mail&&!s.mail.reply&&(!stage(s.mail)||s.i>=stage(s.mail)[0]);
 const proof=s=>{
  const m=s.mail,row=stage(m);
  if(!row)return null;
  const next=dice(s.seed,m.id,m.log.length);
  return ({stamp:stamps,roll,window:windows})[row[1]](next,m.id)
 };
 const source=(s,row)=>!row[4]||!!s.flags[row[4]];
 const wrong=(kind)=>({stamp:'The die jams. Check the two neighbors and the end mark.',window:'No one answers there. Check which side you counted from.',roll:'The pins catch in the paper. Check every pair of holes.'})[kind];
 const set=(s,move)=>{
  if(!due(s)||s.phase!=='play'||!stage(s.mail))return false;
  const m=s.mail,kind=stage(m)[1];
  if(move==='hint')m.hint=!m.hint;
  else if(move==='reset')m.draft=[];
  else if(kind==='roll'){
   const pose=m.draft[0]||0,k=pose%10,f=pose>=10;
   if(!['left','right','flip'].includes(move))return false;
   m.draft=[move==='flip'?num(-k,10)+(f?0:10):num(k+(move==='left'?-1:1),10)+(f?10:0)]
  }else if(kind==='window'&&Number.isInteger(move)&&move>=0&&move<16)m.draft=[move];
  else if(kind==='stamp'&&Number.isInteger(move)&&move>=0&&move<5){
   const n=m.draft.indexOf(move);
   if(n!==-1)m.draft.splice(n,1);
   else if(m.draft.length<3)m.draft.push(move);
   else return false
  }else return false;
  return true
 };
 function check(s){
  if(s.phase!=='play'||!due(s)||!stage(s.mail))return null;
  const m=s.mail,evidence=proof(s),row=stage(m);
  if(m.draft.length!==evidence.target.length)return null;
  m.tries=Math.min(9999,m.tries+1);
  if(!m.draft.every((t,j)=>t===evidence.target[j]))return false;
  m.log.push({i:s.i,n:m.tries,witness:source(s,row)});
  m.hint=false;m.tries=0;m.draft=[];
  return true
 }
 function deliver(s,k,R){
  const m=s.mail;
  if(s.phase!=='play'||!m||m.reply||stage(m)||![0,1].includes(k))return false;
  const book=books[m.id],out=book.ends[k];
  const delta=R.difference(s,out[2]);
  R.change(s,delta);
  m.reply={i:s.i,k,delta};
  s.events.push('Night Mail · '+book.name+' · '+out[0]);
  return true
 }
 function valid(s){
  const m=s.mail;
  if(m===undefined)return true;
  const int=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
  const obj=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
  if(s.rules!==21||!obj(m)||!int(m.id,0,2)||!Array.isArray(m.draft)||!Array.isArray(m.log)||m.log.length>3||typeof m.hint!=='boolean'||!int(m.tries,0,9999))return false;
  const book=books[m.id];
  if(!m.log.every((a,j)=>obj(a)&&int(a.i,Math.max(book.file[j][0],j?m.log[j-1].i:0),s.i)&&int(a.n,1,9999)&&typeof a.witness==='boolean'))return false;
  const a=stage(m),d=m.draft;
  if(!a||a[0]>s.i){
   if(d.length||m.hint||m.tries)return false
  }else if(a[1]==='stamp'){
   if(d.length>3||new Set(d).size!==d.length||!d.every(n=>int(n,0,4)))return false
  }else if(d.length>1||d.length&&!int(d[0],0,a[1]==='roll'?19:15))return false;
  if(m.reply===null)return true;
  const r=m.reply;
  if(a||!obj(r)||!int(r.k,0,1)||!int(r.i,m.log.at(-1).i,s.i)||!obj(r.delta))return false;
  const reward=book.ends[r.k][2];
  return Object.entries(r.delta).every(([k,v])=>Object.hasOwn(reward,k)&&int(v,Math.min(reward[k],0),Math.max(reward[k],0)))
 }
 const bit=m=>m?.reply?1<<(m.id*2+m.reply.k):0;
 return {books,marks,state,stage,due,proof,read,source,wrong,set,check,deliver,valid,bit}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=NightMail;

/* The dispatcher assigns one extra job for each pair of stations.
   The timetable also predicts which recordings carry a strong echo. */
const Watch=(()=>{
 'use strict';
 const jobs=[
  [2,'Rig the fire escape','An orderly and a porter are stranded on the laundry roof.','Rig a canvas chute from the baggage car to the roof.','The orderly and the porter land in a cart of clean sheets. The porter is still holding the hospital tool bag.',2,2,{noise:2},'The empty laundry phone rings twice in the coach.'],
  [0,'Tow the inspection trolley','Two linemen are waving from a trolley with a broken axle.','Fit a spare coupler. They can seal the leak in our fuel line.','The linemen seal the pipe with a clamp and a strip of blue overalls.',2,2,{fuel:-2},'The split pipe drips diesel all the way to the river.'],
  [1,'Earth the bridge cable','The toll keeper and his daughter are trapped in a sparking signal box.','Build a grounding rod and lead them out below the upper truss.','The keeper takes off his wet cap. His daughter has filled it with moths.',2,2,{noise:2},'A pair of voices hitch a ride on the live bridge cable.'],
  [2,'Shield the timber crew','Three loggers are fighting a fire under the trestle.','Build a screen of steel panels to get them past the sparks.','The last logger brings a blackened violin. One of the strings still holds a note.',3,3,{hp:-2},'Burning ties tear into the underside of the coach.'],
  [0,'Lower the pump cage','Two mechanics are marooned in the intake tower.','Repair their winch. The mechanics can brace our running gear against the flood.','The mechanics throw a rope over a seat and hang their boots out to drain.',3,2,{hp:-2},'Flood debris buckles two steps and dents the brake pipe.'],
  [1,'Isolate the tower lift','A rigger is stuck halfway up the transmitting mast.','Bypass a live relay to bring down the lift without carrying its signal aboard.','The rigger hands Mara a glove. A tiny radio inside it whispers the time.',2,1,{noise:2},'The tower bleeds through the insulation. Two extra voices answer roll call.'],
  [0,'Rebuild the exhaust fan','A track gang of three has taken shelter in a smoke pocket.','Wire the fan to the train. Clear the tunnel before the engine overheats.','Three lamps swing onto the platform. A fourth keeps walking down the tunnel.',3,3,{fuel:-2},'The engine burns through the reserve fighting the smoke.'],
  [2,'Launch a rescue line','Two deckhands are clinging to the old harbor steps.','Repair the line gun and tow them clear. Their boat is drifting toward the track.','Both deckhands make the jump. The younger one still has a cup of tea in his hand.',2,2,{hp:-2},'The loose boat strikes the causeway and tosses the coach against a railing.']
 ].map(([who,title,reason,act,story,price,people,loss,miss],id)=>({id,who,title,reason,act,story,price,people,loss,miss}));
 const forecast=[
  'Two rescue calls. Compare the bell counts before you send anybody into the rain.',
  'Leave an order and a unit of fuel for a siding. The infirmary quiets the coach. The tender improves fuel orders.',
  'A lighter train can use the shorter span. Extra passengers and auxiliary cars count toward your load.',
  'The timber tram needs a working key and extra berths. Tomás can build them, or a carpenter can help at the orchard siding.',
  'Watch the water gauges. It pays to have a fire captain or relief crew aboard if the flood catches you.',
  'What you keep from the relay matters at the coast. The listening post can retrieve one missed recording.',
  'Every ticket matters. A trace or a warning from a previous stop can protect the train here.',
  'A buoy makes a second crossing possible. Four fuel will get the ferry under way.',
  'The transmitter needs a clean signal. Preserve the archive, collect five recordings and keep echo at three or less.'
 ];
 const modern=s=>s?.edition===2;
 function variant(s,k){
  let n=Math.imul((s.seed^0x76acd23)+k*1009,0x9e3779b1);
  n=Math.imul(n^(n>>>16),0x21f0aaad);return (n^(n>>>15))>>>0
 }
 function request(s,i=s.i){
  if(!modern(s)||i<0||i>7)return null;
  return variant(s,i>>1)%2===i%2?jobs[i]:null
 }
 const aided=(s,i=s.i)=>!!s.flags['aid'+i];
 const charged=(s,i=s.i)=>modern(s)&&s.mode!=='story'&&i>0&&i<8&&[1+variant(s,12)%2,3+variant(s,13)%2,5+variant(s,14)%3].includes(i);
 const shielded=s=>!!(s.mods[1]||s.cars?.includes(2)||s.flags['shield'+s.i]);
 const lost=(s,i=s.i)=>modern(s)?jobs.slice(0,i).filter(j=>request(s,j.id)&&!aided(s,j.id)).length:0;
 const feedback=s=>request(s)&&!aided(s)&&s.mode!=='story'?Math.min(2,lost(s)):0;
 function penalty(s){
  const task=request(s),loss={};
  if(task&&!aided(s)&&s.mode!=='story')Object.assign(loss,task.loss);
  if(feedback(s))loss.noise=(loss.noise||0)+feedback(s);
  if(charged(s)&&s.heard[2]&&!shielded(s))loss.noise=(loss.noise||0)+1;
  return loss
 }
 function order(s){
  const j=request(s);
  if(!j)return {lock:'No special order',e:{}};
  const lock=aided(s)?'Completed':s.phase!=='play'?'Off duty':s.spent>=2?'Both orders used':s.crew[j.who]?'Already assigned':s.parts<j.price?'Need '+j.price+' parts':'';
  return {lock,e:{parts:-j.price,people:j.people}}
 }
 const fuelCost=s=>!modern(s)||s.mode==='story'||s.reserve>0?0:s.cars?.includes(1)?(s.rules===21?1:0):2;
 function load(s,z){
  const aboard=s.history[2]?.aboard??s.people,carWeight=modern(s)?(s.history[2]?.axles??(s.cars?.length||0)*3):0;
  return 120+z+Math.max(0,aboard-12)+carWeight
 }
 function response(s,k){
  if(!modern(s)||s.i!==2)return null;
  const plan=k(s),weights=plan.rs.slice(0,2).map(t=>{const [a,b]=t.reading.match(/\d+/g).map(Number);return a-b});
  return {load:Number(plan.bulletin.match(/\d+/)[0]),weights}
 }
 return {modern,request,lost,feedback,order,aided,charged,shielded,penalty,fuelCost,load,response,forecast,jobs,variant}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Watch;

/* Dead Air Express · 1983 timetable. All play state lives in a serializable object.
   The interface is a client of this module, as is the offline campaign test. */
const Rail=(()=>{
'use strict';
const T=typeof module!=='undefined'&&module.exports?require('./trunk.js'):TrunkLine;
const Mail=typeof module!=='undefined'&&module.exports?require('./mail.js'):NightMail;
const W=typeof module!=='undefined'&&module.exports?require('./watch.js'):Watch;
const pad=(n,k=2)=>String(n).padStart(k,'0');
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const roll=(seed,k)=>{let t=(seed+Math.imul(k+37,0x9e3779b1))>>>0;t=Math.imul(t^t>>>16,0x21f0aaad);t=Math.imul(t^t>>>15,0x735a2d97);return (t^t>>>15)>>>0};
const stops=[
 ['Mercy Junction','22:14','Low country','RAIN',0,'A nurse is calling from two places. Find the children.'],
 ['Hartwell Yard','23:02','Low country','RAIN',34,'Our apprentice is missing. Find his freight car.'],
 ['Widow’s Span','23:55','Low country','FOG',61,'Two tracks cross the gorge. Weigh the train before committing to a crossing.'],
 ['Blackpine','00:46','High country','SNOW',98,'Two shelters need a lift. Find room for everyone.'],
 ['The Spillway','01:32','High country','RAIN',125,'The dam is spilling over. Find a dry way through.'],
 ['Caller’s Ridge','02:18','High country','SNOW',172,'The relay is still running. Decide what it remembers.'],
 ['The Narrows','03:21','Coast range','SNOW',211,'Something in the tunnel wants a seat on this train.'],
 ['Saltglass Bay','04:47','Coast range','MIST',260,'Catch the tide before the harbor disappears.'],
 ['Last Light','05:36','Coast range','DAWN',292,'The coast is listening. Decide what goes on the air.']
].map(([name,time,region,weather,mile,objective],id)=>({id,name,time,region,weather,mile,objective}));
const cast=[
 ['Boone Carr','Engineer','He takes his wedding ring off to work the brake. There’s a little velvet dent for it in the lid of his lunch box.'],
 ['Mara Holt','Signal tech','She can tell two stations apart by the sound of their generators. Tonight she keeps taking her headphones off.'],
 ['Tomás Reyes','Conductor','He writes a name on every ticket, even the ones for babies. He has never lost a passenger.'],
 ['Nell Ward','Night nurse','Mercy Hospital, nights. She carries a thermometer in a case made for a fountain pen. Her voice keeps turning up ahead of us.'],
 ['Kit Lyle','Apprentice','At home he sleeps on the other side of the wall from his mother. They have a language you can speak with one finger.'],
 ['Agnes Ward','Light keeper','For thirty years a light has burned in her window every night, in case her sister needs the way home.'],
 ['Vern Hale','Forest warden','His hands are covered with pitch. He has carried a ring of sawmill keys for forty years.'],
 ['Rosa Bell','Fire captain','She knows every steep lane in Blackpine and every family on them.'],
 ['Julian Ames','Relay chief','He can name every voice on the emergency wire. He wishes he could forget a few.']
];
const styles={
 story:['Story','No countdown. Extra fuel, parts and a stronger engine. Explore at your own pace.',16,8,4,0],
 standard:['Night watch','No countdown. Balance rescues, fuel and the voices in the wire.',13,6,3,0],
 express:['Express','90 seconds per stop. Miss the switch and the crew takes the bypass or cuts power at the relay. Pause stops the clock.',12,6,3,90]
};
const voices=[
 "Train Nine. This is Nell, up at Mercy Hospital. I’ve got four children here. Can you stop?",
 "Train Nine. This is Nell. We moved the children to the water tower.",
 "There’s a boy in the freight yard. He keeps knocking on the door the way his mother taught him.",
 "That bridge was still standing when I crossed it. That was thirty years ago.",
 "I can hear them in the church. Someone’s reading the names of the people who got away.",
 "Don’t open both gates. Last time, the water came through the windows before I could stand up.",
 "The machine on that hill was built to remember the last thing anybody said.",
 "There’s a seat on your train that nobody sits in. I think you’ve been saving it for me.",
 "I used to walk down to the boats with my sister. I wish I could remember her face.",
 "Please. If you put my voice on the air again, the children will wait for that train forever."
];
const endings={
 silence:['The quiet mile','You pull the copper strap. The transmitter dies in the middle of a breath. Outside, the tide pulls at the pilings. For the first time all night, it is the only thing you can hear.','The coast is safe from the signal. The inland platforms will have to find their own way out.'],
 loop:['Another night train','You open the line. Every transmitter in the valley lights up. At first you hear hundreds of voices thanking you. Then a woman speaks, very close. “Train Nine. This is Nell, up at Mercy Hospital.”','At 22:14 the train pulls into Mercy Junction. You know exactly what she will say next.'],
 home:['A light left on','You send a list of names to the keeper. After the last name comes a soft click. “Nell,” Agnes says into the silence. You play her sister’s goodbye once, down a wire that reaches no farther than the lamp room.','She steps out onto the platform. The light she has kept burning for thirty years goes out in the morning sun.'],
 clear:['All stations clear','Mara sends the missing note back through the relay. The repeating voices cancel, one after the other. Beneath them, a real dispatcher clears his throat. “Nine, we have your lights. Welcome home.”','You put live voices on the line. One by one, the stations respond. By noon the first rescue train is heading inland.'],
 gone:['The empty service','The headlamps dim. Through the steel floor you feel the wheels make their final half turn. The radio keeps calling the stops long after the engine has gone quiet.','The crew leads everyone off the track on foot. The signal reaches the sea without you.'],
 echo:['Extra passengers','A second punch mark appears in every ticket. Then another. Tomás counts the people in the car until he runs out of names. No one can tell who sat down first.','Somewhere down the line, another operator hears you ask for help in a voice exactly like your own.']
};
function start(seed,mode='standard',parcel=-1){
 const cfg=styles[mode];if(!cfg)throw Error('Unknown timetable');
 let s={version:1,edition:2,rules:21,reserve:2,testGift:false,seed:seed>>>0,mode,i:0,phase:'brief',fuel:cfg[2],hp:cfg[3],parts:cfg[4],people:12,noise:0,crew:[false,false,false],mods:[false,false,false],heard:[false,false,false],known:false,solved:false,archive:0,flags:{},events:[],history:[],clock:cfg[5],digits:[0,0,0],freq:880,attempt:0,ending:'',spent:0,book:[],favor:[0,0],spurs:{},points:{},cars:[],started:Date.now()};
 if([0,1,2].includes(parcel))s.mail=Mail.state(parcel);
 return s;
}
// 2.0 imported slots keep every frequency and numeric solution intact.
const updated=s=>s.rules===21;
const investigative=s=>updated(s)&&s.mode!=='story';
function reel(s,x,y,z){
 if(!updated(s))return [x,y,z];
 const wheel=roll(s.seed,208)%6,tape=Array.from({length:9},(_,i)=>i+1);
 const a=tape.splice(roll(s.seed,209)%9,1)[0],b=tape.splice(roll(s.seed,210)%8,1)[0],c=tape[roll(s.seed,211)%7];
 return [[a,b,c],[b,a,c],[c,b,a],[a,c,b],[b,c,a],[c,a,b]][wheel]
}
function ferry(s){
 const x=roll(s.seed,284)%3+2,travel=9+roll(s.seed,286)%8;
 // The pilot can be called ahead from the bay. Mooring is at the road halt.
 const depart=updated(s)?2+roll(s.seed,297)%6:12+x*4;
 const actual=Math.min(depart,7);
 return {deadline:depart,travel,tide:depart+travel,depart:actual,returning:actual+travel}
}
function plan(s){
 const r=(k,n)=>roll(s.seed,40*s.i+k)%n;
 let f=[901+r(0,37),1005+r(1,54),953+r(2,39)];
 if(r(9,2)) [f[0],f[1]]=[f[1],f[0]];
 const live=r(3,2), x=r(4,3)+2,y=r(5,3)+5,z=r(6,8)+1;
 const site=stops[s.i], rs=[];
 let answer,hint,bulletin,probe,proof,brief,notes,dispatch;
 const contact=(who,title,body,reading,type='Teleprinter',voice=-1)=>{
  // The two calls from the freight yard remain tactile messages. The taps
  // on each car are generated from this journey’s family code.
  const clip=s.i===0?10:11+(s.i-1)*2+rs.length;
  if(voice<0&&s.i!==1&&typeof TRACKS!=='undefined'&&TRACKS['voice'+clip])voice=clip;
  rs.push({who,title,body,reading,type,voice})
 };
 const v=s.flags;
 switch(s.i){
 case 0:{
  const bell=[x,y],test=bell[live];
  brief='At sundown the coast stopped answering. Twelve of you are on the last train west. You have the radio and the switches. Before you can give your call sign, a little girl asks if you’ll stay on the line.';
  bulletin=`The exchange sent ${test} rings down the live line. You can play the bells beside each reading.`;
  contact(3,'Mercy Hospital',voices[0],`${x} bell pulses  ·  Ward ${z}`,'Distress call',0);
  contact(3,'Water tower',voices[1],`${y} bell pulses  ·  Pump ${z+1}`,'Distress call',1);
  probe='Set the first wheel to the live bell count. Use the two-digit ward or pump number from that same call for the last two wheels.';
  answer=''+test+pad(z+live);hint=`The local exchange is ringing ${test} times now. Use a leading zero for a single-digit room.`;
  proof=`${live?'At the water tower, a white sheet comes out through the pump room door.':'A white sheet comes out of a hospital window.'} Four small hands hold it against the wind.`;
  notes='The time stamp is right to the minute. The date is October 17, 1953.';
  break;}
 case 1:{
  const numbers=[300+x*10+z,600+y*10+z],pattern=[`${x} short · ${y} long`,`${y} short · ${x} long`];
  brief=(v.mercy?'One of the children gives Tomás a brass button with a nine on it. ':'Someone has made up five bunks in the empty coach. ')+'The points are clear and our apprentice hasn’t come back. Kit’s lantern is rolling about on the cab floor. Two freight cars start knocking at once.';
  bulletin=`Kit’s family knock is ${pattern[live].toLowerCase()}. The sequence matters. Two different wagons are answering.`;
  contact(4,'West freight','I got locked in when the cars started to roll. There’s oil on the floor. I can see your lamp through a crack.',`Car ${numbers[0]}  /  ${pattern[0]}`,'Wall taps');
  contact(4,'East freight','It’s Kit. The handle came off in my hand. I’m going to tap on the door. Tell Tomás it’s me.',`Car ${numbers[1]}  /  ${pattern[1]}`,'Wall taps');
  probe='Punch in the three-digit number of the car where the taps match Kit’s family knock.';
  answer=''+numbers[live];hint=`Listen for ${live?y:x} short taps before the longer ones.`;
  proof=`Car ${answer}. When Tomás knocks back, the tapping stops long enough for somebody to get a breath.`;
  if(investigative(s)){
   const long=live?x:y,short=live?y:x;
   bulletin=`Kit’s mother remembers the knock. “Quick taps first. He always gave me ${Math.abs(short-long)} ${short>long?'more':'fewer'} quick taps than long ones.”`;
   hint=`Match the two groups to his mother’s count. Try ${short} short and ${long} long.`
  }
  notes='Behind the knocking a boy asks for his mother. A woman whispers, “You’ll wake him.”';
  break;}
 case 2:{
  // The log must retain the actual bridge reading even after later rescues.
  const train=W.load(s,z),weak=120+z+4+r(12,6),strong=120+z+16+y;
  const weights=W.modern(s)?(live?[weak,strong]:[strong,weak]):[train+(live===0?x:-x),train+(live===1?y:-y)];
  brief=(v.kit?'Kit draws two parallel lines on the steamed-up cab window. ':'Boone wipes a patch of frost off the cab window. ')+'We’ve reached the signal box on the near bank. The man at the other end of the wire keeps saying both bridges are clear. The last time he said it you heard a fish hit the glass.';
  bulletin=`Train weight is ${train} tons. Both figures below include the bridge itself. Subtract the steelwork to find the safe load.`;
  contact(0,'Upper trestle','I can see the weight plate on the high line. We can’t back up once the front wheels are on it.',`Gross ${weights[0]+80} t  /  Steel 80 t`,'Scale ticket');
  contact(1,'Lower truss','The lower crossing is older. The gauge is calibrated with the girders in place. Don’t count the girders twice.',`Gross ${weights[1]+60} t  /  Steel 60 t`,'Scale ticket');
  probe='Enter the higher safe load in tons. Subtract each span’s steel weight from its gross limit first.';
  answer=''+weights[live];hint='Upper gross minus 80. Lower gross minus 60. Use the larger result for the scale ticket.';
  proof=`The ${live?'lower':'upper'} span will carry ${answer} tons. The other will twist under us.`;
  if(W.modern(s))proof=`The ${live?'lower truss':'upper trestle'} is rated for ${answer} tons. The short line holds ${weak}. ${train<=weak?'We can save a unit of fuel on the short line at our current weight.':'We’re '+(train-weak)+' tons over its limit.'}`;
  notes='1953. Train Nine, total loss. The search was called off at dawn. The diver signed for another cylinder at six.';
  break;}
 case 3:{
  brief='Snow is coming down with the ash. You can stop at the church or the mill. Between them hangs a timber tram nobody’s run in eleven years.';
  bulletin='Both calls are live. The mill has engine parts. The church has people who cannot make it down the hill alone.';
  contact(6,'Sawmill','Five of us got the gate shut. We’ve got spare belts and bearings. I found half the tram key nailed to the winch.',`Tram key  /  ${x} _ ${z}`);
  contact(7,'Hill church','Eight people here, two on stretchers. I’ve got the middle digit for the tram. Can you bring us down together?',`Tram key  /  _ ${y} _`);
  probe='Join the two halves of the tram key. Working the tram opens a combined pickup if Tomás has fitted extra berths.';
  answer=''+x+y+z;hint='Use the outside digits from the mill. The church has the middle one.';
  if(investigative(s)){
   const right=!!r(15,2),end=right?z:x;
   rs[1].reading=`Church rubbing  /  Center + ${right?'right':'left'} = ${end+y}`;
   bulletin='The mill kept a brass impression. The church has the sum of two adjacent cuts. It takes all three cuts to turn the key.';
   probe='Enter the three cuts from left to right. The rubbing gives a total for two teeth.';
   hint=`Subtract the ${right?'right':'left'} cut (${end}) from ${end+y}. Put the difference in the center.`
  }
  proof='The tram lurches into motion. Both groups can reach the loading dock. '+(s.mods[2]?'The extra berths are ready.':'Fit extra berths to pick up both groups.');
  notes='The church bell is loose on its pin. Every time the train comes to a stand, so does the bell.';
  break;}
 case 4:{
  let a=23+x,b=31+y,lim=65+z,levels=[lim+(live?y:-x),lim+(live?-x:y)];
  brief=(v.rosa?'Rosa points to a white line all the way up the face of the dam. “That one was ’53.” ':'A siren chokes on its last note. ')+'The river has taken the road. The railway passes through two service galleries beneath the reservoir.';
  bulletin=`A gallery floods above ${lim} feet. Add the new surge to each gauge. One will still be dry.`;
  contact(7,'North gallery','The brass scale is old. The gauge reading came in before the surge. Add the water still coming down the chute.',`Gauge ${levels[0]-a} ft  /  Surge +${a} ft`,'Hydrograph');
  contact(0,'South gallery','The gate on my side is stuck partway. I can keep the wheels moving if the high-water mark stays below the red line.',`Gauge ${levels[1]-b} ft  /  Surge +${b} ft`,'Hydrograph');
  probe='Prime the sump with the lower predicted water level, padded to three digits. Take gauge plus surge on each side.';
  answer=pad(levels[live],3);hint='The first wheel is zero. Add the two numbers for each side and pick the smaller total.';
  proof=`The ${live?'south':'north'} passage will peak at ${levels[live]} feet. The other line is already filling.`;
  notes='Mara puts a glass against the rail. At the bottom of the siren’s long note, a woman is still trying to get through to Mercy.';
  break;}
 case 5:{
  brief='Julian Ames has been up here alone for six days. The only path he’s kept clear leads to the incinerator. A woman on the coast is begging him to leave the tapes alone.';
  bulletin='The Night Archive plays the last calls from 1953. The railway keeps obeying the old orders. Both callers are alive.';
  const spools=reel(s,x,y,z);
  contact(8,'Relay house','I made a machine that remembered for us. Then it started expecting us to do the same things over again. Cut its feed.',`Input reel  /  ${spools.join('')}`);
  contact(5,'Light station','My sister Nell was on that train. Leave the tapes. If we run one backward against the other, the line might go quiet.',`Head alignment  /  Reverse order`);
  probe='Test the keeper’s theory. Enter the input reel’s three digits in reverse to press a cancellation disc.';
  answer=spools.slice().reverse().join('');hint='Read the input reel from right to left. The center digit stays put.';
  proof='For one second every borrowed voice stops. The disc can separate the voices without burning the archive.';
  notes='The first test recording is Julian telling a little girl to keep talking until the light comes back.';
  break;}
 case 6:{
  const loc=[100*x+10*y+z,100*y+10*x+z];
  brief=(v.disc?'The disc is warm in Mara’s pocket. ':'The receiver has begun to vibrate. ')+'Tomás has counted everyone twice. There’s an extra passenger each time, in a different seat. Two booth phones ring at the far end of the tunnel.';
  bulletin=`Tonight’s genuine ticket begins with ${live?y:x}. A copy punched in 1953 has the first two figures swapped. Connect only the live extension.`;
  contact(2,'Left booth','I can see the guard’s lantern. He’s standing by the left door. He says the phone line goes straight to the station.',`Ticket ${loc[0]}  /  Left extension`,'Phone tap');
  contact(2,'Right booth','There’s somebody waiting outside. He’s asking if we saved his seat. I’ve got his ticket right here.',`Ticket ${loc[1]}  /  Right extension`,'Phone tap');
  probe='Key the genuine ticket into the coach interlock. The other extension leads back into the archive.';
  answer=''+loc[live];hint=`Use the number beginning with ${live?y:x}. The ticket book was printed this morning.`;
  if(investigative(s)){
   // Two different serials fit the same sum. A weighted punch on the stub distinguishes them.
   const mirrored=!!r(19,2),digits=answer.split('').map(Number),key=mirrored?1:0;
   const weight=2*digits[key]+digits[1-key]+digits[2];
   bulletin=`The conductor punched ${weight} on the stub. His rule is to add all three digits and count row ${key===0?'I':'II'} twice. Only one ticket fits.`;
   hint=`For the left ticket, add ${x} + ${y} + ${z} + ${key===0?x:y}. Check that total against ${weight}, then test the right ticket.`;
  }
  proof=`The ${live?'right':'left'} booth lights up. On the other line, you hear a crowd take one breath together.`;
  notes='The extra ticket is warm. In the space for a name somebody’s written “The one who stays to turn off the set.”';
  break;}
 case 7:{
  const {deadline:minutes,travel:offset,tide:window}=ferry(s);
  brief=(v.nell?'Nell stands up as soon as she smells salt water. ':'The coach windows start to clear. ')+'At Lamp Road the station clock is up to its chin in the tide. If you time the buoy light right, the ferry pilot can get everybody across before the road goes under.';
  bulletin='A signal crew is stranded on the outer pier. The keeper waits on the inner quay. Both calls are genuine.';
  contact(5,'Inner quay','The clock in the tower is still running on railway time. I can guide your train straight to the light.',`High tide  /  05:${pad(window)}`,'Harbor wire');
  contact(6,'Outer pier','We’ve got seven on the ferry landing. If you light the buoy before the last launch, the pilot can come back for the keeper.',`Round trip  /  ${offset} minutes`,'Harbor wire');
  probe='Set the harbor clock to the latest departure before high tide. Enter one hour digit and two minutes, such as 507 for 05:07.';
  answer='5'+pad(minutes);hint=`Subtract ${offset} minutes from 05:${pad(window)}. The first wheel is 5.`;
  proof=`Signal the buoy by 05:${pad(minutes)}. The pilot can reach both landings.`;
  notes='The sisters made a tape to say goodnight on opposite shifts. The word “night” has worn through on Nell’s side.';
  break;}
 case 8:{
  const half=[x,y,z],inv=half.map(i=>9-i);
  brief='The rails end ten yards short of the Pacific. Boone takes his ring out of his lunch box. In the lighthouse a red bulb comes on over the microphone. You have every town on the line.';
  bulletin='Rebroadcasting will repeat the night. Cutting power stops the signal. A successful inverse transmission could keep the whole rescue line open.';
  contact(1,'Archive input','These are the three levels on the original tape. To silence the echo we must cancel each one separately.',`Input levels  /  ${half.join(' · ')}`,'Test bench');
  contact(5,'Lighthouse','Set the return levels so each pair adds up to nine. If the line holds, let someone alive speak first.',`Reference  /  9 · 9 · 9`,'Light station');
  probe='Find the inverse signal. Set each wheel to 9 minus the corresponding input level, keeping any zeros.';
  answer=inv.join('');hint=`Nine minus ${x}, then nine minus ${y}, then nine minus ${z}.`;
  proof='The two traces meet. There is a breath on the other end. For the first time tonight it arrives a little late.';
  notes='The last tape has no label. For a few seconds there is only the sound of children running on a wooden platform.';
  break;}
 }
 if(!s.i) contact(1,'Dead band','I caught a splinter of the other broadcast. The tower and the hospital are using the same microphone. Thirty years apart.',notes,'Wire fragment');
 else contact(3,'Nell’s echo',voices[s.i+1],notes,'Wire fragment',s.i+1);
 rs.forEach((ch,i)=>ch.freq=f[i]);
 return {site,live,rs,brief,bulletin,probe,answer,hint,proof,notes};
}


function route(s){
 const {live:L}=plan(s), v=s.flags, opt=[];
 const add=(title,desc,cost,effect,result,flags=[],lock='',icon='rail',ending='')=>opt.push({title,desc,cost,effect,result,flags,lock,icon,ending});
 const pick=(i,name,desc,cost,hit,miss,win,lose,flags,icon)=>add(name,desc,cost,i===L?hit:miss,i===L?win:lose,i===L?flags:[],'',icon);
 const pass=(name,desc,report,e={})=>add(name,desc,1,e,report,[],'','skip');
 const wrong={hp:-1,noise:2};
 switch(s.i){
 case 0:
 ['Hospital siding','Water tower'].forEach((name,i)=>pick(i,name,i?'Switch to the pump house. Look for the evacuees by the tank.':'Brake below the east ward and send the crew up the steps.',3,{people:5,parts:1},wrong,
 'Four children come aboard holding hands. Nell is the last to climb the steps. Her uniform is dry. It has been raining for twelve hours. She gives Boone a box of spare fuses.',
 'There are five wet coats on the floor. When you lift one, the voice in your headphones says “Warmer.” The shunt back bends a coupling.',['mercy','nell'],'people'));
 pass('Stay on the main line','Save diesel and leave the callers behind.','The calls follow us for six miles. A child draws a window in the fog on the glass and then wipes it out.');
 break;
 case 1:
 ['West freight','East freight'].forEach((name,i)=>pick(i,name,'Uncouple the wagon and pull the door open. Look for Kit.',2,{people:1,parts:2},wrong,
 'Kit falls into Tomás’s arms. “Get the other one out,” he says. There’s nobody in the other car. He finds two good switches in his pocket and goes straight to work on the engine.',
 'A mechanical key taps inside an empty wagon. On the far side of the yard a red lantern swings, once. There is no time to turn a second car.',['kit'],'box'));
 pass('Fuel rack','Leave the wagons. Draw four fuel units from the yard tank.','We fill up under the gantry. Through the cab floor we feel a fist land on a locked door, again and again.',{fuel:4,noise:1});
 break;
 case 2:{
 const bridge=W.response(s,plan);
 ['Upper trestle','Lower truss'].forEach((name,i)=>{
 const short=bridge&&i!==L,light=short&&bridge.load<=bridge.weights[i];
 if(light){add(name,'Short crossing. Check the limit again after taking on passengers.',1,{},'Boone eases us onto the short line. The first sleeper creaks beneath the engine, then holds. He puts a can of diesel back in the locker.',['span','lightLoad'],'','bridge');return}
 pick(i,name,short?'Short crossing. Check the limit again after taking on passengers.':'Main crossing. There is spare cable on the bridge.',short?1:2,{parts:1},{hp:v.worker?-1:-3,noise:1},
 'The signal clears. A cable drum turns in the wind beside the first pier. Boone cuts us a length of good wire before we roll onto the span.',
 v.worker?'The first sleeper splits. The stranger drives a steel wedge under the rail. The engine settles on the track. His coat is folded on the seat.':'The front axle punches through a rotten sleeper at the entrance. Boone gets us back on the rails, but the cups in the pantry all slide to one side.', ['span'],'bridge')});
 add('Go around the gorge','Take the long line through the quarry. No bridge risk.',4,{},'We turn up the old stone line. From the mouth of the cut, the two bridges seem to meet in the middle of the sky.',[],'','skip');
 break;}
 case 3:
 add('The mill','Save five workers. Gain three parts and a repair.',2,{people:5,parts:3,hp:1},'Vern puts a new bearing in our axle. When the bells on the hill stop, he goes on tapping it into place for a very long time.',['mill'],'','box');
 add('The church','Save eight townspeople and the stretcher crew’s medical kit.',2,{people:8,hp:1,noise:-1},'Rosa numbers eight seats in chalk. She draws Boone a way through the dam on the back of the eighth.',['rosa'],'','people');
 add('Run the timber tram',s.mods[2]&&s.solved?'Bring all thirteen aboard, collect two parts and quiet the coach.':'Bring all thirteen aboard. Fit the extra berths and solve the tram key.',4,{people:13,parts:2,noise:-1},'The church bell rides down on a flatbed between the last two stretchers. The man who built the mill sits next to the woman who fought the fire. Neither lets go of the other’s hand.',['rosa','mill','tram'],!s.solved?'Set the tram key at the signal desk':!s.mods[2]?'Fit extra berths in the coach':'','star');
 pass('Leave Blackpine','Save fuel. Pass both shelters.','The flames in the mirror merge with the color of the brake lights. No one in the car sleeps.',{noise:1});
 break;
 case 4:
 ['North gallery','South gallery'].forEach((name,i)=>pick(i,name,'Follow the gallery under the dam. Floodwater can break the running gear.',2,{fuel:2,parts:1},{hp:v.hands?0:v.rosa?-1:-3,noise:1},
 'We come out dry. At the service tank somebody’s left two cans of diesel and a tool roll on the fence. Tomás pins a receipt to the wire.',
 v.hands?'The signal hands open the relief channel. A wall of water breaks behind the train. We come through with dry feet.':v.rosa?'Water bursts in. Rosa finds a bypass ladder before we take the full weight of the surge.':'Black water fills the battery box. The emergency pumps get us out, but three relays burn away.', ['dry'],'water'));
 add('Climb the old grade','Stay high above the water on the logging line.',3,{},'The dam sounds like someone breathing in their sleep. At the top of the grade Boone has to remind you to let go of the desk.',[],'','skip');
 break;
 case 5:
 add('Cut the array','Take Julian aboard. Clear all interference and strip the relay for parts. The master reels will be lost.',1,{people:1,noise:-6,parts:3},'Julian cuts the live lead. The mountains fall silent. He spends the next hour naming everyone whose voice he just erased.',['cut','julian'],'','power');
 add('Keep the reels','Leave the relay running and take the analog master. Gain two interference.',2,{noise:2},'The reels weigh less than you thought. You can hear your own voice on the last one, giving an order you have not made yet.',['master'],'','tape');
 add('Press an inverse disc','Carry the archive safely, bring Julian, and clear two interference.',3,{people:1,noise:-2},'The two tapes spin in opposite directions. One thin disc drops from the machine. Julian puts his good ear to it. “I can hear my watch.”',['disc','julian'],!s.solved?'Reverse the input at the signal desk':'','star');
 break;
 case 6:
 ['Left extension','Right extension'].forEach((name,i)=>pick(i,name,'Check the ticket and let the operator open the exit gate.',2,{noise:-2,fuel:1},{noise:v.warning?0:v.traced?1:3,hp:v.warning?0:-1},
 'Tomás holds out his punch. The stranger’s place is empty now, except for a fresh ticket made out to you. A relief crew passes up one can of diesel.',
 v.warning?'Your own voice shouts stop from the tape. The doors slam before the second conductor can step through.':v.traced?'Tomás spots the false punch and grabs the door. A boot jams the step. It is empty.':'Your reflection cups its hands against the outside of the glass to get a better look in. A second set of footsteps starts down the aisle.', ['ticket'],'ticket'));
 pass('Kill the lights','Coast out in the dark. Spend one hull to avoid either line.','Boone feels his way forward by the noise of steel on steel. We scrape a signal post and miss the last door.',{hp:-1});
 break;
 case 7:
 add('Inner quay','Pick up Agnes, the keeper. Clear two interference.',2,{people:1,noise:-2},v.nell?'Agnes stops on the step. Nell knows her face and not her age. The sisters sit facing each other, comparing hands.':'Agnes brings a parcel of letters tied with blue thread. The first envelope is addressed to Mercy Hospital.',['agnes'],'','light');
 add('Outer pier','Save seven. Take the crew’s reserve fuel and parts.',2,{people:7,fuel:2,parts:2},'The ferry empties fast. One man walks the length of the train in his new socks, looking for the woman who gave them to him.',['pier'],'','people');
 add('Light the buoy','Make both pickups. Eight people board. The signal crew shares their fuel.',4,{people:8,fuel:2},`At 05:${pad(ferry(s).depart)} the buoy flashes. The ferry reaches Lamp Road at 05:${pad(ferry(s).returning)}. Agnes waves with both hands. Seven strangers wave back from the train.`,['agnes','pier','ferry'],!s.solved?'Set the harbor clock at the signal desk':'','star');
 pass('Take the causeway','Go straight to the transmitter.','A boat follows until there is no water left beside the track.');
 break;
 case 8:{
 const req=[!s.solved?'Balance the return levels':null,s.archive<5?'Recover five wire fragments':null,!(v.disc||v.master)?'Preserve the ridge archive':null,s.noise>3?'Lower interference to 3 or less':null].filter(Boolean);
 add('Cut the power','Stop the voices permanently. Inland stations will go dark.',0,{},'The contactor drops.',[],'','power','silence');
 add('Open the airwaves','Let the recordings reach every station, exactly as they are.',0,{},'The red transmission light comes on.',[],'','radio','loop');
 add('A private line','Connect the lamp room to Nell’s last message. Then cut the relay.',0,{},'Agnes lifts the receiver.',[],!v.agnes?'Agnes must be aboard':!s.heard[2]?'Tune the dead band here':'','people','home');
 add('Cancel the echo','Use the inverse signal to free the living network.',0,{},'A new signal rises above the static.',[],req.join(' · '),'star','clear');
 break;}
 }
 return opt;
}
function stats(s){
 return {fuel:s.fuel,hp:s.hp,parts:s.parts,people:s.people,noise:s.noise};
}
function change(s,e){
 for(const [k,n] of Object.entries(e))s[k]=clamp(s[k]+n,0,({fuel:20,hp:8,parts:12,noise:6,people:99})[k]);
}
const jobs=[
 [['Recover diesel','Take fuel from the reserve lines.','fuel'],['Patch running gear','Use one part to restore hull.','wrench'],['Fit a second pump','Add 1 fuel to every future draw. Stacks with the tender.','plus']],
 [['Trace dead band','Mark the hidden station and shield the current recording.','radio'],['Ground the wire','Reduce interference by two.','power'],['Fit a signal finder','Narrow the dead band and shield all recordings.','plus']],
 [['Search lockers','Add one spare part to storage.','box'],['Settle the coach','Reduce interference by one.','people'],['Fit extra berths','Make room for the combined Blackpine rescue.','plus']]
];
function difference(s,e){
 const after=stats(s);change(after,e);
 return Object.fromEntries(Object.keys(e).map(k=>[k,after[k]-s[k]]))
}
function work(s,i,j,commit=false){
 const mission=W.request(s);
 if(j===3){
  if(!mission||mission.who!==i)return {e:{},lock:'No assignment'};
  const deal=W.order(s);
  if(commit&&!deal.lock){
   change(s,deal.e);s.crew[i]=true;s.spent++;s.flags['aid'+s.i]=true;
   s.events.push(cast[i][0].split(' ')[0]+' · '+mission.title+' (+'+mission.people+' aboard)');
  }
  return deal
 }
 const fuel={fuel:(s.mods[0]?2:1)+(s.cars?.includes(1)?1:0)};
 const fee=W.fuelCost(s);if(fee)fuel.parts=-fee;
 const offer=[[fuel,{parts:-1,hp:s.flags.kit?3:2},{parts:-3}],[{},{noise:-2},{parts:-3}],[{parts:1},{noise:-1},{parts:-2}]][i]?.[j];
 if(!offer)return {e:{},lock:'Unavailable'};
 const quiet=offer.noise<0&&!s.noise;
 const lock=s.phase!=='play'?'Off duty':s.crew[i]?'Assigned this stop':s.spent>=2?'Both orders used':j===2&&s.mods[i]?'Installed':offer.parts<0&&s.parts<-offer.parts?'Need '+(-offer.parts)+(offer.parts===-1?' part':' parts'):quiet?'Line is clear':offer.hp&&s.hp===8?'Hull is sound':offer.fuel&&s.fuel===20?'Tank full':i===1&&j===0&&s.known&&(!W.charged(s)||W.shielded(s))?'Already traced':offer.parts===1&&s.parts===12?'Storage full':'';
 const e=lock?offer:difference(s,offer);
 if(commit&&!lock){
  change(s,e);s.crew[i]=true;s.spent++;
  if(j===2)s.mods[i]=true;
  if(i===0&&j===0&&W.modern(s)&&(updated(s)||!s.cars?.includes(1))&&s.mode!=='story'&&s.reserve>0)s.reserve--;
  if(i===1&&j!==1){if(j===0||!investigative(s))s.known=true;if(W.charged(s))s.flags['shield'+s.i]=true}
  s.events.push(cast[i][0].split(' ')[0]+' · '+jobs[i][j][0]);
 }
 return {e,lock};
}
function hear(s,k){
 if(s.phase!=='play'||k<0||k>2||s.heard[k])return false;
 s.heard[k]=true;
 if(k===2){s.archive++;s.known=true;s.events.push('Recovered a wire fragment');}
 return true;
}
function test(s){
 if(s.phase!=='play'||s.solved||!s.heard[0]||!s.heard[1])return false;
 if(s.digits.join('')!==plan(s).answer){s.attempt++;return false}
 s.solved=true;
 if(!W.modern(s)||s.mode==='story')s.known=true;
 s.testGift=s.i===8?s.noise>0:s.parts<12;
 change(s,s.i===8?{noise:-1}:{parts:1});
 s.events.push('Signal test passed');return true;
}
function depart(s,k,timeout=false){
 const available=route(s);
 if(s.phase!=='play'||(!timeout&&!(s.heard[0]&&s.heard[1])))return false;
 let d=available[k];
 if(timeout){
  d=available.find(o=>o.icon==='skip')||available[0];
  if(s.i===8)d=available[0];
 }
 if(!d||d.lock)return false;
 const old=stats(s),mission=W.request(s),loss=W.penalty(s),cost=d.cost-(loss.fuel||0);
 delete loss.fuel;
 const gap=Math.max(0,cost-s.fuel);
 change(s,{fuel:-cost,hp:-gap*2});const stranded=s.hp===0;
 if(!stranded){change(s,d.effect);if(s.hp)change(s,loss)}
 if(s.hp>0)d.flags.forEach(f=>s.flags[f]=true);
 let extra='';
 if(s.i===0){s.people--;extra='At the last switch Kit steps down to clear the points. When the train pulls out, his seat is empty.'}
 if(mission){const dispatch=W.aided(s)?mission.story:s.mode==='story'?'':mission.miss;extra=[dispatch,extra].filter(Boolean).join(' ')}
 if(W.feedback(s))extra+=' The unanswered calls start repeating on the line.';
 if(W.charged(s)&&s.heard[2]&&!W.shielded(s))extra+=(extra?' ':'')+'A second voice rides the recording into the coach.';
 if(s.hp>0&&d.effect.people>0&&s.cars?.includes(0))change(s,{noise:-1});
 let ending=s.hp===0?'gone':s.noise>=6?'echo':d.ending;
 const next=stats(s);
 const delta=Object.fromEntries(Object.keys(old).map(key=>[key,next[key]-old[key]]));
 let entry={i:s.i,pick:available.indexOf(d),axles:(s.cars?.length||0)*3,aboard:old.people,choice:d.title,text:d.result,extra,gap,timeout,delta,events:[...s.events],solved:s.solved,heard:[...s.heard],flags:[...d.flags],ending};
 if(stranded){entry.text='The tank runs dry. We try to coast to the switch, but the last coupling gives way under the strain.';entry.flags=[]}
 s.history.push(entry);s.ending=ending;
 s.phase=ending?'ending':'report';return entry;
}
function preview(s,k){
 const copy=JSON.parse(JSON.stringify(s));return depart(copy,k)
}
const callTime=i=>({1:'23:19',3:'01:02',5:'02:39'})[i];
const callNeeded=s=>s.phase==='report'&&!s.approach&&!s.history.at(-1)?.incident&&!!callTime(s.i);
function takeCall(s){
 if(!callNeeded(s))return false;
 s.phase='incident';s.beforeDrive=true;
 return true
}
function onward(s){
 if(!['report','incident'].includes(s.phase)||s.i>=8)return;
 if(s.phase==='report'&&interlude(s)&&!s.history.at(-1)?.incident){s.phase='incident';return}
 s.i++;Object.assign(s,{phase:'brief',crew:[false,false,false],spent:0,heard:[false,false,false],known:!!(s.mods[1]&&!investigative(s)||s.cars?.includes(2)),testGift:false,solved:false,events:[],clock:styles[s.mode][5],digits:[0,0,0],freq:880,attempt:0});
}
// Intervals on the ward key are stored in whole milliseconds. There is no microphone input.
const knockOK=v=>v===undefined||Array.isArray(v)&&v.length>=2&&v.length<=9&&v[0]===0&&Array.from(v).every((ms,i)=>i===0||Number.isInteger(ms)&&ms-v[i-1]>=85&&ms-v[i-1]<=1250);
function valid(s){
 // Check the same schema for autosaves, backups and portable files.
 const obj=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
 const int=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
 const bool=b=>typeof b==='boolean';
 const str=t=>typeof t==='string'&&t.length<=1400;
 const seq=(l,n,fn)=>Array.isArray(l)&&l.length===n&&l.every(fn);
 const bits=a=>seq(a,3,bool);
 const lines=a=>Array.isArray(a)&&a.length<=32&&a.every(str);
 const delta=d=>obj(d)&&Object.entries(d).every(([k,v])=>['fuel','hp','parts','people','noise'].includes(k)&&int(v,-99,99));
 const spur=k=>['1','3','5','7'].includes(k)&&Number(k)<=s.i;
 if(!obj(s)||s.version!==1||!str(s.mode)||!Object.hasOwn(styles,s.mode)||!int(s.seed,0,999999)||!int(s.i,0,8))return false;
 if(s.rules!==undefined&&(s.rules!==21||s.edition!==2))return false;
 if(!T.valid(s)||!Mail.valid(s)||!knockOK(s.knock))return false;
 if(s.pocket!==undefined){
  const P=typeof module!=='undefined'&&module.exports?require('./pocket.js'):Pocket;
  if(!P.valid(s.pocket,false,s.i)||!s.pocket.every(v=>s.flags?.[P.flags[v.id]]))return false
 }
 if(s.beforeDrive!==undefined&&(s.beforeDrive!==true||s.phase!=='incident'))return false;
 if(s.edition!==undefined&&(s.edition!==2||!int(s.reserve,0,2))||s.testGift!==undefined&&!bool(s.testGift))return false;
 if(s.reels!==undefined){
  const r=s.reels;
  if(s.i!==8||!obj(r)||!seq(r.rounds,2,n=>int(n,0,8))||r.rounds[0]===r.rounds[1]||!int(r.step,0,2)||!int(r.selected,0,8)||!int(r.slip,-12,12)||!bool(r.reverse)||r.moves!==undefined&&!int(r.moves,0,4))return false
 }
 if(!['brief','play','report','incident','ending'].includes(s.phase)||!bits(s.crew)||!bits(s.heard)||!bits(s.mods)||!seq(s.digits,3,i=>int(i,0,9)))return false;
 if(!int(s.fuel,0,20)||!int(s.hp,0,8)||!int(s.parts,0,12)||!int(s.noise,0,6)||!int(s.people,0,99)||!int(s.freq,880,1080))return false;
 if(!bool(s.known)||!bool(s.solved)||!int(s.attempt,0,1000000)||!int(s.archive,0,9)||!int(s.spent,0,2)||!lines(s.events)||!obj(s.flags)||!Object.values(s.flags).every(bool))return false;
 if(!Number.isFinite(s.clock)||s.clock<0||s.clock>styles[s.mode][5]||s.saved!==undefined&&!Number.isSafeInteger(s.saved))return false;
 if(s.phase==='ending'?!str(s.ending)||!Object.hasOwn(endings,s.ending):s.ending!==''||s.hp===0||s.noise>=6)return false;
 const closed=['ending','report','incident'].includes(s.phase);
 if(s.i===8&&s.phase==='report'||s.phase==='incident'&&![1,3,5].includes(s.i))return false;
 if(!seq(s.history,s.i+Number(closed),(h,i)=>{
  if(!obj(h)||h.flags!==undefined&&!lines(h.flags)||h.i!==i||!bits(h.heard)||!lines(h.events)||!delta(h.delta)||!str(h.choice)||!str(h.text)||!str(h.extra)||!int(h.gap,0,20)||!bool(h.timeout)||!bool(h.solved))return false;
  if(h.pick!==undefined&&!int(h.pick,0,3)||h.axles!==undefined&&!int(h.axles,0,9))return false;
  if(h.aboard!==undefined&&!int(h.aboard,0,99))return false;
  if(h.cab&&(!obj(h.cab)||i>=8||!int(h.cab.stars,0,3)||!int(h.cab.offset,-99,99)||h.cab.seal!==undefined&&!bool(h.cab.seal)||h.cab.quiet!==undefined&&!bool(h.cab.quiet)||h.cab.bonus!==undefined&&!['hp','parts','fuel'].includes(h.cab.bonus)))return false;
  if(h.ending!==(s.phase==='ending'&&s.i===i?s.ending:''))return false;
  const a=h.incident;
  return !a||obj(a)&&[1,3,5].includes(i)&&str(a.name)&&str(a.text)&&str(a.choice)&&delta(a.delta)&&(a.early===undefined||bool(a.early));
 }))return false;
 if(s.phase==='incident'&&s.history.at(-1).incident)return false;
 const cars=s.cars??[],favor=s.favor??[0,0],spurs=s.spurs??{},points=s.points??{};
 if(!Array.isArray(cars)||!cars.every(n=>int(n,0,2))||new Set(cars).size!==cars.length||!seq(favor,2,n=>int(n,0,4)))return false;
 if(!obj(points)||!Object.entries(points).every(([k,a])=>spur(k)&&seq(a,15,n=>int(n,0,3))))return false;
 if(!obj(spurs)||!Object.entries(spurs).every(([k,v])=>spur(k)&&obj(v)&&int(v.i,0,1)&&str(v.title)&&str(v.story)&&delta(v.delta)))return false;
 if(!favor.every((n,j)=>n===Object.values(spurs).filter(v=>v.i===j).length)||s.spent!==s.crew.filter(Boolean).length+Number(!!spurs[s.i]))return false;
 if(s.archive!==s.history.filter(h=>h.heard[2]).length+Number(!closed&&s.heard[2]))return false;
 return true;
}
// A choice between acts is permanent. It is stored in the prior journal entry
// before the location changes, so a reload cannot apply its effects twice.
function interlude(s){
 const v=s.flags;
 const a=(title,line,effect,flag,result)=>{
  const lock=Object.entries(effect).some(([k,n])=>n<0&&s[k]+n<0&&k!=='noise');
  const after=stats(s);change(after,effect);
  const actual=Object.fromEntries(Object.keys(effect).map(k=>[k,after[k]-s[k]]));
  return {title,line,effect:lock?effect:actual,flag,result,lock}
 };
 if(s.i===1)return {
  image:0,title:'The thirteenth ticket',who:2,
  line:(v.kit?'Kit found this in the lining of his coat. ':'I found this in Kit’s empty seat. ')+'Same punch, same serial number as mine. The man holding the other half says he laid the lower span. He wants to ride with us.',
  note:'The date on the second ticket is 1953. In the baggage car, a dry coat is dripping upward.',
  choices:[
   a('Let him ride','A bridge worker joins. He can brace a failing span.',{people:1,noise:1},'worker','The worker sits over a wheel and tells Boone where the timbers will give. His ticket is still warm.'),
   a('Trace the ticket','Spend a spare fuse. Tomás can compare each new ticket to this one.',{parts:-1},'traced','The lamp burns blue. Inside the ticket is a second pattern. Tomás keeps it for the tunnel.'),
   a('Leave the seat empty','Refuse the stranger and shut the vestibule.',{},'empty','Tomás opens the vestibule door. The stranger steps into the rain. His boots stay on the mat.')
  ]};
 if(s.i===3)return {
  image:1,title:'A call through the fire',who:v.rosa?7:0,
  line:(v.rosa?'Those bells are from the old logging camp. ':'I remember that siding. ')+'The phone on the wall has no cord. Someone on it just gave me the call sign of a relief train out past the trees.',
  note:'A call will reveal our position to anything listening. The north spur has fuel and two signal hands.',
  choices:[
   a('Light the north spur','Spend fuel to collect the signal hands. They know the gallery pumps.',{fuel:-2,people:2},'hands','Two wet signal hands climb aboard. At the next dam they can divert an extra surge.'),
   a('Trade our coordinates','Accept a fuel delivery. Let the wire hear our location.',{fuel:3,noise:2},'coordinates','A fuel tender comes alongside. Its driver has your name stitched into his collar.'),
   a('Keep radio silence','Take the phone off the hook.',{noise:-1},'unplug','The bells stop. In the dark the passengers count their breaths together.')
  ]};
 if(s.i===5)return {
  image:2,title:'The voice in the splice',who:1,
  line:'I cut eleven seconds out of the master. One of them belongs to you. It says to wait at the far gate until you hear the knock. I can give you the strip, or I can burn it.',
  note:'The tape is running backward, even with the motor disconnected.',
  choices:[
   a('Keep your voice','A recording will warn you before the false extension opens.',{noise:1},'warning','Mara winds the tape around a pencil. At the tunnel it will speak once in your place.'),
   a('Record over the splice','Use a spare part to erase interference and send the crew a message.',{parts:-1,noise:-2},'lullaby','You record the sound of the train. The people in the back row hear nothing stranger than wheels on a rail.'),
   a('Burn the strip','Keep your equipment and let the warning go.',{},'burn','The film curls like a bug. For a second your breath fogs both sides of the window.')
  ]};
 return null;
}
function resolve(s,index){
 if(s.phase!=='incident')return false;
 const z=interlude(s),d=z?.choices[index];
 if(!d||d.lock)return false;
 const h=s.history.at(-1);if(!h||h.incident)return false;
 change(s,d.effect);s.flags[d.flag]=true;
 const early=s.beforeDrive===true;delete s.beforeDrive;
 h.incident={name:z.title,choice:d.title,text:d.result,delta:d.effect,early};
 if(s.noise>=6){s.ending='echo';s.phase='ending';h.ending='echo'}
 else if(early)s.phase='report';
 else onward(s);
 return true
}



return {knockOK,updated,investigative,callNeeded,callTime,takeCall,ferry,reel,preview,difference,change,interlude,resolve,pad,clamp,roll,stops,cast,styles,voices,endings,start,plan,route,jobs,work,stats,hear,test,depart,onward,valid};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Rail;

/* Hand-laid turnout patterns. Each puzzle has two reachable exits.
   Ports run clockwise north, east, south, west. Rotate a tile by one quarter. */
const Siding=((Rail)=>{
 const routes=[
 [[5,6,1,2,3,4],[5,6,11,12,13,14]],
 [[5,6,7,2,3,4],[5,6,7,12,13,14]],
 [[5,0,1,6,7,2,3,4],[5,0,1,6,7,12,13,14]],
 [[5,10,11,6,7,2,3,4],[5,10,11,6,7,12,13,14]],
 [[5,6,1,2,7,8,3,4],[5,6,1,2,7,8,13,14]],
 [[5,6,11,12,7,8,3,4],[5,6,11,12,7,8,13,14]],
 [[5,6,7,8,3,4],[5,6,7,8,13,14]],
 [[5,0,1,2,7,8,3,4],[5,0,1,2,7,8,13,14]]
 ];
 const cars=[
 ['Infirmary','Two medics keep the coach quiet. Clear one echo after any rescue on the main line.'],
 ['Fuel tender','Gain two fuel on arrival. Boone draws one extra unit per fuel order without spending any parts.'],
 ['Listening car','Recover one missed recording immediately. Reveal the dead band for the rest of the night.']
 ];
 const dispatch={
  1:[
   ['County infirmary','Two medics and an infirmary car. Rescues clear one echo.','The medics hang their blue lamps. For a minute, the whole coach falls quiet.',{people:2},0],
   ['Union tank farm','Attach the tender. Gain two fuel now. Each draw adds one extra and costs no parts.','Boone chalks a mark on a tank that was supposed to be dry. The pump starts on the first try.',{fuel:2},1]],
  3:[
   ['Orchard cottages','Four evacuees. Their carpenter fits extra berths if needed.','A carpenter pulls folding canvas from a tool cart. Within minutes, there is room for another family.',{people:4},-1],
   ['Carriage works','The night shift offers three spare parts and restores three hull.','A welder in a leather apron works until the last orange fleck has died. He refuses the return ticket.',{parts:3,hp:3},-1]],
  5:[
   ['Listening post','Trace the remaining recordings, shield against charged signals and recover one missed tape.','Mara hears a tiny loop of the past underneath the storm. She splices the tape without a word.',{},2],
   ['Snowplow depot','Fill up from a reserve truck and repair the brakes. Gain five fuel and two hull.','A blade taller than the train sweeps the rails ahead of you. Green lamps appear through the snow.',{fuel:5,hp:2},-1]],
  7:[
   ['Fishers’ cottages','Collect six fishers waiting on the high bank.','Six figures wade through the harbor with a single suitcase held above their heads. It contains a wedding cake.',{people:6},-1],
   ['Old cable wharf','Earth the aerial. Remove three echo and gain two fuel.','A length of cable dips into seawater. Three voices leave the line before it comes up again.',{noise:-3,fuel:2},-1]]
 };
 const names=['Coast Relief','Freight Union'];
 function init(s){
  if(!s.favor)s.favor=[0,0];
  if(!s.cars)s.cars=[];
  if(!s.spurs)s.spurs={};
  if(!s.points)s.points={};
 }
 function layout(s){
  const rand=(k,n)=>Rail.roll(s.seed*11,s.i*47+k+600)%n;
  const pair=routes[rand(0,routes.length)];
  const types=Array.from({length:15},(_,i)=>rand(14+i,2));
  const states=Array.from({length:15},(_,i)=>rand(38+i,4));
  const expected=pair.map(path=>{
   const a={};
   path.forEach((v,i)=>{
    const dir=d=>d===-5?0:d===1?1:d===5?2:3;
    const from=i?dir(path[i-1]-v):3,to=i===path.length-1?1:dir(path[i+1]-v);
    const bend=Math.abs(from-to)!==2;
    types[v]=Number(bend);
    a[v]=bend?((to-from+4)%4===1?from:to):from%2;
   });return a
  });
  if(s.points?.[s.i])s.points[s.i].forEach((v,i)=>states[i]=v);
  return {types,states,expected,pair};
 }
 const ports=(type,n)=>[(n%4),(n+(type?1:2))%4];
 function path(s){
  const {states,types}=layout(s);let a=5,incoming=3;
  const lit=new Set();
  while(!lit.has(a)){
   let [x,y]=ports(types[a],states[a]);if(x!==incoming&&y!==incoming)break;
   lit.add(a);let out=x===incoming?y:x;
   if(out===1&&a===4)return {lit,exit:0};
   if(out===1&&a===14)return {lit,exit:1};
   if(out===1&&a%5===4||out===3&&a%5===0)break;
   incoming=(out+2)%4;a+=[-5,1,5,-1][out];if(a<0||a>14)break;
  }
  return {lit,exit:-1};
 }
 function rotate(s,n){
  if(s.spurs[s.i]||n<0||n>=15)return;
  const {states,types}=layout(s);
  states[n]=(states[n]+1)%(types[n]?4:2);s.points[s.i]=states;
 }
 function hint(s,goal){
  const {states,types,pair,expected}=layout(s);
  return pair[goal].find(n=>states[n]%(types[n]?4:2)!==expected[goal][n]);
 }
 function blocked(s){
  if(!dispatch[s.i]||s.phase!=='play')return 'No siding here';
  if(s.spurs[s.i])return 'Detour complete';
  if(!s.fuel)return 'Needs one fuel';
  if(s.spent>=2)return 'Needs one crew order';
  if(!s.heard[0]||!s.heard[1])return 'Log both calls';
  return '';
 }
 function preview(s,exit){
  if(!dispatch[s.i]?.[exit]||blocked(s))return null;
  const next=JSON.parse(JSON.stringify(s));
  return visit(next,exit)
 }
 function take(s){
  const i=path(s).exit;if(i<0||blocked(s))return false;
  return visit(s,i)
 }
 function visit(s,i){
  const [title,desc,text,e,id]=dispatch[s.i][i];const before=Rail.stats(s);
  s.spent++;s.fuel--;s.favor[i]++;let extra='';
  if(id>=0)s.cars.push(id);
  if(id===2){
   s.known=true;
   const lost=s.history.find(r=>!r.heard[2]);
   if(lost){lost.heard[2]=true;s.archive++;extra=' Recovered the missing fragment from '+Rail.stops[lost.i].name+'.'}
  }
  if(s.i===3&&i===0)s.mods[2]=true;
  Rail.change(s,e);
  if(s.favor[i]%2===0){
   Rail.change(s,i===0?{noise:-2}:{fuel:2});
   extra+=i===0?' Coast Relief grounds the receiver.':' Freight Union shares its fuel reserve.';
  }
  const after=Rail.stats(s);
  const record={i,title,story:text+extra,delta:Object.fromEntries(Object.keys(before).map(k=>[k,after[k]-before[k]]))};
  s.spurs[s.i]=record;s.events.push(names[i]+' · '+title);
  return record;
 }
 return {init,layout,ports,path,rotate,hint,blocked,take,preview,dispatch,cars,names};
})(typeof module!=='undefined'&&module.exports?require('./line.js'):Rail);
if(typeof module!=='undefined'&&module.exports)module.exports=Siding;

/* Route-specific jobs. All windows are tied to track position, not wall time.
   Decisions can be changed until the indicated marker. */
const Duty=(()=>{
 'use strict';
 const tours=[
  ['Yard points',204,332,'Throw the switch for the receiving track. The dispatcher will call a shape. Match it to the point lever.','Points set','Wrong siding'],
  ['The second train',186,457,'Dip the headlamp for the pale train. After its final carriage has passed, bring the lamp back to full.','Dipped and restored','Missed the tail light'],
  ['Cinder patrol',228,563,'Two track fires lie ahead. Aim the water jet toward the flames on each section before the train reaches them.','Both fires out','Fire crew called'],
  ['Flood valves',257,527,'Adjust the pump to 4–6 bar for both gate readings. The flood will shift the pressure between gates.','Gates balanced','Pump tripped'],
  ['Return the code',249,560,'Read the tower’s code backward. Send the three pulses from right to left with the short and long keys.','Reply confirmed','No reply'],
  ['Dead section',295,608,'Coast through the dark strip. Leave power off between the insulated joints, then apply power again at the blue light.','Power restored','Breaker tripped'],
  ['The lift bridge',288,576,'Stop between the striped markers before the raised span. Wait for the bridge to drop, then use power to cross.','Bridge held clear','Safety brake used'],
  ['Last lamp',202,582,'Answer the keeper’s 1983 signals and block the 1953 copies. Read the date in each of three sweeps.','Keeper confirmed','Echo passed through']
 ].map(([name,start,end,lesson,pass,miss])=>({name,start,end,lesson,pass,miss}));
 const make=(i,seed=0,story=false)=>({seed:seed&255,story:!!story,ok:0,side:0,dipped:false,pressure:9,code:'',lift:0,emergency:false,powered:false,armed:0,splash1:-1,splash2:-1,lamps:'---'});
 const limits=[[204,332],[186,290,369,457],[228,343,434,563],[257,353,402,527],[249,560],[295,365,480,608],[288,576],[202,313,334,445,470,582]];
 const mask=[1,3,3,3,1,3,1,7];
 const done=d=>!!d.duty&&d.duty.ok===mask[d.i];
 const yard=d=>(d.duty?.seed??0)&1?1:-1;
 const fire=(d,j)=>yard(d)*(j===0?1:-1);
 const chars=v=>Array.from(v,c=>c==='0'?'•':'━').join(' ');
 const morse=d=>['001','101','100','011','010','110'][d.duty.seed%6];
 const beacon=(d,j)=>['011','101','110'][d.duty.seed%3][j]==='1'?1:-1;
 const span=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
 const turnout=(i,z)=>i===0?3.1*span((z-340)/88)*span((604-z)/88):0;
 const lane=(d,z)=>turnout(d.i,z)*(d.duty?.side||-1);
 const ghostFront=z=>319-(z-319)*.6;
 const gate=Object.freeze({low:413,target:470,high:502,pivot:517,duration:4});
 const raised=d=>d.i===6&&d.duty?1-span(d.duty.lift/gate.duration):0;
 const goodPressure=t=>t.pressure>=4&&t.pressure<=6;
 const index=d=>{
  if(!d.duty)return -1;
  const w=limits[d.i];
  for(let i=0;i<w.length;i+=2)if(d.pos>=w[i]&&d.pos<w[i+1])return i/2;
  return -1
 };
 const expected=(d,j=index(d))=>{
  if(j===-1||!d.duty)return 0;
  switch(d.i){
   case 0:return yard(d);
   case 1:return j===0?-1:1;
   case 2:return fire(d,j);
   case 3:return goodPressure(d.duty)?0:d.duty.pressure>6?-1:1;
   case 4:return Number(morse(d)[2-d.duty.code.length])?1:-1;
   case 7:return beacon(d,j);
   default:return 0
  }
 };
 function choose(d,v){
  const i=d.i,t=d.duty,k=index(d);
  if(!t||d.done||k<0||![-1,1].includes(v)||i===5||i===6)return false;
  if(i===0){t.side=v;t.armed=Number(v===yard(d))}
  if(i===1){t.dipped=v<0;t.armed=Number(v===expected(d,k))}
  if(i===2){
   t.side=v;t.armed=Number(v===fire(d,k));t['splash'+(k+1)]=d.seconds
  }
  if(i===3)t.pressure=Math.max(0,Math.min(10,t.pressure+v));
  if(i===4){
   if(t.ok)return false;
   if(t.code.length===3)t.code='';
   t.code+=(v===-1?'0':'1');
   if(t.code===morse(d).split('').reverse().join(''))t.ok=1
  }
  if(i===7){t.side=v;t.armed=Number(v===beacon(d,k))}
  return true
 }
 function tick(d,was,dt){
  const i=d.i,t=d.duty;if(!t)return;
  const crossed=z=>was<z&&d.pos>=z;
  const w=limits[i];
  if(i===6){
   if(d.pos>=gate.low&&t.lift<gate.duration){
    if(d.pos>=gate.high){
     if(d.v>.12)t.emergency=true;
     if(d.pos>gate.high)d.pos=gate.high;d.v=0;d.notch=-3;
    }
    if(d.v<.09)t.lift=Math.min(gate.duration,t.lift+dt);
    else if(t.lift>0){d.notch=-3;d.v=0;t.lift=Math.min(gate.duration,t.lift+dt)}
    if(t.lift>=gate.duration&&!t.emergency)t.ok=1
   }
   return
  }
  if(i===5){
   if(d.pos>=365&&was<480&&d.notch>0&&d.v>3.6)t.powered=true;
   if(crossed(480)&&!t.powered)t.ok|=1;
   if(d.pos>=480&&d.pos<608&&d.notch>0)t.ok|=2;
   return
  }
  if(i===4)return;
  for(let k=0;k<w.length;k+=2){
   if(i===3&&k===2&&crossed(w[k]))t.pressure=t.seed%2?9:1;
   if(crossed(w[k+1])){
    if(i===3?goodPressure(t):t.armed)t.ok|=1<<(k/2);
    if(i===7&&t.lamps!==undefined){
     const n=k/2;t.lamps=t.lamps.slice(0,n)+(t.side===1?'F':t.side===-1?'B':'0')+t.lamps.slice(n+1)
    }
    if(i===2||i===7)t.side=0;
    t.armed=0
   }
  }
  if(i===1&&crossed(w[3]+6))t.dipped=false;
 }
 const grade=d=>!d.duty?0:done(d)?1:d.pos>=tours[d.i].end||d.done||d.i===6&&d.duty.emergency?-1:0;
 function miss(d){
  if(d.i===0&&!d.duty?.side)return 'Missed the switch';
  if(d.i===7&&d.duty){
   const missed=[0,1,2].filter(j=>!(d.duty.ok&(1<<j))).map(j=>j+1);
   if(missed.length)return (missed.length===1?'Missed lamp ':'Missed lamps ')+missed.join(', ')
  }
  return tours[d.i].miss
 }
 const yards=m=>Math.abs(Math.round(m/.9144));
 function radio(d){
  const t=d.duty,i=d.i,info=tours[i],w=limits[i],k=index(d),z=d.pos;
  if(!t||z<info.start)return null;
  let title=info.name,note='',keys=null,selected=0,tag='',pos=0;
  if(done(d)&&i===6||z>=info.end||i===4&&done(d)){
   if((i===6&&t.lift>=gate.duration&&z>gate.pivot+15)||z>info.end+36||i===4&&z>500)return null;
   const ok=done(d);
   if(i===6&&ok)return {title:'Bridge down',note:'Power up · stay under 24 mph',tag:'GO',good:true,pos:1,keys:null};
   return {title:ok?info.pass:miss(d),note:ok?'Dispatcher’s seal earned':i===0&&!t.side?'Set a lever before the marker.':'Boone has the line. Keep going.',tag:ok?'✓':'×',good:ok,bad:!ok,pos:1,keys:null}
  }
  if(k>=0)pos=(z-w[k*2])/(w[k*2+1]-w[k*2]);
  if(i===0){
   note='Boone · Take the '+(yard(d)<0?'triangle':'square')+' track.';
   keys=['△ Left','□ Right'];selected=t.side
  }
  if(i===1){
   if(k<0){note='Let the last carriage pass.';tag=t.dipped?'DIPPED':'BRIGHT'}
   else{note=k?'Tail clear. Restore the headlamp.':'Train on the other span. Dim the lamp.';keys=['Dip lamp','Full beam'];selected=t.dipped?-1:1}
  }
  if(i===2){
   if(k<0){tag=t.ok&1?'CLEAR':'SMOKE';note='One more fire around the bend.'}
   else{title='Cinder patrol · '+(k+1)+'/2';note='Flames on the '+(fire(d,k)===1?'right':'left')+' bank.';keys=['Jet left','Jet right'];selected=t.side}
  }
  if(i===3){
   tag=t.pressure+' BAR';
   if(k<0){note='Hold for the surge.'}
   else{title='Pump '+(k+1)+'/2';note='Keep 4–6 bar on the gauge.';keys=['Vent −1','Fill +1']}
  }
  if(i===4){
   title='Tower · '+chars(morse(d));keys=['• Short','━ Long'];
   note=t.code.length===3?'No match. Start over.':t.code?'Reply   '+chars(t.code)+'  '+('○ '.repeat(3-t.code.length)):'Send it back, right to left.'
  }
  if(i===5){
   if(z<365)note='Coast before the lights go out.';
   else if(z<480)note='Coast or brake. Motors off.';
   else note='Blue light · apply power again.';
   tag=z<480?'C':'P1';pos=z<480?(z-295)/185:(z-480)/128;
  }
  if(i===6){
   const secs=Math.ceil(Math.max(0,gate.duration-t.lift));pos=1-raised(d);
   if(t.lift>=gate.duration)return null;
   title=t.emergency?'Safety stop':t.lift?'Hold brake · '+secs+' s':'Raised bridge';
   note=t.lift?'The pilot is lowering the span.':z<gate.low?'Stop inside the striped zone.':'Brake to a full stop now.';
   tag=z<gate.low?yards(gate.low-z)+' YD':t.lift?'WAIT':'B3'
  }
  if(i===7){
   if(k<0){tag='···';note='Wait for the next sweep.'}
   else{title='Lamp '+(k+1)+'/3 · '+(beacon(d,k)>0?'1983':'1953');keys=['Block','Flash'];note='Answer only 1983. Block 1953.';selected=t.side}
  }
  if(k>=0&&![3,4,5,6].includes(i)&&selected!==0&&(i!==1||t.armed))note=t.armed?(i===0?'Points set · '+(t.side>0?'right':'left'):i===1?(k?'Full beam restored.':'Lamp dipped. Hold until clear.'):i===2?'Fire contained.':'Signal acknowledged.'):'Check the order. Switch back.';
  if(!tag&&k>=0)tag=yards(w[k*2+1]-z)+' YD';
  return {title,note,keys,selected,tag,pos,good:i===3?goodPressure(t):!!t.armed}
 }
 function valid(t){
  if(!t||typeof t!=='object'||Array.isArray(t))return false;
  const int=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
  return (t.lamps===undefined||typeof t.lamps==='string'&&/^[-0BF]{3}$/.test(t.lamps))&&int(t.seed,0,255)&&int(t.ok,0,7)&&int(t.side,-1,1)&&int(t.pressure,0,10)&&int(t.armed,0,1)&&
   ['story','dipped','emergency','powered'].every(k=>typeof t[k]==='boolean')&&
   typeof t.code==='string'&&/^[01]{0,3}$/.test(t.code)&&['splash1','splash2','lift'].every(k=>Number.isFinite(t[k])&&t[k]>=-1&&t[k]<=1e6)&&t.lift>=0&&t.lift<=gate.duration
 }
 return {make,miss,valid,turnout,lane,ghostFront,raised,gate,tours,choose,tick,done,index,expected,grade,radio,limits,morse,yard,fire,beacon}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Duty;

/* North Coast Railway · eight final approaches. SI units inside the simulation.
   The instruments convert to timetable miles, miles per hour and yards. */
const Drive=(()=>{
 'use strict';
 const D=typeof module!=='undefined'&&module.exports?require('./duty.js'):Duty;
 const mph=.44704,yd=.9144,limit=(v,min,max)=>Math.max(min,Math.min(max,v));
 const runs=[
 // heading, sky, weather, distance, blast marker, caution begins, ends, mph, gap, required blasts
 ['The yard lead','valley','rain',740,184,398,486,34,16,1,'Hartwell’s crossing keeper has gone home. Give one long blast at the whistle board.'],
 ['River iron','ironhaze','mist',865,585,197,402,27,14,1,'Take the iron viaduct along the river to the weigh station. Sound for the quarry road. The gorge crossing comes after the weigh-in.'],
 ['Cinder pass','moon','snow',920,192,427,612,30,13,2,'Snow has buried the crossing lights. Give two distinct blasts for the logging crews.'],
 ['The lower intake','coldfront','rain',998,685,264,438,24,13,1,'Watch your speed through the flood culvert. The road crossing is just outside.'],
 ['Aerial No. 5','aurora','snow',964,214,467,624,25,12,2,'The relay crew walks the line in pairs. Sound twice, then slow below the towers.'],
 ['Twin bores','twinpeaks','snow',1080,793,306,565,22,11,2,'Keep the train under the limit inside the gallery. Sound twice when you see daylight.'],
 ['King tide','kingtide','mist',929,210,410,621,24,10,1,'One blast for the causeway. A pilot boat will guide you over the drowned road.'],
 ['The lamp road','sunrise','dawn',1120,781,310,508,20,9,2,'Take the point slowly. Give the keeper two blasts. Bring the train to the white line.']
 ].map(([title,sky,weather,length,whistle,from,to,speed,tolerance,horns,brief],i)=>({i,title,sky,weather,length,whistle,from,to,speed,tolerance:[8.6,8,7.4,7,6.8,6.4,6.1,5.8][i],wide:tolerance,horns,brief,window:horns===2?131:112,braking:1.52-i*.035-(weather==='snow'?.08:0)}));
 const tolerance=d=>(!d.duty||d.duty.story)?runs[d.i].wide:runs[d.i].tolerance;
 const make=(i,seed=0,story=false)=>({i,duty:D.make(i,seed,story),pos:0,v:34*mph,notch:1,blasts:0,slow:true,done:false,seconds:0,delay:0,approach:0});
 const active=(d,c=runs[d.i])=>d.pos>=c.whistle-c.window&&d.pos<=c.whistle;
 const distance=d=>d.v*d.v/(2*runs[d.i].braking);
 // The prediction, distance, target band and urgency use the same active stop.
 // The simulation freezes when the engine leaves the platform band.
 // The observation is the speed there, not a final resting position.
 function overrun(d){
  const mphAt=d.v/mph,far=d.pos+distance(d)-runs[d.i].length;
  return {speed:mphAt>=10?Math.round(mphAt).toString():mphAt.toFixed(1),past:yards(far)}
 }
 function target(d){
  const c=runs[d.i],end=d.pos+distance(d),gate=D.gate;
  if(d.i===6&&d.duty&&d.duty.lift<gate.duration){
   const inside=end>=gate.low&&end<gate.high;
   return {lift:true,dist:Math.max(0,gate.low-d.pos),delta:inside?0:(end<gate.low?gate.low:gate.high)-end,inside,far:end>=gate.high,begin:gate.low,width:gate.high-gate.low}
  }
  const delta=c.length-end,span=tolerance(d);
  return {lift:false,dist:c.length-d.pos,delta,inside:Math.abs(delta)<=span,far:delta< -span,begin:c.length-span,width:span}
 }
 function metrics(d){
  const c=runs[d.i];
  const horn=d.blasts>=c.horns?1:d.pos>c.whistle||d.done?-1:0;
  const slow=!d.slow?-1:d.pos>=c.to?1:0;
  const stop=d.done?(Math.abs(c.length-d.pos)<=tolerance(d)&&d.v<.09?1:-1):0;
  const stars=Number(horn>0)+Number(slow>0)+Number(stop>0);
  return {horn,slow,stop,stars,smooth:stars===3&&d.approach===0&&Math.abs(c.length-d.pos)<=3*yd,seal:D.done(d),offset:Math.round((d.pos-c.length)/yd),seconds:Math.floor(d.seconds)}
 }
 function sound(d){
  if(d.delay>0||d.done)return false;
  if(active(d)&&d.blasts<runs[d.i].horns)d.blasts++;
  d.delay=.55;return true
 }
 function tick(d,dt){
  if(d.done)return;
  const c=runs[d.i],was=d.pos;
  d.delay=Math.max(0,d.delay-dt);
  const grade=d.duty?.story||!d.duty?0:.044*Math.cos(d.pos*.021+d.i*1.3)+.021*Math.sin(d.pos*.068);
  const a=d.notch===0?-.085-grade:d.notch<0?d.notch*c.braking/3:(.265+.221*d.notch)*(1-.97*Math.pow(d.v/30,2))-grade;
  let old=d.v;
  d.v=limit(old+a*dt,0,30);
  d.pos+=.5*(old+d.v)*dt;d.seconds+=dt;
  if(was<c.to&&d.pos>=c.from&&d.v>c.speed*mph+.5*mph)d.slow=false;
  D.tick(d,was,dt);
  if(d.approach===0&&c.length-d.pos<=120*yd){
   if(d.notch===-3)d.approach=1;
   else if(c.length-d.pos>tolerance(d)&&d.v<.09)d.approach=2
  }
  if(d.pos>c.length+tolerance(d)||d.pos>=c.length-tolerance(d)&&d.v<.09)d.done=true;
 }
 function valid(d,index){
  if(!d||d.i!==index||!Number.isInteger(index)||!runs[index])return false;
  const within=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
  return (d.approach===undefined||[0,1,2].includes(d.approach))&&(d.duty===undefined||D.valid(d.duty))&&within(d.pos,0,runs[index].length+40)&&within(d.v,0,30)&&within(d.seconds,0,1000000)&&within(d.notch,-3,4)&&Number.isInteger(d.notch)&&within(d.blasts,0,2)&&Number.isInteger(d.blasts)&&typeof d.slow==='boolean'&&typeof d.done==='boolean'&&within(d.delay,0,1)
 }
 const yards=m=>Math.round(Math.abs(m)/yd);
 function prompt(d){
  const c=runs[d.i],dist=c.length-d.pos,delta=dist-distance(d),v=d.v/mph;
  if(d.done)return ['Approach complete','See your score','ok'];
  if(d.i===6&&d.duty&&d.pos>284&&d.duty.lift<D.gate.duration){
   const aim=target(d);
   if(d.duty.lift>0)return ['Wait for the span','Hold brake · '+Math.ceil(D.gate.duration-d.duty.lift)+' s','warn'];
   if(d.v===0&&d.pos<D.gate.low&&d.notch<=0)return ['Stop zone ahead','Move forward to the stripes','warn'];
   if(v>c.speed&&d.pos<c.from&&c.from-d.pos<=(d.v*d.v-(c.speed*mph)**2)/(2*c.braking)+Math.max(11,1.6*d.v))return ['Brake to '+c.speed+' mph',yards(c.from-d.pos)+' yd to restriction','urgent'];
   if(aim.far)return ['Brake now · drawbridge','Beyond the stop zone','urgent'];
   if(aim.inside){
    if(d.notch===-3)return ['Hold full brake','Lined up for the bridge','ok'];
    return ['Stop for drawbridge','B3 now · wait for the pilot','urgent']
   }
  }
  if(d.i===6&&d.duty?.lift>=D.gate.duration&&d.pos<=D.gate.high+1&&d.notch<=0&&d.v<.15)return ['Bridge down · proceed','Select P1 to cross the span','ok'];
  if(d.v===0&&d.notch<=0)return ['Stopped short · '+yards(dist)+' yd','Use power to move forward','warn'];
  if(d.pos<c.whistle&&d.blasts<c.horns&&c.whistle-d.pos<=c.window){
   if(v>22&&delta<tolerance(d)&&d.notch>-3)return ['Brake now · sound horn','Horn '+d.blasts+' / '+c.horns,'urgent'];
   return ['Sound horn now · '+(c.horns-d.blasts)+' left',yards(c.whistle-d.pos)+' yd to crossing','urgent'];
  }
  if(d.pos<c.to){
   const space=c.from-d.pos,need=(d.v*d.v-(c.speed*mph)**2)/(2*c.braking);
   if(space<=0)return ['Limit '+c.speed+' mph · '+yards(c.to-d.pos)+' yd',v>c.speed+.49?'Slow down':'Hold below the limit',v>c.speed+.49?'urgent':'ok'];
   if(need>0&&space<need+Math.max(11,1.6*d.v))return ['Brake to '+c.speed+' mph',yards(space)+' yd to restriction','urgent'];
   if(c.from<c.whistle||d.pos>=c.whistle||d.blasts===c.horns)return ['Limit '+c.speed+' mph ahead',yards(space)+' yd to restriction',''];
  }
  if(d.pos<c.whistle&&d.blasts<c.horns){
   return ['Horn board ahead · '+c.horns+(c.horns>1?' blasts':' blast'),yards(c.whistle-c.window-d.pos)+' yd until the bell',''];
  }
  if(delta<-tolerance(d))return ['Brake now','Beyond the stop mark','urgent'];
  if(delta<=tolerance(d))return [d.notch===-3?'Hold full brake':'Full brake now',d.notch===-3?'Lined up for the platform':'Pull directly to B3','ok'];
  if(delta<Math.max(d.v,12)*2)return ['Get ready to brake',yards(delta)+' yd to full brake','warn'];
  return ['Stop at the platform',yards(delta)+' yd to full brake',''];
 }
 return {make,active,tolerance,distance,overrun,target,metrics,tick,valid,sound,prompt,runs,mph,yd,limit,yards};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Drive;

/* A portable collection of journeys. Each slot can be restored separately.
   Terminal records can be merged without touching any in-progress journey. */
const Vault=((R,D)=>{
 'use strict';
 const type='Dead Air Express / backup';
 const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
 const object=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
 const valid=s=>R.valid(s)&&(!s.approach||s.phase==='report'&&D.valid(s.approach,s.i));
 const portable=s=>valid(s)&&Number.isSafeInteger(s.saved);
 const better=(old,r)=>!old||r.stars>old.stars||r.stars===old.stars&&Math.abs(r.offset)<Math.abs(old.offset);
 // Precision is independent of the score and seal. Merge each best value.
 function extend(target,old,next){
  const near=[old?.closest,next?.closest].filter(v=>int(v,0,99));
  if(next?.stop===1&&int(next.offset,-99,99))near.push(Math.abs(next.offset));
  if(near.length)target.closest=Math.min(...near);
  const clean=[old?.cleanSec,next?.cleanSec].filter(v=>int(v,1,1000000));
  if(next?.stars===3&&next.seal===true&&int(next.seconds,1,1000000))clean.push(next.seconds);
  if(clean.length)target.cleanSec=Math.min(...clean);
  if(old?.smooth===true||next?.smooth===true)target.smooth=true;
  return target
 }
 const pack=(slots,active,awards,tapes,drives,posts=0)=>({type,version:1,created:Date.now(),slots,active,awards,tapes,drives,posts});
 function verify(data){
  if(!object(data)||data.type!==type||data.version!==1||!Number.isSafeInteger(data.created)||!int(data.active,0,2))return false;
  if(!Array.isArray(data.slots)||data.slots.length!==3||!data.slots.every(t=>t===null||portable(t)))return false;
  if(data.posts!==undefined&&!int(data.posts,0,63))return false;
  if(!int(data.tapes,0,511)||!object(data.awards)||!object(data.drives))return false;
  for(let [key,row] of Object.entries(data.awards)){
   if(!Object.hasOwn(R.endings,key)||!object(row)||!int(row.people,0,99)||!int(row.seed,0,999999)||!Number.isSafeInteger(row.when)||row.speaker!==undefined&&(key!=='clear'||!int(row.speaker,0,8))||row.sisters!==undefined&&(key!=='clear'||typeof row.sisters!=='boolean'))return false;
  }
  for(let [key,row] of Object.entries(data.drives)){
   if(!/^[0-7]$/.test(key)||!object(row)||!int(row.stars,0,3)||!int(row.offset,-99,99)||row.seal!==undefined&&typeof row.seal!=='boolean'||row.smooth!==undefined&&typeof row.smooth!=='boolean'||row.cleanSec!==undefined&&!int(row.cleanSec,1,1000000)||row.closest!==undefined&&!int(row.closest,0,99))return false;
  }
  return true
 }
 function combine(current,added){
  const awards={...current.awards},drives={...current.drives};
  for(const [key,row] of Object.entries(added.awards)){
   if(!awards[key]||awards[key].when<row.when||row.when===awards[key].when&&row.speaker!==undefined&&awards[key].speaker===undefined)awards[key]={when:row.when,seed:row.seed,people:row.people,...(key==='clear'&&int(row.speaker,0,8)?{speaker:row.speaker,...(row.sisters===true?{sisters:true}:{})}:{})}
  }
  for(const [key,row] of Object.entries(added.drives)){
   const old=drives[key],seal=!!(old?.seal||row.seal);
   if(better(drives[key],row))drives[key]={stars:row.stars,offset:row.offset};
   if(seal)drives[key]={...drives[key],seal:true};
   drives[key]=extend({...drives[key]},old,{smooth:row.smooth,closest:row.closest,cleanSec:row.cleanSec});
  }
  return {awards,drives,tapes:current.tapes|added.tapes,posts:(current.posts||0)|(added.posts||0)}
 }
 return {type,valid,portable,better,pack,verify,combine,extend}
})(typeof module!=='undefined'&&module.exports?require('./line.js'):Rail,typeof module!=='undefined'&&module.exports?require('./drive.js'):Drive);
if(typeof module!=='undefined'&&module.exports)module.exports=Vault;

/* The night shift. Local coordinates are in metres. Rings taper the
   coats, faces and long bones. Only the raised sleeve carries an elbow rig. */
function Garment(env,oval,P,s,N,detailed){
  'use strict';
  const {cos,sin,hypot,PI}=Math,TAU=PI*2;
  const {add,face,tri,rod,mul}=env;
  const between=(a,b,q)=>a.map((x,j)=>x+(b[j]-x)*q);
  const stick=(a,b,r,col,m=30)=>rod(P(a),P(b),r*s,col,m);
  const ball=(p,a,b,d,col,m=30,n=6)=>oval(...P(p),a*s,b*s,d*s,col,m,n,Math.max(3,n>>1));
  const patch=(a,b,c,d,col,m=30)=>face(P(a),P(b),P(c),P(d),col,m);
  const fan=(a,b,c,col,m=30)=>tri(P(a),P(b),P(c),col,m);
  function tailor(rows,col,m=30,n=N,radial=0){
   let prev;
   for(const [h,rx,rz,d=0,x=0,shade=1] of rows){
    const row=[];
    for(let k=0;k<n;k++){
     let a=TAU*k/n,r=1+radial*sin(a*6+1.7*h);
     row.push([P([x+r*rx*cos(a),h,d+r*rz*sin(a)]),mul(col,shade*(.92+.085*cos(a+.8)))])
    }
    if(prev)for(let k=0;k<n;k++){
     const k1=(k+1)%n;
     for(const p of [prev[k],prev[k1],row[k],row[k],prev[k1],row[k1]])add(p[0],p[1],m)
    }
    prev=row
   }
  }
  function limb(a,b,r,R,col,m=30,n=detailed?8:6){
   const [x,y,z]=b.map((v,j)=>v-a[j]),l=hypot(x,y,z)||1,k=hypot(x,y)||1;
   const A=[y/k,-x/k,0],B=[z*x/k/l,z*y/k/l,-k/l];
   const ring=(p,r,i)=>p.map((v,j)=>v+r*(A[j]*cos(TAU*i/n)+B[j]*sin(TAU*i/n)));
   for(let j=0;j<n;j++)patch(ring(a,r,j),ring(a,r,j+1),ring(b,R,j+1),ring(b,R,j),mul(col,.95+.11*cos(j*TAU/n+.62)),m)
  }
  return {between,stick,ball,patch,fan,tailor,limb}
}
function StationCast(env,oval){
 'use strict';
 const {i,c,tri,face,add,rod,noise,pole,light,pivot,mul,quality,snow}=env;
 const {sin,cos,PI,abs,hypot}=Math,TAU=2*PI;
 const low=quality==='Low',cream=0xffdb91,coal=0x17212a,hide=0x382420,brass=0xd89844;
 const skins=[0xf4bd8c,0xb2734c,0xe7a777,0x915c44,0xdb9864,0xd18a61,0xffcf9e];
 const wools=[0xcb4932,0x22777a,0x21304c,0xf4953c,0x653449,0x7b9860,0xead19b,0xa92f30];
 const hair=[0x3d291f,0x713622,0x261f21,0x251d1b,0x977042,0xb3aca0,0x513121];
 const coats=[0x9b3b2e,0x40577c,0x856446,0x16817a,0xd48633,0x642e40,0x7e9486,0x263e53,0x794e32,0x465757];
 const jobs=[
  [0x2a4462,0xc4492d,0,'guard'],[0xcc8646,0x244f4c,1,'rigger'],
  [0xa72b25,0xf9c964,2,'fire'],[0x22736d,0xeaad47,3,'pump'],
  [0x345f95,0xe56938,4,'wire'],[0xc37924,0x483d3d,5,'mine'],
  [0xe99e28,0x29475a,6,'boat'],[0xf1e1c4,0xa02c34,7,'aid']
 ];
 function shade(u,z,w,d,gain=.23){
  const point=k=>[u+w*cos(k*TAU/12),.972,z+d*sin(k*TAU/12)];
  for(let k=0;k<12;k++){
   add([u,.972,z],mul(0x756953,gain),29);
   add(point(k),0x756953,29);add(point(k+1),0x756953,29)
  }
 }
 function traveler(u,v,z,id,outer,s=1,pose=0,yaw,local=false){
  const dir=u>0?1:-1,watch=pose===1,carrying=pose===2,station=v>.7;
  const detailed=local||!low&&abs(z-c.length)<16;
  const N=detailed?(quality==='Ultra'?12:10):low?6:8;
  const w=local?[1.04,.98,1.16,.91,.95,1.1,1.05,.94][i]:.88+.25*noise(z,33+id);
  const role=local?jobs[i][3]:'';
  const hairCol=hair[(id*3+i+2)%hair.length],skin=skins[(id*5+i)%skins.length];
  const hat=local?jobs[i][2]:[1,7,4,0,6,1,4,7][id%8];
  const coat=local?jobs[i][0]:outer||coats[id%10],scarf=local?jobs[i][1]:wools[(3*id+1)%8];
  const cap=hat===0?coal:hat===2?0xb3311c:hat===3||hat===5?0xe59526:hat===6?coat:scarf;
  const pants=hat===6?0x223947:[0x29313d,0x423731,0x273e31,0x4c5049,0x253639][id%5];
  const hem=local?(hat===5||hat===1?.86:.66):.51+.33*noise(id,4.17);
  const turn=yaw??(.42+noise(id,z)*1.58),ca=cos(turn),sa=sin(turn);
  const P=([x,y,t])=>[u+dir*s*(ca*x+sa*t),v+y*s,z+s*(ca*t-sa*x)];
  const {between,stick,ball,patch,fan,tailor,limb}=Garment(env,oval,P,s,N,detailed);
  if(station)shade(u,z,.56,.48);
  for(const k of [-1,1]){
   const stride=(.035+.104*noise(id,6))*k;
   const knee=[k*.1,.503,stride*.5-.03],boot=[k*.124,.139,stride];
   limb([k*.08,.955,.016],knee,.097*w,.075*w,pants);
   limb(knee,[k*.114,.34,stride*.78],.076*w,.084*w,pants);
   limb([k*.114,.34,stride*.78],boot,.084*w,.066*w,pants);
   ball(knee,.076*w,.076,.072*w,pants);
   tailor([[.003,.069,.131,stride-.047,k*.125,.65],[.037,.075,.147,stride-.059,k*.125,.9],[.09,.072,.145,stride-.057,k*.125,1.19],[.143,.073,.084,stride,k*.126],[snow||hat===6?.278:.193,.081,.088,stride,k*.121]],hide,30,N);
   if(detailed){
    const h=snow||hat===6?.275:.183;
    stick([k*.166,h,stride-.057],[k*.08,h,stride-.063],.015,0x93674c);
    stick([k*.184,.395,stride*.8-.025],[k*.18,.49,stride*.58-.031],.013,mul(pants,.73))
   }
  }
  const R=.239*w,d=.156*w;
  tailor([[hem-.006,R*1.14,d*1.19,.015,0,.59],[hem+.039,R*1.12,d*1.16,.013,0,.92],[.929,R*1.02,d*1.04,0,0,1.04],[1.067,.201*w,.148*w,-.008,0,.85],[1.235,.225*w,.158*w,-.012],[1.344,.239*w,.146*w,.006],[1.398,.185*w,.117*w,0,0,1.11],[1.421,.092,.074,-.018,0,.57]],coat,30,N,.014);
  const belt=hat===0||hat===5||hat===1&&id%2===0;
  if(belt){
   tailor([[1.033,.215*w,.166*w,-.01],[1.102,.218*w,.162*w,-.011]],hide,30);
   stick([-.037,1.066,-.174*w],[.043,1.066,-.174*w],.039,brass,7)
  }
  for(const k of [-1,1]){
   fan([k*.12,1.395,-.081*w],[k*.179,1.295,-.122*w],[0,1.155,-.181*w],mul(coat,1.43));
   fan([k*.117,1.42,-.081*w],[k*.157,1.387,-.12*w],[k*.064,1.309,-.197*w],mul(coat,.68));
   if(detailed){
    stick([k*.119,.954,-.152*w],[k*.196,1.032,-.095*w],.018,mul(coat,.58));
    stick([k*.115,.976,-.155*w],[k*.193,1.049,-.093*w],.014,mul(coat,1.28))
   }
  }
  if(detailed){
   stick([.009,1.348,-.17*w],[.01,1.04,-.166*w],.014,mul(coat,.67));
   stick([.01,1.04,-.166*w],[.018,hem+.021,-.186*w],.014,mul(coat,.65));
   for(let j=0;j<5;j++)if(1.26-.106*j>hem&&!(belt&&j===2))ball([-.016,1.26-.106*j,(-.179+(j===2?.005:0))*w],.013,.014,.012,brass,7,5)
  }
  const stripe=role==='fire'||role==='pump'||hat===6;
  if(stripe){
   for(let dh of [.05,.113]){
    const rw=R*(1.168-dh*.47),rd=d*(1.217-dh*.37);
    tailor([[hem+dh,rw,rd,.012],[hem+dh+.037,rw-.002,rd,.011]],0xf9dc8a,11)
   }
  }
  // Collar and the two thin selvedges of a muffler.
  tailor([[1.333,.133,.161,-.027],[1.397,.181,.162,-.018],[1.452,.139,.136,-.028],[1.478,.096,.089,-.03]],scarf);
  if(role!=='guard'&&role!=='mine'&&role!=='fire'){
   const E=(k,j)=>[.041+.022*j+.045*k,1.439-j*.356,-.19-.016*j];
   patch(E(-1,0),E(1,0),E(1,1),E(-1,1),scarf);
   for(let f of [.79,.89])stick(E(-1,f),E(1,f),.011,cream)
  }
  // Shaped chin, cheeks, brow and nape, with helmet, knitted hood or cap.
  tailor([[1.449,.032,.041,-.064],[1.466,.056,.069,-.061],[1.504,.084,.089,-.047],[1.554,.093,.102,-.035],[1.621,.092,.098,-.033],[1.659,.063,.052,-.028]],skin,31,N);
  for(let k of [-1,1]){
   ball([k*.093,1.546,-.025],.019,.031,.021,skin,31,5);
   if(detailed){
    const a=k*.039;
    stick([a-.015,1.556,-.132],[a+.013,1.556,-.132],.009,0x422820,31);
    ball([a,1.556,-.137],.011,.008,.006,coal,31,5);
    stick([a-k*.016,1.582,-.14],[a+k*.022,1.584,-.122],.008,hairCol)
   }
  }
  if(detailed){
   fan([0,1.569,-.134],[-.017,1.517,-.135],[0,1.521,-.163],mul(skin,1.02),31);
   fan([0,1.569,-.134],[0,1.521,-.163],[.017,1.517,-.135],mul(skin,.85),31);
   stick([-.022,1.497,-.136],[.023,1.496,-.136],.006,0x893e31,31)
  }
  ball([0,1.561,.032],.099,.117,.075,hairCol,30,N);
  if(hat===4||hat===7){
   for(let k of [-1,1])ball([k*.082,1.535,.016],.043,.136,.075,hairCol,30,N);
   if(hat===7)ball([0,1.601,.105],.079,.072,.057,hairCol)
  }
  if(hat===0||hat===7){
   const peak=hat===0?.127:.174;
   tailor([[1.591,.115,.116,-.028],[1.616,.116,.125,-.034],[1.653,peak,.145,-.037],[1.685,.105,.105,-.037],[1.695,0,0,-.037]],cap);
   ball([0,1.604,-.117],.109,.012,.09,hat===0?coal:cap,30,N);
   if(hat===0){
    tailor([[1.614,.119,.132,-.034],[1.632,.126,.136,-.035]],0xd19849,7);
    ball([0,1.648,-.173],.02,.02,.009,cream,7)
   }
  }else if([2,3,5].includes(hat)){
   tailor([[1.596,.161,.183,-.019],[1.617,.159,.179,-.019],[1.63,.125,.137,-.019],[1.687,.104,.095,-.02],[1.713,.055,.064,-.016],[1.725,0,0,0]],cap,7);
   stick([0,1.629,-.16],[0,1.706,-.077],.028,mul(cap,.74),7);
   if(hat===5){ball([0,1.649,-.157],.04,.043,.038,coal,7);ball([0,1.649,-.188],.033,.03,.014,cream,5)}
   else ball([0,1.663,-.154],.027,.033,.017,cream,7)
  }else if(hat===6){
   ball([0,1.572,.036],.144,.182,.146,cap,30,N);
   tailor([[1.599,.155,.167,-.023],[1.645,.139,.174,-.032],[1.703,.107,.145,-.019],[1.753,.034,.073,.017],[1.75,0,0,.075]],cap);
   for(let k of [-1,1])stick([k*.124,1.64,-.084],[k*.109,1.429,-.112],.047,cap)
  }else{
   tailor([[1.589,.114,.129,-.019],[1.635,.121,.138,-.02],[1.695,.105,.107,-.008],[1.723,.061,.079,-.002],[1.74,0,0,.019]],cap);
   tailor([[1.581,.12,.134,-.019],[1.622,.132,.148,-.019],[1.63,.113,.141,-.021]],mul(cap,1.12));
   if(hat===4)ball([0,1.747,.024],.048,.047,.046,scarf,30,N)
  }
  // Poses. Several travellers shelter a hand in a pocket. The left sleeve
  // bends at the elbow for either the kerosene lamp or a greeting.
  for(let k of [-1,1]){
   const salute=role==='guard'&&k<0,radio=role==='wire'&&k<0;
   const wave=k<0&&watch&&!salute&&!radio,torch=k<0&&carrying,rest=id%3&&k>0||pose===0;
   const shoulder=[k*.198*w,1.338,.012];
   const elbow=salute?[-.455,1.31,-.14]:radio?[-.285,1.133,-.198]:wave?[-.419,1.49,-.101]:torch?[-.293,1.1,-.129]:[k*.289*w,1.094,rest?.024:-.024];
   const wrist=salute?[-.184,1.564,-.184]:radio?[-.112,1.361,-.276]:wave?[-.487,1.733,-.2]:torch?[-.333,1.211,-.369]:rest?[k*.168*w,.983,-.136]:[k*.307*w,.841,-.059];
   const hand=salute?[-.095,1.604,-.158]:radio?[-.078,1.419,-.268]:wave?[-.5,1.812,-.219]:torch?[-.344,1.226,-.406]:rest?[k*.147*w,.966,-.133]:[k*.306*w,.788,-.058];
   ball(shoulder,.092,.089,.102,coat,30,N);
   limb(shoulder,elbow,.094,.073,coat);ball(elbow,.076,.075,.074,mul(coat,.94));
   if(stripe||role==='guard')limb(between(shoulder,elbow,.36),between(shoulder,elbow,.52),.093,.09,cream,11);
   function forearm(){
    const cuff=between(elbow,wrist,.86),c2=between(elbow,wrist,.97);
    limb(elbow,cuff,.076,.061,coat);
    limb(cuff,c2,.064,.059,mul(coat,.61));
    limb(c2,hand,.037,.031,skin,31);
    if(!rest||torch||wave||radio||salute){
     const glove=hat===0||hat===7?0xf7e6bb:snow||hat===3?hide:skin;
     ball(hand,salute?.072:wave?.044:.048,salute?.024:.059,.037,glove,glove===skin?31:30);
     if(radio){
      stick([-.071,1.324,-.262],[-.061,1.52,-.24],.072,coal,7);
      stick([-.083,1.532,-.236],[-.116,1.741,-.245],.013,coal,7);
      for(let l=0;l<3;l++)stick([-.098,1.477+l*.015,-.28],[-.038,1.477+l*.015,-.28],.008,0x837971,7)
     }
     ball([hand[0]-.037,hand[1]+.004,hand[2]-.018],.02,.03,.024,glove,31);
     if(wave&&detailed){
      for(let f=-1;f<3;f++){
       const p=[hand[0]+.018*(f-.5),hand[1]+.034,hand[2]];
       const q=[p[0]+.009*(f-1)-.007,p[1]+.056-.008*abs(f),p[2]-.007];
       limb(p,q,.011,.008,glove,31,4);ball(q,.008,.008,.008,glove,31,4)
      }
     }
    }
   }
   if(wave&&station)pivot(11,forearm);else forearm();
   if(torch){
    const [a,b,t]=P(hand);
    pole(a,b-.346,t,.181,.076,.067,0xffc876,5);
    for(let y of [-.394,-.167])pole(a,b+y,t,.05,.099,.085,coal,7);
    for(let b0 of [-1,1]){
     rod([a+b0*.081,b-.353,t],[a+b0*.084,b-.158,t],.014,coal,7);
     rod([a+b0*.089,b-.132,t],[a,b,t],.012,coal,7)
    }
    light(a,b-.254,t,0xff9b38,2.6,1.09)
   }
  }
 }
 function crowd(z,side,luggage){
  const main=[3.43,3.68,3.16,3.39,3.61,3.1,3.35,3.51][i];
  const positions=[
   [-32,2.94,.39,2],[-22.12,2.91,1.17,1],[-11.67,3.19,.73,0],[-3.36,3.24,1.82,2],
   [main,3.02,2.38+.115*(i%3),[1,2,1,0,1,1,2,1][i]],[6.23,3.71,.63,0],[12.26,2.86,.81,0],[13.1,3.72,1.99,2],
   [18.66,2.78,.69,1],[21.32,3.77,.54,0],[23.3,2.88,2.37,0],[-18.27,4.8,.66,0]
  ];
  if(i===7)positions.push([-5.72,2.97,1.92,1],[-4.92,3.23,2.51,0],[10.4,2.8,.55,1],[11.05,3.95,.77,0]);
  for(let j=0;j<positions.length;j++){
   if(low&&j>=6&&j!==8)continue;
   const [a,b,turn,pose]=positions[j],local=j===4;
   const id=i*13+j,u=b*side,t=a+z;
   const size=local?1:pose===1?.982:.925+.16*noise(id,15);
   traveler(u,.964,t,id,coats[(id+i+j)%10],size,pose,turn,local);
   if(j%2===0&&j<12){
    const x=u+side*.43,d=t-.732;
    shade(x,d,.57,.4);
    luggage(x,.964,d,[0x694831,0x573d2b,0x47606a,0x623020,0xaa6437][(j+i)%5],.99)
   }
  }
 }
 return {traveler,crowd,shade}
}

/* Every stop belongs to the same railway. A shared gauge, running-in board
   and platform edge give way to different industries, roofs and fittings.
   Positive u points away from the track. t is measured from the stop line. */
const DepotArt=(()=>{
 'use strict';
 const {sin,cos,PI,sqrt,abs}=Math,TAU=PI*2;
 const sites=[
  // Facade, trim, roof, enamel, glass, eave, cover length, poster caption
  [0x973f30,0x193d42,0x434844,0x8c3421,0xffcf80,8.53,44,'NIGHT FREIGHT'],
  [0x43937c,0x183e3d,0x344642,0x195345,0xffdb95,6.73,32,'WEIGH HOUSE'],
  [0x96522c,0x5c251e,0x613331,0xb52d1d,0xffb768,5.91,35,'FIRE LOOKOUT'],
  [0xadc0ae,0x176a75,0x224956,0x08596a,0x98dfed,8.72,46,'WATER BOARD'],
  [0x587b9c,0x204668,0x364557,0x255476,0xabecff,6.24,28,'RELAY  05'],
  [0x685949,0x994522,0x343335,0x5d3921,0xfabc58,6.91,34,'STONE WORKS'],
  [0x3393a1,0x164955,0x344854,0x07576c,0xffdaa1,5.99,31,'TIDAL FERRY'],
  [0xf1dec1,0x247862,0x275f54,0x16574c,0xffebac,7.76,46,'LIGHT SERVICE']
 ];
 const pad=k=>'#'+k.toString(16).padStart(6,'0');
 // This atlas is painted once, when the player chooses to drive.
 function plate(g,i,tile,stop){
  const [wall,trim,roof,ink,glass,h,span,caption]=sites[i];
  const dark=pad(ink),gold='#ffe2a4',paper='#fff2ce';
  const circle=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
  const line=(p,c,w)=>{g.beginPath();p.forEach(([x,y])=>g.lineTo(x,y));g.strokeStyle=c;g.lineWidth=w;g.stroke()};
  const poly=(p,c)=>{g.beginPath();p.forEach(([x,y])=>g.lineTo(x,y));g.closePath();g.fillStyle=c;g.fill()};
  const txt=(s,y,px,col=paper)=>{g.fillStyle=col;g.font='bold '+px+'px Bahnschrift, sans-serif';g.fillText(s,128,y,215)};
  g.fillStyle=dark;g.fillRect(0,0,256,256);
  if(tile===4){
   // Actual advertised arrival time, including the minute hand.
   const [hour,minute]=stop.time.split(':').map(Number);
   circle(128,128,124,'#14201f');circle(128,128,118,'#c99953');circle(128,128,111,'#444034');circle(128,128,108,paper);
   const tick=(d,r)=>[128+r*sin(d*TAU/60),128-r*cos(d*TAU/60)];
   for(let t=0;t<60;t++)line([tick(t,t%5?95:84),tick(t,102)],'#232a2d',t%5?2:6);
   for(let n of [3,6,9,12]){
    g.fillStyle='#1e272b';g.font='bold 25px Bahnschrift, sans-serif';g.fillText(''+n,...tick(n*5,67))
   }
   txt('N • C • R',93,12,dark);
   line([tick(hour*5+minute/12,56),tick(hour*5+minute/12,-15)],'#24302e',9);
   line([tick(minute,83),tick(minute,-20)],'#29332f',5);
   circle(128,128,8,'#b0442c');
   return
  }
  // Small letterpress landscape. The motifs recur on the depot in 3D.
  g.strokeStyle=gold;g.lineWidth=4;g.strokeRect(8,8,240,240);
  g.fillStyle=paper;g.fillRect(18,49,220,132);
  txt('N O R T H   C O A S T',31,15);
  g.save();g.beginPath();g.rect(18,49,220,132);g.clip();
  circle(168,92,32,'#ef8b45');
  for(let j=0;j<2;j++)for(let n=-1;n<6;n++){
   let x=n*62+j*25,y=78+j*25+12*sin(i+7*n);
   poly([[x-85,181],[x,y],[x+100,181]],j?'#428181':'#89a993');
   if(i===2||i===4||i===5)poly([[x-19,y+22],[x,y],[x+24,y+23],[x+5,y+15],[x-1,y+22],[x-8,y+17]],paper)
  }
  if(!i){
   for(let k=0;k<3;k++){let x=47+k*53;poly([[x-8,168],[x,75+k*16],[x+13,75+k*16],[x+20,168]],dark);line([[x+7,76+k*16],[x+44,56+k*16]],'#ba7353',10)}
   for(let x=12;x<260;x+=34)poly([[x,186],[x,154],[x+34,128],[x+34,186]],dark)
  }else if(i===1){
   for(let x=22;x<=239;x+=33)line([[x,116+Math.sin((x-22)*PI/216)*38],[x,178]],dark,4);
   line([[17,86],[79,139],[128,151],[177,139],[239,86]],dark,9);
   line([[18,177],[237,177]],dark,13)
  }else if(i===2){
   for(let j=0;j<8;j++){let x=33+j*30,b=2.4+sin(j);for(let y=0;y<=2;y++)poly([[x,188-b*34+y*10],[x-7*b,184-b*16+y*14],[x+b*7,184-b*16+y*14]],dark)}
  }else if(i===3){
   poly([[40,131],[87,81],[219,81],[187,178],[40,188]],dark);
   for(let x=113;x<206;x+=26)line([[x,98],[x-31,189]],paper,13)
  }else if(i===4){
   line([[102,184],[128,61],[154,184]],dark,7);
   for(let v of [97,125,153])line([[94,v+4],[162,v-4]],dark,7);
   for(let r of [47,63,78])for(let s of [0,PI]){g.beginPath();g.arc(128,94,r,s-.55,s+.55);g.lineWidth=5;g.strokeStyle=dark;g.stroke()}
  }else if(i===5){
   circle(126,153,67,dark);circle(126,153,51,paper);circle(126,153,41,dark);
   poly([[71,183],[123,136],[155,136],[185,183]],paper);line([[125,149],[103,182]],dark,4);line([[143,149],[163,182]],dark,4)
  }else{
   for(let y=139;y<=189;y+=11)for(let x=0;x<261;x+=37)line([[x,y],[x+19,y+5],[x+37,y]],paper,4);
   if(i===6){
    poly([[38,126],[206,132],[174,156],[66,156]],dark);
    poly([[124,63],[124,126],[62,120]],gold);poly([[134,74],[134,125],[184,126]],paper)
   }else{
    poly([[64,178],[82,84],[116,84],[135,178]],dark);
    poly([[73,119],[123,108],[126,124],[70,136]],paper);
    poly([[62,85],[99,58],[136,85]],dark);circle(99,93,9,gold)
   }
  }
  g.restore();
  txt(caption,204,25);txt('MILE  '+stop.mile,231,14,gold)
 }
 function build(e,z,kit){
  const {i,quality,noise,box,face,rod,tri,pole,mul,light,effect,add,snow}=e;
  const {placard,wheel,oval,shade,stone}=kit;
  const [wall,trim,roof,enamel,glass,h,span]=sites[i];
  const d=i%2?1:-1,low=quality==='Low';
  const cream=0xf2e0b9,silver=0x9aa4a0,brass=0xc99a4f,coal=0x1c2d32,wood=0x70402a,iron=0x3a4949,scarlet=0xdc4825;
  const P=(u,v,t)=>[u*d,v,z+t];
  const b=(u,v,t,w,h,l,col,m=7,bottom=false)=>box(...P(u,v,t),w,h,l,col,m,bottom);
  const r=(a,b,w,col,m=7)=>rod(P(...a),P(...b),w,col,m);
  const post=(u,v,t,h,a,c,k=8,rt=a,m=7)=>pole(d*u,v,z+t,h,a,rt,c,m,k);
  const glow=(u,v,t,col=glass,size=4,pow=0)=>light(...P(u,v,t),col,size,pow);
  const sign=(u,v,t,w,h,n,side=0)=>placard(...P(u,v,t),w,h,n,side);
  function lettering(u,v,t,w,h){
   b(u,v,t,.14,h+.14,w+.2,enamel,7,true);
   const corner=(s,y,f)=>add(P(u-.09,v+h*y,t-d*w*s),0xffffff,14+f);
   for(let n of [[-.5,.5,0],[.5,.5,.1],[.5,-.5,.4],[-.5,.5,0],[.5,-.5,.4],[-.5,-.5,.3]])corner(...n)
  }
  const facing=i===0?28:i===5?27:i===3?29:33;
  const sill=i===0||i===2||i===7?cream:mul(trim,1.34);
  const end=17,start=-13;
  function window(u,v,t,l,k,j,hot=true){
   const on=hot&&noise(71+j,i*13)>.104,col=on?mul(glass,.78+noise(i,32+j)*.22):0x183137;
   b(u,v,t,.158,k+.22,l+.19,sill);
   b(u-.09,v,t,.068,k,l,col,on?5:7);
   b(u-.147,v,t,.058,k+.05,.065,trim);
   b(u-.15,v+k*.15,t,.067,.065,l+.07,trim);
   b(u-.122,v-.55*k,t,.295,.094,l+.34,snow?0xd0e1e6:sill,7,true);
   if(on&&!low){
    const x=.24*l*(j%2?1:-1);
    b(u-.125,v-.036*k,t+x,.021,k*.92,l*.16,mul(col,.79),5);
    b(u-.145,v-.32*k,t-x,.043,k*.32,l*.25,mul(col,.59),5)
   }
  }
  b(9.95,(h-4.7)*.5,2,8.14,h+4.7,30,wall,facing);
  b(5.81,1.16,2,.26,.44,30.24,trim,7);
  b(5.81,3.44,2,.19,.15,30.13,sill,7);
  for(let t of [start,end]){
   b(9.95,1.17,t,8.31,.42,.28,trim);
   for(let a of [5.85,8.02,11.98,14])b(a,(h+.81)/2,t,.245,h-.69,.27,trim);
   for(let a of [6.91,9.02,10.97,13.02]){
    for(let v of h>7.1?[2.39,5.69]:[2.39]){
     b(a,v,t-.135,1.34,1.7,.148,sill);b(a,v,t-.239,1.15,1.49,.07,mul(glass,.89),5);
     b(a,v+.19,t-.301,1.23,.07,.056,trim);b(a,v,t-.302,.066,1.6,.07,trim)
    }
   }
  }
  for(let j=0;j<10;j++){
   let a=start+j*3;
   b(5.804,(h+1.2)*.5,a,.231,h-1.16,.222,trim,7);
   if(j===2||j===6){
    b(5.76,2.11,a+1.49,.33,2.33,1.966,cream,4);
    for(let k of [-1,1]){
     let t=a+1.49+.438*k;
     b(5.586,2.08,t,.126,2.218,.843,trim);
     b(5.507,2.484,t,.044,1.079,.664,mul(glass,.81),5);
     b(5.48,2.565,t,.07,.06,.71,trim);
     b(5.496,1.456,t,.069,.49,.61,mul(trim,1.44),4);
     b(5.431,1.946,t-.33*k,.124,.068,.122,brass,1)
    }
   }else if(j===4||j===8){
    b(5.77,2.277,a+1.5,.2,2.05,1.51,trim);
    sign(5.647,2.277,a+1.5,1.396,1.943,7,-d)
   }else window(5.82,2.34,a+1.5,i===2?1.47:2.05,1.466,j);
   if(h>6.5)window(5.82,(h+5.27)/2,a+1.5,2.085,h>7.1?1.395:.712,j+10)
  }
  // Individual roof profiles. The wall follows the rails, so long slopes
  // are tiled in short bays to meet it even on the curved approaches.
  const snowcap=snow?0xd2dde3:roof;
  function gable(a,t,w,l,v,rise,tone=snowcap){
   for(let k of [-1,1]){
    const rim=v+.12,apex=rim+rise;
    const point=(x,y,s)=>P(a+k*w*x*.52,y,t+s);
    const count=Math.ceil(l/3.2);
    for(let q=0;q<count;q++){
     const t0=-l/2+q*l/count,t1=t0+l/count;
     face(point(1,rim,t0),point(0,apex,t0),point(0,apex,t1),point(1,rim,t1),tone,7);
     if(q%2===0)rod(point(1,rim+.016,t0),point(0,apex+.016,t0),.084,mul(tone,.86),7)
    }
    for(let u of [-1,1]){
     const f=l*.5*u;
     tri(point(1,rim-.21,f),point(0,apex-.037,f),point(0,rim-.24,f),wall,facing);
     rod(point(1,rim-.055,f),point(0,apex-.069,f),.226,sill,7)
    }
    b(a+k*w*.52,rim-.14,t,.177,.29,l,trim)
   }
  }
  if([1,2,4,6,7].includes(i))gable(9.964,2,8.59,30.45,h,[0,2.64,4.08,0,1.47,0,2.27,2.91][i]);
  else{
   b(9.919,h,2,8.827,.36,30.97,snowcap,7,true);
   b(5.61,h+.04,2,.201,.479,30.98,trim);
   b(5.63,h+.361,2,.27,.141,30.98,cream)
  }
  // The rear of an enamel indication carries the station badge. Both
  // faces of the hanging clock are readable, including in a photograph.
  sign(3.15,2.13,-.631,-.886,1.022,7);
  for(let t of [-9.55,1.335]){
   b(3.937,4.53,t,.227,.53,.15,trim,7,true);
   b(3.937,3.795,t,1.191,1.2,.183,coal,7,true);
   for(let s of [-1,1])sign(3.937,3.795,t+s*.11,-s*1.112,1.112,4)
  }
  const edge0=15-span;
  b(4.096,4.899,15-span/2,3.996,.254,span,snowcap,7,true);
  b(2.151,4.775,15-span/2,.142,.424,span+.13,trim,7,true);
  b(2.084,4.884,15-span/2,.082,.051,span+.15,cream,7,true);
  for(let t=edge0+.5;t<15;t+=1.53){
   b(4.09,4.728,t,3.83,.148,.118,i===2||i===1?wood:trim,7,true);
   if(snow&&!low){
    for(let a=0;a<5;a++){
     let v=.135+.217*noise(a,t);post(2.094,4.594-v,t+a*.29,v,.001,0xaed4e3,5,.026)
    }
   }
  }
  for(let t of [-24,-16,-8,0,8,14]){
   if(t<edge0+.24)continue;
   const timber=i===1||i===2,tone=timber?wood:trim;
   const w=timber?.247:.165;
   if(timber)b(3.58,2.81,t,w,3.91,w,tone,4);
   else post(3.58,.913,t,3.883,.107,tone,8,.078);
   b(3.58,1.205,t,w+.176,.471,w+.17,coal);
   b(3.58,4.501,t,w+.274,.337,w+.19,sill);
   for(let y of [1.442,3.631,4.329])post(3.58,y,t,.073,w*.755,brass,8,w*.91);
   r([3.57,3.606,t],[2.34,4.671,t],.111,tone);
   r([3.58,3.652,t],[5.437,4.636,t],.112,tone);
   if(!low&&i!==5){
    for(let k of [-1,1])for(let j=0;j<5;j++){
     const arc=q=>[3.58+k*.628*(1-cos(q*.31416)),4.024+.642*sin(q*.31416),t];
     r(arc(j),arc(j+1),.064,sill)
    }
   }
   const blue=i===3||i===4;
   if(timber||i===6||i===7){
    post(3.152,4.307,t-.273,.348,.129,glass,8,.159,5);
    for(let y of [4.26,4.605])post(3.152,y,t-.273,.065,.198,coal,8,y<4.5?.183:.15)
   }else{
    b(3.21,4.517,t-.265,blue?1.56:.665,.134,.314,glass,5,true);
    b(3.21,4.608,t-.265,blue?1.78:.859,.088,.463,coal,7,true)
   }
   glow(3.2,4.277,t-.34,glass,4.29,blue?-1.97:2.01);
   if(t===-8||t===8||t===-24){
    b(3.614,2.569,t-.147,.908,1.231,.132,trim);
    sign(3.614,2.569,t-.229,.825,1.151,t===8?7:5);
    sign(3.614,2.569,t-.07,-.825,1.151,t===8?5:7)
   }
  }
  lettering(2.025,4.804,1.94,6.46,.825);
  lettering(2.025,4.804,Math.max(edge0+3.447,-13.025),6.46,.825);
  // Clock and round mechanical details share a common rim.
  function ring(u,v,t,radius,weight,colors,spokes=false){
   const point=k=>[u,v+radius*sin(TAU*k/24),t+radius*cos(TAU*k/24)];
   for(let k=0;k<24;k++){
    r(point(k),point(k+1),weight,colors[Math.floor(k/3)%colors.length]);
    if(spokes&&k%4===0)r([u,v,t],point(k),weight*.437,colors[0])
   }
   if(spokes)wheel(d*(u-.11),v,z+t,.103,.234,brass)
  }
  function roofClock(a,v,t,size){
   b(a,v,t,.236,size,size,trim);
   sign(a-.142,v,t,size*.92,size*.92,4,-d);
   b(a-.061,v+size*.505,t,.428,.122,size+.263,cream)
  }
  function flagLine(a,b,n){
   const p=f=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f-.559*sin(f*PI),a[2]+(b[2]-a[2])*f];
   for(let k=0;k<n;k++){
    let m=p((k+.46)/n);m[1]-=.48;m[0]+=.073*sin(k*3.14+.51);
    r(p(k/n),p((k+1)/n),.028,coal);
    tri(P(...p((k+.1)/n)),P(...p((k+.79)/n)),P(...m),[scarlet,0xf7c762,cream,0x269188][(k+i)%4],30)
   }
  }
  function smoke(u,h,t){
   post(u,h,t,2.786,.367,coal,10,.273);post(u,h+2.604,t,.124,.31,silver,10);
   effect(d*u,h+2.81,z+t,0,2.976,1.47)
  }
  function trolley(u,t){
   shade(u*d,z+t,.72,1.483);
   b(u,1.303,t,1.11,.13,1.971,wood,4);
   for(let k of [-1,1]){
    for(let l of [-1,1])wheel(d*(u+.464*l),1.142,z+t+.734*k,.195,.099,coal);
    b(u+.434*k,1.651,t-.85,.071,.674,.071,trim)
   }
   b(u,1.97,t-.85,1.055,.061,.071,trim)
  }
  // The local work and roofline are visible from either end of the platform.
  switch(i){
   case 0:{
    // Hartwell: sawtooth north light, dispatch clock, sacks on a mail truck.
    for(let t=-13;t<17;t+=6){
     for(let a of [5.86,14])tri(P(a,h,t),P(a,h+1.83,t+5.82),P(a,h,t+5.82),wall,28);
     face(P(5.527,h+.2,t),P(14.361,h+.2,t),P(14.361,h+2.079,t+5.82),P(5.527,h+2.079,t+5.82),roof,7);
     b(9.91,h+.917,t+5.87,8.042,1.765,.113,glass,5)
    }
    b(9.017,7.72,-10.351,5.684,9.91,5.04,wall,28);
    b(9.017,12.616,-10.351,6.148,.552,5.531,trim);
    roofClock(6.1,10.787,-10.352,2.933);
    sign(9.017,10.787,-12.901,2.91,2.91,4);
    smoke(12.35,10.1,9);
    trolley(4.646,2.126);
    for(let j=0;j<5;j++){
     const p=P(4.584+.166*(j%2),1.563+.265*(j>>1),1.847+.728*(j%2));
     oval(...p,.421,.26,.337,j%2?0x916b49:0xb49e70,30,9,6);
     post(4.584+.166*(j%2),p[1]+.165,1.847+.728*(j%2),.134,.113,wood,6,.091,30)
    }
    break
   }
   case 1:{
    // Widow's Span: a glazed scale cabin over green trestles, cables and a drum.
    for(let t of [-11,-5]){
     for(let a of [5.098,10.87]){
      b(a,5.672,t,.376,9.384,.412,trim);
      r([a,5.51,-11],[a,9.8,-5],.243,trim);r([a,5.51,-5],[a,9.8,-11],.243,trim)
     }
    }
    b(7.928,10.07,-8,6.91,.537,7.728,cream);
    b(7.928,11.001,-8,6.573,1.654,7.231,wall,33);
    b(7.928,12.021,-8,6.63,1.194,7.261,glass,5);
    for(let t=-11.536;t<-4;t+=1.017)b(4.561,12.069,t,.161,1.39,.152,trim);
    for(let a=4.744;a<11.331;a+=1.04)b(a,12.069,-11.678,.145,1.39,.153,trim);
    gable(7.928,-8,7.09,7.896,12.631,2.12);
    for(let t of [-38,23]){
     r([9.73,.79,t],[9.73,15.8,t],.357,trim);
     for(let k=0;k<14;k++){
      const a=j=>[9.73,15.67-3.26*sin(PI*j/14),-38+61*j/14];
      r(a(k),a(k+1),.108,coal)
     }
    }
    b(4.758,1.227,1.48,1.213,.554,1.781,iron);
    for(let a of [4.397,5.078])wheel(d*a,1.867,z+1.5,.586,.097,trim);
    for(let j=0;j<6;j++)wheel(d*(4.437+j*.112),1.874,z+1.5,.467,.112,j%2?0x96693b:0xba9354);
    ring(4.291,1.867,1.5,.369,.068,[brass],true);
    break
   }
   case 2:{
    // Blackpine: lookout bell and a split log store below steep eaves.
    for(let a of [6.69,9.119])for(let t of [-10,-7.5]){
     b(a,9,t,.203,9.041,.201,wood,4);
     r([a,9.55,t],[a,11.82,-17.5-t],.136,wood,4)
    }
    b(7.91,11.934,-8.75,3.26,.471,3.32,wood,4);
    post(7.91,12.17,-8.75,.871,.661,brass,12,.224);
    post(7.91,13.031,-8.75,.632,.088,coal);
    gable(7.91,-8.75,3.49,3.76,13.494,1.76);
    smoke(9.65,8.64,9.827);
    for(let t of [1.35,-19.1,12.47]){
     const n=low?3:4;
     for(let j=0;j<n;j++)for(let k=0;k<n-j;k++){
      const y=1.185+.371*j,q=t+(k-(n-j-1)*.5)*.436;
      wheel(d*4.843,y,z+q,.215,1.35,0xd2975c);
      wheel(d*4.162,y,z+q,.16,.045,0x93512f);
      wheel(d*4.137,y,z+q,.103,.036,0xe7aa69)
     }
     for(let a of [4.219,5.444])for(let k of [-1,1])b(a,1.453,t+.903*k,.103,1.117,.105,wood,4)
    }
    break
   }
   case 3:{
    // Spillway: flood gauges, inlet pipes and a red handwheel.
    b(9.611,9.33,-7.5,7.692,1.72,8.143,wall,29);
    b(9.611,10.151,-7.5,8.184,.314,8.676,trim);
    for(let j=0;j<8;j++){
     let a=6.084+j*.991;
     post(a,.1,-14.409,8.62-(j%3)*.64,.396,trim,10);
     for(let n=0;n<5;n++)post(a,.58+n*1.719,-14.409,.164,.437,mul(silver,.89),10)
    }
    for(let j=-4;j<=4;j++){
     let a=9.6+j*.756;
     b(a,8.019,-13.12,.238,4.51-abs(j)*.35,.326,cream);
     b(a,7.866,-13.313,.065,4.138-abs(j)*.35,.088,glass,5)
    }
    for(let a of [4.894,5.336]){
     post(a,.96,1.68,3.86,.202,trim,12);
     for(let n=0;n<4;n++)post(a,1.18+n*1.101,1.68,.121,.247,silver,12)
    }
    ring(4.465,2.293,1.68,.614,.095,[scarlet],true);
    for(let k=0;k<20;k++)b(5.228,1.152+.162*k,2.938,.141,.15,.352,k%2?trim:cream);
    break
   }
   case 4:{
    // Caller's Ridge: lattice tower, a meshed receiver and patch rack.
    for(let k of [-1,1]){
     const leg=(j,l)=>[8+1.971*l*(1-j/9.54),4.9+j*2.48,-7.811];
     r(leg(0,k),leg(9,k),.15,silver);
     for(let j=0;j<9;j++)r(leg(j,k),leg(j+1,-k),.106,j%2?scarlet:cream)
    }
    post(8,27.11,-7.811,4.16,.083,silver);
    for(let n=0;n<5;n++)b(8,22.335+n*1.327,-7.811,4.78-n*.682,.129,.179,silver);
    b(8,31.198,-7.811,.234,.465,.212,scarlet,10);glow(8,31.24,-7.811,scarlet,6.28);
    const dish=(radius,k)=>[6.827+radius*cos(k*TAU/18),9.185+radius*sin(k*TAU/18),-11.85-.129*radius*radius+.259*radius*sin(k*TAU/18)];
    for(let k=0;k<18;k++){
     const f=2.437;
     tri(P(...dish(0,k)),P(...dish(f,k)),P(...dish(f,k+1)),k%2?0x92aeba:0xaec6ce,7);
     r(dish(f,k),dish(f,k+1),.145,trim);
     if(k%6===0)r(dish(f,k),[6.827,9.87,-14.267],.062,coal)
    }
    post(6.827,5.881,-11.69,3.359,.243,silver);b(6.827,9.87,-14.267,.409,.497,.619,coal);
    b(4.873,2.198,1.397,.97,2.46,1.821,trim);
    for(let j=0;j<7;j++){
     b(4.359,1.247+j*.309,1.397,.086,.264,1.721,iron);
     for(let k=0;k<6;k++)b(4.299,1.253+j*.309,.79+.228*k,.041,.068,.118,(k+j)%3?0x8effcf:brass,5)
    }
    glow(4.091,2.135,1.39,0x75e7f8,2.6,-1.09);
    break
   }
   case 5:{
    // The Narrows: cut stone arches and iron skips loaded with slate.
    for(let j=0;j<=5;j++){
     let t=-13+6*j;
     b(5.33,3.321,t,.939,6.997,.965,wall,27);
     b(5.32,5.391,t,1.169,.372,1.29,sill);
     b(5.33,6.947,t,1.244,.41,1.25,snowcap);
     if(j===5)break;
     const a=n=>[5.35,4.51+2.163*sin(n*PI/12),t+3-2.85*cos(n*PI/12)];
     for(let m=0;m<12;m++)r(a(m),a(m+1),.707,mul(wall,1.13+.15*(m%2)),27)
    }
    for(let t of [1.84,-20.02]){
     trolley(4.931,t);
     b(4.93,1.694,t,1.123,.719,1.794,trim);
     b(4.93,2.02,t,1.267,.1,2.019,coal);
     for(let j=0;j<7;j++)stone(4.93*d,2.066,z+t-.72+j*.223,.487,.239+.22*noise(t,j),.439,0x393b41,6);
     for(let k of [-1,1])r([4.34,1.357,t-.792*k],[4.339,1.986,t+.792*k],.085,coal)
    }
    break
   }
   case 6:{
    // Saltglass Bay: pilot's house, rigging, cork floats and rescue rings.
    const a=8.16,t=-9.29;
    b(a,8.35,t,4.18,2.77,4.7,wall,33);
    b(a,9.22,t,4.197,1.337,4.744,glass,5);
    b(a,9.983,t,4.862,.23,5.432,trim);
    for(let k=-2;k<=2;k++){
     b(a+k*.957,9.24,t-2.414,.113,1.418,.086,trim);
     b(a-2.146,9.24,t+k*1.094,.114,1.418,.094,trim)
    }
    post(a,9.983,t,7.328,.096,cream);
    b(a,14.401,t,5.678,.12,.14,cream);
    for(let k of [-1,1])flagLine([a+2.742*k,14.401,t],[a+2.382*k,5.312,t+23],19);
    for(let t of [1.744,-10.6,12.47]){
     b(4.752,2.082,t,.139,2.327,.179,trim);
     ring(4.545,2.387,t,.476,.177,[scarlet,cream]);
     for(let k=-2;k<=2;k++){
      const q=t+k*.288,h=1.326+.088*cos(k*2.847);
      oval(...P(4.793,h,q),.154,.303,.146,k%2?scarlet:cream,7,7,5);
      post(4.793,h+.228,q,.172,.046,trim)
     }
    }
    break
   }
   case 7:{
    // Last Light: the rescue service's lantern cupola and the welcome flags.
    const a=8.696,t=-9.348;
    post(a,6.63,t,4.557,2.359,cream,10,2.118,33);
    for(let y of [9.161,10.873])post(a,y,t,.453,2.294,trim,10);
    post(a,11.199,t,1.818,1.684,0xffca69,10,1.684,5);
    for(let k=0;k<10;k++)post(a+1.767*cos(k*TAU/10),11.18,t+1.767*sin(k*TAU/10),1.85,.119,trim);
    post(a,12.93,t,1.91,2.391,trim,10,.237);
    post(a,14.685,t,1.749,.088,brass);glow(a,12.124,t-1.744,glass,8,2);
    for(let n=0;n<4;n++)flagLine([2.259,4.65,-21+8*n],[2.259,4.645,-13+8*n],10);
    for(let t of [1.31,-11.327,13.89]){
     b(4.894,1.261,t,.96,.567,1.774,trim,33);
     b(4.894,1.538,t,1.097,.149,1.923,cream);
     for(let j=0;j<23;j++){
      const k=t*7+j,c=[4.879+.302*sin(k),1.76+.312*noise(k,52),t-.765+1.531*(j%11)/10];
      r([4.96,1.6,c[2]],c,.037,0x467436);
      const bloom=[0xf8a63c,0xf68259,0xcb3120,0xfff2d3][j%4];
      for(let k=0;k<5;k++){
       const a=(k+j*.47)*TAU/5;
       oval(...P(c[0]+.059*cos(a),c[1]+.048*sin(a),c[2]+.042*sin(a)),.043,.056,.047,bloom,30,5,3)
      }
      oval(...P(c[0]-.035,c[1]+.014,c[2]+.011),.045,.052,.048,0xb57732,30,5,3)
     }
    }
    break
   }
  }
  return trim
 }
 return {build,plate}
})();

/* The short line meets the main railway on the sea pier. The relief consist
   is built only when a player has supplied one or more outbound journeys. */
function ReliefPier(env,z,kit){
 'use strict';
 const {box,rod,tri,face,pole,light,track,noise,mul,quality}=env;
 const {bogie,traveler,luggage,oval}=kit;
 const list=Relief.manifest(env.formation?.flags);
 if(!list.length)return;
 const low=quality==='Low';
 const iron=0x283637,ink=0x0d2526,teal=0x15494b,trim=0xe7c78e,ochre=0xc4821e,top=0xd89720,orange=0xcf411c,
       wood=0x805530,slate=0x434f51,rubber=0x161e21,glass=0x123338,glow=0xffc470,cream=0xffe3a2;
 const u=-9.38,front=z-33.7;
 function pier(){
  // The seaward siding ends at a stop block, on an independent timber deck.
  box(u,-.533,z+26,4.7,.7,143.99,0x59493b,4,true);
  box(u+3.07,.053,z-5,1.93,1.11,74,0x5d483b,4,true);
  box(u+3.06,.661,z-5,2,.109,74,wood,4,true);
  box(u+2.19,.72,z-5,.133,.024,74,trim,11);
  for(let t=z-46;t<z+98;t+=4){
   track(t,u);
   for(let a of [-1,1]){
    pole(u+2.07*a,-6.08,t+2,5.9,.204,.208,0x372e2a,4);
    if(!low)rod([u+2.08*a,-3.54,t+2],[u+2.06*a,-.636,t+6],.164,wood,4);
   }
   if(t<z+30){
    pole(u+3.83,-5.32,t+2,6.94,.088,.086,iron,7);
    for(let h of [1.25,1.63])box(u+3.83,h,t+4,.067,.062,4.02,wood,4);
    if(!low)for(let v=0;v<6;v++)box(u+3.096,.72,t+.664*v,1.886,.012,.022,0x3c2c1e)
   }
  }
  for(let a of [-1,1]){
   box(u+.764*a,.464,front-4.2,.256,.987,.313,iron,7);
   rod([u+.764*a,.996,front-4.27],[u+.764*a,.11,front-5.81],.169,iron,7)
  }
  box(u,.91,front-4.27,2.37,.273,.198,0xb24325,7);
  for(let k=-2;k<3;k++)box(u+.49*k,.91,front-4.38,.245,.225,.054,trim,11)
 }
 function wheels(t){
  for(let s of [-1,1]){
   for(let a of [-1,1])bogie(u,t+s*4.51,a);
   box(u,.67,t+s*7.09,.336,.282,.745,iron,7);
   box(u,.76,t+s*7.298,.594,.282,.221,rubber,7);
   box(u+s*1.08,.63,t,.609,.685,3.31,slate,7);
   for(let k of [-1,1])box(u+s*1.387,.618,t+k*1.36,.051,.713,.116,iron,7)
  }
  box(u,.886,t,3.034,.44,13.98,ink,7,true);
  box(u,1.073,t,3.107,.117,14.04,orange,7);
  for(let v=0;v<5;v++)box(u+1.521,1.012,t-2.67+v*1.01,.065,.056,.379,cream,11)
 }
 function lamps(x,y,t,r){
  oval(x,y,t,r*1.26,r*1.26,.14,ink,7,12);
  oval(x,y,t-.084,r,r,.126,cream,5,12);
  light(x,y,t-.23,0xffcf76,r*6.5)
 }
 function number(x,y,t,g,side=false){
  // Enamel block numerals on the nose and the long hood.
  const point=(j,h)=>side?[x,y+h*g,t+j*g]:[x+j*g,y+h*g,t];
  const bar=(a,b,c,d)=>rod(point(a,b),point(c,d),.106*g,cream,11);
  bar(-.46,.177,-.263,.32);bar(-.263,.344,-.263,-.323);bar(-.452,-.31,-.094,-.31);
  bar(.046,.31,.45,.31);bar(.404,.32,.404,.028);bar(.445,.008,.039,.008);
  bar(.09,.042,.09,-.322);bar(.052,-.31,.468,-.31)
 }
 function engine(){
  const t=front+7;
  wheels(t);
  box(u,1.167,t,3.142,.176,13.92,ochre,7);
  box(u,1.88,t,2.633,1.346,13.72,ochre,7);
  box(u,1.494,t,2.673,.31,13.8,teal,7);
  box(u,1.72,t,2.69,.098,13.83,trim,11);
  box(u,3.014,t+2.47,2.36,1.346,8.379,ochre,7);
  box(u,3.747,t+2.47,2.48,.149,8.49,teal,7);
  box(u,2.803,t-3.868,2.972,2.661,3.7,top,7);
  box(u,4.204,t-3.867,3.184,.171,4.109,teal,7,true);
  box(u,4.36,t-3.867,2.692,.196,3.921,teal,7,true);
  box(u,3.695,t-5.802,3.079,.117,.514,teal,7,true);
  box(u,3.669,t-3.786,3.142,.091,3.89,teal,7,true);
  box(u,1.33,t,3.137,.153,13.96,iron,7);
  box(u,2.996,t-5.736,2.869,.998,.145,ink,7);
  box(u,3.862,t-5.746,1.11,.419,.113,ink,7);
  number(u,3.864,t-5.824,.458);
  for(let a of [-1,1]){
   box(u+.729*a,3.004,t-5.841,1.279,.827,.077,glass,7);
   rod([u+.708*a,2.639,t-5.896],[u+.294*a,3.19,t-5.893],.031,rubber,7);
   box(u+1.487*a,3.025,t-3.91,.051,1.024,2.83,ink,7);
   for(let j=0;j<3;j++)box(u+1.528*a,3.025,t-4.822+j*.9,.074,.876,.806,j===1?0x8c6448:glass,7);
   oval(u+1.58*a,2.801,t-3.982,.039,.231,.282,ink,43);
   oval(u+1.59*a,3.074,t-3.913,.04,.193,.164,ink,43);
   box(u+1.61*a,3.211,t-3.961,.044,.047,.416,ink,43);
   oval(u+1.589*a,3.263,t-3.909,.045,.068,.187,ink,43);
   box(u+1.574*a,2.529,t-4.047,.073,.098,3.372,teal,7);
   box(u+1.57*a,1.574,t-3.87,.157,.151,3.693,teal,7);
   for(let k=0;k<8;k++)box(u+1.514*a,1.683+k*.079,t-5.212,.093,.045,.489,iron,7);
   for(let k of [-1,1])box(u+1.524*a,1.987,t-3.873+k*1.303,.073,.894,.041,iron,7);
   box(u+1.504*a,2.109,t-2.792,.113,.053,.19,cream,7);
   for(let j=0;j<3;j++)box(u+1.54*a,.497+.269*j,t-5.79,.256,.052,.851,iron,7);
   rod([u+1.62*a,1.308,t-5.287],[u+1.62*a,2.697,t-5.287],.048,trim,7);
   rod([u+1.62*a,1.308,t-6.309],[u+1.62*a,2.697,t-6.309],.048,trim,7);
   box(u+1.626*a,2.7,t-5.782,.053,.053,1.121,trim,7);
   for(let j=0;j<8;j++){
    const z0=t-1.003+j*.978;
    box(u+1.193*a,3.05,z0,.067,.943,.81,0xb17829,7);
    for(let k=0;k<(low?3:7);k++)box(u+1.251*a,2.683+k*.123,z0,.11,.06,.79,teal,7);
    box(u+1.525*a,1.761,z0,.039,1.144,.037,trim,7)
   }
   box(u+1.524*a,2.328,t+2.44,.059,.071,8.21,trim,7);
   box(u+1.506*a,2.014,t-3.833,.082,.931,1.43,teal,7);
   if(a===1)number(u+1.572,2.014,t-3.833,.929,true);
   for(let p of [-1,1])box(u+1.239*a,4.281,t+p*2.02-3.945,.22,.093,.111,cream,11)
  }
  for(let q=0;q<3;q++){
   const z0=t+1.03+2.067*q;
   pole(u,3.805,z0,.187,.876,.807,iron,7,12);
   pole(u,3.993,z0,.025,.668,.614,slate,7,12);
   for(let a=-2;a<3;a++)box(u+a*.225,4.035,z0,.049,.032,1.331,ink,7)
  }
  box(u,3.96,t-.711,.58,.661,.521,slate,7);
  box(u,4.331,t-.711,.731,.13,.769,rubber,7);
  box(u,1.95,front+.31,3.034,1.529,.692,top,7);
  for(let s of [-1,1]){
   rod([u+s*1.434,1.758,front-.071],[u+s*.584,1.476,front-.071],.14,orange,7);
   rod([u+s*1.434,1.956,front-.071],[u+s*.584,1.674,front-.071],.09,cream,7)
  }
  box(u,1.599,front-.056,3.123,.289,.101,teal,7);
  box(u,.796,front-.12,3.131,.734,.372,iron,7,true);
  for(let j=-4;j<=4;j++)rod([u+j*.342-.13,.493,front-.319],[u+j*.342+.143,1.115,front-.319],.151,top,11);
  for(let a of [-1,1]){
   lamps(u+.987*a,2.119,front-.099,.183);
   for(let k of [-1,1])box(u+a*1.341,1.986,front+.63+.299*k,.063,1.563,.053,trim,7);
   box(u+a*1.31,2.729,front+.578,.086,.054,.96,trim,7)
  }
  box(u,2.129,front-.061,1.114,.806,.154,teal,7);
  number(u,2.134,front-.168,.822);
  light(u,2.56,front-.54,0xffc976,1.11,1.21)
 }


 function coach(t,j){
  wheels(t);
  box(u,2.516,t,2.964,2.855,13.949,ochre,7);
  box(u,1.39,t,3.018,.424,13.979,teal,7);
  box(u,1.718,t,3.042,.098,13.992,cream,11);
  box(u,2.946,t,3.031,1.287,13.97,teal,7);
  box(u,3.985,t,3.162,.19,14.1,slate,7,true);
  box(u,4.132,t,2.766,.173,14.013,slate,7,true);
  box(u,4.238,t,2.166,.095,13.883,iron,7,true);
  for(let n=-4;n<5;n++){
   const w=t+n*1.204;
   box(u,4.171,w,2.812,.033,.093,iron,7);
   for(let s of [-1,1]){
    box(u+1.532*s,2.937,w,.081,1.01,1.056,ink,7);
    box(u+1.583*s,2.937,w,.052,.897,.966,n%2?glow:0xffdf8a,5);
    box(u+1.626*s,3.18,w,.038,.052,.962,iron,7);
    if((j+n+12)%3&&(!low||s===1)){
     const a=w+.136*sin(j+2*n),h=2.691+noise(j,n+32)*.174;
     oval(u+1.633*s,h-.182,a,.046,.267,.224,ink,43,7,4);
     oval(u+1.65*s,h+.121,a,.048,.158,.127,rubber,43,7,4)
    }
   }
  }
  for(let a of [-1,1]){
   const w=t+6.1*a;
   box(u,2.51,w,3.039,2.64,.941,teal,7);
   box(u,3.01,w,3.088,.852,.623,glow,5);
   box(u+1.555,2.51,w-.36,.057,.816,.031,trim,7);
   for(let k=0;k<3;k++)box(u+1.576,.654+k*.22,w,.312,.071,1.021,iron,7)
  }
  for(let a of [-1,1])light(u+1.79,2.83,t+a*2.5,0xffc376,1.31,2.5);
  const actor=[3,8,4][list[j].i-4];
  traveler(u+3.136,.727,t-1,actor,top,.992,1,1.33);luggage(u+2.922,.731,t+1.02,teal,.896)
 }
 const {sin}=Math; pier();engine();
 for(let j=0;j<list.length;j++)coach(front+21.41+14.448*j,j);
 traveler(u+3.178,.725,front+4.171,2,teal,1.02,2,1.24);
 for(let j=0;j<3;j++)luggage(u+2.65,.73,front+8+j*1.1,[0xb45236,0x7a402a,0x874e36][j],.88)
}

/* Scenery kits in track coordinates. Cast metal, plank structures, slates, lamps,
   articulated travelers, boats, handrails and machinery all share the world lighting. */
function CabSet(env){
 'use strict';
 const {x,y,c,i,quality,box,rod,tri,face,add,pole,light,effect,board,lamp,house,track,soil,pivot,noise,random,pick,mul,sea,open,snow,coast}=env;
 const {cos,sin,PI,abs,min,max,floor}=Math;
 const high=quality==='Ultra',low=quality==='Low';
 const ebony=0x191f23,iron=0x304043,slate=0x425052,steel=0x8e9592,cedar=0x794c32,wood=0x8a694d,clay=0x955339,cream=0xffe4aa,amber=0xffad47,red=0xf34a23,mint=0x65ffbb,ice=0xa5e9fc;
 const wet=(u,z)=>sea-y(z);
 function stone(u,v,z,w,h,l,col,count=8){
  const pattern=(u*3+z)%5,corner=(j,r,s=0)=>{
   const k=j%count,a=2*PI*k/count+pattern;
   const rad=r*(.79+.30*noise(z+pattern,k));
   return [u+cos(a)*w*rad+s*w*.13,v+h*(s+.16*noise(u+z,k)),z+sin(a)*l*rad+s*.1*l]
  };
  const top=[u+w*.11,v+h,z-l*.07];
  for(let j=0;j<count;j++){
   let a=corner(j,.63,.72),b=corner(j+1,.63,.72);
   const c0=mul(col,.7+.52*noise(z*2.9,j));
   face(corner(j,1.1,-.39),a,b,corner(j+1,1.1,-.39),c0,27);
   tri(a,b,top,snow?mul(0x9ba5aa,.85+.2*noise(j,u)):mul(c0,1.2),27)
  }
 }
 function snag(u,v,z,h){
  const shift=(random()-.5)*h*.17,w=.03*h;
  rod([u,v-1,z],[u+shift,v+h*.89,z+.35],w,0x4d4134,4);
  for(let j=0;j<(low?4:10);j++){
   const f=.24+.62*random(),a=j*1.97+.62*random();
   const p=[u+shift*f,v+h*f,z+.35*f],l=h*(.18+.16*random())*(1-f*.76);
   const q=[p[0]+l*cos(a),p[1]+l*.47,p[2]+l*sin(a)];
   rod(p,q,w*.24,0x57493b,4);
   rod(q,[q[0]+l*.41*cos(a+.78),q[1]+l*.38,q[2]+l*.41*sin(a+.78)],w*.139,0x4b423b,4);
   if(!low&&j%2)rod(q,[q[0]-.19*l,q[1]+.38*l,q[2]],w*.114,0x676050,4)
  }
 }
 function spray(a,b,width,mat,tone,tilt){
  const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1;
  const cx=-dz/l*width,cz=dx/l*width;
  for(let side of [-1,1]){
   const base=[a[0]+cx*side,a[1]+width*(side*tilt-.24),a[2]+cz*side];
   const tip=[b[0]+cx*side,b[1]+width*(side*tilt-.43),b[2]+cz*side];
   const u=side<0?0:.1;
   add(a,tone,mat+.05);add(b,tone,mat+.35);add(base,tone,mat+u);
   add(b,tone,mat+.35);add(tip,tone,mat+.3+u);add(base,tone,mat+u)
  }
 }
 function thicket(u,z){
  const v=soil(u,z)-.04,h=.41+random()**1.21*1.31,choice=random(),mat=choice<.75||snow?40:41;
  for(let j=0;j<(high?16:8);j++){
   const a=j*2.399+random()*.52,r=(.35+.57*random())*h;
   const p=[u,v-.18,z],q=[u+cos(a)*r,v+r*(.56+.64*random()),z+sin(a)*r];
   const top=[q[0]+cos(a)*r*.33,q[1]+r*.31,q[2]+sin(a)*r*.33];
   spray(p,top,.59*r,mat,mul(0x838776,.49+.51*random()),random()-.5)
  }
 }
 function copse(u,v,z,h){
  const t0=[u,v-.37,z],tip=[u+.27*h,v+h,z-.12*h];
  rod(t0,tip,.032*h,0xa28c76,4);
  for(let j=0;j<(low?5:11);j++){
   const a=j*2.399,t=.27+.54*random(),r=(.21+.19*random())*h,ox=cos(a)*r,oz=sin(a)*r;
   const p=[u+.27*h*t,v+h*t,z-.12*h*t],q=[p[0]+ox,p[1]+r*.58,p[2]+oz];
   rod(p,q,h*.015,0x6b5143,4);
   for(let k=0;k<(high?10:6);k++){
    const angle=2.4*k+a,len=(.29+random()*.43)*r;
    const end=[q[0]+cos(angle)*len,q[1]+(random()-.48)*r,q[2]+sin(angle)*len];
    spray(q,end,len*.8,41,mul(0xa08457,.54+.38*random()),random()-.3)
   }
  }
 }
 // The wing chord and tip flex are encoded per vertex. Each bird follows its
 // own heaving path while the train passes underneath the flock.
 function gull(u,h,z,n){
  pivot(3+n%8,()=>{
   const light=0xdad9c9,dark=0x303b42,bronze=0x9f7547;
   const s=.88+.42*noise(z,n),p=(a,b,c)=>[u+a*s,h+b*s,z+c*s];
   const bill=p(0,.07,-.416),neck=p(0,.031,-.257),tail=p(0,.12,.421);
   for(let k of [-1,1]){
    const chest=p(k*.088,.021,-.15),spine=p(0,.11,-.031),belly=p(0,-.075,-.012);
    tri(bill,chest,p(0,.119,-.256),bronze);tri(chest,spine,p(0,.119,-.256),light);
    tri(spine,chest,tail,light);tri(belly,chest,tail,0xa5afb3);tri(bill,chest,belly,light);
    tri(belly,p(k*.154,.1,.36),tail,light);
    const wing=(a,b,c,m,d,e,col)=>{
     add(a,col,42+m*.01);add(b,col,42+d*.01);add(c,col,42+e*.01)
    };
    const elbow=p(k*.469,.162,-.19),cover=p(k*.475,.073,.044),tip=p(k*.921,.135,.206);
    wing(chest,elbow,cover,0,4,4,light);wing(chest,cover,tail,0,4,0,0x9eacb3);
    wing(elbow,cover,p(k*.727,.146,.039),4,4,7,0xcacfc8);
    wing(cover,p(k*.727,.146,.039),tip,4,7,10,dark)
   }
  })
 }
 function coastBank(z){
  if(z<0)return;
  if(!low&&[44,176,480,648,828,936].includes(z))for(let n=0;n<(high?8:4);n++)gull(-9-11*noise(n,z)-n*.807,5.3+8*noise(z,n),z+58+2*n,n);
  const count=low?2:high?9:5;
  for(let k=0;k<count;k++){
   const u=-(3.28+random()**1.4*(k%3===0?16:9)),t=z+random()*4;
   const w=.24+random()**2*(k%3===0?2.1:.98),h=w*(.6+.58*random()),v=soil(u,t);
   if(v+h<wet(u,t)-.18||u>-4&&abs(t-c.whistle)<8)continue;
   stone(u,v-.13,t,w,h,w*(.72+random()*.8),pick([0x454b4c,0x504843,0x675850,0x595854]),low?5:8);
   if(v<wet(u,t)+.21&&w>.5&&!low)effect(u,wet(u,t)+.13,t,3,w*2.45,.68)
  }
  if(z%12===0){
   let u=-(5.6+1.33*sin(z*.088)+random()*3.97);
   stone(u,wet(u,z)-.84,z,1.2+random()*1.55,1.25+random()*.93,2.2,0x535251);
   if(!low)effect(u,wet(u,z)+.18,z+1.24,3,3.69,.62)
  }
  if(z%68===0||i===7&&z>=824&&z<1088&&z%24===0){
   let u=-(22+random()*65),w=5+random()*10;
   stone(u,wet(u,z)-1,z,w,2+random()*5,w*1.39,0x635d54,12);
   for(let k=0;k<7;k++){
    let a=u+(random()-.5)*w*2,t=z+(random()-.5)*w*2.6;
    stone(a,wet(a,t)-.71,t,w*.41,1.1+random()*2.64,w*.41,0x505555);
    if(!low)effect(a,wet(a,t)+.27,t+.5,3,w*.44,1)
   }
  }
  if(z>c.length*.52&&z%8===0&&!(i===6&&z<651)&&abs(z-c.length)>64){
   const u=6+random()*9;
   stone(u,soil(u,z)-.42,z,1.42+random()*2,1.24+random()*2.6,2.3,0x615849);
   if(!low&&random()<.45)thicket(u-1.32,z+.78)
  }
 }
 function fender(x,z,h,amberLight=false){
  pole(x,-5.21,z,h+5.21,.235,.207,cedar,4,7);
  for(let j=0;j<2;j++)pole(x,h-.44+j*.13,z,.08,.22,.22,steel,7,7);
  if(amberLight){pole(x,h,z,.46,.149,.15,cream,5,7);light(x,h+.25,z,amber,3.35,1.2)}
 }
 function pier(z,len,landed=false){
  const bottom=landed?-.37:-.088;
  box(-len*.5-1,bottom-.28,z,len,.46,5.52,wood,4);
  for(let k=3;k<len+1;k+=.38)box(-k,bottom-.018,z,.357,.12,5.43,mul(wood,.73+.44*random()),4);
  for(let j of [-1,1]){
   for(let k=3;k<len;k+=3.5){
    fender(-k,z+2.64*j,bottom+1.05,k>len-3.75);
    rod([-k,-2.93,z+2.64*j],[-k-3.55,bottom-.21,z+2.64*j],.24,iron,7);
    rod([-k,bottom-.21,z+2.64*j],[-k-3.55,-2.93,z+2.64*j],.25,cedar,4)
   }
   rod([-2,bottom+.91,z+2.64*j],[-len,bottom+.91,z+2.64*j],.095,wood,4);
   rod([-2,bottom+.52,z+2.64*j],[-len,bottom+.52,z+2.64*j],.061,iron,7)
  }
  for(let a of [-len+.5,-len-1])fender(a,z,bottom+.62);
  crate(-len*.69,bottom+.06,z-1.1,1.18);crate(-len*.76,bottom+.06,z+.24,.85)
 }
 function skiff(u,z,rig=0){
  const v=wet(u,z);
  const edge=(side,n,k)=>[u+side*[.04,1.89,2.29,2.19,1.74][n]*(.76+k*.24),v+[-.48,1.14][k]+(n===0?.47:n===1?.12:0),z+[-6.48,-4.07,-1.26,2.69,5.07][n]];
  for(let side of [-1,1]){
   for(let n=0;n<4;n++){
    let a=edge(side,n,0),b=edge(side,n+1,0),c=edge(side,n+1,1),d=edge(side,n,1);
    face(a,b,c,d,rig?0x1b4053:0x843b29,7);
    rod(d,c,.118,cream,12);
    rod([d[0],d[1]+.55,d[2]],[c[0],c[1]+.55,c[2]],.046,steel,7);
    rod(d,[d[0],d[1]+.55,d[2]],.055,steel,7);
    if(side===1)face(d,c,edge(-1,n+1,1),edge(-1,n,1),cedar,4)
   }
   box(u+side*1.43,v+2.47,z+.27,.047,.74,1.95,rig?0x97bac0:amber,rig?7:5);
   box(u+side*1.38,v+2.48,z-.85,.17,1.67,.12,iron,7);
   rod([u,v+9.73,z+1],[u+side*1.85,v+1.15,z-3.8],.046,iron,7);
   rod([u,v+9.73,z+1],[u+side*1.69,v+1.11,z+4.8],.048,iron,7);
   box(u+side*1.48,v+3.51,z-.1,.19,.21,.25,side<0?red:mint,5);light(u+side*1.47,v+3.55,z-.18,side<0?red:mint,2.1)
  }
  box(u,v+2.22,z+.34,2.82,2.14,3.15,0xe4d9bc,4);
  box(u,v+3.35,z+.41,3.28,.16,3.82,rig?0x843c29:iron,7);
  box(u,v+2.59,z-1.252,2.35,.87,.07,0xffcd6c,5);
  for(let k of [-1,0,1])box(u+k*.74,v+2.58,z-1.33,.095,.97,.072,iron,7);
  pole(u,v+3.42,z+1,6.44,.103,.052,steel,7);
  box(u,v+8.85,z+1,2.37,.087,.092,iron,7);
  light(u,v+9.87,z+1,cream,3.5);light(u,v+2.5,z-1.45,amber,4.5,1);
  if(!low)effect(u,v+.02,z-4,3,5,1.1)
 }
 function island(u,z){
  stone(u,-4.79,z,14,5.04,16,slate,16);
  for(let j=0;j<47;j++){
   const a=j*.955,w=2.1+random()*2.6,r=8+random()*9,b=u+cos(a)*r,t=z+sin(a)*r;
   stone(b,sea-y(t)-.57,t,w,1.08+max(0,(16-r)*.37)+random()*2,w*1.39,mul(0x555354,.61+random()*.54));
   if(!low&&j%2===0)effect(b,sea-y(t)+.36,t,3,4.8,.89)
  }
  for(let j=0;j<22;j++){
   const a=j*2*PI/22,p=j=>[u+3.27*cos(j),23.66,z+3.27*sin(j)];
   rod(p(a),p(a+2*PI/22),.089,iron,7);
   rod([p(a)[0],22.72,p(a)[2]],p(a),.093,iron,7)
  }
  for(let k=0;k<4;k++){
   let a=3.42-k*.37;
   box(u+a*.68,3.5+k*4.92,z-a*.68,.67,1.37,.58,0xffc16b,5);
   light(u+a*.68,3.58+k*4.92,z-a*.7,amber,3.42)
  }
 }


 function placard(u,v,z,w,h,index,side=0){
  const point=(a,b)=>[u+w*a*(side?0:1),v+h*b,z+w*a*side];
  const put=(a,b,s)=>add(point(a,b),0xffffff,(index>=44?index:19+index)+s);
  put(-.5,.5,0);put(.5,.5,.1);put(.5,-.5,.4);
  put(-.5,.5,0);put(.5,-.5,.4);put(-.5,-.5,.3)
 }
 function crate(u,v,z,w=.86){
  const h=w*.83;
  box(u,v+h*.5,z,w,h,w*.91,mul(wood,.91+random()*.46),4);
  for(let k of [-1,1]){
   box(u+w*.419*k,v+h*.5,z,w*.064,h+.055,w*.94,iron,7);
   box(u,v+h*(.5+k*.42),z,w*1.06,h*.093,w*.97,wood,4)
  }
  rod([u-.43*w,v+.05,z-.47*w],[u+.43*w,v+h-.05,z-.47*w],.098,wood,4);
  if(w>1)placard(u-.162,v+h*.55,z-.48*w,.35,.32,6)
 }
 function luggage(u,v,z,col,scale=1){
  box(u,v+.235*scale,z,.63*scale,.47*scale,.315*scale,col,4);
  for(let s of [-1,1]){
   box(u+.205*scale*s,v+.24*scale,z,.042*scale,.5*scale,.34*scale,0x3c2618,4);
   box(u+.204*scale*s,v+.37*scale,z-.172*scale,.062,.086,.02,0xb99b63,1);
   box(u+.085*scale*s,v+.502*scale,z,.029,.074,.028,iron,7)
  }
  box(u,v+.542*scale,z,.191*scale,.029,.029,cedar)
 }
 function oval(u,v,z,rx,ry,rz,col,m=0,segments=8,bands=5){
  const dot=(a,b)=>[u+rx*cos(a)*sin(b),v+ry*cos(b),z+rz*sin(a)*sin(b)];
  const da=2*PI/segments,db=PI/bands;
  for(let j=0;j<segments;j++)for(let k=0;k<bands;k++){
   let a=j*da,b=k*db;
   if(k)tri(dot(a,b),dot(a+da,b),dot(a,b+db),col,m);
   if(k<bands-1)tri(dot(a,b+db),dot(a+da,b),dot(a+da,b+db),col,m)
  }
 }
 const {traveler,crowd,shade}=StationCast(env,oval);
 function bench(side,z){
  const u=side*4.37;
  for(let j=-2;j<=2;j++)box(u+j*.116,1.465,z,.1,.077,2.58,wood,4);
  for(let q of [-1,1]){
   const w=z+q*1.042;
   for(let j of [-1,1])box(u+.19*j,1.224,w,.073,.51,.087,iron,7);
   box(u,1.419,w,.63,.077,.093,iron,7);
   rod([u+side*.25,1.29,w],[u+side*.38,2.06,w],.071,iron,7);
  }
  for(let m=0;m<3;m++)box(u+side*(.266+.021*m),1.683+m*.149,z,.061,.124,2.47,cedar,4)
 }
 function station(z){
  const dir=i%2?1:-1;
  const surface=.964;
  box(dir*4.32,-1.03,z-4,5.11,3.94,89,0x837865,27);
  box(dir*4.35,.923,z-4,5.22,.064,89,0x756953,29);
  box(dir*1.99,surface,z-4,.232,.041,89.02,0xffba47,11);
  for(let a=-47;a<40;a+=2.57){
   box(dir*4.35,.958,z+a,4.94,.015,.035,0x4e493a);
   box(dir*1.75,.38,z+a,.17,1.11,.18,slate,7);
   box(dir*2.24,surface,z+a,.06,.04,1.9,cream,11)
  }
  const trim=DepotArt.build(env,z,{placard,wheel,oval,shade,stone});
  const relief=i===7&&Relief.safe(env.formation?.flags)>0;
  for(let t of (relief?[-47,-25,-16,-5,9,20,32]:[-39,-31,-22,-12,-2,20,32]))lamp(-dir*5.34,z+t,coast&&t%4===0);
  if(coast){
   for(let a=-43;a<40;a+=5.6)fender(-dir*3.7,z+a,1.03,a>25)
  }
  for(let t of [-15.66,-5.81,9.61])bench(dir,z+t);
  for(let t=-76;t<-30;t+=23)lamp(dir*3.74,z+t);
  for(let j of [-1,1])for(let f=-1;f<2;f++)box(j*1.47,.15,z+c.tolerance*f,.65,.079,.55,f?0xe9823e:0xfff2cf,11);
  box(0,.166,z,3.91,.081,.42,0xffe8b1,11);
  board(-dir*5.72,z+29,2.72,6.86,1.17,0);
  board(dir*3.15,z-.72,2.13,.86,1.01,4);
  crowd(z,dir,luggage);
  for(let t of [-39,-29,18,28]){
   crate(dir*4.96,surface,z+t,1.06);
   if(t%2===0)crate(dir*4.96,surface+.89,z+t,.77);
   luggage(dir*4.08,surface,z+t-.74,0x68432e)
  }
  for(let t=-47;t<35;t+=3)for(let sign of [-1,1]){
   if(t>-24&&t<25&&sign===dir)continue;
   const u=sign===dir?dir*6.72:-dir*3.82;
   box(u,1.17,z+t,.106,2.57,.1,trim,7);
   for(let h of [1.08,1.71])box(u,h,z+t+1.5,.08,.08,3.06,wood,4)
  }
  for(let j of [-1,1]){
   pole(dir*4,.92,z-33+j,1.11,.16,.154,iron,7);
   box(dir*4,1.99,z-33+j,.31,.14,.31,cream,7)
  }
  if(coast)pier(z-57,18);
  if(i===7)ReliefPier(env,z,{bogie,traveler,luggage,oval});
 }


 function wheel(u,v,z,r,w,faceCol){
  for(let j=0;j<12;j++){
   const pt=(x,a)=>[u+x,v+cos(a*PI/6)*r,z+sin(a*PI/6)*r];
   face(pt(-w*.5,j),pt(-w*.5,j+1),pt(w*.5,j+1),pt(w*.5,j),steel,7);
   for(let dir of [-1,1])tri([u+dir*w*.5,v,z],pt(dir*w*.5,j+1),pt(dir*w*.5,j),faceCol,7)
  }
 }
 function bogie(u,z,side){
  for(let j of [-1,1]){
   const t=z+.735*j;
   const a=u+side*1.035;
   wheel(a,.47,t,.392,.31,ebony);wheel(a+side*.18,.47,t,.17,.12,slate);
   box(a,.72,t,.49,.13,.85,slate,7);
   box(a+side*.24,.51,t,.14,.19,.2,steel,7)
  }
  box(u+1.29*side,.583,z,.169,.19,1.64,iron,7);
  for(let k of [-.164,0,.164])pole(u+1.36*side,.37,z+k,.32,.068,.068,steel,7,6)
 }
 function railcar(u,z,col){
  box(u,.93,z,2.78,.38,12.89,iron,7,true);
  box(u,2.617,z,2.87,3.19,12.48,col,33);
  box(u,4.25,z,3.1,.134,12.64,slate,7,true);
  for(let k=-6;k<=6;k++){
   box(u,2.59,z+k,2.934,3.2,.091,mul(col,.74),7);
   box(u,4.346,z+k,3.08,.064,.083,steel,7)
  }
  box(u,.69,z-6.91,.21,.24,1.59,iron,7);box(u,.67,z-7.64,.47,.25,.3,0x73665b,7);
  for(let s of [-1,1]){
   const t=z+s*4.21;
   bogie(u,t,-1);
   if(high)bogie(u,t,1);
   box(u,1.38,z+s*6.28,2.87,.34,.157,mul(col,.76),7);
   for(let j=-2;j<=2;j++)box(u+.67*j,2.78,z+s*6.26,.137,2.86,.113,slate,7);
   box(u-1.468,1.484,z+s*4.64,.069,.135,1.68,0xf29942,11);
   if(!low){
    for(let k=0;k<7;k++)box(u-1.551,1.176+k*.364,z+s*5.56,.095,.057,.61,steel,7);
    for(let k of [-1,1])box(u-1.57,2.31,z+s*5.56+k*.23,.062,2.78,.06,steel,7);
   }
  }
  for(let k of [-1,1])box(u-1.55,2.611,z+k*1.491,.091,3.12,.112,slate,7);
  box(u-1.479,2.57,z,.117,3.117,2.89,mul(col,.83),7);
  for(let k=0;k<13;k++)box(u-1.55,1.24+k*.219,z,.065,.072,2.83,mul(col,.55),7);
  box(u-1.57,2.39,z-1.09,.074,1.15,.085,steel,7);
  box(u-1.465,2.51,z-3.56,.056,1.256,1.754,mul(col,.8),7);
  placard(u-1.5,2.51,z-3.56,1.74,1.23,0,-1);
  placard(u-1.494,1.92,z+3.55,.55,.55,6,-1);
  for(let a of [-1,1])placard(u+a*.94,3.27,z-6.263,.53,.75,0);
 }
 function crossing(z){
  if(coast){pier(z,19.6);box(7.55,-.36,z,18,.846,5.65,0x484743,29)}
  else{box(0,-.54,z,56,1.16,6.88,0x575752,29)}
  for(let k=-2;k<=2;k++)box(k*.59,.069,z,.52,.066,6.96,wood,4);
  for(let dir of [-1,1]){
   const u=dir*3.51,t=z-dir*3.72;
   pole(u,-1.44,t,6.16,.107,.107,0xcfc6b5,7);
   box(u,2.984,t,.08,.099,1.18,iron,7);
   for(let f of [-1,1]){
    rod([u-f*.819,3.397,t-.21],[u+f*.819,4.57,t-.21],.23,0xffedd3,11);
    const a=u+.374*f;
    box(a,2.828,t-.142,.573,.58,.26,ebony,7);
    oval(a,2.84,t-.306,.206,.2,.067,red,10,10,6);
    box(a,3.106,t-.334,.57,.065,.39,ebony,7,true);
    light(a,2.86,t-.44,red,3.62)
   }
   box(u,1.18,t,.66,1.96,.56,0xe5ad39,7);
   box(u,1.12,t-.31,.5,.853,.068,iron,7);
   for(let k=0;k<12;k++){
    box(u,1.62,t+dir*(.29+.52*k),.17,.246,.527,k%2?red:0xfbeed7,12);
    if(k%4===0){box(u,1.787,t+dir*(.29+.52*k),.16,.138,.166,red,10);light(u,1.84,t+dir*(.29+.52*k),red,1.9)}
   }
   if(!coast||dir>0){
    for(let k=0;k<5;k++){
     box(dir*(5.82+k*2.8),.094,z,1.48,.033,.124,0xecc880,11);
     for(let n of [-1,1])box(dir*(5.4+k*2.78),.085,z+n*2.68,2.83,.028,.12,0xe1dbbd,11)
    }
    box(dir*4.83,.075,z+dir*1.45,.25,.083,2.5,cream,11);
    for(let n of [-1,1]){
     for(let k=0;k<6;k++)box(dir*(6+k*2.43),.21,z+n*3.46,.16,1.87,.17,slate,7);
     box(dir*12.37,.94,z+n*3.46,13.23,.19,.16,steel,7)
    }
   }
  }
  if(!coast){
   const u=i%2?9:-9;
   box(u,1.147,z,5.4,1.06,2.33,0x594331,7);
   box(u,1.96,z,2.46,1.07,2.13,0x254051,7);
   box(u,2.56,z,2.5,.174,2.27,wood,7);
   for(let j of [-1,1]){
    box(u+.166,1.98,z+j*1.084,.12,1.13,.117,iron,7);
    for(let sign of [-1,1]){
     box(u-2.728*Math.sign(u),1.18,z+j*.78,.1,.266,.377,cream,5);
     oval(u+sign*1.77,.5,z+j*1.04,.485,.488,.254,ebony,7)
    }
   }
   light(u-2.77*Math.sign(u),1.27,z-.76,amber,3.85,1);
   if(!low)traveler(-Math.sign(u)*5.61,.09,z+.36,3,0xc58131,.97,1)
  }
  lamp(6.32,z+6.17)
 }
 function spillway(t){
  // The intake has seven gated chutes on either side of the service bore.
  const start=t<300?100:432;
  const station=t-start;
  if(station<0||station>=140)return;
  const above=station<8||station>=132;
  const side=t<300?1:-1;
  const pad=0x797777,bay=0x626a6b,brick=0x9d4c2c;
  const a=side*3.33;
  box(a,-2.436,t+2,1.2,4.1,4.01,pad,7);
  box(a,-.383,t+2,1.39,.122,4.04,0xc9ab78,7);
  for(let j=0;j<2;j++)box(a,.38-.414*j,t+2,.071,.072,4.025,0xe4a45c,7);
  pole(a,-.35,t,.901,.077,.074,steel,7,6);
  box(side*18.12,7.11,t+2,3.51,27.22,4.032,bay,7);
  box(side*15.43,20.03,t+2,2.82,.65,4.04,pad,7,true);
  for(let j=0;j<2;j++)box(14.29*side,21.42-.62*j,t+2,.11,.116,4.042,steel,7);
  pole(14.29*side,20,t,1.48,.073,.078,slate,7,6);
  if(station%20===0){
   box(side*15.86,7.4,t,3.97,28.2,3.73,pad,7);
   rod([side*9.12,-4.9,t],[side*15.27,20.42,t],2.77,0x807973,7);
   box(side*14,18.45,t,.765,3.86,.928,slate,7);
   box(side*14,18.46,t,1.05,.934,1.11,amber,5);
   light(side*13.89,18.48,t-.16,amber,7);
   pole(side*15.3,20.59,t,4.49,.239,.128,iron,7,7);
   light(side*15.3,25.06,t,red,4.18);
   rod([13.11*side,6.15,t],[16*side,6.15,t],.31,brick,7);
   box(12.71*side,6.14,t,.58,.5,.85,ice,5);
   light(12.31*side,6.14,t,ice,4.2,-3.51);
   const q=t+10,flow=(station/20+(t>300?0:1))%3!==1;
   box(side*16.1,11.54,q,.91,13.2,15.9,0x304649,7);
   for(let k=0;k<7;k++)box(side*15.51,5.3+k*2,q,.29,.43,15.88,slate,7);
   if(flow){
    // The sheet curves outward as it accelerates. Smaller edge flows
    // have different fall lengths and break up against the concrete sill.
    for(let j=0;j<7;j++){
     const coord=(b,h)=>[side*(14.89-6.37*h**1.54+.19*sin(b*2+q)),11.184-17.31*h,q+(b-3.5)*(1.53+.47*h)];
     for(let r=0;r<6;r++){
      let f=r/6,g=(r+1)/6;
      face(coord(j,f),coord(j+1,f),coord(j+1,g),coord(j,g),0xadd9db,50)
     }
    }
    for(let j=0;j<(low?4:17);j++){
     const v=noise(q,j);
     effect(side*(8.86+2.41*v),wet(0,q)+.71+v*2.12,q+(noise(v,28)-.5)*13,3,5.8+3.72*v,1);
     if(!low)effect(side*(9.01+.87*v),wet(0,q)+.53,q+(noise(v,65)-.5)*14,0,6.11,1.39);
    }
   }
   for(let p of [-1,1]){
    const u=q+p*6.82;
    box(15.01*side,13.1,u,.51,12.53,.582,brick,7);
    for(let j=0;j<5;j++)box(14.84*side,7.17+2.8*j,u,.83,.245,.84,iron,7);
    box(15.39*side,22.35,u,2.06,3.1,2.18,0x794330,7);
    box(14.32*side,22.66,u,.09,.88,1.48,amber,5)
   }
  }
  if(above&&station===0){
   box(side*10.63,6.17,t,12.02,22.78,4.22,bay,7);
   box(side*10.63,17.42,t,12.37,.55,4.59,slate,7,true);
   for(let r=0;r<5;r++){
    box(side*(5.79+r*1.72),14.2,t-2.18,1.29,1.8,.19,r===2?ebony:amber,r===2?7:5);
    box(side*(5.79+r*1.72),14.21,t-2.293,.079,1.81,.086,slate,7)
   }
   pole(side*5.61,16.93,t,4.92,.109,.09,steel,7,6);
   light(side*5.61,21.85,t,red,5)
  }
 }
 // Broken basalt outcrops above the snow fence. Clusters share a bedding
 // direction. The snow follows the fractured edge instead of a second mesh.
 function ledge(u,z,w,h,len,twist,seed){
  const N=low?6:high?10:7,sc=sin(twist),cc=cos(twist);
  const R=(n,a=0)=>noise(seed+n*1.716,a+477);
  const lower=[],middle=[],crown=[],rim=[],top=soil(u,z);
  const dx=R(19)*.34-.17,dz=R(21)*.38-.19;
  const terrace=.16+R(36)*.6;
  const slope=R(30)*.58-.19,lean=R(32)*.59-.31;
  const col=[0x53545a,0x716f6b,0x645d59,0x4a4c57,0x625450][floor(R(43)*5)];
  const at=(a,b,dy)=>[u+a*w*cc-b*len*sc,dy,z+b*len*cc+a*w*sc];
  const peak=at(dx,dz,top+h);
  for(let k=0;k<N;k++){
   const a=(k+R(k,.5)*.32)*2*PI/N;
   const f=.7+R(k,1)*.49,j=cos(a)*f,q=sin(a)*f;
   let c=at(j,q,0),ground=soil(c[0],c[2]);
   c[1]=min(ground,top)-.41*h;lower.push(c);
   let radius=terrace+R(k,6)*.164;
   let y=top+h*(.77+.19*R(k,2)+slope*j*.66+lean*q*.72);
   const p=at(j*radius+dx,q*radius+dz,y);
   crown.push(p);
   const ledge=.69+.33*R(k,5);
   let edge=at(j*ledge,q*ledge,min(y-.08*h,(ground*.73+top*.27)+h*(.18+R(k,10)*.43)));
   middle.push(edge);
   rim.push(at(j*(radius+.028)+dx,q*(radius+.028)+dz,y-h*(snow?.024+.15*R(k,7)**2:.032)))
  }
  for(let k=0;k<N;k++){
   const n=(k+1)%N;
   const faceColor=mul(col,.81+.47*R(k,3));
   const cap=snow?mul(0xabb7bc,.93+.13*R(k,4)):mul(faceColor,1.28);
   face(lower[k],middle[k],middle[n],lower[n],mul(faceColor,.76),27);
   face(middle[k],rim[k],rim[n],middle[n],faceColor,27);
   face(rim[k],crown[k],crown[n],rim[n],mul(cap,.86),snow?9:27);
   tri(crown[k],peak,crown[n],cap,snow?9:27)
  }
 }
 function shale(t){
  const R=(k,n=0)=>noise(t*.193+k*6.19,381+n);
  const center=22+6.4*sin(t*.027)+R(0)*9;
  const area=.34+.66*abs(cos(t*.019-.71));
  const yaw=-.32+.28*sin(t*.027);
  if(t%16===0&&R(81)>.084){
   const h=(3.2+7*R(2))*area,z=t+R(4)*10;
   ledge(center,z,3.53+3.18*R(6),h,5.3+5.85*R(1),yaw,t+.01);
   if(!low&&R(5)>.23)ledge(center+4.16,z+5.62,5.83,h*1.27,6.32,yaw,t+125)
  }
  if(!low&&t%8===0){
   const edge=14+R(3)*4.62;
   for(let j=0;j<(high?4:2);j++){
    const size=(.42+R(j,12)**2*2.8)*area;
    const u=edge+3.61*R(j,4),z=t+R(4,j)*8;
    if(size>1.67)ledge(u,z,size,.85*size,size*1.75,yaw,t+4.1*j+159);
    else stone(u,soil(u,z)-size*.34,z,size,size*.9,size*(.95+R(j,2)),0x555159,6)
   }
   if(high)for(let k=0;k<6;k++){
    let u=5.44+9.63*R(k,7),z=t+7.8*R(k,8),r=.089+R(k,11)**2*.64;
    if(u>7.35&&u<11.3)continue;
    stone(u,soil(u,z)-r*.32,z,r,.73*r,1.15*r,0x5a5451,5)
   }
  }
 }

 function snowRidge(t){
  if(t<232||t>696)return;
  if(t%16===0){
   // Snow fences, ceramic insulators and the exposed rock on the high side.
   let u=8.1+noise(t,5)*2.4;
   if(t%80<=38){
    for(let j=0;j<5;j++){
     const w=t+3*j,v=soil(u,w);
     rod([u+.38,v-.21,w],[u-.35,v+1.71,w],.148,cedar,4);
     rod([u+1.22,v-.24,w],[u-.18,v+1.28,w],.127,cedar,4);
     for(let k=1;k<=4;k++){
      const j0=v+k*.363,j1=soil(u,w+3)+k*.363;
      const a=u+.372-.143*k;
      rod([a,j0,w],[a,j1,w+3.06],.181,k===4?0xa3b0b3:cedar,k===4?9:4)
     }
    }
   }
   shale(t)
  }
 }
 function otherSpan(t){
  const u=-7.16;
  box(u,-.53,t+2,4.55,.56,4.026,slate,7);
  track(t,u);
  for(let j of [-1,1]){
   const a=u+2.115*j;
   pole(a,-1.63,t,3.19,.073,.085,slate,7,5);
   box(a,1.27,t+2,.12,.12,4.02,steel,7);
   if(t%24===0)box(a,-2,t,.5,3.48,.55,iron,7);
   if(t%32===0){box(a,1.58,t,.21,.24,.19,ice,5);light(a,1.58,t,ice,2.71)}
  }
 }
 function switchyard(){
  for(let k of [-1,1]){
   box(k*2.41,1.911,347,.165,5.78,.185,steel,7);
   box(k*2.41,3.76,346.85,1.43,1.43,.21,iron,7);
   placard(k*2.41,3.76,346.716,1.26,1.26,k===-1?1:2);
   box(k*2.41,2.43,346.84,.72,.86,.202,ebony,7);
   oval(k*2.41,2.44,346.65,.208,.208,.098,0xffb34c,k<0?34:35);
   box(k*1.83,.228,337,.533,.379,1.26,0xaf7b38,7);
   rod([k*.42,.05,328],[k*.667,.155,343],.075,steel,1)
  }
 }
 function liftSpan(t){
  if(t===412||t===500){
   for(let f of [-1,1]){
    const a=2.03*f;
    for(let k=0;k<11;k++)box(a,.11+k*.337,t,.313,.342,.296,k%2?ebony:0xffdb6f,11);
    box(a,4.13,t,.911,1.16,.163,iron,7);placard(a,4.13,t-.094,.81,1.06,3);
    box(a,4.88,t,.39,.35,.3,amber,10);light(a,4.95,t,amber,4.2)
   }
  }
  if(t===548){
   for(let s of [-1,1]){
    const u=s*3.24;
    box(u,2.1,t,.91,13.2,1.14,slate,7);
    box(u,1.329,t,1.23,2.63,2.79,iron,7);
    rod([u,.2,t+7],[u,7.5,t],.356,steel,7);
    box(u,8.852,t,.4,.568,.36,mint,5);light(u,8.94,t,mint,4)
   }
   box(0,8.258,t,7,.81,1.26,0x43515a,7,true)
  }
  if(t>=516&&t<548){
   box(0,-.762,t+2,4.18,.39,4.02,iron,7,true);
   for(let k of [-1,1]){
    box(1.61*k,-.673,t+2,.51,1.17,4.039,0x794c31,7,true);
    rod([1.8*k,-1.044,t],[0,-.481,t+4],.2,steel,7)
   }
   if(t===516)for(let j=-6;j<=6;j++)box(j*.334,-.55,515.875,.34,1.19,.18,j%2?0xe7a344:ebony,12,true)
  }
 }


 function detailFacades(u,z,w,l,h,col){
  const side=Math.sign(u),front=z-l*.5,edge=u-side*(w*.5+.06);
  for(let k of [-1,1]){
   box(u+k*(w*.5-.075),h*.48,front-.117,.198,h*1.12,.17,0xc3b497,4);
   box(u,h-.191,z+k*l*.5,w+.25,.16,.371,0xd8cba6,4);
   box(u+k*w*.5,h-.16,z,.229,.19,l+.34,0xbca67d,4);
  }
  if(!low){
   box(edge,.297,z,.142,.451,l,0x514744,27);
   for(let level=1.9;level<h-.92;level+=3.4){
    for(let k=-w*.5+.98;k<w*.5-.5;k+=1.62){
     for(let j of [-1,1])box(u+k+j*.496,level,front-.123,.088,1.31,.08,0xcebd96,4);
     box(u+k,level+.605,front-.12,1.127,.117,.103,0xf3dbaf,4);
     box(u+k,level+.096,front-.132,1.06,.071,.081,iron,7);
    }
    for(let k=-l*.5+1;k<l*.5-.5;k+=1.93){
     for(let j of [-1,1]){
      box(edge-side*.059,level+j*.703,z+k,.154,.078,1.32,0xc7b896,4);
      box(edge-side*.035,level,z+k+j*.563,.117,1.42,.083,0xb3a081,4)
     }
    }
   }
  }
  if(!coast&&h>5&&h<8&&abs(z-c.length)>40)effect(u+1,h+2.43,z+1,0,2.21,1.06)
 }
 // Cinder begins on the route the player actually bought at the weigh house.
 function gorge(t,kind){
  if(kind===2){
   for(let d of [-1,1]){
    const a=d*(7.42+noise(t,3)*3.2),h=6+noise(t,8)*11,v=soil(a,t+2);
    stone(a,v-1,t+2,4.3,h,5.94,0x625f61,10);
    if(t%20===0){
     box(d*3,-.147,t,.38,2.76,.27,0x865d30,4);
     for(let k=0;k<3;k++)box(d*3,.99-k*.227,t-.145,.37,.1,.043,0xffdd6a,11)
    }
   }
   if(t===20||t===96){
    for(let d of [-1,1])box(d*3.48,3.43,t,.47,8.26,.51,0x76492d,4)
    box(0,7.04,t,8.96,.57,.58,cedar,4,true);
    box(0,6.54,t-.053,3.62,.179,.19,amber,5,true);
    light(0,6.45,t-.3,amber,5.1,2.6)
   }
   return
  }
  const truss=kind===1,wooden=0x764129;
  const side=truss?1:-1;
  // The other bridge runs beside us at a different elevation.
  const alt=side*14.3,base=truss?2.34:-2.34;
  box(alt,base,t+2,4.74,.6,4.04,0x403d39,7,true);
  for(let d of [-1,1]){
   const u=d*2.27,w=u+d*.22;
   for(let j=0;j<4;j++)box(d*1.824,-.121,t+.5+j,.8,.19,.92,0x6d5141,4);
   box(u,.59,t,.17,1.8,.19,truss?steel:cedar,truss?7:4);
   for(let b of [.62,1.37])box(u,b,t+2,.116,.119,4.027,truss?0x7c9094:0xb58355,truss?7:4);
   const other=alt+u;
   box(other,base+.84,t,.171,1.29,.21,iron,7);
   box(other,base+1.38,t+2,.21,.121,4.06,iron,7);
   if(t%8===0){
    for(const [a,h] of [[u,0],[other,base]]){
     box(a,h*.5-3.352,t,.47,6+h,.631,0x6d4d3b,4,true);
     for(let q of [-1,1])rod([a,h-.42,t],[a,h-4.06,t+3.98*q],.338,cedar,4)
    }
   }
   if(truss){
    box(w,3.19,t,.29,7.8,.369,0x934733,7);
    box(w,7.04,t+2,.391,.48,4.037,0x6c3226,7,true);
    const j=t%8===0?1:0;
    rod([w,j?1.18:6.99,t],[w,j?6.99:1.18,t+4],.233,0xb65e3d,7);
    if(!low)for(let h of [1.63,2.11,4.98,6.74])box(w-d*.158,h,t,.034,.188,.18,0xcf9b79,7)
   }else{
    rod([u,.297,t],[u,1.31,t+4],.123,cedar,4);
    if(t%12===0){
     box(u,1.5,t,.22,.437,.202,ice,5);light(u,1.57,t-.12,ice,2.32)
    }
   }
  }
  if(truss&&t%8===0){
   box(0,7.07,t,5.73,.35,.409,0x794032,7,true);
   for(let d of [-1,1])rod([d*2.48,4.94,t],[d*1.22,7.07,t],.215,0x9d4936,7);
   box(0,6.75,t,.818,.147,.35,amber,5,true);light(0,6.68,t-.261,amber,3.35,1.71)
  }
  for(let r of [-1,1])if(t%8===0)rod([r*2.29,-.305,t],[-r*2.29,-3.7,t],.252,wooden,4);
 }
 function trackside(t){
  if(t%16===0&&!open(t)&&abs(t-c.length)>84&&abs(t-c.whistle)>12){
   const a=i%2?-3.39:3.4;
   if(!(i>5&&a<0)){
    box(a,-.21,t,.29,2.17,.278,0xa7a395,27);
    box(a,.63,t-.15,.231,.37,.045,t%64===0?amber:cream,11)
   }
  }
  if(i===0&&t===332)switchyard();
  if(i===1&&t>=124&&t<484)otherSpan(t);
  if(i===2){
   if(t===344||t===564){
    const first=t===344;
    for(let dir of [-1,1]){
     const a=dir*(first?5.7:4.21);
     if(!first){
       box(a,-.44,t+7,2.6,.41,9.68,cedar,4);
       for(let j of [-3.7,0,3.7])for(let n of [-.96,.96])pole(a+n,-1.72,t+7+j,1.2,.154,.137,iron,7)
      }
     for(let k=0;k<5;k++){
      const ang=k*2.23,b=a+.34*cos(ang);
      rod([b+.68,-.42+.43*noise(k,a),t+4.3+sin(ang)],[b-.57,.24+.48*noise(k,t),t+9.36+cos(ang)],.266,0x49352d,4)
     }
     if(!low)for(let j=0;j<12;j++)effect(a+.65*noise(j,t),2,t+4.37+noise(t,j)*4,first?10:11,4.9+noise(j,14)*5,dir);
     for(let j=0;j<17;j++)effect(a+random()-.5,.37,t+3.28+random()*8,first?4:5,2.11+random()*3.71,dir);
     for(let j=0;j<27;j++)effect(a,.77,t+6+random()*5,first?6:7,1.3+random()*1.93,dir)
    }
   }
  }
  if(i===3&&t===328||i===3&&t===504){
   const u=t===328?2.66:-2.98;
   for(let k=0;k<3;k++)box(u,.94+k*.29,t+13,.6,.24,.46,k===1?ice:0x474841,k===1?5:7);
   for(let j=0;j<9;j++)effect(u,.89,t+15+j*.68,3,2.59,1)
  }
  if(i===4&&t>355&&t<625&&t%72===0){
   pole(5,-1,t,6,.13,.14,iron,7,6);
   box(5,4.98,t,.697,.57,.82,red,36)
  }
  if(i===5&&[364,480].includes(t)){
   for(let f of [-1,1])for(let j=0;j<6;j++)box(3.068*f,1.1+j*.61,t,.19,.17,.68,t===364?amber:ice,5)
  }
  if(i===6)liftSpan(t);
  if(i===7&&[284,416,556].includes(t)){
    const j=[284,416,556].indexOf(t),u=-6.86-.62*j,z=t+26.42;
    for(let side of [-1,1]){
     fender(u+side*1.567,z,3.67);
     box(u+side*1.567,1.76,z, .373,3.77,.355,0x674c38,4);
     rod([u+side*1.51,.035,z],[u-side*1.54,2.69,z],.166,iron,7)
    }
    box(u,.177,z,4.13,.32,2.89,0x664c35,4,true);
    for(let q of [-1,1]){
     box(u,1.31,z+q*1.21,4.01,.082,.077,iron,7);
     for(let x of [-1.8,0,1.8])box(u+x,.838,z+q*1.21,.082,1,.082,iron,7)
    }
    pole(u,2.41,z,3.95,.313,.28,cream,4,9);
    pole(u,5.91,z,1.37,.609,.622,cream,47+j,11);
    pole(u,7.28,z,.641,.839,.08,0x7e3017,7);
    for(let h of [5.87,7.22])pole(u,h,z,.13,.741,.743,iron,7,10);
    for(let sp of [-1,1])box(u+sp*.501,6.56,z-.393,.067,1.47,.057,iron,7);
    box(u,3.941,z-.414,3.757,2.3,.33,ebony,7);
    placard(u,3.941,z-.605,3.56,2.113,44+j);
    effect(u,6.58,z-.771,12+j,68,1);
    effect(u,6.58,z-.65,8,8,.95)
   }
  if(!low&&t%28===0){
   if(i<=2||coast)for(let k=0;k<(high?3:2);k++)effect(coast?-8-random()*29:(random()-.5)*49,coast?-2:random()*2-.1,t+random()*15,1,12+17*random(),.4+random())
  }
 }
 return {gorge,station,traveler,railcar,skiff,stone,thicket,copse,snag,coastBank,crossing,pier,island,spillway,snowRidge,trackside,detailFacades,placard,wheel,oval}
}

/* Exterior of train 09. The locomotive, radio coach, passenger coach and
   attached cars are positioned on the chord between their two bogies.
   Dimensions in metres, positive Z toward the head of the train. */
const RollingStock=(()=>{
 'use strict';
 const {cos,sin,PI,abs,min,max}=Math;
 function decals(shift=false){
  const sheet=document.createElement('canvas');sheet.width=1024;sheet.height=1024;
  const g=sheet.getContext('2d');g.textAlign='center';g.textBaseline='middle';
  for(let j=0;j<8;j++){
   const gold='#f9cd7d',paper='#fff1cc',red=shift?'#19394d':'#862922';
   const field=['#1e2524',red,red,'#253736','#45312c','#214348','#394448','#304040'][j];
   g.save();g.translate(0,128*j);g.fillStyle=field;g.fillRect(0,0,1024,128);
   const ink=(str,y,size,color=gold,width=958)=>{
    g.fillStyle=color;g.font='bold '+size+'px Georgia, serif';g.fillText(str,512,y,width)
   };
   g.strokeStyle=gold;g.lineWidth=3;g.strokeRect(7,5,1010,118);
   if(j===0){
    ink(shift?'1 2':'0 9',68,109,paper,724);
    for(let k=0;k<3;k++)for(let s of [-1,1]){
     const a=512+165*s,b=512+(475-k*67)*s;
     g.fillStyle=gold;g.fillRect(a,43+k*19,b-a,8)
    }
   }else if(j===1){
    ink('N. C. R.',68,97,paper);
    for(let q of [-1,1])for(let k=0;k<4;k++){
     g.fillStyle=gold;g.fillRect(512+200*q,37+17*k,q*(270-62*k),8)
    }
   }else ink(['','','NORTH  COAST  RAILWAY','RADIO   •   83',shift?'RELIEF   •   12':'NIGHT   LINE','COUNTY   INFIRMARY','DIESEL   •   24','WIRE   RECORDS'][j],68,j===2?68:82,paper);
   g.restore()
  }
  return sheet
 }
 function build(env,train,pose){
  const {box,face,rod,pole,oval,wheel,placard,tri,noise,mul}=env;
  const oxide=train.shift?0x203044:0x792822,vermilion=0xca3723,red=train.shift?0xb68229:0x9c291f,cream=0xffdda0,gold=0xe39d42,iron=0x252c31,navy=0x12252a,black=0x0d161b,
  teal=0x23444a,steel=0x818986,brass=0xc48841,brown=0x46342c,silver=0xb8b3a1,amber=0xffbc68,slate=0x495153;
  const paint=53,bright=54,glass=55;
  const stripe=(u,v,z,length,h,color,m=paint)=>box(u,v,z,.032,h,length,color,m);
  const disc=(u,v,z,r,depth,col,m=paint)=>oval(u,v,z,r,r,depth,col,m,16,6);
  const rim=(u,z,h,rad,base=iron)=>{
   pole(u,h,z,.134,rad,rad,base,paint,18);
   pole(u,h+.127,z,.05,rad*.85,rad*.85,black,paint,18);
   for(let k=0;k<8;k++){
    const a=PI*k/4;
    rod([u,h+.187,z],[u+rad*.81*cos(a),h+.19,z+rad*.81*sin(a)],.057,steel,7)
   }
   pole(u,h+.18,z,.066,rad*.23,rad*.21,steel,bright,8)
  };
  const lamp=(u,v,z,r,active)=>{
   disc(u,v,z,r+.049,.12,iron,paint);disc(u,v,z+.08,r+.024,.074,steel,bright);
   disc(u,v,z+.13,r,.091,active?0xffeaac:0xee3824,5)
  };
  function frame(length,engine,last){
   const half=length*.5;
   box(0,.99,0,2.867,.503,length,iron,paint,true);
   box(0,1.224,0,3.07,.184,length+.04,engine?red:oxide,paint,true);
   box(0,.648,0,1.95,.627,5.52,navy,paint,true);
   for(let f of [-1,1]){
    box(0,.834,(half+.14)*f,.272,.195,1.156,iron,paint,true);
    box(0,.866,(half+.56)*f,.54,.213,.276,0x664736,paint);
    box(0,.818,half*f,2.798,.39,.234,oxide,paint);
    if(f<0&&last){
     box(0,2.42,-half+.034,2.87,2.44,.23,brown,paint);
     for(let a of [-1,1])disc(a*1.041,2.86,-half-.096,.16,.11,0xff2611,5)
    }
    for(let j of [-1,1]){
     const z=f*(half-2.615),u=j*1.132;
     const pair=engine?[-1.06,0,1.06]:[-.903,.903];
     for(let n of pair){
      let t=z+n;
      wheel(j*.81,.507,t,.437,.21,iron);
      wheel(j*.931,.507,t,.302,.091,black);
      wheel(j*1.024,.507,t,.143,.187,steel);
      box(u,.528,t,.256,.25,.285,steel,7);
      box(u+j*.145,.46,t,.078,.19,.18,iron,paint)
     }
     box(u,.771,z,.272,.228,3.04,iron,paint);
     box(u+j*.16,.628,z,.093,.133,2.593,steel,paint);
     for(let q of [-.61,.61]){
      for(let k=0;k<4;k++)box(u+j*.115,.406+k*.097,z+q,.217,.059,.219,0x6c6055,bright);
      rod([u,.494,z+q],[u,.73,z+q+.31],.085,steel,7)
     }
     box(j*1.362,.842,z,.081,.119,2.43,navy,paint)
    }
   }
   for(let j of [-1,1]){
    for(let n=-2;n<=2;n++)box(j*1.03,.577,n,.199,.649,.109,steel,paint);
    for(let k=0;k<21;k++)box(j*1.533,1.184,(k-10)*length/22,.018,.051,.051,steel,bright);
    stripe(j*1.528,1.266,0,length,.064,cream);
   }
  }
  // Pressed nose, windshields, stainless trim and twin sealed beams.
  // The brass strip follows the actual curved surface around both sides.
  function cabin(){
   frame(15.55,true,false);
   const sideRed=train.shift?0xecaa35:0xb93222,deep=train.shift?0x283b47:0x7e221d;
   const enamel=train.shift?0x183d59:0xf6dfa5,light=train.shift?0xe6a537:0xcc3925;
   box(0,2.488,-1.274,2.903,2.38,12.92,sideRed,paint);
   box(0,3.821,-1.385,2.53,.329,12.98,navy,paint);
   box(0,3.941,-1.382,2.278,.175,12.903,iron,paint);
   box(0,3.855,3.95,2.656,.293,3.02,navy,paint);
   const profile=[
    [1.114,7.636,1.439,.82],[1.273,7.8,1.495,.93],[1.46,7.927,1.52,.977],
    [1.68,7.958,1.526,1],[1.956,7.936,1.527,1],[2.215,7.876,1.524,.998],
    [2.428,7.782,1.515,.98],[2.62,7.683,1.496,.947],[2.814,7.515,1.48,.893],
    [2.947,7.241,1.464,.809],[3.017,6.956,1.462,.746],[3.069,6.463,1.458,.558],
    [3.137,6.357,1.452,.489],[3.731,6.143,1.423,.422],[3.848,6.091,1.401,.422],
    [3.974,6.003,1.385,.441],[4.062,5.853,1.28,.431],[4.106,5.709,1.07,.357],
    [4.129,5.572,.71,.3],[4.136,5.538,.015,.177]
   ];
   const bow=(h,a,gap=0)=>{
    let j=1;
    while(j<profile.length-1&&h>profile[j][0])j++;
    const r=profile[j-1],b=profile[j],mix=(h-r[0])/(b[0]-r[0]);
    const v=k=>r[k]+(b[k]-r[k])*mix;
    return [(v(2)+gap)*sin(a),h,v(1)-v(3)*(1-cos(a))+cos(a)*gap]
   };
   const sweep=PI/2,panels=44;
   function ribbon(side,s0,s1,color,gap=.014,m=paint,join=false){
    const at=(a,f)=>bow(f(a),a*side,gap);
    for(let j=0;j<panels;j++){
     const a=j/panels*sweep,b=(j+1)/panels*sweep;
     face(at(a,s0),at(b,s0),at(b,s1),at(a,s1),color,m)
    }
    if(join){
     const h0=at(sweep,s0),h1=at(sweep,s1);
     face(h0,h1,[h1[0],h1[1],3.851],[h0[0],h0[1],3.851],color,m)
    }
   }
   const edge=a=>train.shift?1.866+.111*sin(a):1.813+.64*(1-Math.pow(1-sin(a),2.47));
   for(let k=0;k<profile.length-1;k++){
    const A=profile[k],B=profile[k+1];
    const field=k===0?deep:k>=14?navy:k>=11?sideRed:light;
    for(let j of [-1,1]){
     ribbon(j,()=>A[0],()=>B[0],field,0);
     const a=bow(A[0],sweep*j),b=bow(B[0],sweep*j),xe=j*min(1.475,A[2]),xf=j*min(1.475,B[2]);
     face([xe,a[1],2.5],a,b,[xf,b[1],2.5],field,paint);
     if(k>=17)face([xe,a[1],2.5],[0,b[1],2.5],b,a,field,paint)
    }
   }
   const curve=(a,b,c,n,q,w,col,m=bright)=>{
    let pt=a;
    for(let j=1;j<=n;j++){
     let t=j/n,r=1-t,p=a.map((v,i)=>v*r*r+2*r*t*b[i]+t*t*c[i]);
     rod(pt,p,w,mul(col,1-.13*sin(t*PI)),m);pt=p
    }
   };
   const pin=(a,s=.027,c=steel)=>oval(...a,s,s,s,c,bright,6,4);
   const windshield=(side,x,y,z=.031)=>bow(3.111+y*.64,side*(.042+x*.937),z);
   for(let d of [-1,1]){
    ribbon(d,edge,a=>edge(a)+.268,enamel,.019,paint,true);
    ribbon(d,a=>edge(a)-.036,a=>edge(a)-.017,deep,.022,paint,true);
    ribbon(d,()=>1.364,()=>1.448,enamel,.023,paint,true);
    ribbon(d,()=>1.49,()=>1.508,brass,.017,bright,true);
    ribbon(d,()=>3.805,()=>3.896,navy,.019,paint,true);
    ribbon(d,()=>3.768,()=>3.803,steel,.04,bright,true);
    // Flush curved panes. Distant light, shadow of the driver and wipers
    // are separate layers, with a small visual offset from the glass.
    const w=(x,y,z)=>windshield(d,x,y,z);
    for(let j=0;j<14;j++){
     const a=j/14,b=(j+1)/14;
     face(w(a,.04,.037),w(b,.04,.037),w(b,.988,.037),w(a,.988,.037),0x331f15,paint);
     face(w(a,.077,.052),w(b,.077,.052),w(b,.955,.052),w(a,.955,.052),mul(train.shift?0xffc376:0xffa84c,.78+.15*sin(a*PI)),5);
     for(let h of [.04,.982]){
      rod(w(a,h,.084),w(b,h,.084),.058,black,paint);
      rod(w(a,h,.117),w(b,h,.117),.024,brass,bright)
     }
    }
    for(let x of [.012,.99]){
     rod(w(x,.037,.076),w(x,.986,.076),.064,black,paint);
     rod(w(x,.037,.108),w(x,.986,.108),.031,steel,bright)
    }
    if(d<0||train.shift){
     const dark=0x321f1a;
     face(w(.272,.074,.068),w(.312,.254,.072),w(.513,.373,.082),w(.677,.112,.083),dark,paint);
     face(w(.377,.082,.082),w(.519,.39,.083),w(.746,.25,.08),w(.763,.084,.073),dark,paint);
     oval(...w(.53,.497,.076),.11,.128,.057,dark,paint,12,8);
     oval(...w(.532,.681,.078),.14,.062,.075,navy,paint,12,5);
     rod(w(.394,.64,.109),w(.694,.631,.112),.042,navy,paint);
     rod(w(.551,.28,.091),w(.534,.408,.089),.113,dark,paint)
    }
    rod(w(.43,.04,.123),w(.174,.428,.155),.023,black,paint);
    rod(w(.321,.176,.164),w(.056,.821,.151),.034,black,paint);
    for(let a of [.106,.476,.932,1.404]){
     let at=bow(1.317,d*a,.023);
     for(const r of profile.slice(2,12)){
      let bt=bow(r[0],a*d,.02);
      if(a!==.106)rod(at,bt,.011,deep,paint);
      at=bt
     }
     for(let j=0;j<10;j++)pin(bow(1.52+j*.147,d*a,.035),.014,brass)
    }
    for(let h of [1.59,2.031]){
     rod(bow(h,d*1.024,.091),bow(h,d*1.402,.093),.043,silver,bright);
     for(let a of [1.024,1.402])rod(bow(h,d*a,.025),bow(h,d*a,.135),.056,steel,bright)
    }
    const C=bow(1.638,d*.745,.006);
    disc(C[0],C[1],C[2]+.01,.118,.08,iron,paint);
    disc(C[0],C[1],C[2]+.073,.078,.061,0xf69936,5);
    for(let j=0;j<13;j++)pin(bow(1.388,d*(.11+j*.112),.046),.017,steel);
    const nose=bow(2.782,1.21*d,.039);
    rod(nose,bow(2.885,1.21*d,.04),.056,steel,bright);
    // Linkage, air lines and chains.
    face([d*1.417,1.137,7.792],[0,1.157,8.112],[0,.131,8.318],[d*1.427,.204,8.073],iron,paint);
    for(let j=0;j<3;j++){
     const u=d*(.378+.319*j);
     rod([u,.262,8.311-.053*j],[u+.217*d,.604,8.19-.054*j],.054,mul(steel,.71),bright)
    }
    const fitting=[d*.518,.931,8.085];pin(fitting,.077,brass);
    curve(fitting,[d*.731,.019,8.669],[d*.995,.695,8.193],12,0,.083,black,paint);
    rod([d*.995,.679,8.202],[d*1.02,.813,8.176],.108,steel,bright);
    curve([d*.841,.738,8.161],[d*1.201,.204,8.278],[d*1.263,1.168,7.931],10,0,.038,0x605048,bright);
    for(let m=0;m<6;m++){
     const u=d*(.196+m*.207);
     pin([u,1.082,8.153-.045*m],.028,brass)
    }
    box(d*1.267,.943,7.997,.102,.58,.074,steel,bright,true);
    rod([d*1.35,1.425,7.6],[d*1.42,.93,7.801],.068,steel,bright);
   }
   box(0,.781,8.119,.486,.491,.419,black,paint,true);
   box(0,.782,8.354,.354,.258,.448,0x6a5a46,bright,true);
   box(-.116,.822,8.55,.187,.256,.145,steel,bright,true);
   pin([.102,.782,8.568],.078,iron);
   for(const [height,z,r] of [[2.671,7.788,.223],[2.087,7.962,.193]]){
    disc(0,height,z-.102,r+.101,.225,deep,paint);
    disc(0,height,z+.053,r+.072,.093,brass,bright);
    disc(0,height,z+.113,r+.038,.081,iron,paint);
    disc(0,height,z+.162,r,.082,0xffbf55,5);
    disc(0,height,z+.204,r*.859,.069,0xffebaa,5);
    for(let i=0;i<12;i++)pin([sin(i*PI/6)*(r+.048),height+cos(i*PI/6)*(r+.048),z+.12],.017,gold)
   }
   for(let j of [-1,1]){
    box(j*1.481,3.1,4.72,.145,1.053,1.946,navy,paint);
    for(let t of [4.241,5.146]){
     box(j*1.567,3.164,t,.065,.784,.773,0x2c4c55,glass);
     box(j*1.608,3.218,t,.028,.042,.769,steel,bright)
    }
    box(j*1.566,3.66,4.817,.324,.092,2.161,silver,bright,true);
    box(j*1.532,2.366,3.298,.068,2,.834,oxide,paint);
    box(j*1.583,2.924,3.28,.052,.729,.609,navy,glass);
    for(let r=0;r<4;r++)box(j*1.539,.485+r*.227,3.3,.33,.066,.748,steel,bright);
    for(let t of [2.806,3.804])rod([j*1.701,.593,t],[j*1.701,2.354,t],.054,cream,bright);
    stripe(j*1.455,1.49,-2.432,10.388,.187,gold);
    stripe(j*1.455,1.659,-2.432,10.388,.046,cream);
    stripe(j*1.455,2.864,-2.432,10.388,.082,cream);
    stripe(j*1.455,3.301,-2.412,10.291,.729,navy);
    for(let k=0;k<44;k++)box(j*1.482,3.286,2.57-k*.23,.054,.65,.046,steel,bright);
    for(let t of [-5.68,-2.81,.17]){
     wheel(j*1.473,3.262,t,.337,.172,steel);
     wheel(j*1.562,3.263,t,.252,.059,black);
     wheel(j*1.602,3.263,t,.21,.042,0x3c5c69)
    }
    placard(j*1.491,2.22,-2.26,6.764,.684,58,j);
    placard(j*1.545,2.159,4.815,1.416,.374,56,j);
    for(let q of [1.98,-6.46]){
     stripe(j*1.488,2.201,q,1.44,1,oxide);
     for(let k=0;k<6;k++)box(j*1.531,2.569-k*.14,q,.078,.052,1.24,iron,paint)
    }
    for(let t of [4.06,-6.49])rod([j*.713,3.78,t],[j*1.395,3.734,t+.217],.26,navy,paint)
   }
   placard(0,3.946,6.115,-1.17,.26,56);
   for(let k of [-6.38,-4.732,-3.084,-1.436])rim(0,k,3.964,.688);
   for(let j of [-1,1]){
    pole(.6*j,3.852,1.13,.63,.167,.186,slate,7);
    box(.6*j,4.473,1.13,.397,.089,.441,black,paint,true)
   }
   for(let k=0;k<3;k++)rod([-.47+.203*k,4.141,4.79],[-.47+.203*k,4.173,5.28+.126*k],.117,brass,bright);
  }

  function coach(id,index,last){
   const wall=[teal,brown,0x2c5a54,0x454f53,0x304748][id];
   const upper=[0xd6bb92,0xd1985c,0xc6dace,0x8b7871,0xe58947][id];
   const beam=id===0?0xffda83:id===2?0xadf0ea:id===4?0x8bcded:amber;
   frame(15.87,false,last);
   if(id===3){
    const ring=(k,t,r)=>[r*cos(k*PI*.0833333),2.393+r*sin(k*PI*.0833333),t];
    for(let k=0;k<24;k++){
     face(ring(k,-7.21,1.315),ring(k+1,-7.21,1.315),ring(k+1,7.21,1.315),ring(k,7.21,1.315),wall,paint);
     for(let side of [-1,1])tri(ring(k,7.21*side,1.31),ring(k+1,7.21*side,1.31),[0,2.393,7.21*side],navy,paint);
     for(let v of [-6.57,-4.47,-2.48,2.48,4.47,6.57]){
      face(ring(k,v-.079,1.36),ring(k+1,v-.079,1.36),ring(k+1,v+.079,1.36),ring(k,v+.079,1.36),steel,bright)
     }
    }
    for(let side of [-1,1]){
     placard(side*1.34,2.4,0,4.66,.694,62,side);
     for(let t of [-1,1])rod([side*1.37,1.33,t*4.11],[side*1.37,3.954,t*4.11],.057,gold,paint);
     for(let j=0;j<8;j++)box(side*1.406,1.61+j*.31,4.47,.075,.059,.782,steel,bright)
    }
    box(0,3.685,0,1.48,.11,9.54,slate,7,true);
    for(let j of [-1,0,1])pole(0,3.727,j*3,.425,.359,.337,navy,paint,12);
    return
   }
   box(0,2.53,0,2.925,2.437,15.654,wall,paint,true);
   box(0,2.819,0,2.956,1.409,15.438,upper,paint);
   box(0,3.674,0,3.02,.296,15.609,wall,paint,true);
   // Arched roof and the ribbed vestibule connectors between coaches.
   for(let k=-6;k<6;k++){
    const roof=(n,t)=>[1.547*sin(n*PI/12),3.798+.381*cos(n*PI/12),t];
    face(roof(k,-7.84),roof(k+1,-7.84),roof(k+1,7.84),roof(k,7.84),0x455458,bright);
    for(let v of [-7.839,7.839])tri(roof(k,v),roof(k+1,v),[0,3.783,v],wall,paint)
   }
   for(let dir of [-1,1]){
    for(let f=0;f<4;f++)box(0,2.538,dir*(7.843+f*.132),1.64+.17*(f%2),2.66+.09*(f%2),.14,f%2?iron:black,paint);
    box(0,2.35,dir*8.334,1.313,2.18,.092,navy,paint);
    box(0,2.822,dir*8.383,.762,.972,.052,beam,5);
    stripe(1.495*dir,1.574,0,15.64,.11,gold);
    stripe(1.495*dir,2.098,0,15.64,.06,cream);
    stripe(1.498*dir,3.542,0,15.69,.053,gold,bright);
    placard(1.513*dir,3.674,0,5.161,.245,59+id,dir);
    for(let m=-4;m<5;m++){
     const z=m*1.394;
     const occupied=id===1?noise(index,m+9*dir)<train.people/62:id===2?m%2===0:id===0?m===1||m===-2:m===0;
     box(dir*1.495,2.838,z,.111,1.127,1.2,iron,paint);
     box(dir*1.558,2.831,z,.053,.949,1.06,occupied?beam:mul(beam,.53),5);
     box(dir*1.583,3.128,z,.047,.051,1.12,slate,bright);
     box(dir*1.593,3.197,z-.338,.047,.2,.053,steel,bright);
     if(occupied){
      const u=dir*1.597,q=z+(noise(m,17)-.5)*.457;
      oval(u,2.453,q,.032,.261,.219,0x342625,7);
      oval(u,2.765,q+.049,.033,.181,.152,0x322322,7);
      if(m%3===1)oval(u,2.84,q+.039,.037,.116,.179,0x46362c,7)
     }
    }
    for(let f of [-1,1]){
     const v=f*7.13;
     box(dir*1.502,2.407,v,.071,2.151,1.081,wall,paint);
     box(dir*1.541,2.818,v,.04,.894,.67,beam,5);
     for(let t of [-1,1])rod([1.581*dir,1.106,v+t*.519],[1.581*dir,2.434,v+t*.519],.043,silver,bright);
     for(let k=0;k<3;k++)box(dir*1.499,.58+k*.236,v,.342,.082,1.036,steel,7)
    }
    if(id===2){
     box(dir*1.588,2.8,0,.07,1.084,1.17,0xe9e3ce,paint);
     for(let k=0;k<2;k++)box(dir*1.632,2.8,0,.07,k?.242:.848,k?.848:.242,red,paint)
    }
   }
   if(id===0||id===4){
    for(let t of [-4.49,4.49]){
     pole(0,4.053,t,.956,.065,.044,steel,bright,6);
     box(0,4.913,t,.191,.142,.43,brass,paint)
    }
    box(0,4.987,0,.041,.054,9.02,steel,7)
   }
   for(let t of [-5.28,-2.622,0,2.622,5.28]){
    box(0,4.18,t,.623,.191,.458,slate,7);
    box(0,4.311,t,.74,.075,.58,steel,bright)
   }
  }
  pose(-6.83,5.16,cabin);
  const units=train.ghost?[1,1,1]:[0,1,...train.cars.map(n=>n+2)];
  for(let j=0;j<units.length;j++)pose(-23.35-16.756*j,5.32,()=>coach(units[j],j,j===units.length-1))
 }
 return {build,decals}
})();

// A seated head uses a fully modelled skull, chin, eye sockets, cheeks,
// nose, hair and ears. Only the albedo is sampled from the portrait sheet.
// Each row is registered to a different set of features on the painting.
const PortraitSculpt=(()=>{
 'use strict';
 const {sin,cos,pow,PI,max,min,exp,abs,sqrt,hypot}=Math, TAU=PI*2;
 // Center x, half interocular distance, brow/eye/nose/lip/chin y,
 // cheek half width, jaw scale, nose depth, upper face width scale.
 const ref=[
  [222,72,91,139,219,279,385,143,1.06,.022,1.02],
  [218,64,121,169,254,306,382,135,.87,.021,.978],
  [222,68,107,147,229,293,379,137,.94,.025,1],
  [220,64,135,177,252,303,380,132,.88,.026,.956],
  [215,67,110,141,234,287,383,139,.938,.029,1],
  [221,67,117,149,233,289,373,136,.949,.028,1],
  [218,65,82,109,185,250,401,140,1.09,.032,1.04],
  [221,70,111,160,229,288,375,142,.957,.026,1],
  [224,66,74,113,197,266,363,141,.94,.034,1.019],
  [217,67,87,137,216,269,365,139,.923,.031,.984],
  [220,68,77,124,205,263,365,143,1,.024,1.012],
  [220,68,78,113,195,249,352,142,.96,.033,.991],
  [231,63,92,138,229,288,374,137,.918,.025,.963],
  [231,67,98,135,211,263,369,156,1.17,.032,1.079],
  [212,64,91,142,220,271,368,138,1.047,.029,.99],
  [220,68,99,140,218,288,394,148,1.075,.034,1.062],
  [224,67,105,151,231,294,387,135,.897,.028,.947],
  [213,71,83,127,203,276,401,158,1.082,.025,1.039]
 ];
 const index=[0,1,0,3,4,5,6,7,8,0,15,1,2,9,10,11,12,13,14,15,16,17];
 // y, half width, depth at forehead/cheek, depth at rear,
 // midline of the lateral outline, radial falloff, occlusion
 const shape=[
  [.558,.012,.063,-.042,-.046,.88,.64],
  [.563,.025,.092,-.006,-.026,.77,.72],
  [.571,.041,.105,.014,-.014,.66,.87],
  [.584,.055,.107,.04,.001,.64,.99],
  [.592,.06,.104,.054,.011,.65,.959],
  [.602,.065,.107,.066,.012,.708,1.02],
  [.611,.068,.111,.074,.011,.74,.974],
  [.618,.071,.108,.086,.011,.748,1.03],
  [.627,.074,.106,.094,.012,.76,.967],
  [.634,.076,.104,.098,.012,.724,.97],
  [.639,.077,.104,.101,.013,.705,.96],
  [.644,.079,.105,.102,.013,.675,.968],
  [.649,.08,.105,.105,.014,.677,1],
  [.659,.082,.105,.106,.014,.674,1.01],
  [.669,.083,.103,.108,.014,.679,1.02],
  [.679,.083,.104,.11,.014,.672,1.015],
  [.69,.084,.105,.112,.013,.68,1.004],
  [.699,.084,.109,.113,.013,.69,1.048],
  [.709,.085,.109,.113,.013,.715,1.018],
  [.727,.086,.106,.11,.011,.736,1.03],
  [.747,.084,.101,.105,.011,.77,.935],
  [.765,.081,.092,.099,.01,.788,.84],
  [.787,.072,.072,.086,.01,.859,.791],
  [.802,.057,.056,.064,.011,.923,.82],
  [.815,.037,.035,.039,.011,.971,.843],
  [.823,.001,-.011,.011,.011,1,.85]
 ];
 const gauss=(x,s)=>exp(-x*x/(2*s*s));
 function lay(curve,h){
  let i=1;while(i<curve.length-1&&h>curve[i][0])i++;
  const a=curve[i-1],b=curve[i];
  return a[1]+(b[1]-a[1])*min(1,max(0,(h-a[0])/(b[0]-a[0])))
 }
 function make(e,P,form,id,serial,hair,skin,cloth,style){
  const {add,noise,mul}=e;
  const {limb,stick,tailor,ball}=form;
  const detail=(serial<4||serial>=28)?e.quality==='Low'?1:2:0;
  const refId=index[id], [cx,ip,brow,eye,nose,mouth,chin,temple,jaw,noseLen,wide]=ref[refId];
  const colorId=refId===6;
  const depth=detail===2?56:detail?36:22;
  const nRear=detail===2?15:9;
  const skinUV=[[.558,chin+5],[.572,chin-6],[.61,mouth],[.638,nose],[.679,eye],[.702,brow],[.763,5]];
  const colOffset=418*(refId%3),rowOffset=418*Math.floor(refId/3);
  const layUV=(x,h,attenuation)=>{
   const j=abs(x)/.036;
   const ux=ip*min(j,1)+max(0,j-1)*(temple-ip)*.791;
   return [(colOffset+cx+Math.sign(x)*ux)/1254,(rowOffset+max(3,min(413,lay(skinUV,h))))/2508,attenuation]
  };
  let rows=[];
  for(let r=0;r<shape.length;r++){
   if(!detail&&(r===2||r===4||r===7||r===9||r===11||r===14||r===16||r===18||r===22))continue;
   const [h0,semi,front,back,center,profile,occlusion]=shape[r];
   const row=[],radius=semi*(wide+(jaw-wide)*min(1,max(0,(.661-h0)/.085)));
   const y=h0;
   for(let k=0;k<depth+nRear;k++){
    const a=k<=depth?PI*(k/depth-.5):PI*((k-depth)/nRear+.5);
    const x=sin(a)*radius,s=abs(x),d=cos(a);
    let z=center+(d>=0?-(front+center)*pow(d,profile):(back-center)*pow(-d,.94));
    if(d>0){
     const tip=gauss(y-.646,.0063);
     const noseTop=y<.645?gauss(y-.645,.0051):gauss(y-.645,.026);
     const bridge=gauss(s,.0078+tip*.0031)*noseTop;
     const nostril=gauss(s-.014,.0041)*gauss(y-.644,.0056);
     const socket=gauss(s-.036,.013)*gauss(y-.68,.011);
     const cheek=gauss(s-.049,.019)*gauss(y-.656,.014);
     const lip=gauss(s,.018)*gauss(y-.61,.005);
     const crease=gauss(s-.025,.005)*gauss(y-.61,.009);
     z+=d*(.0071*socket-.005*cheek-noseLen*bridge-.011*nostril-.004*lip+.0033*crease);
     if(colorId&&y<.636)z-=.011*min(1,(.636-y)/.03)*d
    }
    const shade=occlusion*(.761+.255*max(0,d)+.037*sin(a))*((refId===0||refId===7)?1.065:1.011);
    // The UV seam rolls behind the jaw, below the swept hair at the nape.
    const coord=layUV(x/(.888+wide*.112),y,shade);
    row.push([P([x,y,z]),coord])
   }
   rows.push(row);
  }
  for(let j=1;j<rows.length;j++){
   const a=rows[j-1],b=rows[j];
   for(let k=0;k<a.length;k++){
    let l=(k+1)%a.length;
    for(const pt of [a[k],a[l],b[l],a[k],b[l],b[k]])add(pt[0],pt[1],49)
   }
  }
  const older=[5,8,12,16,17,18,19,21].includes(id), shadow=mul(hair,.63);
  // A tapered lock with a coloured crest and dark root.
  const lock=(a,b,c,f,w,col,m=30,count=9)=>{
   const at=t=>a.map((v,i)=>v*(1-t)**3+3*b[i]*t*(1-t)**2+3*c[i]*t*t*(1-t)+f[i]*t**3);
   const size=t=>max(.00028,w*(.272+.848*sqrt(max(0,sin(PI*t))))*(1-.56*t*t));
   let last=null;
   const section=detail===2?7:5;
   const unit=p=>{const len=hypot(...p)||1;return p.map(f=>f/len)};
   const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
   let u=abs(a[2])>.065?[0,0,1]:[1,0,0];
   for(let k=0;k<=count;k++){
    const t=k/count,pt=at(t),lt=at(max(0,t-.034)),ht=at(min(1,t+.034)),tgt=unit(ht.map((x,i)=>x-lt[i]));
    const v=unit(cross(tgt,u));u=unit(cross(v,tgt));
    const next=[];
    for(let j=0;j<section;j++){
     const theta=TAU*j/section;
     const pos=pt.map((value,i)=>value+size(t)*(cos(theta)*u[i]+sin(theta)*v[i]));
     const shade=.691+.263*sin(PI*t)+.126*cos(theta+.88)+.095*cos(theta*3+.064*t);
     next.push([P(pos),mul(col,shade)])
    }
    if(last)for(let j=0;j<section;j++){
     const l=(j+1)%section;
     for(let [p,c] of [last[j],last[l],next[l],next[l],next[j],last[j]])add(p,c,m)
    }
    last=next
   }
  };
  for(let d of [-1,1]){
   let ear=mul(skin,older?.826:.931);
   ball([d*.084,.657,.003],.015,.032,.018,ear,31,10);
   if(detail){
    ball([d*.087,.658,-.009],.009,.018,.007,mul(ear,.763),31,10);
    lock([d*.078,.676,.009],[d*.093,.714,.011],[d*.111,.664,-.002],[d*.089,.639,-.014],.0049,mul(ear,1.157),31,7);
    if(id===3||id===7)ball([d*.087,.633,-.004],.0058,.0058,.0058,id===7?0xd99e46:0xe3cba5,7,8)
   }
   if(id===8||id===16||id===18){
    const ring=j=>[d*(.037+.032*cos(j*TAU/28)),.677+.029*sin(j*TAU/28),-.123+.007*cos(j*TAU/28)];
    for(let n=0;n<28;n++)stick(ring(n),ring(n+1),.0045,id===8?0x2c2320:0x562e21);
    stick([d*.069,.682,-.116],[d*.094,.689,-.013],.0049,0x3a2313);
    stick([0,.684,-.132],[d*.01,.691,-.129],.0047,0x3a2313);
    ball([d*.069,.682,-.116],.004,.004,.004,0xd59136,7,6)
   }
  }

  // The lower hairline varies from nape to temple to the part in front.
  const cropped=['knit','wool','cap'].includes(style), bun=style==='bun', coils=style==='curls';
  const hairline=(a)=>{
   const corner=abs(sin(a)),front=cos(a);
   return .616+.134*max(0,min(1,.61+front*.73))+.0036*sin(a*13+id)+.0047*sin(4.56*a)-.033*corner**11+(id===8?.018:0)
  };
  const crown=(a,b,rise=0)=>{
   const h=(1-b)*hairline(a)+b*.839;
   const s=cos(a);
   const taper=h<.723?1-.12*max(0,(.705-h)/.074):sqrt(max(.0001,1-((h-.723)/.116)**2));
   let vol=(1+(coils?.131:bun?.064:.016))*(1+.024*sin(13*a+3*b)+.014*cos(27*a-2.3*b));
   const grain=(vol*taper+rise);
   return [.094*grain*sin(a),h+.012*sin(b*PI)*sin(a*2),.0047-.116*grain*s]
  };
  const segments=detail?46:18;
  let prev;
  for(let j=0;j<=9;j++){
   const row=[];
   for(let i=0;i<segments;i++){
    const a=TAU*i/segments,q=j/9;
    row.push([P(crown(a,q)),mul(hair,(.721+.36*q+.162*sin(8*a+.5*q))*(1+.153*cos(17*a+q*2.8)))])
   }
   if(prev)for(let i=0;i<row.length;i++){
    const l=(i+1)%row.length;
    for(const v of [prev[i],prev[l],row[l],prev[i],row[l],row[i]])add(v[0],v[1],30)
   }
   prev=row
  }
  if(bun||coils){
   ball([0,.709,.114],.077,.076,.072,mul(hair,.857),30,16);
   if(detail)for(let j=0;j<10;j++){
    const a=TAU*j/10;
    lock([0,.712,.174],[.093*sin(a),.705+.101*cos(a),.187],[.114*sin(a-.49),.706+.113*cos(a-.49),.098],[0,.702,.064],.013,mul(hair,.755+.395*noise(id,j)),30,9)
   }
  }
  if(!cropped){
   const number=detail===2?39:detail?19:6;
   const divide=id===5?.01:id===8?.37:style==='part'?-.64:-.379;
   const bulk=coils?1.233:older?.891:.902;
   for(let d of [-1,1]){
    for(let j=0;j<number;j++){
     const t=j/number,a=divide+d*t*(PI+abs(divide)*d);
     const variation=noise(j+21,serial+3*d);
     const r=a+.47*d+.124*variation;
     const c0=crown(a,.107+.732*noise(j,d),.026);
     const c1=crown(a+.182*d,.118+.43*noise(44+j,serial),.135*bulk);
     const c2=crown(r,.078+.071*variation,.047+.17*variation*bulk);
     const c3=crown(r+d*(.27+.35*noise(j+3,d+id)),0,-.027);
     c1[1]+=.012;c2[1]-=.017*noise(id-3,j);c3[1]-=coils?.041:.013;
     lock(c0,c1,c2,c3,(.0085+.0117*variation)*bulk,mul(hair,.785+.515*variation),30,detail?8:5);
     if(detail===2){
      c1[2]-=.015*cos(a);c2[2]-=.014*cos(a);
      c2[0]+=.016*sin(r);c3[1]-=.017*variation;
      lock(c0,c1,c2,c3,.0016,mul(hair,1.07+.72*variation),30,9)
     }
    }
    if(bun||id===1||style==='part'){
     for(let n=0;n<(detail?6:2);n++){
      let a=d*(.707+n*.059),r=noise(n,d);
      lock(crown(a,.14,.074),[d*.115,.733,-.034],[d*(.054+.03*r),.71,-.072-r*.02],[d*.094,.621+.043*r,-.054],.0011+.002*r,mul(hair,.871+.69*r),30,11)
     }
    }
   }
  }else{
   for(let d of [-1,1]){
    for(let i=0;i<(detail?14:4);i++){
     const a=.101+i*.166,r=noise(serial+d,i+2);
     let b=crown(d*a,.164,.125);
     let c=crown(d*(a+.25),.05,.122),q=crown(d*(a-.17),.12,.138);
     c[1]-=.017*r;q[1]-=.037*r;
     lock(b,c,q,crown(d*(a+.13),0,-.022),.007+.009*r,mul(hair,.779+.453*r),30,6)
    }
   }
  }
  if(style==='cap'){
   tailor([[.724,.114,.132],[.742,.129,.147],[.786,.123,.148],[.817,.105,.115],[.844,.077,.086],[.851,.006,.006]],cloth,30,24,.013);
   for(let j=-11;j<11;j++){
    const a=k=>k/11;
    const pt=(u,v)=>[.102*u,.742-.015*v-.023*u*u,-.098+.04*u*u-.089*v*(1-u*u)];
    form.patch(pt(a(j),0),pt(a(j),1),pt(a(j+1),1),pt(a(j+1),0),mul(cloth,.814));
    stick(pt(a(j),1),pt(a(j+1),1),.005,mul(cloth,1.16))
   }
   if(id===6)for(let d of [-1,1])for(let j=0;j<(detail?18:6);j++){
    const t=j/(detail?18:6);
    lock([d*(.015+.053*t),.62+.021*t,-.103+.041*t],[d*(.04+.051*t),.608,-.085+.031*t],[d*(.05+.013*t),.572,-.108+.051*t],[d*(.013+.031*t),.553+t*.027,-.089+.008*t],.0032,mul(hair,1.163+.713*noise(id,j)),30,5)
   }
  }
  if(style==='knit'||style==='wool'){
   const c=style==='knit'?0xb64831:0xd99127;
   tailor([[.722,.105,.13,.001,0,.63],[.752,.115,.138,.004,0,.748],[.793,.114,.125,.009],[.827,.098,.116,.019],[.846,.084,.101,.03],[.861,.058,.077,.041],[.868,.032,.049,.056],[.874,.003,.007,.065]],c,30,detail?32:16,.031);
   tailor([[.724,.115,.134],[.731,.121,.139],[.767,.12,.14],[.781,.113,.139]],mul(c,1.113),30,detail?38:16,.014);
   if(detail)for(let i=0;i<66;i++){
    const a=i*TAU/66;
    limb([.119*sin(a),.729,.14*cos(a)],[.121*sin(a+.051),.778,.14*cos(a+.051)],.0045,.004,mul(c,1.156+.08*sin(a*29)),30,5)
   }
  }
 }
 return {make}
})();

// Parametric layers for the clothes, with fitted cloth sleeves and baked
// creases. Chest width, seam position, neckline and cuffs vary by costume.
const OnboardDress=(()=>{
 'use strict';
 const {PI,cos,sin,abs,sqrt,min,max,hypot}=Math,T=PI*2;
 const costumes=[0,1,2,3,4,5,6,7,8,2,6,1,0,9,10,11,12,13,14,15,16,17];
 function wear(e,P,id,serial,skin,form){
  const {add,noise,mul}=e;
  const {tailor,stick,ball,limb}=form;
  const cl=costumes[id],dx=cl%3*418,dy=Math.floor(cl/3)*418;
  const detailed=e.quality!=='Low'&&(serial<4||serial>=28);
  const chest=[218,212,217,215,216,218,214,211,217,216,213,220,214,214,216,219,221,221][cl];
  const male=[0,2,4,6,8,9,10,15,17,19,21].includes(id), awning=[4,5,7,9].includes(cl);
  const broad=id===4?.941:id===6?1.08:male?1.033:.962;
  const fold=(h,a)=>sin(6*a+h*32+.35)+.573*sin(10*a-16*h+.06)+.309*sin(15*a+h*51+2);
  const sample=(u,v,q)=>[(dx+min(414,max(4,u)))/1254,(dy+max(5,min(414,v)))/2508,q];
  const connect=(a,b)=>{
   for(let j=1;j<a.length;j++)
    for(let p of [a[j-1],a[j],b[j],b[j],b[j-1],a[j-1]])add(p[0],p[1],48)
  };
  const rows=[
   [-.017,.188,.156,-.008,410,.568],[.035,.207,.169,-.009,402,.694],[.082,.2,.169,-.004,375,.928],
   [.116,.194,.152,.004,352,.974],[.144,.195,.15,.006,329,.881],[.167,.191,.144,.006,316,1.049],
   [.192,.183,.138,.009,291,.917],[.231,.179,.127,.006,257,.952],[.271,.189,.14,.011,230,1.048],
   [.308,.192,.142,.011,204,1.04],[.335,.191,.146,.011,176,1.015],[.388,.191,.148,.015,142,1.065],
   [.41,.19,.145,.016,123,1.089],[.446,.189,.133,.019,103,.972],[.468,.193,.118,.019,90,1.17],
   [.49,.179,.113,.017,78,1.087],[.504,.143,.108,.015,65,1.001],[.517,.112,.098,.012,52,1.126],
   [.524,.088,.089,.011,39,.967],[.533,.076,.072,.008,26,.914],[.535,.063,.064,.009,22,.706]
  ];
  // Front side and sleeve fall share a generous seam allowance.
  const steps=detailed?31:14;
  for(let back=0;back<=1;back++){
   let last;
   for(const [h,rx,rz,center,v,gain] of rows){
    const row=[];
    for(let j=0;j<=steps;j++){
     const a=PI*(j/steps-.5),q=sin(a),z=cos(a),cr=fold(h,a)*z;
     const u=q*(rx*broad+.0043*cr),prow=h>.358&&h<.485?1:0;
     const bulge=(male?.001:.011)*Math.exp(-((h-.356)**2)/.005);
     const wave=cr*.0027+squeeze(h)*.0038*sin(42*h+u*10);
     const x=[u,h+z*.0032*sin(7*a+17*h)-.006*abs(q)*prow,center+(back?1:-1)*z*(rz+bulge+wave)];
     const at=back?chest+(q>0?1:-1)*(93+57*z):chest+u*(h>.51?805:cl===3?947:847);
     const occ=.708+.334*z+.051*cr+.034*sin(q*6-h*31);
     row.push([P(x),sample(at,v+wave*362,gain*occ*(back?.662:1))])
    }
    if(last)connect(last,row);last=row
   }
  }
  function squeeze(h){return max(0,min(1,(.32-h)/.17))}
  tailor([[.496,.063,.064,.001,0,.541],[.541,.063,.064,.008,0,.798],[.585,.057,.057,.015,0,.844],[.619,.055,.061,.021,0,.753],[.655,.059,.066,.021,0,.814]],skin,31,20);
  if(cl===8||cl===5||cl===7||cl===2){
   const rib=cl===7?0x55241f:cl===2?0x254047:0x332f2e;
   tailor([[.503,.086,.094,.006,0,.672],[.522,.086,.089,.004,0,1.07],[.534,.084,.083,.002,0,.939],[.55,.075,.074,.004,0,.813],[.557,.072,.071,.004,0,1.139],[.562,.061,.064,.003,0,.751]],rib,30,38,.019);
   if(detailed)for(let j=0;j<32;j++){
    const a=T*j/32;
    stick([.086*sin(a),.521,.089*cos(a)+.004],[.075*sin(a),.554,.074*cos(a)+.004],.0033,mul(rib,1.36))
   }
  }
  if(awning||cl===6){
   for(let k of [-1,1]){
    const a=[k*.071,.458,-.109],b=[k*.097,.546,-.031],c=[k*.113,.55,.048],d=[k*.084,.487,.089];
    const f=[k*.149,.481,.009],g=[k*.119,.472,-.063],m=[k*.101,.51,.002];
    const x=k<0?98:320,y=cl===5?67:cl===7?87:69;
    function panel(...pts){
     for(let [p,u,v,z] of pts)add(P(p),sample(x+u*k,y+v,z),48)
    }
    panel([a,-44,57,.774],[b,-7,-7,1.01],[g,22,66,.96]);
    panel([g,22,66,.74],[b,-7,-7,.967],[f,61,42,1.03]);
    panel([f,61,42,.841],[b,-7,-7,.97],[c,10,-18,.788]);
    panel([f,61,42,.831],[c,10,-18,1.08],[d,18,52,.6]);
    panel([d,18,52,.683],[c,10,-18,.74],[m,19,12,.752]);
    panel([m,19,12,.621],[c,10,-18,.733],[b,-7,-7,.786]);
    const rim=cl===4?0xc06548:cl===5||cl===9?0xda9b42:cl===6?0x696b53:0x8c4738;
    for(let [l,r] of [[a,b],[b,c],[c,d]])stick(l,r,.0052,rim)
   }
  }
  function sleeve(k,arm,bend,wrist){
   const u=k<0?43:375;
   const point=(a,b,q)=>a.map((x,i)=>x*(1-q)+b[i]*q);
   const raised=wrist[1]>bend[1]+.07;
   const F=point(arm,bend,.58);
   const ahead=point(bend,wrist,.344);
   const j=bend.map((x,i)=>x+[k*.013,-.002,.008][i]);
   // Sweep a continuous surface through the elbow so the fold at the
   // inside of a bent sleeve closes, while the outside stays round.
   const arc=[
    [point(arm,bend,-.237),.017,119,.875],[point(arm,bend,-.203),.045,92,1.019],
    [point(arm,bend,-.13),.066,104,1.079],[arm,.078,126,1.016],
    [point(arm,bend,.12),.082,147,1.027],[point(arm,bend,.339),.081,168,.977],
    [point(arm,bend,.481),.074,188,.878],[F,.078,205,.972],
    [point(arm,bend,.667),.073,217,.891],[point(arm,bend,.753),.078,231,1.03],
    [point(arm,bend,.86),.074,251,.876],[point(arm,bend,.94),.069,269,.824],
    [j,.072,288,.846],[point(bend,wrist,.141),.068,302,.942],
    [point(bend,wrist,.22),.072,316,1.021],[ahead,.065,333,.931],
    [point(bend,wrist,.455),.069,347,.772],[point(bend,wrist,.56),.062,358,.931],
    [point(bend,wrist,.604),.067,362,.788],[point(bend,wrist,.717),.06,373,1.025],
    [point(bend,wrist,.886),.054,384,1.03],[point(bend,wrist,.937),.056,391,.76],
    [wrist,.054,403,.873],[point(bend,wrist,1.021),.049,409,.98],[point(bend,wrist,1.033),.029,411,.533]
   ];
   let last,lt=[1,0,0];
   const unit=o=>{const l=hypot(...o)||1;return o.map(f=>f/l)};
   const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
   const steps=detailed?17:10;
   for(let ii=0;ii<arc.length;ii++){
    const [p,r,ty,o]=arc[ii];
    const l=arc[max(0,ii-1)][0],n=arc[min(arc.length-1,ii+1)][0];
    const axis=unit(n.map((v,j)=>v-l[j])),v=unit(cross(lt,axis)),a=unit(cross(axis,v));lt=a;
    const ring=[];
    for(let j=0;j<=steps;j++){
     const angle=(j/steps-.5)*T,rot=angle+.213*sin(ii*.438)+.51;
     const size=(r+.0021*fold(.012*ii,angle))*(cl===8?.909:1);
     const row=p.map((q,b)=>q+size*(cos(angle)*a[b]+sin(angle)*v[b]));
     const roll=.89+.123*cos(angle+.67)+.054*fold(.012*ii,angle);
     ring.push([P(row),sample(u+25*sin(rot),min(403,max(awning||cl>=9?178:120,ty))+11*cos(angle+.54*ii),roll*o)])
    }
    if(last)connect(last,ring);last=ring
   }
  }
  return sleeve
 }
 return {wear}
})();

/* Night Line passenger car. Constructed only when this photo is selected.
   The coach uses the same bogie centres as the exterior train. Its open
   window bays show the live route at the point where the driver paused. */
const NightCoach=(()=>{
 'use strict';
 const {PI,sin,cos,max,min,abs}=Math,TAU=2*PI,mid=-40.106,half=5.32;
 const brass=0xbe8d44,gold=0xf3cc7b,teal=0x274641,spruce=0x13514c,black=0x1e2527,
       walnut=0x562718,panel=0x945536,claret=0x793226,sand=0xf1dbad,paper=0xf3e8ce,linen=0xf0cd9b;
 // coat, muffler, skin, hair, headwear
 const looks=[
  [0x437172,0xc2482b,0xb0714e,0x1b1212,'knit'],[0xb05632,0xdec88d,0xda9162,0x3b2820,'part'],
  [0x424552,0x54a18a,0x9d6245,0x22201c,'curls'],
  [0x213d61,0xb6b9a5,0xb47a57,0x6b3825,'bun'], // Nell
  [0x9c3628,0x563a2f,0xbf845f,0x40231a,'wool'], // Kit
  [0xd6982f,0x283035,0xb47853,0xd9d5c5,'short'], // Agnes
  [0x445333,0x975230,0xa36a45,0x644835,'cap'], // Vern
  [0xb93a2c,0x44281c,0x86472e,0x211719,'curls'], // Rosa
  [0x454445,0x8c8166,0xc6845d,0xddd7c8,'silver'], // Julian
  [0x38536f,0x8a332d,0x8d513a,0x3a201b,'knit'],[0x784836,0xaca766,0xca9065,0x35261c,'cap'],
  [0x8c3547,0xeca258,0xe7ae86,0xa76137,'part'],[0x4d6658,0xd4b18e,0xb67c5b,0xcaba9f,'short'],
  [0xc98028,0x723221,0xc58460,0x924521,'bun'], // June
  [0x682c24,0x374d4f,0x915336,0x251615,'curls'], // Alma
  [0x56768e,0xd7aa71,0xb9744f,0x281712,'curls'], // Eli
  [0x742830,0xeee2b9,0xc18760,0x302524,'bun'], // Ira
  [0xbd945d,0x5d1f19,0xc18365,0xbeb19e,'short'], // Hal
  [0x739e84,0xd6be9b,0xc38664,0xaa5326,'bun'], // Della
  [0x734433,0x35261b,0xae7150,0x2a281e,'cap'],
  [0xcd956f,0xb98059,0xd69373,0xd2a460,'part'],
  [0x263952,0x2f543e,0x824929,0x48403c,'knit']
 ];
 function frame(x,y,z){
  const axis=z+mid,a=axis-half,b=axis+half;
  const px=(x(a)+x(b))*.5,py=(y(a)+y(b))*.5,dx=(x(b)-x(a))/(2*half),dy=(y(b)-y(a))/(2*half);
  const co=1/Math.sqrt(1+dx*dx);
  return {yaw:Math.atan(dx),slope:dy,map:(u,v,t)=>[px+u*co+dx*t,py+v+dy*t,axis+t-u*dx*co-dy*v]}
 }
 function seated(e,u,t,facing,id,serial,visit=false){
  const {noise,oval,mul,quality}=e;
  const [coat,scarf,skin,hair,style]=looks[id];
  const N=quality==='Low'?10:22;
  const size=[1.02,.94,1,.965,.942,.939,1.035,1.01,.967,1.04,1,.946,.946,.971,.996,1.058,.924,1.045,.971,1.035,.966,1.029][id];
  const side=Math.sign(u),dir=facing,look=serial%5;
  // Some people look out, others toward the aisle or at the person opposite.
  const resting=([,,,.182,-.73,-.513,.486,-.13,.592,.63,-.23,.28,.204,-.621,.46,-.71,.542,.285,-.611,.71,-.08,.52][id]??(look===2?1.05:look===3?-.91:.26))*side*dir;
  const turn=visit?resting*.37+side*dir*(serial%2?.2:.04):resting;
  const ax=sin(turn),az=cos(turn),reading=id===3||id===7||style==='part'||id===13;
  const nod=visit?reading?.103:id===4?-.035:id===8?.085:0:reading?.222:id===4?.028:id===8?.097:-.028;
  const tilt=sin(serial*4.617+id)*.103,lean0=id===8?.116:reading?.125:id===4?.048:-.017;
  const P=([x,h,z])=>{
   const q=Math.min(1,Math.max(0,(h-.502)*14.9)),lean=lean0*Math.max(0,h);
   if(h>.52){
    const y=h-.584,s=sin(nod*q),c=cos(nod*q),dy=y*c+z*s;
    z=z*c-y*s;
    h=.584+dy-x*tilt*q;
    x+=dy*tilt*q
   }
   x+=.029*side*dir*Math.max(0,h-.26);
   let X=x*(1-q+az*q)+ax*z*q,Z=z*(1-q+az*q)-ax*x*q-lean;
   return [u+X*size*dir,1.901+(h-.012*q)*size,t+Z*size*dir]
  };
  const form=Garment(e,oval,P,size,N,true),{tailor,stick,ball,patch,fan,limb}=form;
  const hair2=mul(hair,.78),pants=serial%2?0x292c31:0x28394d;
  for(let k of [-1,1]){
   const knee=[.103*k,.012,-.439],foot=[.116*k,-.407,-.46];
   limb([.103*k,.082,.024],knee,.109,.086,pants);
   limb(knee,foot,.089,.066,pants);
   ball(knee,.09,.091,.093,pants);
   ball([foot[0],-.43,foot[2]-.037],.074,.081,.143,0x412520)
  }
  const sleeve=OnboardDress.wear(e,P,id,serial,skin,form);
  for(let k of [-1,1]){
   const elbowBent=!reading&&(id===5&&k===1||id===4&&k<0||id===8&&k>0);
   const arm=[k*(id===3?.176:.172),.436,.023],bend=[k*(reading?.196:.198),elbowBent?.173:.152,elbowBent?-.089:reading?-.134:-.097];
   const hand=elbowBent?[id===8?.122:.064,id===8?.595:.347,id===8?-.077:-.243]:
    reading?[k*.122,.173,-.298]:id===6?[k*.032,.126,-.279]:[k*.126,.127,-.348];
   const wrist=hand.map((x,n)=>x*(id===8?.904:.831)+bend[n]*(id===8?.096:.169));
   sleeve(k,arm,bend,wrist);
   limb(wrist,hand,.034,.031,skin,31,12);
   const [a,h,b]=hand,dom=!!elbowBent;
   // Different grips for a round handle, folded paper and an iron key.
   const deep=mul(skin,.75),knuckle=mul(skin,1.08);
   ball(hand,.036,.033,.036,mul(skin,.945),31,12);
   const fingers=serial<4||serial>=28?9:6;
   const fingertip=(p,q,r,m)=>{
    const l=[p,.0106,q,.0091,r,.008,m,.0068];
    for(let i=0;i<6;i+=2){
     limb(l[i],l[i+2],l[i+1],l[i+3],mul(skin,1.057-i*.052),31,fingers);
     const rad=l[i+3];
     ball(l[i+2],rad,rad,rad,i===4?skin:knuckle,31,fingers)
    }
   };
   for(let j=0;j<4;j++){
    const n=.01683*(j-1.5),x=a+n*k,dy=.007*abs(j-1.44),q=j===3?.87:1;
    if(reading){
     const x=a+k*(.009+j*.005);
     fingertip([x,h-.021+n*.844,b+.015],[x+k*.026,h+.003+n*.939,b-.013],[x+k*.03,h+.017+n*.94,b-.04],[x+k*.001,h+.026+n*.894,b-.057])
    }else if(dom&&id===5){
     let y=h+.006-n;
     fingertip([a+.009,y,b-.018],[a-.015,y-.001,b-.039],[a-.041,y-.003,b-.049],[a-.055,y-.002,b-.037])
    }else if(dom&&id===8){
     const u=x-.016*k;
     fingertip([x,h+.01,b-.016],[u,h+.028*q,b-.04],[u-.013,h+.036*q,b-.041],[u-.023,h+.037*q,b-.029]);
    }else if(dom&&id===4){
     fingertip([x,h+.015,b-.016],[x+.004,h-.002+dy,b-.042],[x+.006,h-.019+dy,b-.044],[x+.009,h-.032+dy,b-.026])
    }else{
     fingertip([x,h+.013,b-.015],[x-.006*k,h+.002,b-.049*q],[x-.012*k,h-.009,b-.069*q],[x-.019*k,h-.027,b-.074*q])
    }
   }
   const index=[a-.031*k,h+.006,b+.01],tip=reading?[a-.052*k,h+.043,b-.023]:[a-.035*k,h+.021,b-.039];
   limb(index,tip,.017,.011,skin,31,8);ball(tip,.011,.011,.011,knuckle,31,8);
   if(id===3&&k===-1){
    const v=[a+k*.018,h-.008,b+.052];
    limb(v,[v[0]+k*.008,v[1]+.004,v[2]+.021],.042,.043,0x432315,30,11);
    ball([v[0]+k*.023,v[1]+.032,v[2]+.01],.014,.009,.014,brass,7,10)
   }
   if(elbowBent&&id===4){
    const ring=t=>[a+.036*cos(t*TAU/24),h-.044+.035*sin(t*TAU/24),b-.026];
    for(let j=0;j<24;j++)stick(ring(j),ring(j+1),.008,0x973522);
    const tip=[a+.004,h-.188,b-.033];
    stick([a,h-.075,b-.026],tip,.013,brass,7);
    for(let j=0;j<3;j++)stick([tip[0],tip[1]+.009*j,tip[2]],[tip[0]+(j===1?.018:.03),tip[1]+.009*j,tip[2]],.009,gold,7)
   }
   if(elbowBent&&id===5){
    const center=[a-.079,h-.03,b-.024];
    const at=y=>[center[0],h+y,center[2]];
    limb(at(-.087),at(.051),.055,.063,0xe0d8b0,7,27);
    limb(at(.038),at(.051),.065,.066,teal,7,26);
    for(let j=0;j<26;j++){
     const rim=(r,f)=>[center[0]+r*cos(f*TAU/26),h+.05,center[2]+r*sin(f*TAU/26)];
     patch(rim(.066,j),rim(.066,j+1),rim(.058,j+1),rim(.058,j),0x18454b,7);
     fan(at(.047),rim(.058,j),rim(.058,j+1),0x3e2115,7)
    }
    const handle=i=>[center[0]+.057+.037*sin(i*PI/16),h-.014+.043*cos(i*PI/16),center[2]];
    for(let j=0;j<16;j++)limb(handle(j),handle(j+1),.008,.008,sand,7,6)
   }
   if(reading){
    const col=id===3||id===13?paper:0xba976f,green=id===3?0x425963:0x69372e;
    const pt=(x,y,d=0)=>[k*.163*x,.153+.165*y+.017*x*y+.003*sin(x*PI),-.364-.075*y+.043*x-.006*sin(x*PI)-d];
    for(let j=0;j<12;j++){
     const l=j/12,r=(j+1)/12;
     patch(pt(l,0),pt(l,1),pt(r,1),pt(r,0),mul(col,.83+.158*sin((l+.06)*PI)));
     if(id!==3)patch(pt(l,.806,.002),pt(l,.884,.002),pt(r,.884,.002),pt(r,.806,.002),green)
    }
    const ink=(x0,x1,y,sz=.0014,dye=green)=>stick(pt(x0,y,.003),pt(x1,y,.003),sz,dye);
    ink(.091,.908,.916,.0027);ink(.091,.908,.89,.001);
    if(id===3||id===13){
     ink(.161,.35,.803,.006);ink(.39,.776,.803,.006);
     for(let j=0;j<8;j++){
      let x=.124;
      for(let l=0;l<5;l++){
       const b=x+.019+.103*noise(j*10+l,k);
       ink(x,b,.704-j*.06,.0018);x=b+.044
      }
     }
     ink(.6,.926,.149,.0035,0x9b3020)
    }else{
     for(let j=0;j<7;j++)ink(.11,.863,.23+j*.08,.001);
     for(let j=0;j<5;j++)stick(pt(.155+.164*j,.178,.002),pt(.155+.164*j,.768,.002),.0013,green);
     const t=j=>pt(.102+.068*j,.573-.029*j+.092*sin(j*.91),.004);
     for(let j=0;j<11;j++)stick(t(j),t(j+1),.0031,0x982921)
    }
   }
  }
  PortraitSculpt.make(e,P,form,id,serial,hair,skin,coat,style);
 }
 // Familiar faces take the end seats. Guests travelling together remain
 // in the same bay, strangers are distributed throughout the middle rows.
 function roster(train,noise){
  const entries=new Map(),seats=[];
  const guests=[...new Set((train.guests||[]).filter(x=>x>=3&&x<=8||x>=13&&x<=21))];
  const places=[0,2,28,30,3,31,1,29];
  if(guests.includes(3)&&guests.includes(5)){
   entries.set(0,3);entries.set(1,5)
  }
  if(guests.includes(13)&&guests.includes(16)){
   entries.set(0,13);entries.set(1,16)
  }
  for(const id of guests){
   if(entries.size>=8||Array.from(entries.values()).includes(id))continue;
   entries.set(places.find(k=>!entries.has(k)),id)
  }
  for(let code=4;code<28;code++)seats.push([code,noise(code,73)+.124*(code%2)]);
  const spare=Math.min(32,Math.max(0,Math.ceil((train.people-3)*.54)));
  let pool=[12,19,0,20,21,1];
  if(train.shift)pool=[20,19,12,0,21,1];
  // Never put an extra in a returning protagonist's exact clothes.
  const open=[0,2,28,30,1,31,29,3].filter(p=>!entries.has(p)).slice(0,6);
  const offset=Math.round(noise(train.people,24)*5);
  let cursor=0;
  for(let code of [...open,...seats.sort((a,b)=>b[1]-a[1]).map(v=>v[0])]){
   if(entries.size>=spare)break;
   let n=pool[cursor++%pool.length];
   if(code>=4&&code<28)n=pool[(cursor+offset+Math.floor(code/4))%pool.length];
   entries.set(code,n)
  }
  return entries
 }
 function build(e,train){
  const {box,face,rod,oval,placard,pole,tri,noise,mul,quality}=e;
  const beam=0xffdc95,trim=0xc19a59,ivory=0xe9d8b1,outer=0x2a2620;
  // Floor, woven runner, repeated edging and skirtings.
  box(0,1.279,0,2.97,.208,15.526,walnut,4);
  for(let a=-6;a<=6;a++)box(a*.217,1.392,0,.208,.026,15.44,mul(panel,.81+.17*noise(a,16)),4);
  box(0,1.415,0,.756,.017,15.427,0x742a21,30);
  for(let a of [-1,1]){
   for(let r of [.305,.359])box(a*r,1.427,0,.019,.008,15.418,0xcd9a55,30);
   for(let n=0;n<73;n++){
    const z=-7.592+n*.208;
    tri([a*.313,1.431,z],[a*.205,1.431,z+.091],[a*.313,1.431,z+.184],0xac7041,30)
   }
  }
  // Elliptical barrel ceiling, dark ribs, brass trim.
  const pt=(j,t,y=0)=>[1.486*sin(j*PI/22),3.449+.578*cos(j*PI/22)+y,t];
  for(let j=-11;j<11;j++){
   face(pt(j,-7.596),pt(j+1,-7.596),pt(j+1,7.596),pt(j,7.596),j%2?0xa58461:0x856649,33);
   for(let k=-4;k<=4;k++)rod(pt(j,k*1.644,-.023),pt(j+1,k*1.644,-.023),.063,walnut,4)
  }
  for(let u of [-.296,.296])box(u,3.968,0,.094,.093,15.381,trim,7,true);
  for(let k=-4;k<5;k++){
   const t=k*1.644;
   pole(0,3.814,t,.181,.056,.106,brass,7,10);
   pole(0,3.782,t,.07,.184,.106,walnut,7,14);
   oval(0,3.707,t,.169,.117,.169,beam,5,14,7);
   pole(0,3.571,t,.04,.042,.044,brass,7,8)
  }
  function suitcase(d,t,w,h,col){
   const u=d*1.095;
   box(u,3.282+h*.5,t,.471,h,w,col,4,true);
   for(let q of [-1,1]){
    box(u,3.282+h*.5,t+q*w*.338,.491,h+.022,.045,0x352317,4,true);
    box(u-d*.248,3.316+h*.66,t+q*w*.338,.035,.043,.07,brass,7)
   }
   box(u-d*.257,3.28+h*.674,t,.027,.038,.201,black,7)
  }
  function end(d){
   const z=7.441*d;
   box(0,2.706,z,2.948,2.712,.226,panel,4);
   box(0,2.46,z-.127*d,1.216,2.156,.183,walnut,4);
   box(0,2.46,z-.239*d,1.053,2.006,.08,teal,33);
   box(0,2.815,z-.304*d,.866,.99,.063,brass,7);
   box(0,2.815,z-.345*d,.786,.901,.044,0x714d2e,12);
   for(let j of [-1,1]){
    box(j*.231,2.815,z-.371*d,.03,.891,.045,teal);
    box(j*.43,2.177,z-.397*d,.061,.339,.067,brass,7);
    box(j*.985,2.905,z-.148*d,.661,.978,.105,trim,7);
    placard(j*.985,2.905,z-.21*d,.593*d,.917,j===1?7:5)
   }
   placard(0,3.553,z-.199*d,1.881*d,.199,60);
   for(let y of [1.75,2.039,3.819])box(0,y,z-.131*d,2.927,.053,.116,walnut,4)
  }
  function curtain(d,t,k){
   // Pleats taper toward the brass tieback just above the sill.
   for(let n=0;n<8;n++){
    const x=1.31-.04*(n%2),h=e.noise(n,t)*.038;
    const q=(j,v,w)=>[d*(1.306-.047*cos(j*2.713)),v,t+k*j*w/8];
    const c=mul(claret,.784+.382*(n%2));
    face(q(n,3.19,.202),q(n+1,3.19,.202),q(n+1,2.487,.098),q(n,2.487,.098),c,30);
    face(q(n,2.487,.098),q(n+1,2.487,.098),q(n+1,2.165+h,.146),q(n,2.165+h,.146),c,30)
   }
   box(d*1.301,2.493,t+.044*k,.116,.041,.112,trim,7)
  }
  for(let d of [-1,1]){
   end(d);
   box(1.429*d,1.769,0,.183,.943,15.336,panel,4);
   box(1.46*d,3.385,0,.196,.327,15.338,walnut,4);
   box(1.332*d,2.218,0,.219,.076,15.271,walnut,4);
   box(1.245*d,2.255,0,.091,.027,15.27,brass,7);
   for(let k=-4;k<5;k++){
    const z=k*1.394;
    for(let j of [-1,1]){
     box(1.444*d,2.73,z+j*.653,.209,1.144,.116,walnut,4);
     box(1.334*d,2.73,z+j*.581,.053,1.134,.053,brass,7);
     curtain(d,z+j*.564,-j)
    }
    box(1.432*d,3.091,z,.109,.056,1.353,teal);
    box(1.382*d,3.102,z,.068,.017,1.262,brass);
    rod([d*1.407,3.583,z],[d*.861,3.261,z],.042,trim,7);
    if(noise(k,d)>.17)suitcase(d,z+(noise(k,d+8)-.5)*.26,.625+.332*noise(k,2),.224+.126*noise(k,9),[0x874128,0x423629,0x494637,0x815641,0x1e3c3e][(k+5+(d+1))%5])
   }
   for(let k of [-1,1])box(d*1.42,2.679,k*6.878,.182,1.329,1.341,panel,4);
   for(let a of [.856,.979,1.104,1.265])box(d*a,3.252,0,.062,.042,14.388,brass,7,true);
   for(let j=0;j<50;j++)box(d*1.078,3.257,-7.05+.288*j,.539,.029,.046,0x987148,7,true);
   box(.814*d,3.266,0,.055,.101,14.388,walnut,4,true);
   box(.789*d,3.303,0,.028,.027,14.389,trim,7)
  }
  // End seats face the small reading tables beside the vestibules.
  // The two centre bays each share a table between facing benches.
  const occupied=roster(train,noise);
  for(let j=0;j<8;j++){
   const t=(j-3.5)*1.394,d=j===0?-1:j===7?1:j%2?-1:1;
   for(let k of [-1,1]){
    const u=.876*k,seat=teal;
    box(u,1.586,t,1.023,.32,.47,walnut,4);
    box(u,1.803,t,1.027,.207,.586,seat,30);
    box(u,2.102,t-.296*d,1.036,.989,.151,walnut,4);
    box(u,2.169,t-.211*d,.977,.789,.145,spruce,30);
    box(u,2.536,t-.261*d,1.002,.11,.201,seat,30);
    for(let q of [-1,1]){
     const a=u+k*q*.252,p=j*4+(k>0?2:0)+(q>0?1:0);
     box(a,2.466,t-.161*d,.371,.235,.107,linen,30);
     box(a,2.583,t-.27*d,.371,.049,.281,linen,30);
     if(occupied.has(p)){e.setRider(p+1);seated(e,a,t,d*-1,occupied.get(p),p,train.visit&&(j===0||j===7));e.setRider(0)}
    }
    box(u-.499*k,1.911,t,.073,.351,.531,panel,4);
    box(u-.499*k,2.087,t,.111,.073,.666,walnut,4);
    box(u-.498*k,2.079,t+.33*d,.102,.062,.024,brass,7);
    for(let q of [-1,1]){
     const x=u+k*.49*q;
     rod([x,2.52,t-.284*d],[x,2.643,t-.284*d],.029,brass,7)
    }
    rod([u-.496,2.637,t-.284*d],[u+.496,2.637,t-.284*d],.028,brass,7);
    if(j%2===0&&j!==6||j===7){
     const a=t+d*.697;
     box(k*1.074,2.08,a,.529,.046,.491,panel,4,true);
     box(k*.814,2.075,a,.033,.087,.502,brass,7,true);
     box(k*1.209,1.769,a,.069,.564,.068,teal);
     if(noise(k,j)>.3){
      const x=k*1.136;
      pole(x,2.117,a,.124,.051,.067,sand,7,11);
      pole(x,2.23,a,.018,.074,.074,teal,7,11);
      pole(x,2.239,a,.011,.057,.055,walnut,4,11);
      box(x-.073*k,2.182,a,.051,.054,.026,sand,7)
     }
    }
   }
  }
 }
 return {frame,build,roster}
})();

/* Track, sleepers, bridgework, forestry, and the industrial and coastal sites.
   The z coordinate is chainage in metres. Batches span forty metres each. */
const CabWorld=(()=>{
 const {sin,cos,abs,floor,max,min,PI}=Math;
 function make(c,quality,formation={}){
  const high=quality==='Ultra',low=quality==='Low',i=c.i;
  let state=87031+i*367;
  const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)>>>6)/67108864;
  const noise=(n,k=0)=>{let v=sin(n*17.541+k*71.241+19*i)*9442.235;return v-floor(v)};
  const pick=a=>a[floor(random()*a.length)];
  const shift=[0,41,-135,134,224,33,147,-103][i];
  const ease=f=>{f=min(1,max(0,f));return f*f*(3-2*f)},blend=(a,b,k)=>a+(b-a)*k;
  const center=z=>sin((z+shift)*.011)*11.07+sin((z-shift)*.019)*2.89+sin((z-50)*.0061)*8;
  const x=z=>i===6?blend(center(z),center(531),ease(1-(abs(z-532)-21)/96)):center(z);
  const y=z=>i>=6?i===6?.26*sin((z-532)*.011)*ease((abs(z-532)-20)/65):.32*sin(z*.015):sin((z+i*8)*.013)*.55+sin(z*.0067)*1.1;
  const rows=[],lights=[],lamps=[],particles=[];
  const snow=c.weather==='snow',coast=i===6||i===7;
  const steel=0x535b5e,iron=0x343e45,wood=0x735245,amber=0xffbe62,ice=0x99dcf0,mint=0x61ffbf,red=0xff4631,lamplight=0xffd090;
  const bore=i===5?[284,628]:i===3?[248,404]:[-240,-161];
  const crossing=i===2?(formation.crossing??0):null;
  const bridge=i===1?[124,483]:i===2&&crossing!==2?[8,148]:i===6?[174,693]:i===7?[249,525]:[-240,-161];
  const yard=i===0, open=z=>z>=bridge[0]&&z<=bridge[1];
  let data=[],group=0,trackSide=0,pose=null,actor=0;
  const sea=-3.25;
  const mapX=(u,t)=>x(t)+u+(i===0?Duty.turnout(0,t)*(trackSide||min(1,max(-1,u*.68))):0);
  const pivot=(key,fn)=>{const old=group;group=key;fn();group=old};
  const effect=(u,v,z,kind,sz,detail=1,seed=random())=>particles.push(mapX(u,z),y(z)+v,z,kind,sz,detail,seed);
  function add(a,col,m=0){
   const [u,v,t]=a;
   if(pose){
    let w=pose(u,v,t);
    if(group===12&&actor)m+=actor/64;
    if(Math.floor(m)===49||Math.floor(m)===48){data.push(w[0],w[1],w[2],col[0],col[1],col[2],m+64*group);return}
    data.push(w[0],w[1],w[2],(col>>16&255)/255,(col>>8&255)/255,(col&255)/255,m+64*group);
    return
   }
   data.push(group===2?u:mapX(u,t),group===2?v:y(t)+v,t,(col>>16&255)/255,(col>>8&255)/255,(col&255)/255,m+64*group)
  }
  function tri(a,b,c,col,m=0){add(a,col,m);add(b,col,m);add(c,col,m)}
  function face(a,b,c,d,col,m=0){tri(a,b,c,col,m);tri(a,c,d,col,m)}
  function light(u,v,z,col=amber,size=3,power=0){
   const X=mapX(u,z),Y=y(z)+v;
   if(group)return;
   lights.push(X,Y,z,(col>>16&255)/255,(col>>8&255)/255,(col&255)/255,size);
   if(power)lamps.push([X,Y,z,power]);
  }
  const mul=(hex,f)=>{
   let r=min(255,(hex>>16)*f)|0,g=min(255,((hex>>8)&255)*f)|0,b=min(255,(hex&255)*f)|0;
   return r<<16|g<<8|b
  };
  function sides(a,b,c,d,e,f,g,h,col,m,top=true,bottom=false){
   face(a,b,f,e,col,m);face(b,c,g,f,col,m);face(c,d,h,g,col,m);face(d,a,e,h,col,m);
   if(top)face(e,f,g,h,col,m);if(bottom)face(a,b,c,d,col,m);
  }
  function box(u,v,t,w,h,l,col,m=0,bottom=false){
   if(l>6.5&&abs(u)<13&&group!==2){
    const nn=Math.ceil(l/4);for(let n=0;n<nn;n++)box(u,v,t-l*.5+(n+.5)*l/nn,w,h,l/nn+.001,col,m,bottom);return
   }
   const l0=u-w*.5,r0=u+w*.5,z0=t-l*.5,z1=t+l*.5,h0=v-h*.5,h1=v+h*.5;
   sides([l0,h0,z0],[r0,h0,z0],[r0,h0,z1],[l0,h0,z1],[l0,h1,z0],[r0,h1,z0],[r0,h1,z1],[l0,h1,z1],col,m,true,bottom)
  }
  function rod(a,b,w,col,m=0){
   const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
   const r=w*.5,f=r/(Math.hypot(dy,dz)||1);
   if(!dy&&!dz){box((a[0]+b[0])*.5,a[1],a[2],abs(dx),w,w,col,m,true);return}
   const fn=r/Math.hypot(dx,dy,dz);
   const ax=0,ay=dz*f,az=-dy*f;
   const bx=(dy*az-dz*ay)*fn/r,by=-dx*az*fn/r,bz=dx*ay*fn/r;
   const offset=(p,l,k)=>[p[0]+l*ax+k*bx,p[1]+l*ay+k*by,p[2]+l*az+k*bz];
   sides(offset(a,-1,-1),offset(a,1,-1),offset(a,1,1),offset(a,-1,1),offset(b,-1,-1),offset(b,1,-1),offset(b,1,1),offset(b,-1,1),col,m,false,false)
  }
  function pole(u,base,t,h,r,rt,col,m=0,n=8){
   const dx=2*PI/n;
   for(let j=0;j<n;j++){
    const p=(k,y,r)=>[u+cos(k*dx)*r,base+y,t+sin(k*dx)*r];
    face(p(j,0,r),p(j+1,0,r),p(j+1,h,rt),p(j,h,rt),col,m);
    if(rt>0)tri([u,base+h,t],p(j,h,rt),p(j+1,h,rt),col,m)
   }
  }
  function fir(u,base,z,h,detail){
   let col=pick([0x193536,0x253f39,0x132d30,0x1d3231,0x13282c,0x223931]);
   const tilt=(random()-.5)*.112*h,seed=random()*PI;
   const form=random(),startY=.09+.37*random()**1.62,slender=form<.26?.68:form>.76?1.19:1;
   col=mul(col,.75+.57*random());const species=form>.47?39:38;
   const levels=detail?high?17:14:low?8:10;
   const span=(detail?.175:.19)*(.61+random()*.59)*slender;
   const trunk=h*(.009+random()*.008);
   pole(u,base-2.6,z,h+2.6,trunk,.014,0x443e35,4,detail?6:4);
   for(let layer=0;layer<levels;layer++){
    if(layer>0&&layer<levels-2&&random()<.058)continue;
     const f=layer/(levels-1),bt=startY+f*(1.01-startY);
    const rootY=base+bt*h;
    const size=Math.pow(1-f*.965,.65+.5*form)*h*span*(.73+.49*random());
    const n=detail?(f>.77?5:7):5;
    for(let j=0;j<n;j++){
     const a=seed+layer*.5421+j*PI*2/n+random()*.68,r=(.59+random()*.67)*size;
     const ca=cos(a),sa=sin(a),drop=r*(.23+random()*.84),splay=r*(.37+random()*.42);
     let center=rootY+(random()-.5)*.021*h;
     const point=(ratio,wing,alt)=>[u+tilt*bt*.37+ca*r*ratio-sa*splay*wing,center+alt,z+sa*r*ratio+ca*splay*wing];
     const start=point(-.03,0,0),tip=point(1,0,-drop);
     for(let side of [-1,1]){
      const left=point(.06,side,-r*.29),right=point(1,side,-drop-r*.32);
      const offset=side<0?0:2;
      let tint=mul(col,.5+random()*.54+.34*f);
      add(start,tint,species+.05);add(tip,tint,species+.35);add(left,tint,species+.05*offset);
      add(tip,tint,species+.35);add(right,tint,species+.3+.05*offset);add(left,tint,species+.05*offset);
     }
    }
   }
  }


  const axis=[-192,-92,-68,-47,-33,-24,-18,-13,-10,-8,-6,-4.8,-3.8,-3,-2.25,-1.6,0,1.6,2.25,3,3.8,4.8,6,8,10,13,18,24,29,33,38,43,47,52,58,63,68,75,84,92,108,136,192];
  const cove=(u,z)=>.92*sin(.077*z+u*.028)+1.48*cos(.063*z)+.52*sin(.154*z-.42*u);
  function shore(u,z){
   const a=abs(u),edge=cove(u,z),slope=.52+.16*sin(z*.126)+.12*sin(u+z*.059);
   const hollow=-.77-max(0,a-3.1)*slope+.23*edge;
   if(u<0){
    const beach=1.4*ease((a-4)/16)*ease(1-abs(z-c.length+117)/81);
    const bank=1.74*ease((a-3)/6)*ease(1-abs(z-c.length+39)/104);
    return min(-.34,max(sea-4.4,hollow+beach+bank));
   }
   const cliff=.85+.384*cos(z*.044)+.13*cos(z*.16-.12*a)+.29*sin(a*.34-z*.082);
   const head=27*sin(a*.12)+17*cos(a*.31);
   const approach=ease((z-c.length*.4-a*.27-head)/95);
   const ridge=1.73*sin(.092*a+.035*z)+.9*cos(z*.26+a*.12)+.46*edge;
   const rise=min(16,max(0,a-5)*.29)*cliff+.27*edge+ease((a-11)/39)*ridge;
   let coastland=blend(hollow,-.79+rise,approach);
   if(i===6)coastland=blend(coastland,sea-y(z)-1.25,ease((110-abs(z-528))/34));
   const dock=ease((94-abs(z-c.length))/30)*ease((24-a)/11);
   const end=52+18*sin(z*.039)+9*cos(z*.096);
   const cape=blend(coastland,sea-y(z)-3,ease((a-end)/24));
   return blend(cape,-.56,dock)
  }
  const height=(u,z)=>{
   const a=abs(u);
   if(a<1.62)return -.245;
   if(i===2&&(z>317&&z<=378||z>=496&&z<606)&&a<7)return a<3?-.42:-.65;
   if(a<3)return -.245-(a-1.62)*.395;
   if(coast)return shore(u,z);
   if(i===3&&((u>0&&z>=101&&z<=242)||(u<0&&z>=431&&z<=572))&&a>3.39&&a<=19.45)return sea-y(z)-.965;
   if(yard&&u>3&&a<10&&z>311)return -.212;
   if(abs(z-c.whistle)<11&&a<24)return -.34;
   if(z>c.length-80&&z<c.length+55&&a<23)return -.66;
   if(open(z))return -1.18-min(3,(a-3)*.47);
   const through=(z>c.length-98&&z<c.length+44)||abs(z-c.whistle)<21;
   if(through&&a<22||a<6||(i===2&&u<0&&z<319&&a<18))return -.785;
   const gain=u<0?i%2?.49:.34:i%2?.204:.43;
   let r=-.79+min(12,(a-6)*gain)*(.43+.34*cos(z*.041+a*.078)+.163*sin(z*.141-a*.131)+noise(floor(z/4)+a,a)*.23);
   if(bore[0]>0)r+=14*min(1,max(0,min(z-bore[0]+12,bore[1]+12-z)/23))*min(1,(a-6)/4);
   return r
  };
  // Interpolate on the same two triangles that carry the grass. This keeps each root on its slope.
  function soil(u,z){
   let row=1;while(row<axis.length-1&&u>axis[row])row++;
   const a=axis[row-1],b=axis[row],x=(u-a)/(b-a),t=floor(z/4)*4,v=(z-t)/4;
   const c00=height(a,t)+y(t),c11=height(b,t+4)+y(t+4);
   return (x>v?(1-x)*c00+v*c11+(x-v)*(height(b,t)+y(t)):(1-v)*c00+x*c11+(v-x)*(height(a,t+4)+y(t+4)))-y(z)
  }
  function earth(z){
   const end=z+4;
   if(coast||open(z)||i===3&&(z>92&&z<245||z>=424&&z<580))face([-432,sea-y(z),z],[432,sea-y(z),z],[432,sea-y(end),end],[-432,sea-y(end),end],coast?0x1d4853:0x0b2031,6);
   if(i===6&&z>=452&&z<604){
    if(z<516||z>=548){
     box(0,-.44,z+2,4.82,.51,4.02,0x344852,7);
     if(z%12===0)for(let v of [-1.74,1.74])pole(v,-5,z,4.46,.37,.35,iron,7);
    }
    return
   }
   if(open(z)&&i!==6&&i!==7){
    box(0,-.42,z+2,4.65,.45,4.035,0x303e42,7);
    return;
   }

   const p=(u,z)=>[u,height(u,z),z];
   for(let j=0;j<axis.length-1;j++){
    let a=axis[j],b=axis[j+1],road=abs((a+b)*.5)<=2.8;
    let color=road?(snow?0x72797a:0x49494a):snow?0x9aa6ae:coast?0x484d49:0x2b443d;
    face(p(a,z),p(a,end),p(b,end),p(b,z),color,road?3:snow?9:coast&&a<12?27:0)
   }
   if(coast){
    land.coastBank(z);
    // A broken skyline and a rocky fringe make the headland read in silhouette.
    const far=i===6?618:424;
    if(!low&&z>=far-122&&z<c.length+121){
     let count=high?6:3;
     for(let n=0;n<count;n++){
      const dx=21+noise(z,n)*53,dz=z+noise(n,z)*4;
      const v=soil(dx,dz);
      if(v<sea-y(dz)-1)continue;
      if(v<sea-y(dz)+1.05||noise(z*.3,n)>.63){
       const w=1.5+noise(z,n-4)*4.17;
       land.stone(dx,v-.39,dz,w,w*.68,w*.84,0x4d4a43,7)
      }else if(z%8===0)fir(dx,v-1.044,dz,4+noise(297*n,z)**1.4*12.8,false)
     }
    }
   }
   if(z>=bore[0]-7&&z<=bore[1]+7)return;
   if(z>c.length-109&&z<c.length+60||abs(z-c.whistle)<16){
    if(coast&&z%8===0&&z>c.length-91){
     const u=14.6+random()*9;
     fir(u,soil(u,z)-.44,z,6+random()*9,false);
     if(!low){land.thicket(u-2.1,z);land.stone(u-.32,soil(u,z)-.91,z,4.25,3.62,4.31,0x625347,8)}
    }
    if(!coast&&abs(z-c.whistle)>8&&z%8===0)for(let side of [-1,1]){
     let a=side*(21+random()*18);fir(a,height(a,z)-.88,z,10+random()*15,false)
    }
    return;
   }
   for(let side of [-1,1]){
    if(coast&&side===-1||yard&&side===1&&z>c.from-15)continue;
    let density=low?1:high?3:2;
    if(coast&&(z<c.length*.64||i===6&&z<648))continue;
    for(let k=0;k<density;k++){
     const u=side*(k===0?7+random()*8:k===1?17+random()*16:33+random()*32),t=z+random()*4;
     if(k===0&&random()>.72)continue;
     if(i===3&&((side>0&&z>84&&z<247)||(side<0&&z>=416&&z<585))&&k<2)continue;
     if(i===4&&side===1&&z>220&&z<690)continue;
     if(i===2&&(side===-1&&z<335||z>=316&&z<=378||z>=500&&z<=606||crossing===2&&z<152&&k===0))continue;
     const h=(k===0?4.3+random()**1.42*17:7+random()*22);
     if(k===0&&!snow&&noise(u,t)<.25)land.copse(u,soil(u,t),t,h*.6);
     else if(k===0&&random()<.17)land.snag(u,soil(u,t),t,h);
     else fir(u,soil(u,t)-.39,t,h,k===0&&!low);
     if(k===0&&random()<.54&&!low)land.thicket(side*(5.7+random()*2.5),t);
    }
    if(!low){
     for(let k=0;k<5;k++){
      const u=side*(2.76+random()*3),t=z+random()*4,sz=.09+random()*.39;
      land.stone(u,soil(u,t)-.067,t,sz*.85,sz*.62,sz, snow?0x919da3:0x4a514d,5)
     }
    }
   }
  }
  function track(z,offset=0){
   if(!offset&&yard&&z>=340&&z<604){
    for(trackSide of [-1,1])trackPiece(z,offset);
    trackSide=0
   }else trackPiece(z,offset)
  }
  function trackPiece(z,offset){
   const k=z+.4;
   for(let j=0;j<5;j++){
    const t=k+j*.8;
    box(offset,-.141,t,2.77,.20,.277,pick([0x463d36,0x49423c,0x594939,0x443934]),4);
    if(!low&&offset===0)for(let u of [-.763,.763]){
     box(u,-.015,t,.36,.051,.216,0x55504a,7);
     if(high&&j%2===0)for(let sign of [-1,1])box(u+.123*sign,.02,t,.058,.071,.074,0x72716a,1)
    }
   }
   for(let u of [-.767,.767]){
    u+=offset;
    box(u,.02,z+2,.065,.17,4.003,0x745138,7);
    box(u,.107,z+2,.094,.054,4.002,0x8c9599,1);
    box(u,-.045,z+2,.196,.045,4.002,0x645b50,7);
   }
  }
  function weeds(t){
   if(low||open(t)||abs(t-c.whistle)<9||abs(t-c.length)<76||t>bore[0]-6&&t<bore[1]+6)return;
   for(let j=0;j<(high?22:10);j++){
    const side=j%2?1:-1,k=t+j*.317;
    if(side<0&&coast)continue;
    let u=side*(2.42+noise(k,23)*3.4),z=t+noise(k,35)*3.89;
    const size=(.117+.51*noise(k,95)**1.39)*(snow?.7:1);
    const base=soil(u,z)-.057;
    for(let a=0;a<(high?8:4);a++){
     const h=size*(.42+.72*noise(k,a+17)),x=u+noise(k,a+31)*.4-.2;
     const f=z+noise(k,a+44)*.47-.23;
     const color=mul(snow?0x888577:coast?0x8b703c:0x54603b,.48+.68*noise(k,a+81));
     const root=soil(x,f)-.057;
     if(root<sea-y(f))continue;
     tri([x-.027,root,f],[x+.028,root,f+.036],[x+h*(noise(k,a+65)-.55),root+h,f+.16],color,32)
    }
   }
  }


  function wires(t){
   let side=i%2===0?-1:1;
   if(i===6||i===7)side=1;
   const u=side*3.8,h=6.42;
   pole(u,-1.3,t,8.3,.162,.1,wood,4,6);
   for(let v of [h,h-.67]){
    box(u,v,t,2.62,.128,.16,0x655243,4,true);
    for(let off of [-1.12,-.66,.65,1.12]){
     box(u+off,v+.16,t,.14,.21,.12,0x92b5af,1);
     if(v<h&&off<0||t+32>=bore[0]&&t+32<bore[1]||open(t+32)||abs(t+32-c.whistle)<=9||abs(t+32-c.length)<=64)continue;
     let node=[u+off,v+.24,t];
     for(let q=1;q<=7;q++){
      let seg=[u+off,v+.24-.563*sin(PI*q/7),t+32*q/7];
      rod(node,seg,.028,0x131f24);node=seg
     }
    }
   }
   rod([u,h-1.35,t],[u+1,h,t],.073,iron);rod([u,h-1.35,t],[u-1,h,t],.073,iron)
  }
  function bridgework(t){
   for(let u of [-2.29,2.29]){
    box(u,.46,t,.154,1.61,.17,iron,7);
    box(u,1.21,t+2,.12,.11,4.005,steel,1);
    box(u,.46,t+2,.07,.05,4.005,steel,7);
    if(coast){if(t%28===0){box(u,1.41,t,.27,.38,.25,amber,5);light(u,1.5,t,amber,2,1.2)}continue}
    let side=Math.sign(u);
    box(u+side*.16,3.41,t,.22,7.64,.35,0x394954,7);
    box(u+side*.16,7.02,t+2,.36,.49,4.002,0x465965,7);
    rod([u,1.25,t],[u,6.87,t+4],.17,steel,7);
    rod([u,6.87,t],[u,1.25,t+4],.17,iron,7);
    if(t%16===0){box(u,1.9,t,.25,.39,.28,red,5);light(u,1.95,t-.22,red,2.4)}
   }
   if(!coast){
    box(0,6.88,t,5.3,.35,.34,steel,7,true);
    rod([-2.4,6.84,t],[2.4,6.84,t+4],.17,iron,7);
    rod([2.4,6.84,t],[-2.4,6.84,t+4],.16,steel,7);
    for(let side of [-1,1])rod([side*2.4,5.1,t],[side*1.2,6.84,t],.18,iron,7);
   }
  }
  // The wing walls and arch are actual masonry in the scene. Each cap has
  // an uphill face beyond it so the line enters the mountain on the way in
  // and the low rear camera can still see the entire opening on the way out.
  function portal(t,sign){
   const saved=state;
   state=35374+t+i*19333;
   const concrete=0x807b6f,pale=0xbcb3a1,shadow=0x4c5452;
   const slate=0x4f5350;
   const T=d=>t+d*sign,B=(u,v,d,w,h,l,col,m=29)=>box(u,v,T(d),w,h,l,col,m,true);
   // Split granite voussoirs, narrow grouted joints and a proud keystone.
   const point=(j,r,z)=>[cos(PI*j/25)*r,2.57+sin(PI*j/25)*r,T(z)];
   for(let j=0;j<25;j++){
    const keystone=j===12,a=j+.019,b=j+.981,h=keystone?5.11:4.67;
    const depth=keystone?.674:.39+noise(t,j)*.056;
    const front=(k,r)=>point(k,r,depth),base=(k,r)=>point(k,r,-.09);
    const col=keystone?pale:mul(0xa19988,.78+noise(t,j+21)*.41);
    const p=front(a,3.812),q=front(b,3.812),r=front(b,h),s=front(a,h);
    face(p,q,r,s,col,29);
    face(p,q,base(b,3.812),base(a,3.812),mul(col,.64),29);
    face(s,r,base(b,h),base(a,h),mul(col,.89),29);
    face(p,base(a,3.812),base(a,h),s,shadow,29);
    face(q,base(b,3.812),base(b,h),r,shadow,29);
    rod(front(a,h-.016),front(b,h-.016),.059,pale,29)
   }
   // A ridge of fallen blocks above the portal. The lowest vertex on
   // the slope is higher than the vault, including when the track curves.
   const foot=(a,k)=>{
    const j=abs(a),back=k*(k*.56+1.38)+.18+j*.11;
    const lateral=a*3.44+noise(a+k,t)*1.72-.86;
    const valley=sin(a*.35+i)*.39+sin(a*1.09+t)*.25+sin(k*2.13+j)*.09;
    let u=10.4+min(1,.38*k)*(13+14*valley+noise(a*15+k,t)*5);
    if(k===0)u=9.25+noise(a,t)*1.4;
    return [lateral,u,T(-back)]
   };
   for(let a=-11;a<11;a++)for(let k=0;k<6;k++){
    const p=foot(a,k),q=foot(a+1,k),r=foot(a+1,k+1),s=foot(a,k+1);
    const col=mul([0x4b4e47,0x69584a,0x747572,0x555655][floor(4*noise(a,t+k))],.72+.53*noise(a+k,t));
    tri(p,q,r,col,27);
    tri(p,r,s,snow&&s[1]<p[1]+2?0x98a0a6:mul(col,.86),snow&&s[1]<p[1]+2?9:27);
    if(abs(a)>1&&k===0){
     const f=[p[0],5.3,p[2]],g=[q[0],5.3,q[2]];face(p,f,g,q,col,27)
    }
    if(k===1||k>2&&noise(a,t+13+k)>(low?.88:.65)){
     const b=low?4:7;
     if(noise(a-k,t)>.38)land.stone(p[0],p[1]-.81,p[2],2.76,1.4+noise(t*2,a)*3.1,2.01,slate,b)
    }
    if(k>0&&k<5&&noise(a+123,t+k)>(low?.89:.66)){
     fir(p[0],p[1]-1.43,p[2],2.9+noise(t+a,k*99)**2*9.7,false)
    }
   }
   // Cornice and the access walk. The center stone has a small
   // hammered brass fan, part of the old railway's winged wheel.
   B(0,9.926,.075,19.87,.43,.649,concrete);
   B(0,10.49,.12,19.711,.91,.492,shadow);
   B(0,10.96,.14,19.95,.16,.64,snow?0xb6c0c0:pale);
   B(0,9.651,.2,19.84,.106,.451,pale);
   B(0,8.62,.059,2.79,1.37,.251,0x263537,7);
   for(let j=-4;j<=4;j++){
    const a=j*.33;
    rod([.249*sin(a),8.41+.216*cos(a),T(.213)],[1.22*sin(a),8.41+.74*cos(a),T(.213)],.079,0xd79542,1)
   }
   B(0,8.29,.22,2.186,.073,.088,0xe6ac64,1);
   B(0,8.109,.22,1.427,.073,.088,0xe6ac64,1);
   for(const f of [-1,1]){
    B(f*4.28,1.17,.211,.881,3.01,.492,concrete);
    for(let k=0;k<5;k++)B(f*4.273,.179+k*.516,.477,.899,.494,.149,mul(0x9e9789,.74+.44*noise(t,k*f)));
    B(f*4.299,2.535,.33,1.217,.31,.792,pale);
    B(f*4.269,.166,.32,1.23,.329,.752,shadow);
    // Splayed buttresses with recessed inspection panels and damp seams.
    for(let k=0;k<4;k++){
     const a=f*(5.64+k*1.07);
     B(a,4.48,.031,1.054,10.11,.304,mul(concrete,.75+noise(k,t+f)*.36));
     if(!low)for(let j=0;j<4;j++){
      const len=.57+noise(a+j,t)*5.44;
      B(a+noise(j*a,t)*.872-.436,9.5-len*.5,.199,.042+noise(t*j,a)*.095,len,.036,0x4d5c57,27)
     }
    }
    const u=5.131*f;
    B(u,5.016,.35,.926,10.57,1.16,0x736e62);
    B(u,9.798,.593,1.2,.295,1.213,pale);
    B(u,1.037,.537,1.27,2.811,1.455,0x625e54);
    B(u,2.43,.41,1.34,.281,1.607,pale);
    B(u,6.29,.989,.88,1.15,.47,shadow,7);
    B(u,6.36,1.24,.525,.57,.144,i===3?ice:amber,5);
    B(u,6.813,1.132,.912,.14,.846,iron,7);
    light(u,6.34,T(1.38),i===3?ice:amber,4.22,i===3?-2.72:3.573);
    for(let a of [-1,1])B(u+.134*a,6.35,1.346,.044,.626,.056,iron,7);
    for(let k=0;k<7;k++){
     const z=T(.393-k*3.52),a=(10.16+random()*4.9)*f;
     land.stone(a,7.21,z,3.18+3.81*random(),7.86+random()*11.37,2.78+random()*2.1,slate,low?5:9);
     if(k<2)land.stone(f*(9.01+2.13*k),1.65,z,2.91+random(),7.8+random()*4.18,3.24,0x555854,9);
     if(k%2===1)fir(a,13.03,z,6.07+9.37*random(),false)
    }
    for(let j=0;j<(low?3:11);j++){
     const u=(6.23+noise(j*f,t)*1.92)*f,z=T(.816+noise(t*f,j)*3.22);
     land.stone(u,-.31,z,.58+noise(z,t)*.57,.81+2.96*noise(t,u),.98,0x494746)
    }
   }
   state=saved
  }
  function tunnel(t){
   const cap=t===bore[0]||t===bore[1]-4;
   const side=(j,r,z)=>[r*cos(j*.1*PI),2.57+r*sin(j*.1*PI),z];
   const color=cap?0x727875:0x595a57;
   for(let j=0;j<10;j++){
    face(side(j,3.92,t),side(j+1,3.92,t),side(j+1,3.92,t+4.02),side(j,3.92,t+4.02),color,7);
    const a=side(j,3.84,t),b=side(j+1,3.84,t);
    rod(a,b,.22,iron,7);
    if(cap){
     let z=t===bore[0]?t:t+4;
     face(side(j,3.92,z),side(j+1,3.92,z),side(j+1,8,z),side(j,8,z),0x605e58,7)
    }
   }
   for(let u of [-3.87,3.87]){
    box(u,1.07,t+2,.22,3.32,4.02,color,7);
    box(u*.98,1.09,t,.32,3.41,.2,steel,7);
    for(let j=0;j<3;j++)box(u*.92,.89+.26*j,t+2,.12,.13,4.001,0x755a41,7);
    if(cap)box(u*1.605,2.7,t+2,4.6,7.42,4.18,0x635f57,7);
   }
   if(cap){
    box(0,8.72,t+2,19.3,4.25,4.01,0x544e43,29,true);
    portal(t===bore[0]?t:t+4,t===bore[0]?-1:1)
   }
   if(i===3){
    // The intake pipe has flanges and sight glasses that follow the pump.
    for(let side of [-1,1]){
     let k=side*3.12;
     rod([k,2.08,t-.04],[k,2.08,t+4.05],.505,0x275455,7);
     box(k,2.08,t,.67,.69,.23,0x86513c,7);
     for(let a of [-1,1])box(k,2.08+.22*a,t-.122,.59,.073,.035,steel,7);
     box(k,2.92,t+2,.16,.18,4.042,0xb27337,7);
     box(k,3.165,t+2,.14,.148,4.02,0x385358,7);
     if(t%16===0){
      box(k,2.09,t+.312,.569,.48,.78,0x73dcf8,52);
      box(side*3.379,.68,t,.449,1.337,.83,0x834834,7);
      for(let j=0;j<4;j++)box(side*3.36,.256+j*.28,t-.449,.384,.106,.041,0xe9bf80,7)
     }
    }
   }
   if(t%16===0){
    let u=t%32?3.32:-3.32;
    const dark=i===5&&t>=364&&t<480;
    if(dark){
     // Pilot lamps along the conductor rail stay lit through the dead section.
     box(u,.826,t,.23,.11,.47,0x82acc1,5);light(u*.97,.83,t-.14,ice,2,-.38)
    }else{
     const cold=i===3&&t%48!==0,filament=cold?ice:amber;
     box(u,3.55,t,.24,.217,1.31,filament,5);light(u*.98,3.59,t-.68,filament,4.6,cold?-3.38:3.25)
    }
   }
  }
  function house(u,z,width,length,h,col=0x783d2c,roof=true){
   const base=-4.68;
   box(u,(h+base)*.5,z,width,h-base,length,col,roof?33:28);
   land.detailFacades(u,z,width,length,h,col);
   if(roof){
    const row=(v,a,b)=>[u+v*width*.56,h+a*1.62,z+b*(length*.5+.37)];
    face(row(-1,0,-1),row(0,1,-1),row(0,1,1),row(-1,0,1),snow?0xb3c0c7:iron,7);
    face(row(0,1,-1),row(1,0,-1),row(1,0,1),row(0,1,1),snow?0xb3c0c7:iron,7);
    for(let v of [-1,1])tri(row(-1,0,v),row(1,0,v),row(0,1,v),col,4);
    box(u+1,h+1.23,z+1,.72,2.71,.67,0x713f32,7);
   }else{box(u,h,z,width+.49,.28,length+.48,steel,7)}
   const edge=u-Math.sign(u)*(width*.5+.02);
   for(let level=1.9;level<h-.92;level+=3.4){
    for(let k=-width*.5+.98;k<width*.5-.5;k+=1.62){
     box(u+k,level,z-length*.5-.055,.89,1.12,.074,random()>.25?lamplight:0x393e3c,5);
     box(u+k,level,z-length*.5-.105,.064,1.24,.06,iron);
     box(u+k,level-.62,z-length*.5-.116,1.18,.105,.21,steel);
    }
    for(let k=-length*.5+1;k<length*.5-.5;k+=1.93){
     let lit=random()>.24;
     box(edge,level,z+k,.071,1.31,1.06,lit?lamplight:0x1b343d,lit?5:0);
     box(edge-Math.sign(u)*.05,level,z+k,.084,1.32,.071,iron);
     box(edge-Math.sign(u)*.052,level+.17,z+k,.084,.072,1.09,iron);
     if(lit&&k<1&&level<3)light(edge,level,z+k,amber,3.42);
    }
   }
  }
  function mast(u,z,n){
   const delta=(side,level)=>[u+side*(1-level/n)*2.31,level,z];
   for(let side of [-1,1]){
    rod(delta(side,0),[u,n,z],.22,steel);
    for(let f=0;f<n-1;f+=3)rod(delta(side,f),delta(-side,min(f+3,n)),.11,steel)
   }
   box(u,n-1,z,3,.24,1.28,iron,7,true);pole(u,n,z,3,.12,.082,0xceb795,7);
   box(u,n+3,z,.25,.37,.29,red,10);light(u,n+3.16,z,red,6.4);
   for(let k=0;k<4;k++)box(u+1.18,n-8+k*2.5,z,1.1,.26,1.18,k%2?red:steel,7,true)
  }
  function lamp(u,z,r=0){
   const s=Math.sign(u),o=u-s*1.02;
   pole(u,-1,z,6.51,.088,.05,steel,7,6);
   rod([u,5.1,z],[o,5.77,z],.079,steel,7);
   box(o,5.79,z,.83,.11,.37,iron,7,true);
   box(o,5.681,z,.72,.108,.31,r?ice:lamplight,5,true);
   light(o,5.61,z,r?ice:amber,6,r?-2.3:3.5)
  }
  function board(u,t,v,w,h,kind){
   const a=u-w*.5,b=u+w*.5;
   const cover=kind===0?0x364444:0x151b1b;
   box(u,v,t,w+.109,h+.095,.13,cover,7,true);
   for(let dx of w>2?[-w*.4,w*.4]:[0])box(u+dx,(v-1.38)*.5,t+.074,.114,v+1.38,.115,steel,7);
   const tl=[a,v+h*.5,t-.088],tr=[b,v+h*.5,t-.088],br=[b,v-h*.5,t-.088],bl=[a,v-h*.5,t-.088];
   const q=14+kind;
   add(tl,0xffffff,q);add(tr,0xffffff,q+.1);add(br,0xffffff,q+.4);
   add(tl,0xffffff,q);add(br,0xffffff,q+.4);add(bl,0xffffff,q+.3);
  }
  function signal(t,color,sign=1){
   const u=2.12*sign;
   box(u,.08,t,.71,.87,.61,steel,7);
   pole(u,.3,t,4.91,.11,.101,0xb1a093,1,8);
   box(u,4.07,t,.79,2.18,.35,0x1f2a30,7);
   for(let j=0;j<3;j++){
    const on=color===[red,sign===-1&&color===ice?ice:amber,mint][j];
    box(u,4.72-.64*j,t-.19,.428,.427,.091,on?color:0x090e0f,on?5:0);
    box(u,5.03-.64*j,t-.37,.64,.082,.57,0x253037,7,true);
    if(on)light(u,4.72-.64*j,t-.28,color,6.2)
   }
   for(let j=0;j<4;j++)box(u,1+j*.42,t,.21,.195,.22,0x161515);
   box(u,2.62,t-.13,.7,.36,.1,0xe2d4b0,12);
  }


  function lighthouse(u,z){
   land.island(u,z);
   pole(u,-2.4,z,2.68,9.94,6.32,0x565956,27,15);
   effect(u,24.56,z,9,15.82,1.41);effect(u,24.56,z-2.085,15,136,1.15);
   for(let j=0;j<6;j++)pole(u,.19+3.6*j,z,3.61,3.72-.309*j,3.72-.309*(j+1),j%2?0xa14433:0xe8dcc1,7,12);
   pole(u,21.7,z,1.1,3.37,3.44,0x283637,7,12);
   pole(u,22.8,z,3.6,1.87,1.8,0xffdc91,5,14);
   for(let j=0;j<8;j++)box(u+cos(j*PI/4)*1.93,24.4,z+sin(j*PI/4)*1.93,.18,3.95,.21,iron,7);
   pole(u,26.33,z,2.21,2.76,.19,0x8c3220,7,10);
   light(u,24.5,z-2,0xffd17e,28,4);
   house(u+6.5,z+2,8,8,4,0xd6b88d,true)
  }
  const land=CabSet({x,y,c,i,formation,quality,box,rod,tri,face,add,pole,light,effect,board,lamp,house,track,soil,pivot,noise,random,pick,mul,sea,open,snow,coast});
  for(let start=0;start<c.length+342;start+=40){
   data=[];
   const includes=z=>z>=start&&z<start+40;
   for(let t=start;t<start+40;t+=4){
    const lift=i===6&&t>=516&&t<548;
    earth(t);weeds(t);
    pivot(lift?1:0,()=>{
     track(t);land.trackside(t);
     if(i===2&&t>=8&&t<=148)land.gorge(t,crossing);
     else if(open(t))bridgework(t)
    });
    if(yard&&t>=320)track(t,7.4);
    if(t>=bore[0]&&t<bore[1]){tunnel(t);continue}
    if(t%32===0&&!open(t)&&!(i===2&&(t<155||t>303&&t<374||t>482&&t<594))&&Math.abs(t-c.whistle)>9&&Math.abs(t-c.length)>64)wires(t);
    if(t%64===0&&!open(t)&&!(i===2&&(t<155||t>294&&t<365||t>464&&t<586))&&t<c.length-87&&abs(t-c.whistle)>18)lamp(i%2===1?-3.4:3.4,t+19, (t/64)%3===2);
    if(yard&&t>=360&&t<c.length-70&&t%16===0)land.railcar(7.4,t,pick([0x88321d,0x763d2c,0x445b4c,0x4a5c63]));
    if(i===0&&t>=112&&t<=637&&t%120===0)house(-11,t+11,8.42,13,5.9,0x8d4935);
    if(i===3)land.spillway(t);
    if(i===4)land.snowRidge(t);
    if(i===4&&t>=242&&t<718&&t%92===0)mast(12,t,21+random()*21);
    if(i===6&&t>173&&t<837&&t%88===0)land.skiff(-20-random()*22,t+6,t%3===0);
   }
   if(includes(c.whistle))land.crossing(c.whistle);
   if(i===1&&includes(329))passingTrain();
   if(includes(c.whistle-c.window))board(-2.19,c.whistle-c.window-1.9,2.56,1.1,1.05,1);
   if(includes(c.from))board(open(c.from)?1.88:2.19,c.from-1.8,2.56,1.05,1.05,2);
   if(includes(c.from-135))board(open(c.from-135)?1.86:2.19,c.from-135,2.38,1.08,1.125,3);
   for(let [t,color,side] of [[38,mint,1],[c.whistle-c.window,ice,-1],[c.from,amber,1],[c.to,mint,1],[c.length-97,mint,-1]])if(includes(t))signal(t,color,side);
   if(includes(c.length)){land.station(c.length);signal(c.length+35,red,c.i%2?-1:1)}
   if(i===0&&includes(461)){
    for(let a of [497,562,627]){
     house(18,a,13,32,9,0x743529,false);
     pole(23,-1,a-8,31,2.74,1.32,0x6b392b,4);
     light(23,30,a-8,red,6);effect(23,30.11,a-8,0,6,3.82)
    }
   }
   if(i===2&&includes(264)){
    for(let z of [218,253,281,310]){
     house(-13,z,9,14,6,0x874935);
     light(-12,4.6,z-7.5,0xff651a,12,3.2)
    }
   }
   if(i===4&&includes(726))house(13,737,9.5,17,6.6,0x435a67,false);
   if(i===6&&includes(819)){
    land.pier(819,22);house(-12,819,7.41,10,5.9,0x97493a,true)
   }
   if(i===7&&includes(958)){lighthouse(-32,967);land.skiff(-21,905);land.pier(911,19)}
   if(i===7&&includes(362)){land.skiff(-18,384,1);land.skiff(-57,373)}
   if(i===7&&includes(772)){land.skiff(-31,799);land.traveler(-7,.05,781.5,5,0xf99b2c,1,2)}
   rows.push({start:start-99,end:start+104,data:new Float32Array(data)});
  }
  // The line behind the start only needs to exist in an exterior photograph.
  // No game state or randomness used by the journey is touched.
  function behind(){
   const old=state;
   data=[];state=52049+i;
   for(let z=-160;z<0;z+=4){earth(z);track(z);weeds(z)}
   const result=new Float32Array(data);data=[];state=old;return result
  }
  function cabin(){
   data=[];pose=(u,v,t)=>[u,v,t];
   try{
    pivot(12,()=>NightCoach.build({setRider:v=>actor=v,noise,add,rod,tri,face,pole,box,oval:land.oval,placard:land.placard,mul,quality},formation))
   }finally{pose=null}
   const result=new Float32Array(data);data=[];return result
  }
  function passingTrain(){
   // The second Nine has the same profile as ours. Shorter coaches keep
   // the markers and sight lines at the distances on the service card.
   let unit=0;
   const badge=(u,v,t,w,h,style,side)=>{
    if(style===56&&!side){
     box(u,v,t,abs(w),h,.032,0x192931,7);
     const glyph=['111101101101111','111101111001111'];
     for(let j=0;j<2;j++)for(let k=0;k<15;k++)if(glyph[j][k]==='1'){
      box((j?1:-1)*.108+(k%3-1)*.039,v+(2-floor(k/3))*.037,t+.025,.042,.039,.008,0xabcdef,5)
     }
     for(let s of [-1,1])for(let n=0;n<3;n++)box(s*.371,v+.052*(1-n),t+.024,.293-.061*n,.019,.015,0x9fdee2,5);
     return
    }
    if(style===56&&formation.shift)return;
    land.placard(u,v,t,w,h,style,side)
   };
   const rig=(mid,half,fn)=>{
    const local=8.16+15.64*unit,scale=unit?.931:.969;
    unit++;
    pose=(u,v,q)=>[-7.16-u,v,local-q*scale];
    try{fn()}finally{pose=null}
   };
   pivot(2,()=>{
    RollingStock.build({box,face,rod,pole,tri,mul,noise,oval:land.oval,wheel:land.wheel,placard:badge},{people:40,ghost:true},rig);
    // Two red markers on the last vestibule. The driver can see them
    // through the truss before the back of the car comes into view.
    for(const side of [-1,1]){
     const a=-7.16+side*1.565;
     box(a,2.5,61.16,.16,2.55,.78,0x101a23,7);
     for(let k of [1.94,3.12]){
      land.oval(a+side*.125,k,61.11,.17,.268,.235,red,51);
      land.oval(a-side*.37,k,62.87,.18,.18,.14,red,51)
     }
     box(a+side*.12,2.57,61.14,.038,.089,.8,0xcdecf8,5)
    }
   });
   // Soft shafts in the mist. Stay clear of the red tail markers.
   particles.push(0,2.671,.06,16,5.15,.61,0, 0,2.087,-.06,16,4.2,.55,.5);
   for(let n=0;n<(low?6:12);n++)particles.push(0,2.37,-1.13-n*1.7,17,2.72+n*.83,.053-.0033*n,n*.28)
  }
  function parked(d,formation){
   let slot=13;
   const rig=(mid,half,build)=>{
    pose=(u,v,t)=>[u,v,t];
    try{pivot(slot++,build)}finally{pose=null}
   };
   data=[];RollingStock.build({box,face,rod,pole,tri,mul,noise,oval:land.oval,wheel:land.wheel,placard:land.placard},formation,rig);
   const result=new Float32Array(data);data=[];return result
  }
  return {x,y,rows,bore,behind,parked,cabin,particles:new Float32Array(particles),lamps:lamps.sort((a,b)=>a[2]-b[2]),glow:new Float32Array(lights)}
 }
 return {make}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=CabWorld;

/* The train has six sets of bogies. Geometry is static in car space and
   follows the curve and grade in the vertex stage. Interior contact shadows
   are captured from the roof lamps and both banks of windows once on entry. */
const LampLight=(()=>{
 'use strict';
 const motion=`
 uniform vec3 carriage[8];
 uniform vec3 axle[8];
 vec3 carPose(vec3 q,int rig){
  if(rig<12||rig>19)return q;
  vec3 turn=axle[rig-12];
  return carriage[rig-12]+vec3(q.x*turn.z+turn.x*q.z,q.y+turn.y*q.z,q.z-turn.z*turn.x*q.x-turn.y*q.y);
 }
 `;
 function positions(){
  const sets=[[-40.106,5.32],[-6.83,5.16],...Array.from({length:6},(_,i)=>[-23.35-i*16.756,5.32])];
  const center=new Float32Array(24),turn=new Float32Array(24);
  const set=(x,y,z)=>{
   let i=0;
   for(let [origin,half] of sets){
    const mid=z+origin,a=mid-half,b=mid+half;
    const x0=x(a),x1=x(b),y0=y(a),y1=y(b);
    center[i]=(x0+x1)*.5;center[i+1]=(y0+y1)*.5;center[i+2]=mid;
    turn[i]=(x1-x0)/(2*half);turn[i+1]=(y1-y0)/(2*half);turn[i+2]=1/Math.sqrt(1+turn[i]*turn[i]);i+=3
   }
  };
  const install=(program,gl)=>{gl.uniform3fv(program.carriage,center);gl.uniform3fv(program.axle,turn)};
  return {install,set}
 }
 const box=`
 vec3 rayBox(vec3 p,float dir){
  if(dir==0.)return vec3((p.z-(p.y-2.33)*.199)/8.239,(p.x-(p.y-2.33)*.167)/1.744,(2.68-p.y)/1.528);
  float d=p.x*dir;
  return vec3((p.z-d*.357)/8.474,(p.y-2.519-d*.551)/2.168,-d/1.52);
 }
 `;
 const vert=`#version 300 es
 precision highp float;
 layout(location=0) in vec3 position;
 uniform float dir;
 out vec3 local;
 ${box}
 void main(){
  local=position;
  gl_Position=vec4(rayBox(position,dir),1.);
 }`;
 const frag=`#version 300 es
 precision highp float;
 uniform float dir;
 in vec3 local;
 void main(){
  if(local.y>3.15||(dir!=0.&&abs(local.x)>1.275))discard;
 }`;
 const surface=`
 uniform highp sampler2DShadow houseMap;
 uniform float houseStep;
 in vec3 railPos;
 ${box}
 float windowShadow(vec3 p,float dir,vec2 stepX){
  vec3 r=rayBox(p,dir)*.5+.5;
  if(r.x<.008||r.x>.992||r.y<.015||r.y>.985)return 1.;
  r.y=(r.y+1.+dir)/3.;
  r.z-=.00242;
  // Four pairs of concentric taps. Filter width is in metres of car space.
  vec3 a=vec3(stepX,0.);
  vec3 b=vec3(-stepX.y*.75,stepX.x*1.312,0.);
  return .125*(texture(houseMap,r+a)+texture(houseMap,r-a)+texture(houseMap,r+b)+texture(houseMap,r-b)+
    texture(houseMap,r+(a+b)*.463)+texture(houseMap,r-(a+b)*.463)+texture(houseMap,r+(b-a)*.463)+texture(houseMap,r-(b-a)*.463));
 }
 vec3 onboardLight(vec3 col,vec3 normal,float isDay,float tunnel,float skin){
  float visibility=1.-tunnel;
  float d=railPos.x>0.?1.:-1.;
  float cosWindow=clamp(.49+.47*normal.x*d+.296*normal.y,.09,1.);
  float ceiling=1.,edge=1.,bounce=1.;
  if(houseStep>0.){
   vec2 f=vec2(.00127,.00102)*mix(1.713,.674,skin);
   ceiling=windowShadow(railPos,0.,f);
   edge=windowShadow(railPos,d,f);
   bounce=windowShadow(railPos,-d,f*.827);
  }
  float aisle=smoothstep(1.327,1.4,abs(railPos.x));
  float foot=smoothstep(1.392,2.21,railPos.y);
  float dome=.75+.25*cos(3.821*railPos.z);
  float above=smoothstep(3.116,3.616,railPos.y);
  float upper=.318+.682*clamp(.59+.39*normal.y-.137*normal.x,.12,1.);
  vec3 ground=vec3(.328,.374,.439)+vec3(.021,.016,.013)*foot;
  vec3 overhead=vec3(.64,.505,.369)*dome*ceiling*upper;
  vec3 exterior=mix(vec3(.184,.329,.398),vec3(.772,.561,.307),isDay);
  vec3 key=exterior*edge*cosWindow*(.53+.934*isDay);
  vec3 fill=vec3(.101,.196,.241)*bounce*(.4+.6*foot);
  vec3 light=ground+overhead+visibility*(key+fill);
  light*=.686+.231*foot+.112*ceiling;
  light=mix(light,vec3(.925,.838,.724),max(above,aisle)*.78);
  light+=vec3(.118,.073,.045)*(.61+.39*foot);
  light=mix(light,vec3(1.058,.944,.843),skin*.48);
  vec3 c=col*light;
  c+=vec3(.009,.019,.024)*(.79-.55*ceiling);
  return c/(vec3(1.)+max(c-.67,vec3(0.))*.646);
 }
 `;
 function interior(gl,texture,program,cleanup,low,high){
  const handle=texture(11,gl.CLAMP_TO_EDGE);
  const max=gl.getParameter(gl.MAX_TEXTURE_SIZE);
  let width=2,height=2,valid=false,baked=false;
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
  const allocate=()=>gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,width,3*height,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
  allocate();
  const draw=(members,w,h)=>{
   if(low||baked)return;
   baked=true;width=Math.min(high?3072:2048,max);height=Math.floor(width*.261);
   const shader=program(vert,frag);
   gl.activeTexture(gl.TEXTURE11);gl.bindTexture(gl.TEXTURE_2D,handle);allocate();
   const f=gl.createFramebuffer();cleanup.push(()=>gl.deleteFramebuffer(f));
   gl.bindFramebuffer(gl.FRAMEBUFFER,f);
   gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,handle,0);
   gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
   valid=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
   if(valid){
    gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(shader.p);gl.bindVertexArray(members.vao);
    gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.31,1.89);
    for(let dir of [-1,0,1]){
     gl.viewport(0,(dir+1)*height,width,height);gl.uniform1f(shader.dir,dir);
     gl.drawArrays(gl.TRIANGLES,0,members.n)
    }
    gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindVertexArray(null)
   }
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);
  };
  const bind=o=>{gl.uniform1i(o.houseMap,11);gl.uniform1f(o.houseStep,valid?1/width:0)};
  return {draw,bind}
 }
 return {interior,motion,surface,positions}
})();

/* Light transport and translucent atmosphere in the cab. The pane samples the rendered
   scene at the normal of each water bead. The sweep clock is tied to the saved drive. */
const CabOptics=(()=>{
 const bridgeMotion=`
 vec3 passing(float t){
  float x=sin((t+41.)*.011)*11.07+sin((t-41.)*.019)*2.89+sin((t-50.)*.0061)*8.;
  float y=sin((t+8.)*.013)*.55+sin(t*.0067)*1.1;
  return vec3(x-7.16,y,t);
 }
 vec3 crossingCar(vec3 q,float along,float slot){
  // Treat each of the four bodies as rigid. The vectors between the
  // wheel sets determine the bearing and grade on the curved trestle.
  float m=8.16+15.64*slot;
  vec3 a=passing(m+along-5.0),b=passing(m+along+5.0);
  vec3 axis=(b-a)*.1;
  vec3 across=normalize(vec3(1.,0.,-axis.x));
  vec3 up=normalize(cross(axis,across));
  return (a+b)*.5+q.x*across+q.y*up+(q.z-m)*axis;
 }
 `;
 const motion=`
 uniform vec4 actors; // visual clock, platform level, platform side, motion scale
 uniform vec4 machinery; // lift angle · headlight output · switch direction · train position
 ${bridgeMotion}
 vec3 ride(vec3 q,int rig,float slot){
  if(rig==1){
   float a=machinery.x,si=sin(a),co=cos(a);
   q.yz=mat2(co,si,-si,co)*(q.yz-vec2(0.,548.))+vec2(0.,548.);
  }
  if(rig==2)q=crossingCar(q+vec3(7.16,0.,0.),machinery.w,clamp(floor((q.z-.34)/15.64),0.,3.));
  if(rig>=3&&rig<11){
   float p=float(rig)*2.27,t=actors.x;
   float wing=fract(slot+.001)*10.;
   float lift=sin(t*(4.76+.41*sin(p))+p)*.57+.09;
   q.x+=11.*sin(.18*t+.2*p)+3.*sin(t*.26+p);
   q.z-=17.*sin(t*.128+p);
   q.y+=.83*sin(t*.61+p)+.14*sin(t*.82+p)+lift*wing*wing;
  }
  if(rig==11){
   float reach=clamp((q.y-actors.y-1.50),0.,.44)*actors.w;
   float phase=actors.x*4.652+.43*q.z;
   float tilt=.41*sin(phase)*(.69+.31*cos(1.9*actors.x+q.z));
   q.z+=sin(tilt)*reach;
   q.x+=actors.z*sin(tilt)*reach*.38;
   q.y-=(1.-cos(tilt))*reach;
  }
  return q;
 }
 `;
 const surface=`
 uniform sampler2D plates;
 uniform sampler2D reflected;
 uniform highp int mirrorView;
 uniform vec4 lens;
 uniform sampler2D heavens;
 uniform vec2 solarGlint;
 uniform vec4 machinery;
 uniform vec4 beacon;
 uniform vec2 zoom;
 flat in int rig;
 vec3 sampleSheet(vec2 p,vec2 index){
  vec2 q=(abs(fract(.5*p)*2.-1.)*.98+.01+index)*.5;
  return textureGrad(plates,q,dFdx(p)*.493,dFdy(p)*.493).rgb;
 }
 vec2 planar(vec3 wp,vec3 n){
  if(n.y>.78)return wp.xz;
  return abs(n.x)>abs(n.z)?vec2(wp.z,-wp.y):vec2(wp.x,-wp.y);
 }
 vec3 lake(vec3 p,vec3 cam,float dawn,float dist){
  float t=travel.w;
  float a=noise(p.xz*vec2(.0019,.0081)+vec2(.0008,.0023)*t);
  float b=noise(p.xz*vec2(.003,.025)+vec2(-.0056,.004)*t+.011*a);
  float c=noise(p.xz*vec2(.013,.036)-vec2(.004,.013)*t);
  float ripple=(a-.5)*.123+(b-.5)*.079+(c-.5)*.045;
  vec2 projected=(cam.xy*zoom/max(cam.z,.02))/lens.z;
  projected.y-=lens.y*lens.w;
  float horizontal=clamp(.478*zoom.y/zoom.x,.256,.945);
  float u=.5+projected.x*.5*horizontal+sin(travel.x)*.305;
  u=1.-abs(1.-abs(u));
  float v=.117+max(0.,-projected.y*.82+.037)+ripple;
  vec3 reflection=textureLod(heavens,clamp(vec2(u+ripple*.21,1.-v),vec2(.004),vec2(.996)),1.25).rgb;
  vec3 body=mix(vec3(.05,.165,.201),vec3(.125,.23,.278),dawn);
  float aoi=clamp(-cam.y/dist-ripple,0.,1.);
  float fresnel=.32+.5*pow(1.-aoi,3.);
  float sunPath=exp(-abs(u-solarGlint.x+ripple*.69)*29.);
  float crest=.75*a+.33*b+.13*c;
  vec3 water=mix(body,reflection*(.69+.27*a+.24*b),fresnel);
  float occlusion=0.;
  if(mirrorView==2){
   vec2 coord=.5+.5*cam.xy*zoom/max(cam.z,.02);
   vec2 delta=vec2(.25*ripple+.007*(c-.5),ripple+.021*(c-.5))*(.71+.29*smoothstep(18.,91.,dist));
   vec4 silhouette=texture(reflected,clamp(coord+delta,vec2(0.),vec2(1.)));
   occlusion=clamp(silhouette.a,0.,1.)*(1.-smoothstep(105.,230.,dist));
   vec3 rocks=silhouette.rgb/max(.01,silhouette.a)*vec3(.81,.93,1.1);
   rocks*=.77+.39*b;
   water=mix(water,rocks,occlusion*(.63+.27*fresnel));
  }
  water+=vec3(1.,.55,.2)*solarGlint.y*sunPath*(1.-occlusion*.9)*(.15+smoothstep(.52,.81,crest))*.78;
  water+=vec3(.69,.92,.99)*smoothstep(.81,1.18,crest)*(.62-.27*dawn);
  water+=.08*(b-.45)+.09*(c-.5);
  return mix(water,fog,smoothstep(53.,320.,dist)*.95);
 }
 `;
 const atmosphere=camera=>`#version 300 es
 precision highp float;
 layout(location=0) in vec3 origin;
 layout(location=1) in vec4 arg;
 uniform vec4 ember;
 uniform vec4 beacon;
 uniform vec4 keeper;
 uniform float pixels;
 ${camera}
 ${bridgeMotion}
 flat out int kind;
 out vec4 params;
 out float clock;
 void main(){
  kind=int(arg.x+.01);float t=travel.w;float seed=arg.w;float m=arg.y;
  float power=arg.z,age=0.,spin=seed*9.767;
  vec3 p=origin;
  bool visible=true;
  if(kind==0){
   age=fract(t*.095+seed);
   p.y+=m*age;p.x+=.24*m*age;
  }
  if(kind==1){
   float wind=sin(t*.31+spin);
   p.x+=wind*2.6;power*=.36+.28*sin(t*.57+seed*26.);
  }
  if(kind==3){p.y+=.186*sin(t*2.32+spin);power*=.68+.29*sin(3.*t+spin);}
  if(kind>=4&&kind<=7){
   bool first=kind==4||kind==6;
   float side=first?ember.x:-ember.x;
   float intensity=first?ember.y:ember.z;
   if(side*power<0.||intensity<.01)visible=false;
   age=fract(seed+t*(.62+.87*fract(spin)));
   p.y+=age*m*(kind<6?.74:2.43);
   p.x+=.23*sin(age*4.+spin)+.62*age;
   power=intensity*(.9+sin(spin+t*6.)*.22);
   if(kind>5)m=.048+.062*seed;
  }
  if(kind==10||kind==11){
   bool first=kind==10;
   float side=first?ember.x:-ember.x;
   if(side*power<0.)visible=false;
   float heat=first?ember.y:ember.z;
   age=fract(seed+t*(.11+.14*fract(spin)));
   p.y+=.79+age*13.;p.x+=age*(2.37+age*age*1.86)+sin(spin+age*7.)*.97;
   power=(.51+.49*heat)*(.52+.81*seed);
   m*=.54+1.22*age;
  }
  if(kind==8){power*=beacon.w*(.64+.29*sin(t*4.));}
  if(kind==16||kind==17){
   p=crossingCar(origin,ember.w,0.);
   power*=smoothstep(121.,169.,p.z)*(1.-smoothstep(469.,499.,p.z))*(1.-smoothstep(46.,126.,distance(eye,p)));
   power*=.91+.073*sin(t*1.75*keeper.z+arg.w*.36);
  }else if(kind>=12){
   int j=kind-12;bool activeLamp=abs(keeper.x-float(j))<.5;
   bool answer=keeper.y>.5&&activeLamp;
   float phase=t*keeper.z;
   if(kind<15){
    spin=beacon[j]>0.?1.:-1.;
    age=answer?3.:1.;
    power*=activeLamp?(answer?1.18:.62+.44*beacon.w):.148;
   }else{spin=2.;age=.29+.71*cos(.91*phase);}
   seed=phase;
  }
  if(kind==9){power*=.78+.33*sin(2.*t);}
  vec3 q=camera(p);gl_Position=visible?project(q):vec4(-3.,-3.,0.,1.);
  gl_PointSize=clamp(m*pixels/max(.1,q.z+.61),2.,min(478.,pixels*.64));
  params=vec4(power*(1.-smoothstep(102.,263.,q.z))*smoothstep(.64,3.,q.z),age,seed,spin);
  clock=t;
 }
 `;
 const veil=`#version 300 es
 precision highp float;
 flat in int kind;
 in vec4 params;
 in float clock;
 out vec4 outColor;
 float h(vec2 p){vec3 a=fract(p.xyx*.116);a+=dot(a,a.yzx+23.21);return fract((a.x+a.z)*a.y);}
 float soft(vec2 p){vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(a),h(a+vec2(1.,0.)),f.x),mix(h(a+vec2(0.,1.)),h(a+1.),f.x),f.y);}
 void main(){
  vec2 p=gl_PointCoord*2.-1.;
  float a=params.y,t=clock,s=params.w;
  float radius=length(p),opacity=params.x;
  if(radius>1.||opacity<=0.)discard;
  vec3 col=vec3(1.);
  if(kind==16){
   col=vec3(.63,1.19,1.21);
   opacity*=min(1.,1.4*exp(-radius*16.)+.46*exp(-radius*5.7)+.23*exp(-abs(p.y)*68.-4.*p.x*p.x));
  }else if(kind==17){
   col=vec3(.258,.773,.813);
   opacity*=(.55+.41*soft(p*5.+s))*exp(-radius*radius*5.2);
  }else if(kind>=12){
   // Fresnel lanterns sweep the mist above the channel. A return pulse splits
   // the fan into a pair of narrow beams for a correctly answered call.
   bool replied=a>2.,tower=kind==15;
   float time=params.z;
   float direction=tower?a:sin(time*1.57+.14);
   float slope=.078+.046*sin(time*1.37);
   vec2 b=vec2(p.x,p.y-p.x*slope);
   float width=.011+abs(p.x)*.063;
   float ray=exp(-b.y*b.y/(width*width))*smoothstep(.02,.19,b.x*direction);
   float thin=exp(-abs(b.y)*176.)*exp(-b.x*b.x*4.8);
   float fan=exp(-radius*10.)+.85*exp(-radius*48.);
   float center=.11*ray*(1.-radius)*(.7+.48*soft(p*16.+time*.11));
   if(replied)center+=.195*exp(-abs(p.y+.12*p.x)*106.)*(1.-radius);
   col=replied?vec3(.44,1.,.731):s>1.5?vec3(1.,.834,.442):s>0.?vec3(.388,.933,1.11):vec3(1.09,.443,.108);
   opacity*=(center*2.82+fan+.69*thin)*(1.-smoothstep(.66,1.,radius));
  }else if(kind>9){
   float w=.56*soft(4.*p+vec2(s,t*.56))+.28*soft(p*8.54-s)+.16*soft(p*15.67-s*.11+vec2(.054,t*.462));
   col=mix(vec3(.27,.36,.41),vec3(.074,.09,.121),w);
   col+=.68*vec3(.72,.235,.031)*pow(1.-a,3.);
   opacity*=max(0.,.84-radius+.24*w)*(.19+.82*w)*sin(3.14159*a);
  }else if(kind<=1){
   if(kind==1)p.y*=5.26;
   float n=.67*soft(p*3.3+vec2(s-t*.38,t*.24))+.33*soft(p*7.8-s+vec2(-.32,t*.68));
   col=kind==0?vec3(.42,.5,.538):vec3(.49,.657,.713);
   opacity*=max(0.,1.-length(p))*(.22+n*.93)*(kind==1?.34:.53);
  }else if(kind==3){
   p.y+=.1*sin(p.x*9.+s+t*2.);
   float feature=soft(p*vec2(9.,18.)+vec2(-t*.47,t*.68)+s);
   float band=exp(-p.y*p.y*48.);
   col=vec3(.73,.875,.904);opacity*=band*max(0.,feature-.17)*(1.-smoothstep(.36,1.,radius));
  }else if(kind==4||kind==5){
   float swirl=soft(p*vec2(4.,2.)+vec2(s,t*3.36))*.65+soft(p*8.+s+t)*.35;
   float shape=length((p+vec2(.137*sin(p.y*5.+s+t*4.),0.))*vec2(1.68-.54*p.y,1.));
   shape+=smoothstep(.47,.9,swirl)*.127;
   float k=clamp(.85-shape+.49*swirl,0.,1.);
   col=mix(vec3(.8,.12,.02),vec3(1.,.89,.31),k*k);
   opacity*=k*sin(a*3.14159);
  }else if(kind==6||kind==7){
   col=vec3(1.4,.64,.17);opacity*=max(0.,1.-radius)*sin(3.14159*a);
  }else{
   col=vec3(1.27,.78,.344);
   opacity*=exp(-dot(p,p)*7.)+.39*exp(-abs(p.y)*55.)*exp(-p.x*p.x*5.);
  }
  outColor=vec4(col,clamp(opacity,0.,1.));
 }
 `;

 const glass=`#version 300 es
 precision highp float;
 in vec2 uv;
 uniform vec4 travel;
 uniform vec2 resolution;
 uniform sampler2D panorama;
 uniform vec4 weather; // rain film · snow · motion · daybreak
 uniform vec4 pulse;   // spray progress · side · monitor · wiper
 out vec4 outColor;
 vec3 seed(vec2 p){
  vec3 x=fract(vec3(p.xyx)*vec3(.121,.154,.237));x+=dot(x,x.yzx+22.23);
  return fract((x.xxy+x.yzz)*x.zyx);
 }
 vec4 drop(vec2 p,float t,float size){
  vec3 s=seed(floor(p));
  float age=fract(t*(.092+s.y*.24)+s.x);
  vec2 d=fract(p)-(.21+s.xy*.58);
  float run=age*age*age*age;
  d.y+=run*(.083+.112*s.y);
  d.x+=run*.029;
  float r=(.047+.093*s.z)*size;
  vec2 q=d/vec2(r,r*(1.+age*.37));
  q.x+=.1*sin(3.*q.y+s.z*5.);
  float shape=length(q);
  float mask=(1.-smoothstep(.72,1.,shape))*smoothstep(.01,.175,age)*(1.-smoothstep(.71,1.,age));
  float glint=exp(-18.*dot(q+vec2(.17,-.48),q+vec2(.17,-.48)))+.46*smoothstep(.46,1.,shape)*(.94-q.y);
  return vec4(q*mask,mask*glint,mask);
 }
 float segment(vec2 p,vec2 a,vec2 b){
  vec2 diff=b-a;float u=clamp(dot(p-a,diff)/dot(diff,diff),0.,1.);
  return length(p-a-diff*u);
 }
 void main(){
  vec2 ratio=vec2(resolution.x/resolution.y,1.);
  vec2 pixel=1./resolution;
  vec2 p=(uv-vec2(.505,-.136))*ratio;
  vec2 st=uv*ratio;
  float t=travel.w;
  vec4 drops=vec4(0.);
  float sweep=0.,wet=0.,blade=0.,edgeLight=0.,wipeTrace=0.;
  float height=resolution.y;
  if(weather.x>.005){
   float theta=atan(p.x,p.y),r=length(p);
   float cycle=4.84;
   float phase=fract(t/cycle+.022);
   float reach=1.461;
   float turn=-reach*cos(6.2831853*min(1.,phase/.61));
   float passed=acos(clamp(-theta/reach,-1.,1.))*.61/6.2831853;
   float back=.61-passed;
   float since=phase>=back?phase-back:phase>=passed?phase-passed:1.+phase-back;
   float arc=smoothstep(.156,.168,r)*(1.-smoothstep(1.077,1.09,r))*(1.-smoothstep(reach-.018,reach,abs(theta)));
   sweep=arc*(1.-smoothstep(.007,.38,since))*weather.z;
   wet=smoothstep(.026,.38,abs(uv.x-.51))*.53+.46;
   wet*=weather.x*(1.-sweep*.97);
   drops=drop(st*15.87,t,1.)+drop(st*28.7+42.,t,.91)*.9+drop(st*56.8+3.,t,.87)*.62+drop(st*98.4,t,.74)*.32;
   float b=sin(522.*r)*.53+.47*sin(180.*r+2.);
   wipeTrace=weather.z*arc*(1.-smoothstep(.01,.19,since))*(.015+.015*b);
   if(weather.z>.5&&pulse.w>.5){
    vec2 dir=vec2(sin(turn),cos(turn)),flank=vec2(dir.y,-dir.x);
    float offset=dot(p,flank);
    float rubber=segment(p,dir*.168,dir*1.079);
    float bar=segment(p,dir*.14+flank*.015,dir*.61+flank*.027);
    float brace=segment(p,dir*.615+flank*.027,dir*.929+flank*.009);
    float hub=length(p-dir*.6-flank*.01);
    float rig=min(min(rubber-.0092,bar-.0143),min(brace-.0065,hub-.025));
    blade=1.-smoothstep(-1.25/height,1.75/height,rig);
    edgeLight=(.095*exp(-abs(rig+.002)*550.)+.07*smoothstep(.008,.029,offset));
   }
  }
  vec2 dif=vec2(drops.x,drops.y)*vec2(.012,.016)/ratio;
  vec3 col=texture(panorama,uv+dif*wet).rgb;
  vec3 scatter=texture(panorama,uv+vec2(1.,1.)*pixel*2.8).rgb+texture(panorama,uv+vec2(-1.,-1.)*pixel*2.8).rgb;
  scatter+=texture(panorama,uv+vec2(4.,-3.)*pixel).rgb+texture(panorama,uv+vec2(-4.,3.)*pixel).rgb;
  scatter*=.25;
  vec3 bloom=max(vec3(0.),scatter-.557);
  col+=bloom*vec3(.23,.215,.156);
  col=mix(col,col*.31+scatter*.43,drops.w*wet);
  col+=max(scatter,vec3(.38,.56,.67))*min(drops.z*1.22,1.)*wet;
  col+=vec3(.65,.74,.77)*wipeTrace;
  vec2 frame=uv*(1.-uv);
  col*=.746+.254*pow(clamp(16.*frame.x*frame.y,0.,1.),.32);
  float low=exp(-uv.y*13.);
  col+=vec3(.035,.039,.036)*low;
  vec2 gauge=(uv-vec2(.146,-.158))*ratio;
  float arc=exp(-abs(length(gauge)-.265)*204.);
  col+=vec3(.072,.057,.034)*arc*(.83+.16*sin(atan(gauge.x,gauge.y)*180.))*(1.-weather.w);
  if(pulse.x>=0.&&pulse.x<1.){
   float elapsed=pulse.x,run=pulse.y;
   vec2 q=(uv-vec2(.5,0.))*ratio;
   float k=abs(q.x),a=1.04*k-.65*k*k+.046;
   float n=seed(floor(st*420.+t*39.)).y;
   float jet=exp(-abs(q.y-a)*77.)+n*.6*exp(-abs(q.y-a)*27.);
   col+=vec3(.51,.73,.84)*jet*step(0.,q.x*run)*(1.-smoothstep(.36,.73,k))*min(1.,elapsed*14.)*(1.-smoothstep(.65,1.,elapsed));
  }
  col=mix(col,vec3(.009,.015,.02)+vec3(.78,.89,.92)*edgeLight,blade);
  float gray=dot(col,vec3(.27,.64,.09));
  col=mix(vec3(gray),col,1.074);
  col=(col-.32)*1.049+.32;
  col+=.007*(seed(gl_FragCoord.xy).x-.5);
  outColor=vec4(col,1.);
 }
 `;
 return {glass,motion,surface,atmosphere,veil}
})();

/* The eastbound relief and the westbound evacuation both run through
   infrastructure the player knows. The weather, daylight and work differ. */
const ReturnRail=(()=>{
 'use strict';
 const trips={
   0:['First crossing','firstlight','mist','The pilot flags us in from a fishing boat. Sound once for the causeway. Leave room to stop before the lift bridge.'],
   5:['High water','lateblue','mist','The river has taken the footpath below the viaduct. Sound once for the road. If you see another train on the water, give it the courtesy of a dimmed lamp.'],
   6:['The east ladder','tamarack','fair','Give one long blast at the board. A switch keeper is bringing the relief engine into Hartwell on a hand signal.'],
   20:['Flood bypass','rainwall','rain','The log road is closed. The relief engine can reach the reservoir by the dam spur. Hold the limit inside the culvert. Sound once beyond it.'],
   22:['The ridge wire','stormbreak','mist','The aerial crew are coming down the hill on foot. Sound twice, then mind the speed through the cut.'],
   23:['Slate gallery','highpass','rain','The power goes out between the joints in the tunnel. Coast clear and give two blasts as you come out into the rain.'],
   24:['Incoming tide','goldwater','mist','A line of green lamps marks the channel now. Sound once for the bridge tender. Stop short of the raised span.'],
   25:['The evening road','lastdusk','dusk','Two whistles for the last crossing. Follow the point to the keeper’s landing. The bay will be dark by the time we arrive.']
 };
 function course(original,shift){
  const spec=trips[shift.number];
  if(!spec)return original;
  const [title,sky,weather,brief]=spec;
  return {...original,title,sky,weather,brief,relief:shift.number}
 }
 function passengers(n,x){
  const list=[13]; // June carries the claim
  if(n>=3)list.push(16); // Ira boards at the ridge
  if(n>=1)list.push(15); // Eli off the slip
  if(n===5||n===6){if(x.k(5,0)||x.k(5,2))list.push(18)}
  if(n>17)list.push(17);
  if(n>=22)list.push(18);
  return list
 }
 return {course,trips,passengers}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=ReturnRail;

/* Dead Air Express. WebGL 2 cab renderer. Forward along +Z.
   The distant sky is a panorama. Everything from the train to the fog line
   is a mesh with physical dimensions, perspective and distance lighting. */
const CabScene=(()=>{
 'use strict';
 const skyVert=`#version 300 es
 precision highp float;
 out vec2 uv;
 void main(){
  vec2 v=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
  gl_Position=vec4(v*2.-1.,1.,1.);uv=v;
 }`;
 const skyFrag=`#version 300 es
 precision highp float;
 uniform sampler2D sky;
 uniform vec2 zoom;
 uniform vec3 fog;
 uniform vec4 travel;
 uniform vec4 lens;
 in vec2 uv;
 out vec4 outColor;
 void main(){
  vec2 sight=(uv-.5)/lens.z+.5;
  sight.y-=lens.y*lens.w*.5;
  float horizontal=clamp(.478*zoom.y/zoom.x,.256,.945);
  vec2 st=vec2(.5+(sight.x-.5)*horizontal+sin(travel.x)*.305, (sight.y-.465)*1.54+.115-(travel.y-lens.y)*.65);
  st=1.-abs(1.-abs(st));
  vec3 color=texture(sky,vec2(clamp(st.x,.0001,.9999),clamp(1.-st.y,.001,.999))).rgb;
  color=mix(fog,color,smoothstep(.417,.573,sight.y));
  color*=1.-.11*dot(uv-.5,uv-.5);
  outColor=vec4(color,1.);
 }`;
 const camera=`
 uniform vec3 eye;
 uniform vec4 travel; // yaw, pitch, roll, simulation seconds
 uniform float exterior;
 uniform vec2 zoom;
 vec3 camera(vec3 wp){
  vec3 q=wp-eye;
  float co=cos(travel.x),si=sin(travel.x);
  vec2 pos=vec2(co*q.x-si*q.z,co*q.z+si*q.x);
  float h=q.y+pos.y*travel.y;
  if(exterior>.5){
   float c=inversesqrt(1.+travel.y*travel.y);
   return vec3(pos.x,h*c,(pos.y-q.y*travel.y)*c);
  }
  return vec3(pos.x-h*travel.z,h+pos.x*travel.z,pos.y);
 }
 vec4 project(vec3 q){return vec4(q.x*zoom.x,q.y*zoom.y,q.z*1.000713-.3001,q.z);}
 `;
 const shadeMath=`
 uniform vec3 sun;
 uniform vec3 centerOfLight;
 vec3 lightSpace(vec3 worldPosition){
  vec3 q=worldPosition-centerOfLight;
  vec3 a=normalize(cross(vec3(0.,1.,0.),sun));
  vec3 b=normalize(cross(sun,a));
  return vec3(dot(q,a)/76.,dot(q,b)/76.,-dot(q,sun)/187.);
 }`;
 const shadowVert=`#version 300 es
 precision highp float;
 layout(location=0) in vec3 world;
 layout(location=1) in vec4 surface;
 out vec2 uv;
 flat out int mat;
 ${shadeMath}
 ${LampLight.motion}
 void main(){
  int group=int(surface.a+.01)/64;
  gl_Position=group>=1&&group<13?vec4(-3.,-3.,0.,1.):vec4(lightSpace(carPose(world,group)),1.);
  mat=int(surface.a+.01)%64;
  float j=round(fract(surface.a)*20.);
  uv=vec2(mod(j,3.),floor(j/3.))*.5;
 }`;
 const shadowFrag=`#version 300 es
 precision highp float;
 uniform sampler2D fir;
 in vec2 uv;
 flat in int mat;
 void main(){if(mat>=38&&mat<=41){
   float s=float(mat-38);
   vec2 xy=(vec2(mod(s,2.),floor(s*.5))+.006+uv*.988)*.5;
   if(texture(fir,xy).a<.44)discard;
  }}
 `;
 const geoVert=`#version 300 es
 precision highp float;
 layout(location=0) in vec3 world;
 layout(location=1) in vec4 surface;
 out vec3 wp;
 out vec3 cam;
 out vec3 color;
 out vec2 tex;
 flat out int material;
 flat out int rig;
 uniform highp int mirrorView;
 ${CabOptics.motion}
 ${LampLight.motion}
 out vec3 railPos;
 ${camera}
 void main(){
  rig=int(surface.a+.01)/64;
  railPos=world;
  if(rig==12&&actors.w>.0){
   int mat=int(surface.a+.01)%64;
   float seat=round(fract(surface.a)*64.)-1.;
   if(seat>=0.&&(mat==30||mat==31||mat==7||mat==48||mat==49||mat==4)){
    float v=actors.x,t=seat*4.302+v;
    float k=floor(seat*.25);
    float side=mod(floor(seat*.5),2.)*2.-1.;
    vec3 origin=vec3(side*(.624+.504*mod(seat,2.)),2.449,(k-3.5)*1.394);
    vec3 a=world-origin;
    float upper=smoothstep(2.007,2.36,world.y);
    float nod=smoothstep(2.397,2.531,world.y);
    float breath=sin(t*1.681+.23*sin(t));
    float swivel=nod*(.041*sin(t*.591)+.067*sin(1.29*t)*smoothstep(.71,.942,sin(.611*t)));
    a.xz=mat2(cos(swivel),sin(swivel),-sin(swivel),cos(swivel))*a.xz;
    a.y+=upper*(.00372*breath)+nod*.0028*sin(t*.87);
    a.x+=upper*(.0031*sin(2.13*v)+.0027*cos(.98*t));
    a.z+=upper*.004*breath+nod*.0041*cos(1.47*t);
    railPos=origin+a;
   }
  }
  wp=ride(carPose(railPos,rig),rig,surface.a);cam=camera(wp);color=surface.rgb;material=int(surface.a+.01)%64;
  if(material>=38&&material<=41&&cam.z<81.){
   wp.x+=.018*sin(actors.x*.94+world.y*1.34+world.x*.17+world.z*.13)*min(1.1,max(0.,world.y*.11));
   cam=camera(wp);
  }
  float index=round(fract(surface.a)*20.);
  tex=vec2(mod(index,3.),floor(index/3.))*.5;
  if(mirrorView==1)cam=camera(vec3(wp.x,-6.5-wp.y,wp.z));
  gl_Position=project(cam);
 }`;
 const geoFrag=`#version 300 es
 precision highp float;
 uniform vec3 eye,fog;
 uniform vec4 travel;
 uniform vec3 climate;
 uniform vec2 bore;
 uniform sampler2D grain;
 uniform sampler2D fir;
 uniform sampler2D signs,decals,portrait,costumes;
 uniform float exterior;
 uniform vec3 pilot;
 uniform highp sampler2DShadow depthAtlas;
 uniform float shadowStep;
 ${shadeMath}
 uniform vec4 bulbs[6];
 in vec3 wp;
 in vec3 cam;
 in vec3 color;
 in vec2 tex;
 flat in int material;
 uniform vec4 actors;
 out vec4 outColor;
 float hash(vec2 p){
  vec3 x=fract(p.xyx*.1031);x+=dot(x,x.yzx+33.33);return fract((x.x+x.y)*x.z);
 }
 float noise(vec2 p){return texture(grain,p).r;}
 ${CabOptics.surface}
 ${LampLight.surface}
 void main(){
  if(mirrorView==1&&(material==6||wp.y< -3.251))discard;
  float z=cam.z;
  vec4 bough=vec4(0.);
  if(material>=38&&material<=41){
   float f=float(material-38);
   bough=texture(fir,(vec2(mod(f,2.),floor(f*.5))+.006+tex*.988)*.5);
   // Keep branches well outside a moving camera lens. Leave the stands
   // in the river reflection and every branch from the driver's seat.
   if(exterior>.5&&mirrorView!=1)bough.a*=smoothstep(1.25,4.25,z);
   if(bough.a<.43)discard;
  }
  // Protect the lens from nearby posts, leaving the bridge ribs and
  // overhead gantries in shot. The train and coach use their own rigs.
  if(exterior>.5&&mirrorView!=1&&rig==0&&cam.z<1.48&&material!=6)discard;
  float dist=length(cam);
  if(rig==2&&(wp.z>502.||wp.z<118.||dist>182.))discard;
  float dawn=climate.x,snow=climate.y;
  vec3 V=normalize((mirrorView==1?vec3(eye.x,-6.5-eye.y,eye.z):eye)-wp);
  vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
  if(dot(n,V)<0.)n=-n;
  float up=max(n.y,0.);
  float visible=1.;
  if(shadowStep>0.&&dist<98.){
   vec3 sc=lightSpace(wp+n*.033)*.5+.5;
   sc.z-=.00019;
   vec2 h=vec2(shadowStep,0.);
   float lit=.25*(texture(depthAtlas,sc+vec3(h.xy,0.))+texture(depthAtlas,sc-vec3(h.xy,0.))+texture(depthAtlas,sc+vec3(h.yx,0.))+texture(depthAtlas,sc-vec3(h.yx,0.)));
   float edge=max(abs(sc.x-.5),abs(sc.y-.5));
   visible=mix(lit,1.,max(smoothstep(.402,.48,edge),smoothstep(56.,94.,dist)));
  }
  vec2 uv=wp.xz+wp.y*vec2(.56,.842);
  float grainy=noise(uv*.045);
  float variety=noise(uv*.0043);
  float fleck=noise(uv*.155);
  float shade=(.46+.26*up+.22*max(0.,dot(n,vec3(-.58,.57,.58))));
  float inside=smoothstep(bore.x-8.,bore.x+7.,wp.z)*(1.-smoothstep(bore.y-7.,bore.y+8.,wp.z))*(1.-smoothstep(7.21,11.36,wp.y));
  vec3 base=color;
  float glossy=0.;
  if(material==3){
   float grit=noise(uv*vec2(.093,.062));
   vec3 ballast=sampleSheet((wp.xz+wp.y*.18)*.67,vec2(0.));
   base*=.36+ballast*1.7+.25*grit+.21*(variety-.5);
   base*=.67+.49*grainy;
   glossy=.045+.125*smoothstep(.55,.71,variety);
  }else if(material==1){
   base*=.72+.42*noise(uv*vec2(.32,.003));
   glossy=.79+up*.21;
  }else if(material>=38&&material<=41){
   float value=bough.g*.72+bough.r*.18+bough.b*.1;
   if(material<40){
    base=base*(.39+2.35*value)*vec3(.86,.96,1.);
    base+=snow*vec3(.53,.61,.67)*(.46+up*.46)*smoothstep(.27,.64,value);
   }else{
    base*=bough.rgb*(.92+.46*variety);
    base+=snow*vec3(.37,.45,.49)*smoothstep(.31,.56,value);
   }
  }else if(material==4){
   vec2 woodUV=planar(wp,n)*vec2(.43,.93);
   vec3 timber=sampleSheet(woodUV,vec2(1.,0.));
   base*=.42+1.87*timber.g+.14*grainy;
   glossy=.133+.13*timber.r;
  }else if(material==6){
   outColor=vec4(lake(wp,cam,dawn,dist),1.);return;
  }else if(material==7){
   base*=.59+.39*variety+.43*grainy;
   float patina=noise(planar(wp,n)*vec2(.127,.023));
   base*=.78+.41*patina;
   base=mix(base,vec3(.27,.136,.054),.33*smoothstep(.7,.85,patina));
   glossy=.27;
  }else if(material==53||material==54||material==55){
   vec3 blemish=sampleSheet(planar(wp,n)*vec2(.362,.492),vec2(0.,1.));
   base*=.85+blemish*.291+.09*grainy;
   glossy=material==53?.42:.73;
  }else if(material==27){
   vec3 rock=sampleSheet(planar(wp,n)*.182,vec2(0.,1.));
   base=base*(.25+1.98*rock)+.034*variety;
   base*=.78+.29*grainy;
   glossy=.08+.27*smoothstep(1.,4.,-wp.y);
  }else if(material==28){
   base=sampleSheet(planar(wp,n)*.521,vec2(1.))*(.73+.29*variety+.18*grainy);
   glossy=.104;
  }else if(material==29){
   vec3 stone=sampleSheet(planar(wp,n)*.349,vec2(0.,1.));
   base*=.43+stone*1.09+.33*grainy+.21*variety;
   glossy=.18+.56*smoothstep(.36,.64,noise(uv*vec2(.002,.005)));
  }else if(material==33){
   vec2 board=planar(wp,n);
   float joint=abs(fract(board.y*4.14)-.5);
   base*=.7+.9*sampleSheet(board*vec2(.32,.88),vec2(1.,0.)).g;
   base*=.71+.29*smoothstep(.0,.041,joint)+.18*smoothstep(.44,.48,joint);
   glossy=.095;
  }else if(material==30||material==31){
   // Wool retains some warm light under the canopy. Preserve the small
   // faces and fingers in shadow without introducing plastic highlights.
   shade=mix(shade,.873,material==31?.69:.38);
   base*=material==31?vec3(1.11,1.07,1.025):vec3(.917+.18*fleck+.125*grainy);
  }else if(material==9){
   base*=.74+.48*variety+.18*(grainy-.5);
   glossy=.04;
  }else{
   base*=.65+.32*grainy+.3*variety;
   if(material==0||material==32)base*=.79+.32*noise(wp.zx*.019+vec2(variety,grainy)*.01);
  }
  vec3 ambient=mix(vec3(.51,.737,.86),vec3(1.22,1.005,.826),dawn);
  ambient*=mix(1.,.086,inside)*mix(vec3(.55,.67,.79),vec3(1.),visible);
  ambient+=max(dot(n,sun),0.)*visible*(1.-inside)*mix(vec3(.04,.07,.09),vec3(.33,.15,.029),dawn);
  float spread=2.61+z*.285;
  vec2 axis=vec2(cam.x*cos(lens.x)+cam.z*sin(lens.x),cam.y-lens.y*cam.z);
  float aim=length(vec2(axis.x*.91,(axis.y+2.18)*1.23));
  float beam=pow(max(0.,1.-smoothstep(.32,1.03,aim/spread)),.83)*(1.-smoothstep(28.,116.,dist));
  beam*=(.57+.15*max(0.,dot(n,V)))*(.94-.72*dawn);
  beam*=machinery.y;
  if(exterior>.5){
   vec3 reach=wp-pilot;
   float cone=length(reach.xy+vec2(0.,reach.z*.17))/(1.71+.29*max(0.,reach.z));
   beam=machinery.y*(1.-smoothstep(.28,1.08,cone))*smoothstep(-.2,1.2,reach.z)*(1.-smoothstep(13.,94.,reach.z));
  }
  float edgeBeam=clamp(1.-abs(aim/spread-.62)*2.8,0.,1.);
  beam*=1.08+.21*edgeBeam;
  vec3 lam=vec3(0.),highLights=vec3(0.);
  for(int k=0;k<6;k++){
   vec3 off=bulbs[k].xyz-wp;
   float l2=dot(off,off);
   float power=bulbs[k].w;
   float illum=.54*abs(power)*max(0.,1.-l2*.004)/(1.+.118*l2);
   vec3 lc=power>0.?vec3(1.,.524,.198):vec3(.3,.78,1.);
   lam+=illum*lc;
   if(glossy>.08&&l2<360.){
    vec3 L=normalize(off);vec3 H=normalize(V+L);
    float nd=max(0.,dot(n,H));
    highLights+=pow(nd,material==1?97.:22.)*lc*abs(power)*.71/(1.+l2*.055);
   }
  }
  vec3 tint=mix(vec3(.84,.72,.51),vec3(.76,.554,.34),dawn);
  vec3 col=base*(ambient*shade+(beam*tint*(.93+.25*up)+lam)*(.55+min(1.,3.*abs(dot(n,V)))));
  float sheen=pow(1.-abs(dot(n,V)),2.);
  vec3 reflected=mix(fog,vec3(.79,.64,.46),.45*beam+.44*dawn);
  if(material==1)reflected+=vec3(.16,.23,.25)*up;
  col+=glossy*up*(.112+.72*sheen)*(reflected+lam*.46)*(1.-.83*inside)*(.64+.36*visible);
  col+=highLights*glossy*(.68+.43*grainy);
  if(material==1){
   float gleam=pow(max(0.,.59+.41*cos(wp.z*.42+wp.x*.31)),5.);
   col+=up*(.13+.52*gleam)*vec3(.76,.87,.97)*(1.-inside*.73)*(.31+beam);
   col+=up*vec3(.61,.33,.14)*dawn*(.22+.68*visible)*sheen;
  }
  if(material==3||material==4||material==29){
   float shine=exp(-abs(cam.x)*.77)*smoothstep(1.,11.,dist);
   col+=glossy*up*shine*beam*vec3(.74,.535,.39)*(.15+.95*grainy);
  }
  col=col/(vec3(1.)+max(col-.48,vec3(0.))*.73);
  if(material==30||material==31){
   // Clamp direct light on matte fabrics and the warmer skin tones,
   // leaving enough modelling for the brow even in the engine beam.
   bool skin=material==31;
   vec3 key=ambient*shade+(.5+.6*abs(dot(n,V)))*(.48*beam*tint+.433*lam);
   vec3 fill=skin?vec3(.25,.221,.178):vec3(.156,.15,.168);
   key=min(key+fill,skin?vec3(.989,.961,.944):vec3(1.24,1.17,1.11));
   col=base*key+vec3(.77,.84,.94)*(.032+.068*dawn)*sheen;
   col/=vec3(1.)+max(col-.645,vec3(0.))*.45;
  }
  if(material==5)col=color*(1.1+.03*sin(travel.w*22.+wp.z*3.));
  if(material==10)col=color*(.62+.39*sin(travel.w*5.));
  if(material==11)col=color*(.52+.49*beam);
  if(material==13)col=base*(.59+beam*.7);
  if(material>=14&&material<=26){
   vec2 loc=material==14?vec2(.001+.994*tex.x,.001+.1225*tex.y):vec2((float(material-15)+.008+tex.x*.984)*.25,.1275+tex.y*.3515);
   if(material>=19){
    float k=float(material-19);
    loc=vec2(mod(k,4.),floor(k*.25)+2.)*.25+.002+.246*tex;
   }
   vec3 plate=texture(signs,loc).rgb;
   col=plate*(.69+.39*beam+.16*dawn)+.044*lam;
  }
  if(material==34||material==35){
   bool lit=material==34?machinery.z<-.5:machinery.z>.5;
   col=lit?vec3(.43,1.,.68):abs(machinery.z)<.5?vec3(.96,.72,.25):vec3(1.,.2,.056);
  }
  if(material==36)col=beacon.x>.5?vec3(.41,.98,.77):vec3(.95,.17,.05);
  if(material>=44&&material<=49){
   int k=(material-44)%3;
   bool keeper=beacon[k]>.5;
   if(material<47){
    vec2 at=vec2(keeper?.5:.25,.5)+.003+tex*vec2(.244,.243);
    col=texture(signs,at).rgb*1.08;
   }else{
    col=(keeper?vec3(.39,.96,1.):vec3(1.,.49,.15))*(1.18+.67*beacon.w);
   }
  }
  if(material==37)col=vec3(1.,.71,.37)*(.33+.76*beacon.y);
  if(material==53||material==54||material==55){
   float envF=pow(1.-abs(dot(n,V)),3.);
   vec3 glint=vec3(.28,.41,.548)*(.3+.7*visible);
   float rv=pow(max(0.,dot(reflect(-V,n),normalize(vec3(sun.x,.7,sun.z)))),22.);
   float panel=material==54?.82:.94;
   float contrast=1.-.73*smoothstep(.82,1.38,max(max(col.x,col.y),col.z));
   col*=panel*(.52+.31*contrast);
   float grime=clamp(.63+.29*grainy+.17*fleck,.0,1.);
   col+=grime*base*(.21+.053*up+.101*visible)+vec3(.97,.73,.48)*rv*(.234+.07*dawn);
   col+=glint*(.096+.36*envF)*(material==54?1.29:.61);
   col*=mix(.87,1.03,grime);
   col=col/(vec3(1.)+max(col-.47,vec3(0.))*.66);
   if(material==55){
    vec3 spec=reflect(-V,n);
    vec3 tint=mix(vec3(.029,.088,.1),dawn>.4?vec3(.92,.46,.227):vec3(.167,.359,.46),smoothstep(-.11,.28,spec.y));
    vec3 mirrorSky=texture(heavens,vec2(.5+.41*spec.x,clamp(.854-.83*spec.y,.05,.97))).rgb;
    col=tint*(.28+.17*envF)+mirrorSky*.31*(1.-inside)+vec3(1.,.68,.32)*smoothstep(.43,.48,spec.x)*.176+.041*fleck+.048*lam;
   }
  }
  if(material>=56){
   vec2 st=vec2(.002+tex.x*.996,(float(material-56)+tex.y*.99+.005)*.125);
   col=texture(decals,st).rgb*(.61+.27*dawn)+.029*lam;
  }
  if(material==50){
   vec2 f=vec2(wp.z,wp.y);
   float fall=travel.w*actors.w;
   float swash=noise(f*vec2(.036,.011)+vec2(0.,.12*fall));
   float ribbon=noise(f*vec2(.103,.008)+vec2(.002*swash,.087*fall));
   float strands=noise(f*vec2(.246,.031)+vec2(.013*ribbon,.348*fall));
   float froth=clamp(1.-smoothstep(-2.91,1.68,wp.y)+smoothstep(.58,.76,ribbon+swash*.24),0.,1.);
   vec3 bright=mix(vec3(.078,.261,.329),vec3(.52,.77,.846),swash*.37+strands*.55+ribbon*.41);
   col=mix(bright,vec3(.765,.89,.921),froth*.67)*(.52+strands*.426)+.2*lam;
  }
  if(material==51)col=vec3(1.62,.091,.04);
  if(material==52){
   bool steady=beacon.z>3.5&&beacon.z<6.5;
   col=steady?vec3(.37,1.28,.774):vec3(1.23,.365,.093);
  }
  if(rig==2){
   // Silver, enamel and the light in the windows should keep separate
   // values under our own headlamp. The edges carry more of the echo.
   float tintValue=dot(color,vec3(.41,.415,.175));
   float luma=dot(col,vec3(.22,.65,.13));
   float silver=min(1.,(.68*tintValue+.36*min(luma,1.25))*(.67+.27*up+.19*sheen));
   float waterLine=sin(railPos.y*14.3-travel.w*actors.w*1.7+railPos.z*.7);
   vec3 ice=vec3(.19,.83,.89);
   float rim=pow(sheen,1.48);
   col=vec3(.018,.049,.086)+vec3(.446,.963,1.076)*silver+ice*(rim*.216+.016*waterLine);
   col+=vec3(.039,.085,.092)*min(vec3(1.),lam);
   if(material==54)col+=vec3(.14,.22,.214)*(.6+up*.4);
   if(material>=56)col=mix(vec3(.04,.129,.156),vec3(.65,1.,.96),smoothstep(.24,.82,luma));
   if(material==7&&tintValue<.3)col*=.435;
   if(material==5){
    float lightness=clamp(.47*color.r+.53*color.g,0.,1.);
    float cabin=.91+.046*waterLine+.04*sin(railPos.z*4.9);
    col=vec3(.57,1.12,1.04)*cabin*lightness;
    if(railPos.z<1.23)col=vec3(.89,1.15,1.23);
   }
   if(material==51)col=vec3(1.45,.069,.033);
  }
  if(rig==12&&material!=5&&material!=14&&!(material>=19&&material<=26)&&material<56){
   // Warm overhead pool, blue bounce from the windows. The cabin remains
   // lit in the tunnel and the skin tones keep their contrast at sunrise.
   float dome=clamp(.47+.4*n.y-.14*n.x+.17*n.z,.18,.96);
   float sky=abs(n.x)*(.29+.36*dawn)*(1.-inside);
   float ceiling=1.-smoothstep(-.98,-.42,n.y);
   vec3 room=(vec3(.32,.291,.245)+vec3(.32,.239,.164)*dome+vec3(.115,.32,.45)*sky);
   room+=min(lam,vec3(1.2,.73,.55))*(.15+.42*dome);
   room+=vec3(.235,.155,.087)*ceiling;
   if(material==30||material==31){
    room+=vec3(.105,.116,.123);
    if(material==31)room=mix(room,vec3(.941,.844,.777),.58);
   }
   col=base*room+highLights*glossy*.238+vec3(.051,.077,.088)*sheen;
   col/=vec3(1.)+max(col-.61,vec3(0.))*.684;
  }
  if(rig==12&&material==48){
   vec3 wool=texture(costumes,color.xy).rgb;
   float dome=clamp(.56+.33*n.y-.24*n.x+.108*n.z,.17,.96);
   float windowLight=abs(n.x)*(.45+.5*dawn)*(1.-inside);
   vec3 pool=vec3(.683,.651,.614)+vec3(.449,.374,.331)*dome;
   pool+=vec3(.119,.308,.411)*windowLight+.102*min(lam,vec3(1.));
   col=(wool*pool*color.z+vec3(.051,.071,.095)*sheen)*1.058;
  }
  if(rig==12&&material==49){
   vec3 faceTone=texture(portrait,color.xy).rgb;
   float tilted=clamp(.5+.29*n.y-.11*n.z,.16,.892);
   float blue=abs(n.x)*(.27+.48*dawn)*(1.-inside);
   vec3 pool=vec3(.812,.786,.748)+vec3(.368,.267,.206)*tilted;
   pool+=vec3(.133,.286,.353)*blue+.078*min(lam,vec3(1.));
   col=faceTone*pool*color.z+vec3(.053,.086,.1)*sheen;
  }
  if(rig==12&&material!=5)col=onboardLight(col,n,dawn,inside,material==49||material==31?1.:0.);
  if(material==42)col=mix(col,base*.92,.61);
  if(material==12)col+=color*(.14+.36*beam);
  float aerial=1.-exp(-max(0.,dist-8.)*climate.z*(.78+.16*variety+.15*grainy));
  aerial=mix(aerial,1.,smoothstep(169.,297.,dist));
  if(material==5||material==10||material>=44&&material<=49)aerial*=.43+.57*smoothstep(100.,213.,dist);
  vec3 air=mix(fog,vec3(.027,.051,.063),inside);
  aerial*=mix(1.,.77,smoothstep(3.,23.,wp.y));
  aerial+=(1.-aerial)*.095*(1.-smoothstep(-.2,2.,wp.y))*smoothstep(8.,69.,dist);
  vec3 haze=air+beam*vec3(.103,.062,.037);
  col=mix(col,haze,clamp(aerial,0.,1.));
  if(rig==2&&material!=51)col+=vec3(.014,.037,.043)*(1.-smoothstep(17.,91.,dist));
  col+=.012*(hash(gl_FragCoord.xy)-.5);
  outColor=vec4(col,1.);
 }`;
 const flareVert=`#version 300 es
 precision highp float;
 layout(location=0) in vec3 center;
 layout(location=1) in vec4 tint;
 uniform float pixels;
 out vec4 light;
 ${camera}
 void main(){
  vec3 p=camera(center);float z=max(.1,p.z);
  gl_Position=project(p);
  gl_PointSize=clamp(tint.w*pixels/(z+2.75),3.,min(pixels*.24,320.));
  light=vec4(tint.rgb, (1.-smoothstep(56.,230.,z))*.74);
 }`;
 const flareFrag=`#version 300 es
 precision highp float;
 in vec4 light;out vec4 outColor;
 void main(){
  vec2 p=gl_PointCoord-.5;float d=dot(p,p);
  float g=.19*exp(-18.*d)+.46*exp(-138.*d)+.65*exp(-999.*d);
  g+=.12*exp(-p.y*p.y*2090.-p.x*p.x*18.);
  outColor=vec4(light.rgb*light.w*g,1.);
 }`;
 const veilVert=`#version 300 es
 precision highp float;
 uniform float pixels,snow,odometer;
 out float v;
 ${camera}
 float rand(float seed){return fract(sin(seed*152.61+8.13)*3254.472);}
 void main(){
  float uid=float(gl_VertexID/2),edge=float(gl_VertexID&1),t=travel.w;
  float a=rand(uid+.11),b=rand(uid+.33),c=rand(uid+.88);
  float z=mod(c*47.+4085.-odometer,47.);
  float h=mod(b*28.-t*mix(14.,1.83,snow),28.)-14.;
  float x=mod(a*35.-t*mix(2.,.75,snow)+35.,35.)-17.5;
  x+=snow*sin(2.*t+c*8.)*.29;
  float len=mix(.27,.024,snow)*(.61+a*.82);
  vec3 q=vec3(x-edge*len*.18,h-edge*len,z-edge*len*.62);
  gl_Position=project(q);
  v=(.08+.18*a+snow*.22)*(1.-smoothstep(10.,45.,z))*smoothstep(1.,4.,z);
  v*=.25+edge*.75;
 }`;
 const veilFrag=`#version 300 es
 precision highp float;in float v;out vec4 outColor;
 void main(){outColor=vec4(vec3(.71,.87,.94)*v,1.);}`;
 const glassFrag=CabOptics.glass;
 function init(canvas,route,options,formation={people:31,cars:[]}){
    const high=options.graphics==='Ultra',low=options.graphics==='Low';
  const mobile=railwayTouchPhone;
  const scales=[2,1.45,1.15,1,.86,.7];
  const ceiling=low?4:high?0:1;
  let bufferView,bufferPainter,steady=false,buffered=false;
  function presentGlass(){
   if(!buffered||canvas.id!=='trackScene'||!canvas.parentElement||w>1900||h>1600)return;
   if(!bufferView){
    bufferView=document.createElement('canvas');
    bufferView.setAttribute('aria-hidden','true');
    bufferView.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    bufferPainter=bufferView.getContext('2d',{alpha:false,willReadFrequently:true});
    if(!bufferPainter){buffered=false;return}
    canvas.after(bufferView);cleanup.push(()=>bufferView.remove());
   }
   if(bufferView.width!==w||bufferView.height!==h){bufferView.width=w;bufferView.height=h}
   try{bufferPainter.drawImage(canvas,0,0)}catch{bufferView.remove();buffered=false}
  }
  let grade=ceiling,lastSample=0,countFrames=0,spent=0,swift=0,saving=false;
  function updateResolution(){
   const parent=canvas.closest('.cab');
   if(!parent||parent.dataset.mode!=='live'||document.hidden){lastSample=0;saving=false;return}
   const now=performance.now(),time=now-lastSample;lastSample=now;
   saving=grade===scales.length-1;
   if(time<2||time>1100)return;
   spent+=time;countFrames++;
   if(countFrames<9&&spent<960)return;
   const ms=spent/countFrames;spent=0;countFrames=0;
   const was=grade;
   if(!steady&&ms>55){
    steady=true;parent.classList.add('steady');
    // Get expensive gradients and inset shadows off the frequently repainted dashboard.
    if(ms>120)buffered=true;
   }
   if(ms>48){grade=Math.min(scales.length-1,grade+(ms>100?2:1));swift=0}
   else if(ms<26&&grade>ceiling){if(++swift>=14){grade--;swift=0}}
   else swift=0;
   if(was!==grade){saving=grade===scales.length-1;resize();lastSample=0}
  }

  const gl=canvas.getContext('webgl2',{alpha:false,stencil:false,preserveDrawingBuffer:false,antialias:!low&&(!mobile||high),powerPreference:'high-performance'});
  if(!gl)return null;
  const cleanup=[];
  function program(vertex,fragment){
   const p=gl.createProgram();cleanup.push(()=>gl.deleteProgram(p));
   for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error('Shader compilation '+gl.getShaderInfoLog(sh));
    gl.attachShader(p,sh);gl.deleteShader(sh);
   }
   gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('Scene program '+gl.getProgramInfoLog(p));
   const values={};
   for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
    const row=gl.getActiveUniform(p,i);values[row.name.replace(/\[0\]$/,'')]=gl.getUniformLocation(p,row.name);
   }
   return {p,...values}
  }
  const sky=program(skyVert,skyFrag),object=program(geoVert,geoFrag),flare=program(flareVert,flareFrag),fall=program(veilVert,veilFrag),shadows=program(shadowVert,shadowFrag);
  const beads=!low?program(skyVert,glassFrag):null;
  const mist=program(CabOptics.atmosphere(camera),CabOptics.veil);
  const ground=CabWorld.make(route,options.graphics,formation);
  // Palette per approach. Horizon, indirect light, key light and the
  // azimuth/intensity of the glint on open water share a lighting setup.
  const setup={
   valley:[[.093,.177,.231],0,[.486,.723,.49],[.19,0]],
   ironhaze:[[.095,.228,.279],.035,[-.68,.674,.29],[.147,0],'valley'],
   moon:[[.128,.222,.281],0,[.486,.723,.49],[.647,0]],
   coldfront:[[.127,.183,.274],.01,[-.27,.684,.68],[.281,0],'valley'],
   aurora:[[.149,.244,.334],0,[.486,.723,.49],[.645,0]],
   twinpeaks:[[.133,.213,.316],.045,[.485,.7,.519],[.453,0],'aurora'],
   kingtide:[[.194,.315,.447],.213,[.16,.203,.959],[.536,.084],'sunrise'],
   sunrise:[[.472,.489,.521],.95,[-.56,.35,.751],[.265,.95]],
   firstlight:[[.556,.617,.617],.865,[.418,.424,.803],[.694,.624],'sunrise'],
   lateblue:[[.537,.698,.79],1,[.562,.754,.339],[.69,.125]],
   tamarack:[[.481,.625,.692],.928,[-.61,.695,.38],[.24,.084],'lateblue'],
   rainwall:[[.442,.512,.554],.67,[-.49,.544,.675],[.277,.2],'stormbreak'],
   stormbreak:[[.667,.667,.616],.86,[-.24,.483,.839],[.393,.35]],
   highpass:[[.565,.58,.574],.715,[.62,.412,.667],[.726,.36],'stormbreak'],
   goldwater:[[.595,.48,.477],.681,[-.499,.205,.843],[.242,.695],'lastdusk'],
   lastdusk:[[.45,.432,.677],.454,[.379,.269,.884],[.652,.154]]
  };
  const [fog,dawn,sun,glint,fallback]=setup[route.sky]||setup.valley;
  const texture=(unit,wrap)=>{
   const handle=gl.createTexture();cleanup.push(()=>gl.deleteTexture(handle));
   gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,handle);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wrap);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
   return handle;
  };
  const skyTexture=texture(0,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array(fog.map(v=>255*v)));
  const img=new Image();
  img.onload=()=>{
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,skyTexture);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
   gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  };
  const panorama=id=>getComputedStyle(document.documentElement).getPropertyValue('--'+id).match(/media\/[a-zA-Z0-9_\-]+\.webp/);
  const address=panorama(route.sky)||fallback&&panorama(fallback);
  if(address)img.src=address[0];
  // Each of the two three-by-three texture sheets is registered to its
  // own sculpt. Keep the atlases independent of the menu's portraits.
  const headLayers=[];
  function fabric(unit,names){
   const atlas=texture(unit,gl.CLAMP_TO_EDGE);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1254,2508,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
   names.forEach((name,n)=>{
    const im=new Image();headLayers.push(im);
    im.onload=()=>{
     gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,atlas);
     gl.texSubImage2D(gl.TEXTURE_2D,0,0,n*1254,gl.RGBA,gl.UNSIGNED_BYTE,im);
     gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
     if(ext&&high)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(6,gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))
    };
    const url=getComputedStyle(document.documentElement).getPropertyValue('--'+name).match(/media\/[a-zA-Z0-9_\-]+\.webp/);
    if(url)im.src=url[0]
   })
  }
  fabric(9,['passengerUV','reliefUV']);fabric(10,['costumes','reliefwear']);
  const sheets=texture(5,gl.CLAMP_TO_EDGE),atlasArt=new Image();
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([98,94,85,255]));
  atlasArt.onload=()=>{
   gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,sheets);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlasArt);
   gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
   if(ext&&high)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(6,gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))
  };
  const plateAddr=getComputedStyle(document.documentElement).getPropertyValue('--surfaces').match(/media\/[a-zA-Z0-9_\-]+\.webp/);
  if(plateAddr)atlasArt.src=plateAddr[0];
  texture(1,gl.REPEAT);
  const rng=new Uint8Array(512*512);
  let seed=1783;
  for(let i=0;i<rng.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;rng[i]=seed>>>24}
  gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,512,512,0,gl.RED,gl.UNSIGNED_BYTE,rng);
  gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  // Species share one alpha atlas. Each pair of faces bends along a modeled stem.
  const branchSheet=texture(2,gl.CLAMP_TO_EDGE),leafArt=new Image();
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([51,96,68,255]));
  leafArt.onload=()=>{
   gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,branchSheet);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,leafArt);
   gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
   origin[2]=-444
  };
  const leafAddr=getComputedStyle(document.documentElement).getPropertyValue('--sprays').match(/media\/[a-zA-Z0-9_\-]+\.webp/);
  if(leafAddr)leafArt.src=leafAddr[0];
  const signSheet=document.createElement('canvas');signSheet.width=1024;signSheet.height=1024;
  const ui=signSheet.getContext('2d');ui.textAlign='center';ui.textBaseline='middle';
  ui.fillStyle='#193332';ui.fillRect(0,0,1024,128);ui.lineWidth=4;ui.strokeStyle='#d6c79d';ui.strokeRect(9,8,1006,112);
  ui.font='bold 78px Bahnschrift, sans-serif';ui.fillStyle='#fff4d7';ui.fillText((formation.shift||Rail.stops[route.i+1]).name.toUpperCase(),512,69,946);
  for(let j=0;j<4;j++){
   const x=j*256;
   ui.fillStyle=j===3?'#9a3324':j===0?'#ffedc3':'#f7ac3c';ui.fillRect(x,128,256,384);
   ui.fillStyle=ui.strokeStyle=j===3?'#fff5cd':'#131817';
   ui.lineWidth=8;ui.strokeRect(x+12,145,232,331);
   ui.font='bold '+(j===3?104:162)+'px Bahnschrift, sans-serif';
   ui.fillText(['W',route.speed,route.speed,'STOP'][j],x+128,307,203);
   if(j===2){ui.font='bold 54px Bahnschrift, sans-serif';ui.fillText('AHEAD',x+128,414,197)}
  }
  for(let j=0;j<8;j++){
   ui.save();ui.translate(j%4*256,512+256*Math.floor(j/4));
   ui.fillStyle=['#263334','#292f2e','#292f2e','#802b1d','#aa5229','#dfd7c2','#d89b3c','#235445'][j];ui.fillRect(0,0,256,256);
   const ink=j===5?'#281e1a':'#f6e2af';
   ui.strokeStyle=ink;ui.lineWidth=5;ui.strokeRect(11,11,234,234);
   function line(t,px,at){ui.font='bold '+px+'px Bahnschrift,sans-serif';ui.fillStyle=ink;ui.fillText(t,128,at,208)}
   if(j===0){
    line('N C R',70,61);line('0948  71',30,112);line('NORTH COAST RAIL',18,163);
    line('LD LMT   157400',18,192);line('LT WT   68300',17,218)
   }else if(j===1||j===2){
    ui.lineWidth=15;ui.beginPath();
    if(route.i===7){
     ui.fillStyle='#121e22';ui.fillRect(0,0,256,256);ui.strokeStyle=j===1?'#eda873':'#94effa';ui.lineWidth=5;ui.strokeRect(10,11,236,234);
     ui.fillStyle=ui.strokeStyle;ui.font='bold 97px Bahnschrift, sans-serif';ui.fillText(j===1?'1953':'1983',128,121,223);
     ui.fillRect(35,188,186,4);if(j===2)ui.fillRect(35,209,186,4)
    }else if(j===1){ui.moveTo(128,34);ui.lineTo(207,170);ui.lineTo(49,170);ui.closePath();ui.stroke()}else ui.strokeRect(63,41,130,125);
    if(route.i!==7)line(j===1?'LEFT':'RIGHT',35,212)
   }else if(j===3){line('LIFT',55,58);line('BRIDGE',44,118);line('STOP',60,198)}
   else if(j===5){
    line('NORTH COAST',26,35);line('DEPARTURES',22,61);
    for(let t=0;t<7;t++){
     line((t+1)+'    '+Rail.stops[t].name.toUpperCase()+'    '+Rail.stops[t].time,13,88+t*21);
     ui.fillStyle='#997252';ui.fillRect(28,98+t*21,200,1)
    }
   }else if(j===4||j===7)DepotArt.plate(ui,route.i,j,(formation.shift||Rail.stops[route.i+1]));
   else{line('N C R',64,81);line('FREIGHT',34,139);line('HANDLE WITH CARE',18,195)}
   ui.restore()
  }
  texture(4,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,signSheet);
  gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  const ext=gl.getExtension('EXT_texture_filter_anisotropic');
  if(ext&&high)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));

  texture(8,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,RollingStock.decals(formation.shift));
  gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  if(ext&&high)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,4);
  const rows=ground.rows;
  const prep=arr=>{
   const b=gl.createBuffer(),a=gl.createVertexArray();cleanup.push(()=>{gl.deleteBuffer(b);gl.deleteVertexArray(a)});
   gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,arr,gl.STATIC_DRAW);
   for(let j=0;j<2;j++){gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,j===0?3:4,gl.FLOAT,false,28,j*12)}
   gl.bindVertexArray(null);return {vao:a,b,n:arr.length/7};
  };
  for(const r of rows){r.gpu=prep(r.data);r.data=null}
  const lights=prep(ground.glow),air=prep(ground.particles);ground.glow=null;ground.particles=null;
  const view=beads?texture(6,gl.CLAMP_TO_EDGE):null;
  const bulbs=new Float32Array(24);let w=0,h=0;
  // Render the elevated side of the railway into a small reflected camera.
  // Shading and the real drawbridge angle are shared by the two passes.
  const coastPass=!low&&[1,2,3,6,7].includes(route.i);
  const reflection=coastPass?texture(7,gl.CLAMP_TO_EDGE):null;
  const twin=coastPass?gl.createFramebuffer():null,bed=coastPass?gl.createRenderbuffer():null;
  let rw=0,rh=0,haveSurface=false;
  if(twin)cleanup.push(()=>{gl.deleteFramebuffer(twin);gl.deleteRenderbuffer(bed)});
  function resizeSea(){
   if(!coastPass)return;
   rw=Math.max(8,Math.round(w*(high?.548:.377)));rh=Math.max(8,Math.round(h*(high?.548:.377)));
   gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,reflection);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,rw,rh,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
   gl.bindRenderbuffer(gl.RENDERBUFFER,bed);
   gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,rw,rh);
   gl.bindFramebuffer(gl.FRAMEBUFFER,twin);
   gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,reflection,0);
   gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,bed);
   haveSurface=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindRenderbuffer(gl.RENDERBUFFER,null)
  }
  const zoom=[1,1],lens=[0,0,1,1],base=[1,1];
  function resize(exporting=false){
   let d=low?.7:high?Math.min(2,devicePixelRatio):Math.min(mobile?1.45:1,devicePixelRatio);
   if(mobile&&!exporting)d=Math.min(d,scales[grade]);
   d=Math.min(d,(low?1250:high?3300:1950)/Math.max(1,canvas.clientWidth));
   if(exporting)d=Math.min(3200/Math.max(1,canvas.clientWidth),2400/Math.max(1,canvas.clientHeight),gl.getParameter(gl.MAX_TEXTURE_SIZE)/Math.max(1,canvas.clientWidth,canvas.clientHeight));
   w=canvas.width=Math.max(2,Math.round(canvas.clientWidth*d));h=canvas.height=Math.max(2,Math.round(canvas.clientHeight*d));
   if(view){
    gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,view);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB8,w,h,0,gl.RGB,gl.UNSIGNED_BYTE,null);
   }
   zoom[0]=Math.max(.77,Math.min(1.08,1.81*h/w));zoom[1]=zoom[0]*w/h;
   if(zoom[1]<1.2){zoom[1]=1.2;zoom[0]=1.2*h/w}
   base[0]=zoom[0];base[1]=zoom[1];resizeSea();
   gl.viewport(0,0,w,h);
  }
  const buffer=new Float32Array(4),eye=new Float32Array(3);
  const edge=high?(mobile?2048:3072):low?4:mobile?1024:1536,origin=[0,0,-320];
  const atlas=texture(3,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,edge,edge,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
  const fb=gl.createFramebuffer();cleanup.push(()=>gl.deleteFramebuffer(fb));
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,atlas,0);
  gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
  const hasShadows=!low&&gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  const house=LampLight.interior(gl,texture,program,cleanup,low,high),placements=LampLight.positions();
  let coachSeats=null,trainMesh=null;
  let onboard=null,carInside=false,outside=false,entry=null,vehicle=null,carGlow=null,carAt=-1,carSide=0;
  const upload=(v,arr)=>{
   if(!v)return prep(arr);
   gl.bindBuffer(gl.ARRAY_BUFFER,v.b);gl.bufferData(gl.ARRAY_BUFFER,arr,gl.DYNAMIC_DRAW);v.n=arr.length/7;return v
  };
  function composeTrain(d){
   const side=d.duty?.side||0;
   if(!entry)entry=prep(ground.behind());
   if(carAt===d.pos&&side===carSide&&carInside===!!onboard&&vehicle)return;
   carAt=d.pos;carSide=side;
   carInside=!!onboard;
   placements.set(s=>ground.x(s)+Duty.lane(d,s),ground.y,d.pos);
   if(onboard){
    if(!coachSeats)coachSeats=prep(ground.cabin());
    vehicle=coachSeats;house.draw(coachSeats,w,h)
   }else{
    if(!trainMesh)trainMesh=prep(ground.parked(d,formation));
    vehicle=trainMesh
   }
   const head=carAt+1.32;
   carGlow=upload(carGlow,new Float32Array([ground.x(head)+Duty.lane(d,head),ground.y(head)+2.671,head,1,.72,.36,3.38,ground.x(head+.17)+Duty.lane(d,head+.17),ground.y(head)+2.087,head+.17,1,.76,.42,2.93]));
  }
  function displayVehicle(){
   if(!outside)return;
   for(const batch of [entry,vehicle]){
    gl.bindVertexArray(batch.vao);gl.drawArrays(gl.TRIANGLES,0,batch.n)
   }
  }
  function depthPass(z){
   if(!hasShadows||saving)return;
   let focus=onboard?z-40.106:outside?z-17:Math.floor(z/22)*22+47;
   if(focus===origin[2])return;
   origin[0]=ground.x(focus);origin[1]=ground.y(focus);origin[2]=focus;
   gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,edge,edge);
   gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);
   gl.useProgram(shadows.p);placements.install(shadows,gl);gl.uniform1i(shadows.fir,2);gl.uniform3fv(shadows.sun,sun);gl.uniform3fv(shadows.centerOfLight,origin);
   gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.4,1.3);
   for(const row of rows){
    if(row.end<focus-105||row.start>focus+150)continue;
    gl.bindVertexArray(row.gpu.vao);gl.drawArrays(gl.TRIANGLES,0,row.gpu.n);
   }
   displayVehicle();
   gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h)
  }
  const snow=route.weather==='snow'?1:0;
  const density=[.0081,.0116,.0091,.0086,.0065,.0076,.0054,.0045][route.i]*(formation.shift?(['lateblue','tamarack'].includes(route.sky)?.66:.84):1);
  const use=o=>{
   gl.useProgram(o.p);
   if(o.eye)gl.uniform3fv(o.eye,eye);
   if(o.exterior)gl.uniform1f(o.exterior,outside?1:0);
   if(o.travel)gl.uniform4fv(o.travel,buffer);
   if(o.zoom)gl.uniform2fv(o.zoom,zoom);
   if(o.lens)gl.uniform4fv(o.lens,lens);
   if(o.pixels)gl.uniform1f(o.pixels,h*lens[2]);
   if(o.fog)gl.uniform3fv(o.fog,fog);
  };
  resize();let disposed=false;
  function draw(d,t,viewpoint){
   if(disposed||gl.isContextLost())return;
   if(mobile)updateResolution();
   const z=d.pos,amp=options.motion?0:d.v/22;
   lens[0]=viewpoint?.pan||0;lens[1]=viewpoint?.pitch||0;lens[2]=viewpoint?.zoom||1;lens[3]=base[1];
   zoom[0]=base[0]*lens[2];zoom[1]=base[1]*lens[2];
   const exterior=!!viewpoint?.angle;
   if(outside!==exterior||!!onboard!==(viewpoint?.angle===3))origin[2]=-444;
   onboard=viewpoint?.angle===3?NightCoach.frame(t=>ground.x(t)+Duty.lane(d,t),ground.y,z):null;
   outside=exterior;
   if(outside)composeTrain(d);
   depthPass(z);
   const y=ground.y,x=z=>ground.x(z)+Duty.lane(d,z);
   const job=d.duty,n=Duty.index(d);
   const flash=route.i===7&&job&&n>=0?(Duty.beacon(d,n)>0?1:.36):.56;
   const flick=options.motion?.9:.53+.47*Math.cos(t*3.26);
   const angle=Math.atan((x(z+4)-x(z-4))*.125);
   eye[0]=x(z)+Math.sin(z*.27)*.016*amp;eye[1]=y(z)+3.17+Math.sin(z*.83)*.013*amp;eye[2]=z;
   buffer[0]=angle+lens[0];buffer[1]=lens[1]+.031-(y(z+4)-y(z-4))*.125;
   buffer[2]=amp*(Math.sin(z*.091)*.0016+(x(z+19)+x(z-19)-2*x(z))*.005);buffer[3]=t;
   if(onboard){
    const f=viewpoint.flip?-1:1;
    const lean=Math.sin(lens[0]);
    eye.set(onboard.map(f*.366*lean,2.713,-f*(6.931-1.398*lean*lean)));
    buffer[0]=onboard.yaw+(f===1?0:Math.PI)+lens[0];
    buffer[1]=.074+ lens[1]-onboard.slope*f;
    buffer[2]=0;
    lens[1]=buffer[1]-.031;
    zoom[0]*=.938;zoom[1]*=.938
    if(Number.isInteger(viewpoint.seat)){
     const code=viewpoint.seat,f=code>=28?-1:1,px=((code&2)?1:-1)*((code&1)?1.128:.624);
     const inward=code&1?.373:.151;
     eye.set(onboard.map(px*(1-inward),2.618,-f*6.847));
     buffer[0]=onboard.yaw+(f===1?0:Math.PI)+Math.atan2(px*inward*f,1.968);
     buffer[1]=.105-onboard.slope*f;buffer[2]=0;lens[1]=buffer[1]-.031;
     zoom[1]=Math.min(4.6,Math.max(3.35,3.1*w/h));zoom[0]=zoom[1]*h/w
    }
   }else if(outside){
    const platform=z>route.length-55;
    const side=(viewpoint.flip?-1:1)*(platform?(route.i%2?-1:1):route.i===3&&z>409&&z<599?1:route.i===4||route.i===5||route.i===1&&z>495?1:-1);
    const over=viewpoint.angle===2;
    const inside=ground.bore[0]>0&&z>=ground.bore[0]-10&&z<ground.bore[1]+18;
    const enclosed=route.i===1&&z>110&&z<486||route.i===2&&formation.crossing===1&&z<155;
    const tall=h>w?1.5:1;
    let ahead=7.35*tall,offset=5.27,height=3.18,aim=-6.38,spot=2.01;
    if(platform){
     // Keep the reverse camera in the open strip over the platform edge,
     // below the eave and inside the line of columns, even on overshoot.
     if(viewpoint.flip){ahead=7.86*tall;offset=2.413;height=3.18;aim=-3.321;spot=2.067}
     else{ahead=9.24*tall;offset=6.528;height=4.297;aim=-3.996}
    }
    if(enclosed){height=4.31;offset=1.57;aim=-2}
    if(inside){height=4.19;offset=2.12;aim=-2.62}
    // The tower footings come nearly up to the service road. Follow the
    // handrail into each spillway and go under the hinge of the lift span.
    const band=(from,to,radius)=>{
     const t=Math.max(0,Math.min(1,1-Math.max(from-z,z-to)/radius));
     return t*t*(3-2*t)
    };
    if(route.i===3&&!inside)offset-=1.56*band(71,579,44);
    if(route.i===6){
     const hinge=band(522,551,42);
     height+=.924*hinge;offset-=3.58*hinge;aim+=3.31*hinge
    }
    if(over){
     if(inside){
      offset=1.213;height=4.92;ahead=-60.8-(formation.cars.length*16.756);aim=ahead+31;
      if(z+ahead<ground.bore[0]+2){offset=2.59;height=2.37;ahead=-67-formation.cars.length*16.756;aim=ahead+23}
     }else{
      height=28.3*tall;offset=31.25*tall;ahead=14.5;aim=-24;
      if(route.i===3){
       const near=band(78,593,65);
       height+=13.4*near;
       if(viewpoint.flip){
        // Look from the parapet, keeping the train on the river side.
        const lean=band(84,595,54);
        offset+=(11.26*tall-offset)*lean;
        aim+=5.5*lean;ahead-=7.9*lean;height+=3*lean
       }
      }
      if(!route.i||route.i===5||route.i===4){height+=16;offset*=.724}
      if(route.i===1){
       const trees=Math.max(band(-28,51,112),band(540,route.length,98));
       height+=23*trees;offset*=1-.487*trees;
       // A clear broadside in the middle of the truss.
       const insideBridge=band(185,414,66);
       height-=10.9*insideBridge;ahead-=5.81*insideBridge
      }
      if(route.i===2||route.i>=6&&viewpoint.flip){
       const pine=route.i===2?band(191,route.length,68):band(route.i===6?701:724,route.length,125);
       height+=13.8*pine;offset*=1-.337*pine
      }
      if(platform){offset=22.72*tall;height=30.12*tall;ahead=17.3;aim=-16.1}
      if(route.i===2&&z>325&&z<406||route.i===5&&z<270&&z>211)height+=10;
     }
    }
    let at=z+ahead;
    eye[0]=x(at)+side*offset;eye[1]=y(at)+height;eye[2]=at;
    let dx=x(z+aim)-eye[0],dy=eye[1]-y(z+aim)-spot,dz=z+aim-at;
    buffer[0]=Math.atan2(dx,dz)+lens[0];buffer[1]=dy/Math.hypot(dx,dz)+lens[1];buffer[2]=0;
    lens[1]=buffer[1]-.031;
   }
   gl.clearColor(...fog,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
   gl.bindVertexArray(null);use(sky);gl.uniform1i(sky.sky,0);gl.drawArrays(gl.TRIANGLES,0,3);
   gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);use(object);placements.install(object,gl);house.bind(object);gl.uniform1i(object.grain,1);gl.uniform1i(object.fir,2);
   gl.uniform1i(object.decals,8);gl.uniform1i(object.portrait,9);gl.uniform1i(object.costumes,10);gl.uniform3f(object.pilot,x(z+1),y(z+1)+2.51,z+1);
   gl.uniform1i(object.heavens,0);gl.uniform1i(object.plates,5);
   const dim=route.i===1&&job?.dipped?.15:route.i===5&&z>365&&z<480?.39:1;
   gl.uniform4f(object.machinery,Duty.raised(d)*1.006,dim,job?.side||0,Duty.ghostFront(z));
   gl.uniform4f(object.actors,options.motion?0:t,y(route.length)+.964,route.i%2?1:-1,options.motion?0:1);
   const signal=route.i===7&&job?[Duty.beacon(d,0),Duty.beacon(d,1),Duty.beacon(d,2),flick]:[job?.ok||0,flash*flick,route.i===3&&job?job.pressure:0,0];
   gl.uniform4fv(object.beacon,signal);
   gl.uniform3f(object.climate,dawn,snow,density);gl.uniform2fv(object.solarGlint,glint);gl.uniform1i(object.signs,4);
   gl.uniform3fv(object.sun,sun);gl.uniform3fv(object.centerOfLight,origin);
   gl.uniform1i(object.depthAtlas,3);gl.uniform1f(object.shadowStep,!saving&&hasShadows?.76/edge:0);
   gl.uniform2fv(object.bore,ground.bore);
   let next=0;bulbs.fill(0);
   const fireLevel=k=>{
    if(!job)return 1;
    let age=d.seconds-job['splash'+(k+1)];
    return (job.ok&(1<<k))?0:n===k&&job.armed?Math.max(0,1-age*2.81):1
   };
   if(route.i===1&&Math.abs(Duty.ghostFront(z)-z)<92){
    const f=Duty.ghostFront(z);bulbs.set([x(f)-7.16,y(f)+2.44,f-.33,-5.5],next);next+=4
   }
   if(route.i===7&&job&&n>=0){
    const p=[310.42,442.42,582.42][n],u=-6.86-.62*n;
    bulbs.set([x(p)+u,y(p)+6,p-.36,(Duty.beacon(d,n)>0?-4.9:5.6)*(job.armed?1:.46+.84*flick)],next);next+=4
   }
   if(route.i===2)for(let k=0;k<2;k++){
    let f=k?571:351;
    if(Math.abs(f-z)<72){
     bulbs.set([x(f)+Duty.fire(d,k)*(k?4.18:5.29),y(f)+2,f,9.35*fireLevel(k)],next);next+=4
    }
   }
   if(onboard){
    next=0;bulbs.fill(0);
    for(let t of [0,-3.288,3.288,-6.576,6.576]){
     bulbs.set([...onboard.map(0,3.577,t),.936],next);next+=4
    }
   }else if(outside){
    if(eye[2]<z-30){
     const tail=z-48.4-formation.cars.length*16.756;
     bulbs.set([x(tail),y(tail)+3.122,tail-1.49,2.235],next);next+=4
    }
    bulbs.set([x(z+2.18),y(z)+2.684,z+2.18,1.08*dim],next);next+=4;
    bulbs.set([x(z-6)+Math.sign(eye[0]-x(z))*3,y(z)+5.132,z-6,.88],next);next+=4
   }
   const lightsAt=outside?eye[2]:z;
   if(!onboard)for(const b of ground.lamps){if(next>=24)break;if(b[2]<lightsAt-(outside&&eye[2]>z?42:10)||b[2]>lightsAt+110)continue;bulbs.set(b,next);next+=4;if(next===24)break}
   gl.uniform4fv(object.bulbs,bulbs);
   const drawBatch=(range)=>{
    for(const row of rows){
     if(row.end<z-(outside?238:15)||row.start>z+range)continue;
     gl.bindVertexArray(row.gpu.vao);gl.drawArrays(gl.TRIANGLES,0,row.gpu.n)
    }
    displayVehicle()
   };
   const reflect=!saving&&haveSurface&&(route.i>=6||route.i===1&&z<505||route.i===2&&z<264&&formation.crossing!==2||route.i===3&&(z<245||z>302&&z<582));
   gl.uniform1i(object.reflected,0);gl.uniform1i(object.mirrorView,reflect?1:0);
   if(reflect){
    gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,null);
    gl.bindFramebuffer(gl.FRAMEBUFFER,twin);gl.viewport(0,0,rw,rh);
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    drawBatch(high?229:159);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);
    gl.bindTexture(gl.TEXTURE_2D,reflection);
    gl.uniform1i(object.reflected,7);gl.uniform1i(object.mirrorView,2)
   }
   drawBatch(saving?165:low?195:295);
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);
   use(flare);gl.bindVertexArray(lights.vao);gl.drawArrays(gl.POINTS,0,lights.n);
   if(outside){gl.bindVertexArray(carGlow.vao);gl.drawArrays(gl.POINTS,0,carGlow.n)}
   gl.bindVertexArray(null);
   if(!options.motion&&!viewpoint?.clear&&['rain','snow'].includes(route.weather)&&(z<ground.bore[0]||z>ground.bore[1])){
    use(fall);gl.uniform1f(fall.snow,snow);gl.uniform1f(fall.odometer,z);gl.drawArrays(gl.LINES,0,low?2100:high?8200:4500);
   }
   if(air.n){
    gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);use(mist);
    gl.uniform4f(mist.ember,Duty.fire(d,0),fireLevel(0),fireLevel(1),Duty.ghostFront(z));
    gl.uniform4fv(mist.beacon,signal);
    gl.uniform4f(mist.keeper,n,job?.armed||0,options.motion?0:1,job?.ok||0);
    gl.bindVertexArray(air.vao);gl.drawArrays(gl.POINTS,0,air.n);gl.bindVertexArray(null)
   }
   if(beads&&!saving){
    gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
    gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,view);
    gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,w,h);
    use(beads);gl.uniform2f(beads.resolution,w,h);gl.uniform1i(beads.panorama,6);
    const wet=route.weather==='rain'?(route.i===3&&z>249&&z<404?.29:1):route.weather==='mist'?.38:0;
    gl.uniform4f(beads.weather,outside||viewpoint?.clear?0:wet,snow,outside||options.motion||wet<.95?0:1,dawn);
    let jet=job&&route.i===2?d.seconds-Math.max(job.splash1,job.splash2):-1;
    gl.uniform4f(beads.pulse,options.motion?-1:jet,job?.side||0,0,1);
    gl.drawArrays(gl.TRIANGLES,0,3)
   }
   gl.depthMask(true);gl.disable(gl.BLEND);
   if(buffered)presentGlass();
  }
  function dispose(){disposed=true;img.onload=null;headLayers.forEach(i=>i.onload=null);atlasArt.onload=null;leafArt.onload=null;cleanup.forEach(f=>f());gl.getExtension('WEBGL_lose_context')?.loseContext()}
  return {resize,draw,dispose}
 }
 return {init}
})();

/* Freeze the simulation and redraw the actual scene at export resolution. */
const WindowSeat=(()=>{
 'use strict';
 const glyph=`<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" aria-hidden="true"><path d="M2 6.5H7l2-3h6l2 3h5v14H2Z"/><circle cx="12" cy="13" r="4.4"/><circle cx="19" cy="9.5" r=".4"/></svg>`;
 const limit=(x,m,M)=>Math.min(M,Math.max(x,m));
 function open({on,$,draw,paint,show,control,i,course,stamp,formation}){
  const target=formation?.shift||Rail.stops[i+1];
  const lens={pan:0,pitch:0,zoom:1,clear:true,angle:0,flip:false};
  let drag=null,last='pause',enabled=false,printing=false,caption=true;
  const canvas=$('#trackScene');
  const update=()=>{
   const msg=$('.cameraZoom');if(msg)msg.textContent=lens.zoom.toFixed(1)+'×';
   if(enabled)paint()
  };
  function change(x,y,z){
   const reach=lens.angle===3?1.51:.92;
   lens.pan=limit(lens.pan+x,-reach,reach);
   lens.pitch=limit(lens.pitch+y,-.377,.372);lens.zoom=limit(lens.zoom*z,1,3.2);update()
  }
  function enter(prev){
   if(enabled||!['ready','live','pause','finish'].includes(prev))return;
   enabled=true;last=prev;Object.assign(lens,{pan:0,pitch:0,zoom:1,angle:0,flip:false});
   $('#briefing').innerHTML='';
   $('.cameraTools').hidden=false;
   $('.cameraTools').innerHTML=`<div class="filmStrip">
    <span class="filmName"><b>${stamp(i)} &nbsp;·&nbsp; ${course.title}</b><span>${target.name} &nbsp; / &nbsp; ${target.time}</span></span>
    <div class="lensGroup viewpoints" role="group" aria-label="Camera position">
     ${['Cab','Trackside','Train','Coach'].map((word,j)=>control('view'+j,word,'optical','aria-pressed="'+(!j)+'" title="'+['Driver’s view','View from beside the track','Whole train or rear view in a tunnel','Inside the passenger car'][j]+'"')).join('')}
    </div>
    <span id="photoMsg" role="status">Drag or use the arrows to look around. Scroll to zoom.</span>
    ${control('cameraReturn',last==='live'?'Resume drive':'Return','secondary')}
   </div>
   <div class="filmTray">
    <div class="lensGroup">${control('cameraOut','−','optical','aria-label="Zoom out"')}<b class="cameraZoom" aria-live="polite">1.0×</b>${control('cameraIn','+','optical','aria-label="Zoom in"')}${control('cameraReset','Center','optical')}</div>
    <div class="lensGroup">
     ${control('cameraClean','Clear glass','optical',`aria-pressed="${lens.clear}"`)}
     ${control('cameraFlip','Other side','optical','aria-pressed="false" hidden')}
     ${control('cameraLabel','Add caption','optical',`aria-pressed="${caption}"`)}
    </div>
    ${control('cameraSave',glyph+' Save PNG','primary')}
   </div>`;
   paint(true);$('[data-cab="cameraReturn"]').focus({preventScroll:true});
  }
  function close(){
   enabled=false;drag=null;$('.cameraTools').hidden=true;$('.cameraTools').innerHTML='';
  }
  function print(){
   if(printing||!enabled)return;
   const msg=$('#photoMsg'),btn=$('[data-cab="cameraSave"]'),stop=target;
   printing=true;btn.disabled=true;
   msg.textContent='Exposing the negative…';
   try{
    const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d');
    draw(true);
    const w=canvas.width,h=canvas.height,unit=Math.min(w,h)/1000,foot=caption?Math.round(77*unit):0;
    sheet.width=w;sheet.height=h+foot;
    ctx.drawImage(canvas,0,0);
    if(foot){
     ctx.fillStyle='#0a1618';ctx.fillRect(0,h,w,foot);
     ctx.strokeStyle='#a98552';ctx.lineWidth=1.4*unit;ctx.beginPath();ctx.moveTo(0,h);ctx.lineTo(w,h);ctx.stroke();
     ctx.textBaseline='middle';
     ctx.font='600 '+21*unit+'px Consolas, monospace';ctx.fillStyle='#e8b974';
     ctx.fillText('NCR   /   '+stamp(i),27*unit,h+.5*foot);
     ctx.fillStyle='#f9ecd5';ctx.font='italic '+31*unit+'px Georgia, serif';
     ctx.fillText(course.title,211*unit,h+.49*foot,.37*w);
     ctx.textAlign='right';ctx.font=20.5*unit+'px Consolas, monospace';ctx.fillStyle='#e8dac1';
     ctx.fillText(stop.name.toUpperCase()+'   ·   '+stop.time+'   /   1983',w-27*unit,h+.5*foot,w*.407)
    }
    sheet.toBlob(blob=>{
     printing=false;btn.disabled=false;
     if(!blob){msg.textContent='The image could not be saved.';return}
     const a=document.createElement('a');a.href=URL.createObjectURL(blob);
     a.download='Dead Air Express - '+stamp(i)+' - '+course.title+'.png';
     a.click();window.dispatchEvent(new Event('dae-photo'));setTimeout(()=>URL.revokeObjectURL(a.href),25000);
     msg.textContent='PNG ready  ·  '+sheet.width+' × '+sheet.height;
    },'image/png')
   }catch{
    printing=false;btn.disabled=false;msg.textContent='Could not render this photograph.'
   }finally{draw(false)}
  }
  function coachLabel(){
   const all=formation?.guests||[],seats=NightCoach.roster(formation||{},()=>0);
   const near=(lens.flip?[28,29,30,31]:[0,1,2,3]).map(n=>seats.get(n)).filter(id=>all.includes(id));
   const people=near.map(id=>(id>=13?ReturnBook.people[id-13]:Rail.cast[id])[0].split(' ')[0]);
   return (people.length?'Near you · '+people.join(', ')+'   /   ':(formation?.shift?'Relief line':'Night Line')+'   /   ')+'Drag to look out the windows.'
  }
  function action(cmd){
   if(!enabled)return;
   if(cmd==='cameraReturn'){close();show(last);paint(true);return}
   if(/^view[0123]$/.test(cmd)){
    lens.angle=Number(cmd.at(-1));lens.flip=false;
    for(let j=0;j<4;j++)$('[data-cab="view'+j+'"]').setAttribute('aria-pressed',String(lens.angle===j));
    $('[data-cab="cameraClean"]').hidden=!!lens.angle;
    const flip=$('[data-cab="cameraFlip"]');
    flip.hidden=!lens.angle;
    flip.textContent=lens.angle===3?'Other end':'Other side';
    $('[data-cab="cameraFlip"]').setAttribute('aria-pressed','false');
    $('#photoMsg').textContent=['Drag or use the arrows to look around. Scroll to zoom.','Drag to frame the engine. Try the other side for a clear shot.','Follow the whole train. In a tunnel, look forward from the tail.',coachLabel()][lens.angle];
    action('cameraReset');return
   }
   if(cmd==='cameraFlip'&&lens.angle){
    lens.flip=!lens.flip;if(lens.angle===3)$('#photoMsg').textContent=coachLabel();$('[data-cab="cameraFlip"]').setAttribute('aria-pressed',String(lens.flip));action('cameraReset');return
   }
   if(cmd==='cameraSave'){print();return}
   if(cmd==='cameraReset'){Object.assign(lens,{zoom:1,pan:0,pitch:0});update();return}
   if(cmd==='cameraIn'||cmd==='cameraOut'){change(0,0,cmd==='cameraIn'?1.2:1/1.2);return}
   if(cmd==='cameraLabel'||cmd==='cameraClean'){
    const flag=cmd==='cameraClean'?(lens.clear=!lens.clear):(caption=!caption);
    $('[data-cab="'+cmd+'"]').setAttribute('aria-pressed',String(flag));update()
   }
  }
  function key(e){
   const k=e.key.toLowerCase();
   if(k==='v'||k==='escape'){e.preventDefault();if(!e.repeat)action('cameraReturn');return}
   if(k==='t'||k==='f'){e.preventDefault();if(!e.repeat)action(k==='t'?'view'+(lens.angle+1)%4:'cameraFlip');return}
   const move={arrowup:[0,-.048/lens.zoom,1],arrowdown:[0,.048/lens.zoom,1],arrowleft:[-.074/lens.zoom,0,1],arrowright:[.074/lens.zoom,0,1],'+':[0,0,1.09],'=':[0,0,1.09],'-':[0,0,.917]}[k];
   if(move){e.preventDefault();change(...move)}
   if(k==='0'){e.preventDefault();action('cameraReset')}
  }
  on(canvas,'pointerdown',e=>{
   if(!enabled||e.button||!e.isPrimary)return;
   drag={x:e.clientX,y:e.clientY,id:e.pointerId};
   canvas.setPointerCapture(e.pointerId)
  });
  on(canvas,'lostpointercapture',()=>{drag=null});
  on(canvas,'pointermove',e=>{
   if(!enabled||!drag||drag.id!==e.pointerId)return;
   const x=(drag.x-e.clientX)*1.68/canvas.clientWidth/lens.zoom,y=(drag.y-e.clientY)*.89/canvas.clientHeight/lens.zoom;
   change(x,y,1);drag.x=e.clientX;drag.y=e.clientY
  });
  on(canvas,'wheel',e=>{if(enabled){e.preventDefault();change(0,0,Math.exp(-e.deltaY*.0014))}});
  return {lens,key,enter,close,action,sync:update}
 }
 return {open,glyph}
})();

/* A souvenir drawn only from this journey's log. No new save fields. */
const ServiceTicket=(()=>{
 'use strict';
 const num=x=>String(x).padStart(2,'0');
 const plate=id=>({silence:['loss',0],echo:['loss',1],gone:['loss',2],home:['dawn',0],clear:['dawn',1],loop:['dawn',2]})[id];
 function data(s){
  const log=s.history,calls=Watch.jobs.filter((j,i)=>Watch.aided(s,i)).length;
  const score=log.reduce((t,h)=>t+(h.cab?.stars||0),0);
  const seals=log.filter(h=>h.cab?.seal).length;
  const tested=log.filter(h=>h.solved).length;
  const lanes=Object.keys(s.spurs||{}).length;
  const who=Rail.cast.findIndex((_,i)=>s.flags['voice'+i]);
  const isNew=Watch.modern(s);
  let rows=[['Signals',tested,9],['Tapes',s.archive,9],['Detours',lanes,4]];
  if(isNew)rows.push(['Rescues',calls,4]);
  rows.push(['Stars',score,24]);if(isNew)rows.push(['Seals',seals,8]);
  const relief=Relief.safe(s.flags);
  if(relief)rows.push(['Train 12',relief,18]);
  const name=Rail.endings[s.ending][0],f=Rail.stops[s.i];
  const firstVoice=who>=0&&s.ending==='clear'?Rail.cast[who][0]:'';
  const mail=s.mail?{book:NightMail.books[s.mail.id],status:s.mail.reply?'Delivered':s.mail.log.length+' of 3 leads'}:null;
  const summary=name+' · '+f.name+' · '+s.people+' aboard · '+rows.map(([label,a,b])=>label+' '+a+' of '+b).join(' · ')+(firstVoice?' · First voice '+firstVoice:'')+(mail?' · Night Mail · '+mail.book.name+' · '+mail.status:'');
  return {name,f,rows,firstVoice,summary,mail}
 }
 const ref=s=>String(s.seed).padStart(6,'0');
 function content(s){
  const d=data(s);
  return `<canvas id="departureStub" width="2160" height="1176" role="img" aria-label="${d.summary}"></canvas>
  <div class="ticketDetails">${d.rows.map(([label,a,b])=>`<span class="${a===b?'green':''}">${label} <strong>${a}/${b}</strong></span>`).join('')}</div>
  <div class="buttonrow"><button class="primary" data-do="keepStub" disabled>Save ticket as PNG</button><button class="bare" data-do="close">Back to the line</button></div>`
 }
 async function paint(s,el){
  const g=el.getContext('2d'),q=data(s),[key,cell]=plate(s.ending);
  const s0=getComputedStyle(document.documentElement).getPropertyValue('--'+key).trim();
  const picture=new Image();picture.src=s0.slice(4,-1).replace(/^["']|["']$/g,'');
  try{await picture.decode()}catch{}
  if(!el.isConnected)return;
  const ink='#203833',green='#145248',oxide='#9a3d2b',paper='#ecdfbe',w=2160,h=1176,right=1643;
  const small='"Consolas",monospace',big='Georgia,serif',head='"Bahnschrift","Segoe UI",sans-serif';
  const box=(x,y,a,b,col)=>{g.fillStyle=col;g.fillRect(x,y,a,b)};
  const line=(x,y,a,b,col,sz=2)=>{
   g.beginPath();g.strokeStyle=col;g.lineWidth=sz;g.moveTo(x,y);g.lineTo(a,b);g.stroke()
  };
  const type=(word,x,y,size,col=ink,font=small,bold='normal',align='left',width=1460)=>{
   g.font=bold+' '+size+'px '+font;g.textAlign=align;g.textBaseline='middle';g.fillStyle=col;g.fillText(word,x,y,width)
  };
  const ring=(x,y,r,col,b=2,fill='')=>{
   g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.lineWidth=b;g.strokeStyle=col;
   if(fill){g.fillStyle=fill;g.fill()}g.stroke()
  };
  const star=(x,y,r,col)=>{
   g.beginPath();g.fillStyle=col;
   for(let k=0;k<10;k++){
    let t=k*.62831853-.5*Math.PI,z=k%2?r*.45:r;
    g.lineTo(x+z*Math.cos(t),y+z*Math.sin(t))
   }
   g.closePath();g.fill()
  };
  const rim=(x,y,w,h,c,n)=>{g.strokeStyle=c;g.lineWidth=n;g.strokeRect(x,y,w,h)};
  box(0,0,w,h,paper);
  for(let y=-90;y<h+100;y+=8){
   g.beginPath();
   for(let x=0;x<=w;x+=7)g.lineTo(x,y+13*Math.sin(y*.011+x*.018)+19*Math.cos(x*.0094-y*.02));
   g.strokeStyle='#4762481d';g.lineWidth=1.12;g.stroke()
  }
  const patina=g.createLinearGradient(0,0,w,h);
  patina.addColorStop(0,'#b8712022');patina.addColorStop(.4,'#fffff423');patina.addColorStop(.992,'#ac65282d');
  box(0,0,w,h,patina);
  rim(28,28,w-56,h-56,ink,5);rim(39,39,w-78,h-78,ink,1.6);
  box(54,54,right-110,112,ink);
  for(let k=0;k<9;k++){
   let v=[5,9,22,32,40,23,14,7,4][k];box(99+k*12,109-v,5,v*2,'#e8c284')
  }
  type('NORTH  COAST  RAILWAY',233,111,49,paper,head,'700');
  type('TRAIN   09    /    WESTBOUND',right-95,111,30,'#efce98',small,'bold','right');
  if(picture.naturalWidth){
   const pw=picture.naturalWidth,ph=picture.naturalHeight/3;
   const ratio=(right-110)/439,crop=pw/ratio;
   g.drawImage(picture,0,cell*ph+(ph-crop)*.5,pw,crop,54,176,right-110,439)
  }else box(54,176,right-110,439,green);
  const glaze=g.createLinearGradient(0,176,0,615);glaze.addColorStop(0,'#0917170d');glaze.addColorStop(.51,'#08141205');glaze.addColorStop(1,'#081311eb');
  box(54,176,right-110,439,glaze);
  type(q.name,93,548,88,'#fff1cf',big,'normal','left',1444);
  type('MERCY JUNCTION',74,684,34,ink,head,'700');
  type(q.f.name.toUpperCase(),right-75,684,34,ink,head,'700','right',503);
  type(Rail.stops[0].time,74,733,30,oxide,small,'bold');
  type(q.f.time,right-75,733,30,oxide,small,'bold','right');
  if(q.mail){
   // The traveling post office cancels the ticket in the ink of this case.
   const {book,status}=q.mail,color=book.ink;
   g.save();g.translate(806,697);g.rotate(-.021);g.globalAlpha=.93;
   rim(-305,-47,610,94,color,4);rim(-298,-40,596,80,color,1.7);
   rim(-278,-21,66,44,color,4);line(-278,-21,-245,4,color,4);line(-245,4,-212,-21,color,4);
   line(-278,23,-255,-2,color,3);line(-212,23,-235,-2,color,3);
   type('NIGHT MAIL   /   '+status.toUpperCase(),44,-17,24,color,small,'bold','center',461);
   type(book.name,44,15,33,color,big,'bold','center',467);
   g.restore()
  }
  const step=(right-234)/8;
  line(117,806,right-117,806,'#81785c',3);
  if(s.i)line(117,806,117+step*s.i,806,green,10);
  for(let j=0;j<9;j++){
   const x=117+j*step,tone=j<=s.i?ink:'#8d8167';
   if(s.spurs?.[j]){
    g.beginPath();g.strokeStyle=oxide;g.lineWidth=4;g.moveTo(x-49,806);g.quadraticCurveTo(x,728,x+49,806);g.stroke();
    ring(x,767,6,oxide,3,paper)
   }
   ring(x,806,22,tone,3,j<=s.i?tone:paper);
   if(j<s.history.length)ring(x,806,9,paper,1,paper);
   if(j===s.i)ring(x,806,32,oxide,5);
   type(num(j+1),x,867,28,tone,small,'bold','center');
  }
  line(68,913,right-69,913,ink,3);
  const col=(right-120)/q.rows.length;
  q.rows.forEach(([label,n,total],j)=>{
   const x=60+col*(.5+j),full=n===total;
   if(j)line(x-col/2,932,x-col/2,1097,'#676547',2);
   type(label.toUpperCase(),x,974,30,full?green:ink,small,'bold','center');
   type(n+' / '+total,x,1041,47,full?green:ink,head,'700','center');
   if(full)star(x,1096,15,oxide)
  });
  g.setLineDash([12,12]);line(right,42,right,h-42,ink,3.2);g.setLineDash([]);
  const mid=(w+right)*.5-13;
  type('PASSENGER   COPY',mid,106,29,ink,small,'bold','center',377);
  line(right+45,164,w-78,164,ink,3);
  type('17   OCT   1983',mid,219,35,ink,small,'bold','center');
  type(Rail.styles[s.mode][0].toUpperCase(),mid,280,28,green,small,'bold','center');
  g.save();g.translate(mid,523);g.rotate(-.145);
  ring(0,0,183,oxide,6);ring(0,0,169,oxide,2.8);ring(0,0,135,oxide,2.4);
  for(let j=0;j<46;j++){
   const a=2*Math.PI*j/46;
   line(144*Math.cos(a),144*Math.sin(a),158*Math.cos(a),158*Math.sin(a),oxide,j%2?1.8:4)
  }
  star(-93,0,17,oxide);star(93,0,17,oxide);
  type('N C R',0,-86,27,oxide,small,'bold','center');type(num(s.people),0,2,113,oxide,head,'bold','center',156);
  type('ABOARD',0,84,28,oxide,small,'bold','center');
  g.restore();
  type(q.firstVoice?'FIRST VOICE':'END OF WATCH',mid,768,28,ink,small,'bold','center');
  type(q.firstVoice||q.f.name,mid,835,48,green,big,'italic','center',385);
  line(right+45,912,w-78,912,ink,3);
  type('TIMETABLE',mid,975,29,ink,small,'bold','center');
  type(ref(s),mid,1050,55,oxide,small,'bold','center');
  let seed=s.seed||183;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  for(let n=0;n<31000;n++)box(random()*w,random()*h,random()*2.83+1,random()*2.64+.37,n%3?'#49350e15':'#fff5bf16');
  g.globalCompositeOperation='destination-out';
  for(let x of [0,w])for(let y=22;y<h;y+=26)ring(x,y,8.2,ink,2,ink);
  for(let y of [0,h])ring(right,y,29,ink,2,ink);
  for(let y=67;y<h-47;y+=24)ring(right,y,3,ink,1,ink);
  g.globalCompositeOperation='source-over';
  const link=el.parentElement?.querySelector('[data-do="keepStub"]');if(link)link.disabled=false
 }
 function download(s,el){
  if(!el)return;
  el.toBlob(file=>{
   if(!file)return;const a=document.createElement('a');a.href=URL.createObjectURL(file);
   a.download='Train-09-'+ref(s)+'-'+s.ending+(s.mail?'-mail'+(s.mail.id+1)+(s.mail.reply?'-'+(1+s.mail.reply.k):''):'')+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  },'image/png')
 }
 return {content,paint,download,plate,data}
})();

/* Scenic trips run the regular train physics, signals, speed limits and
   timetable. This driver never reads or writes a player's scored attempt. */
const Engineer=((D,U)=>{
 'use strict';
 function newWatch(){return {marker:-1,change:0,opened:false}}
 function steer(d,watch){
  const c=D.runs[d.i],gate=U.gate;
  const span=d.i===6&&d.duty.lift<gate.duration;
  const end=span?gate.target:c.length;
  const space=end-d.pos,until=c.from-d.pos;
  const limit=c.speed*D.mph-.845,dist=D.distance(d);
  const target=until>-c.to+c.from&&until<Math.max(35,(17.96*17.96-limit*limit)/(2*c.braking)+42)?limit:17.45;
  if(space<=dist+.078)d.notch=-3;
  else if(d.i===5&&d.pos>=360&&d.pos<480)d.notch=0;
  else if(d.v>target+.54)d.notch=d.v>target+1.46?-3:-1;
  else if(d.v<target-.26)d.notch=d.v<target-2.6?3:1;
  else d.notch=0;
  if(d.i===5&&d.pos>=480&&d.pos<=482&&!(d.duty.ok&2))d.notch=1;
  let effect='';
  if(D.active(d)&&d.blasts<c.horns&&d.delay<=0&&D.sound(d))effect='horn';
  let n=U.index(d);
  if(n>=0&&d.i!==5&&d.i!==6){
   if(watch.marker!==n){watch.marker=n;watch.change=d.seconds+.612;watch.opened=false}
   if(d.seconds>=watch.change&&!watch.opened){
    const side=U.expected(d,n);
    if(side&&U.choose(d,side)){
     effect=effect||['points','lamp','hose','valve','relay','','','relay'][d.i];
     watch.change=d.seconds+.34;
    }
    watch.opened=d.i===3?!U.expected(d,n):d.i===4?!!d.duty.ok:true
   }
  }
  return effect
 }
 return {steer,newWatch}
})(typeof module!=='undefined'&&module.exports?require('./drive.js'):Drive,typeof module!=='undefined'&&module.exports?require('./duty.js'):Duty);
if(typeof module!=='undefined'&&module.exports)module.exports=Engineer;

/* The paper speed recorder. Only a live drive writes frames. A replay
   samples immutable copies and never feeds the simulation or the scorer. */
const Runback=(()=>{
 'use strict';
 function tape(){
  let frames=[],spacing=.085;
  function reset(){frames=[];spacing=.085}
  function write(d,edge=false){
   const tail=frames.at(-1);
   if(tail&&!edge&&!d.done&&d.seconds-tail.seconds<spacing&&d.blasts===tail.blasts&&d.notch===tail.notch&&d.slow===tail.slow&&d.duty?.ok===tail.duty?.ok)return;
   const f={...d,...(d.duty?{duty:{...d.duty}}:{})};
   if(tail?.seconds===d.seconds)frames[frames.length-1]=f;else frames.push(f);
   if(frames.length>6400){
    frames=frames.filter((_,i)=>i%2===0||i===frames.length-1);spacing*=2
   }
  }
  function sample(t){
   if(!frames.length)return null;
   let l=0,r=frames.length-1;
   if(t>=frames[r].seconds)return frames[r];
   if(t<=frames[0].seconds)return frames[0];
   while(l+1<r){const mid=(l+r)>>1;if(frames[mid].seconds<=t)l=mid;else r=mid}
   const a=frames[l],b=frames[r],x=(t-a.seconds)/(b.seconds-a.seconds);
   return {...a,seconds:t,pos:a.pos+(b.pos-a.pos)*x,v:a.v+(b.v-a.v)*x}
  }
  return {reset,write,sample,get frames(){return frames},get ready(){return frames.length>5&&frames.at(-1).done&&frames.at(-1).seconds-frames[0].seconds>1}}
 }
 function read(record,c,D,U){
  const f=record.frames,first=f[0],last=f.at(-1),start=first.seconds,end=last.seconds,duration=end-start;
  const metrics=D.metrics(last),job=U.tours[c.i];
  const over=f.find(v=>!v.slow),top=f.reduce((m,a)=>a.pos>=c.from&&a.pos<c.to?Math.max(m,a.v/D.mph):m,0);
  const byYard=x=>(f.find(v=>v.pos>=x)||last).seconds;
  const timeFor=(p)=>Math.max(start,Math.min(end,p-1.7));
  const horns=f.filter((v,i)=>i&&v.blasts>f[i-1].blasts);
  const late=f.find(v=>v.pos>c.to&&v.notch===-3&&D.target(v).inside&&!D.target(v).lift);
  const lost=f.find(v=>v.pos>c.to&&v.pos+D.distance(v)>c.length+D.tolerance(v));
  const lead=byYard(c.whistle-c.window),lateBrake=lost||late;
  const side=n=>n===1?'right':'left';
  const praise=metrics.seal?[
   'You lined up the '+side(U.yard(last))+' siding before the points locked.',
   'You dipped for the other engine and brought the beam back after the last car passed.',
   'You put out the '+side(U.fire(last,0))+' fire first, then the '+side(U.fire(last,1))+' fire.',
   'Both gates held. The pump was inside the 4–6 bar range at each reading.',
   'The tower heard all three marks in reverse order. You sent '+[...last.duty.code].map(v=>v==='0'?'short':'long').join(', ')+'.',
   'You crossed the insulated joints without power and picked up the line again at the blue light.',
   'You stopped in the striped zone and gave the pilot time to lower the bridge.',
   'Both 1983 signals reached the keeper. You blocked the copy from 1953.'
  ][c.i]:'';
  const shots=[
   ['Horn',metrics.horn===1,timeFor(lead),metrics.horn===1?'You gave '+(c.horns===1?'the crossing signal':'both blasts')+' inside the whistle boards.':c.horns===2?'Wait for the W board, then give two separate blasts at least half a second apart.':'Wait for the W board. Give one blast before you reach the crossing.'],
   ['Limit',metrics.slow===1,timeFor(over?.seconds??byYard(c.from)),(top>0?'Peak in the '+c.speed+' mph section was '+top.toFixed(1)+' mph. ':'')+(metrics.slow===1?'You cleared the restriction.':'Finish slowing before the amber board. Coast until you reach green.')],
   ['Seal',metrics.seal,timeFor(byYard(last.i===7&&!metrics.seal&&last.duty?U.limits[7][2*[0,1,2].find(k=>!(last.duty.ok&(1<<k)))]??job.start:job.start)),metrics.seal?praise:U.miss(last)+'. '+job.lesson],
   ['Stop',metrics.stop===1,timeFor(lateBrake?.seconds??Math.max(start,end-5)),metrics.stop===1?(Math.abs(metrics.offset)<=1?'Right on the mark.':Math.abs(metrics.offset)+' yd '+(metrics.offset<0?'short.':'past.')+' Within the stopping band.'):(D.overrun(last).speed+' mph at cutoff. Full brake projected '+D.overrun(last).past+' yd past. Select B3 as the estimate enters the band.')]
  ].filter((a,i)=>i!==2||first.duty).filter(([name])=>name==='Stop'||(name==='Horn'?c.whistle:name==='Seal'?job.end:c.to)>first.pos);
  return {start,end,duration,shots,horns,byYard,metrics,first,last}
 }
 function begin({record,c,D,U,control,icon,root,draw,side,change,exit}){
  const info=read(record,c,D,U),{start,end,duration,shots,byYard}=info;
  const pct=t=>(t-start)*100/duration;
  const tick=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')+'.'+Math.floor(t*10)%10;
  const x=t=>Math.min(1000,Math.max(0,pct(t)*10)).toFixed(1);
  const y=v=>(81-Math.min(69,v)*1.06).toFixed(1);
  const route=record.frames.filter((v,i,l)=>i===0||i===l.length-1||i%Math.max(1,Math.floor(l.length/460))===0).map(v=>x(v.seconds)+','+y(v.v/D.mph)).join(' ');
  const from=x(byYard(c.from)),to=x(byYard(c.to)),ceiling=y(c.speed);
  const curve=`<svg viewBox="0 0 1000 88" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient x1="0%" y1="0%" x2="0%" y2="100%" id="rb-tint"><stop stop-color="#85e1c7" stop-opacity=".39"/><stop offset="1" stop-color="#57cda5" stop-opacity=".02"/></linearGradient></defs>
   <g stroke="#698578" stroke-opacity=".35">${Array.from({length:20},(_,i)=>'<path d="M'+i*50+' 0v88"/>').join('')}<path d="M0 18h1000M0 39h1000M0 60h1000M0 81h1000"/></g>
   <path fill="#e1a24426" d="M${from} ${ceiling}V86H${to}V${ceiling}Z"/><path d="M${from} 0V${ceiling}H${to}V0" stroke="#fcb657" stroke-width="2" stroke-dasharray="5 4" fill="none"/>
   <polygon points="0,88 ${route} 1000,88" fill="url(#rb-tint)"/><polyline points="${route}" fill="none" stroke="#a0ecd6" stroke-width="2.1" vector-effect="non-scaling-stroke"/>
   ${info.horns.map(v=>'<path stroke="#e6cd9b" stroke-width="3" d="M'+x(v.seconds)+' 6V81"/>').join('')}</svg>`;
  let playing=false,time=start,rate=1,lastTime=-1,which=-1;
  root.innerHTML=`<div class="rb-corner"><div><span>Run replay</span><strong id="rb-film"></strong></div>
   <div>${control('rbCamera','View','rb-lit')+control('rbFlip','Other side','rb-lit')+control('rbExit','Results '+icon('arrow',16),'primary')}</div></div>
   <div class="rb-tape">
   <div class="rb-reading"><div><b id="rb-speed"></b> <span>mph</span> <em id="rb-brake"></em></div><span id="rb-stop"></span><time id="rb-time"></time></div>
   <div class="rb-paper">${curve}<i></i><input id="rb-range" type="range" aria-label="Scrub through the drive" min="${start}" max="${end}" step="any" value="${time}"></div>
   <div class="rb-touches">
    <div>${control('rbPlay',icon('play',17)+' Play','rb-lit')+control('rbRate','1×','rb-lit','aria-label="Change replay speed"')}</div>
    <div class="rb-checks">${shots.map(([name,ok],j)=>control('rb'+j,icon(ok?'check':'x',15)+name,'rb-mark'+(ok?' good':' miss'),'aria-label="Review '+name+(ok?' passed':' missed')+'"')).join('')}</div>
   </div>
   <p id="rb-coach" aria-live="polite"></p></div>`;
  const $=sel=>root.querySelector(sel);
  const range=$('#rb-range'),thumb=$('.rb-paper i');
  const set=(q,t)=>{if($(q).textContent!==t)$(q).textContent=t};
  function paint(){
   const frame=record.sample(time);
   const word=frame.notch===0?'Coast':frame.notch>0?'P'+frame.notch:'B'+(-frame.notch),dist=c.length-frame.pos;
   set('#rb-brake',word);set('#rb-speed',(frame.v/D.mph).toFixed(1));set('#rb-time',tick(time)+' / '+tick(end));
   set('#rb-stop',D.yards(dist)+(dist>=0?' yd to stop':' yd past'));
   range.value=String(time);range.setAttribute('aria-valuetext',tick(time)+' at '+Math.round(frame.v/D.mph)+' mph');
   thumb.style.left=pct(time)+'%';
   const v=draw(frame);set('#rb-film',v);
   $('[data-cab=rbFlip]').hidden=v==='Cab';
   set('[data-cab=rbFlip]',v==='Coach'?'Next seat':'Other side');lastTime=time
  }
  function play(enabled){
   playing=enabled;
   $('[data-cab=rbPlay]').innerHTML=icon(playing?'pause':'play',17)+(playing?' Pause':' Play')
  }
  function focus(j=-1){
   which=j;
   set('#rb-coach',j<0?(start>.02?'Recording starts when you resumed. ':'')+'Drag the tape to inspect your speed. The gold line marks the speed limit. Choose a check to jump there.':shots[j][3]);
   [...root.querySelectorAll('.rb-mark')].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===j)))
  }
  function seek(v,j=-1){play(false);focus(j);time=D.limit(v,start,end);paint()}
  range.addEventListener('input',()=>seek(Number(range.value)));
  function act(k){
   if(k==='rbExit'||k==='quit'||k==='escape'){play(false);exit();return}
   if(k==='rbPlay'||k==='pause'){if(time>=end-.0001)time=start;play(!playing)}
   if(k==='rbRate'){rate=rate===1?2:rate===2?.5:1;set('[data-cab=rbRate]',rate+'×')}
   if(k==='cycle'||k==='rbCamera'){change();paint()}
   if(k==='side'||k==='rbFlip'){side();paint()}
   if(/^rb[0-3]$/.test(k)){const n=Number(k.slice(2));if(shots[n])seek(shots[n][2],n)}
  }
  function loop(dt){
   if(playing){
    time=Math.min(end,time+dt*rate);
    if(which>=0&&time>shots[which][2]+9)focus(-1);
    if(time>=end)play(false)
   }
   if(lastTime!==time)paint()
  }
  function key(e){
   const k=e.key.toLowerCase();
   if((k===' '||k==='enter')&&e.target.tagName==='BUTTON')return;
   const cmd={escape:'rbExit',' ':'rbPlay',p:'rbPlay',t:'rbCamera',f:'rbFlip',r:'rbRate'}[k];
   if(cmd){e.preventDefault();if(!e.repeat)act(cmd)}
   else if(k==='arrowright'||k==='arrowleft'){e.preventDefault();seek(time+(k==='arrowright'?1:-1)*(e.shiftKey?5:.5))}
  }
  focus(-1);paint();$('[data-cab=rbPlay]').focus({preventScroll:true});
  return {act,loop,paint,key,pause:()=>play(false)}
 }
 return {tape,read,begin}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Runback;

/* Cab controller is separate from the dispatch desk. A campaign drive can be
   resumed at the departure report. Free runs never write a campaign slot. */
const Cab=(()=>{
 'use strict';
 const m=Drive.mph;
 const label=n=>n===0?'Coast':n<0?'B'+-n:'P'+n;
 const stamp=n=>String(n+1).padStart(2,'0');
 const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
 const target=i=>Rail.stops[i+1];
 const control=(cmd,html,cls='',extra='')=>`<button type="button" data-cab="${cmd}" class="${cls}" ${extra}>${html}</button>`;
 function dial(){
  const mark=(v,r)=>{const a=(-130+260*v/70)*Math.PI/180;return [110+r*Math.sin(a),110-r*Math.cos(a)]};
  const ticks=[];
  for(let j=0;j<=70;j++){
   let from=mark(j,93),to=mark(j,j%10===0?77:j%5===0?81:87),txt=mark(j,63.5);
   ticks.push(`<path d="M${from[0]} ${from[1]}L${to[0]} ${to[1]}" stroke-width="${j%5===0?2.65:1}" stroke="${j>60?'#e17650':'#cdc5a1'}"/>`);
   if(j%10===0)ticks.push(`<text x="${txt[0]}" y="${txt[1]+6}">${j}</text>`)
  }
  return `<svg class="speedFace" viewBox="0 0 220 220" aria-hidden="true">
   <defs><linearGradient id="rim" x1=".1" y1=".05" x2=".76" y2=".94">
    <stop stop-color="#75807c"/><stop offset=".17" stop-color="#433c2e"/><stop offset=".42" stop-color="#847356"/><stop offset=".58" stop-color="#7e735d"/><stop offset=".83" stop-color="#211f1c"/><stop offset="1" stop-color="#464a42"/></linearGradient>
    <radialGradient id="face" cx=".5" cy=".65" r=".6"><stop stop-color="#232b25"/><stop offset=".76" stop-color="#171b18"/><stop offset=".88" stop-color="#282821"/><stop offset="1" stop-color="#080a09"/></radialGradient>
   </defs>
   <circle cx="110" cy="110" r="108" fill="#060a0b" stroke="#747570"/>
   <circle cx="110" cy="110" r="104" fill="url(#rim)" stroke="#9a937f"/>
   <circle cx="110" cy="110" r="97" fill="url(#face)" stroke="#0b0c0a" stroke-width="4"/>
   ${ticks.join('')}
   <text x="110" y="78" font-size="12" letter-spacing="2">MPH</text>
   <g id="speedNeedle"><path d="M109 19h2l3.3 109h-8.6z" fill="#ff7d4f" stroke="#ffbf76" stroke-width=".65"/></g>
   <circle cx="110" cy="110" r="11" fill="#222b29" stroke="#998263" stroke-width="3"/>
   <rect x="79" y="141" width="62" height="31" rx="3" stroke="#565c50" fill="#0d100f"/><text id="speedDigits" x="110" y="165" font-size="27">34</text>
   <path d="M23 70Q44 17 101 16Q144 13 179 49Q96 23 23 70" fill="#fcf9bb0c"/>
  </svg>`
 }
 function finishMarks(d,a){
  const lamps=d.i===7&&d.duty?[0,1,2].map(j=>{
   const truth=Duty.beacon(d,j)>0,ok=!!(d.duty.ok&(1<<j)),word=({F:'Flashed',B:'Blocked',0:'No reply'})[d.duty.lamps?.[j]];
   return '<span class="'+(ok?'green':'missed')+'"><b>'+(j+1)+' · '+(truth?'1983':'1953')+'</b>'+(word||(ok?'Correct':'Missed'))+' '+(ok?'✓':'×')+'</span>'
  }):[];
  const lampLine=lamps.length?'<div class="cab-lamps">'+lamps.join('')+'</div>':'';
  const detail=a.smooth?'Smooth stop · Three stars within 3 yd':a.stars!==3?'':d.approach===1?'Smooth stop goal · Try B2 or less for the final 120 yd.':d.approach===2?'Smooth stop goal · Keep rolling for the final 120 yd.':d.approach===0?'Smooth stop goal · Aim within 3 yd of the line.':'';
  return lampLine+(detail?'<div class="cab-steady '+(a.smooth?'green':'')+'">'+detail+'</div>':'')
 }
 function routeBests(record){
  if(!record)return '';
  let labels=[];
  if(record.smooth===true)labels.push('Smooth');
  if(Number.isSafeInteger(record.closest))labels.push('Best '+record.closest+' yd');
  if(Number.isSafeInteger(record.cleanSec))labels.push(record.cleanSec+' s clean');
  return labels.length?'<span class="cab-bests">'+labels.join(' · ')+'</span>':''
 }
 function menu(record){
  const total=Drive.runs.reduce((a,v,j)=>a+(record[j]?.stars||0),0);
  const seals=Drive.runs.filter(r=>record[r.i]?.seal).length;
  return `<p>Drive the final stretch into each station. These practice runs leave your journey unchanged.</p><details class="cab-goal"><summary>Smooth stops · ${Drive.runs.filter(c=>record[c.i]?.smooth===true).length} / 8</summary><p>For the last 120 yards, keep rolling and use at most B2. Stop within three yards with all three stars. The line also records your closest safe stop and your best clean time with three stars and a dispatcher’s seal.</p></details>
   <div class="cabPass"><div>${total===24?'Chief engineer':total>=12?'Line engineer':'Apprentice'}</div><b class="sealCount">◆ ${seals} / 8 seals</b><b>★ ${total} / 24</b></div>
   <div class="cabGrid">${Drive.runs.map((c,j)=>
    `<button data-do="freerun:${j}" style="--distant:var(--cab${j},var(--${c.sky}))"><span class="eyebrow">${stamp(j)} &nbsp; / &nbsp; ${target(j).name}</span>
     <span class="routeDesign">${c.title}</span>${j===2?'<span class="threeLines">3 lines</span>':''}${record[j]?.seal?'<span class="caseSeal">◆ &nbsp; Seal earned</span>':''}<span class="tripScore" aria-label="${record[j]?.stars||0} of 3 stars">${stars(record[j]?.stars||0)}</span>${routeBests(record[j])}</button>`
   ).join('')}</div>`;
 }
 function open(cfg){
  const {app,options,campaign,i,save:doSave,exit,score,accept,mute,expand,icon}=cfg;
  const fresh=()=>Drive.make(i,cfg.code,cfg.story),job=Duty.tours[i],shift=cfg.shift;
  const dest=shift||target(i);
  const routeNumber=shift?()=>stamp([0,5,6,20,22,23,24,25].indexOf(shift.number)):stamp;
  let d=cfg.restore||fresh(),c=shift?ReturnRail.course(Drive.runs[i],shift):Drive.runs[i],run='ready',scene=null,alive=true,anim=0,last=0,lastPaint=0,lastSave=0,lastMix=0,lastHud=0,stage='first';
  let arrival=0,lastOrder='',lastDuty='',lastGrade=0,camera=null;
  let replay=null;const paper=Runback.tape();paper.write(d);
  const startState=cfg.restore?.done?'finish':cfg.restore?'pause':'ready';
  const listen=new AbortController(),on=(target,name,fn)=>target.addEventListener(name,fn,{signal:listen.signal});
  const $=selector=>app.querySelector(selector);
  const text=(q,value)=>{const el=$(q);if(el&&el.textContent!==String(value))el.textContent=value};
  const meter=n=>(100*Drive.limit(n/c.length,0,1)).toFixed(3)+'%';
  const useKey=(k,words)=>`<kbd>${k}</kbd> ${words}`;
  // The four moving lenses use the same scene and route as the cab.
  const views=['Cab','Trackside','High view','Coach'];
  let lens=0,seating=0,scenic=false,trip=null,rate=1,showBadge=0;
  const save=o=>{if(!scenic)doSave(o)};
  const switchLens=n=>{
   lens=(n+views.length)%views.length;
   const el=$('.cab');el.dataset.view=String(lens);
   const key=$('[data-cab="cycle"]');
   if(key){key.title='View · '+views[lens]+' (T)';key.setAttribute('aria-label','Change view. Current view '+views[lens]);key.setAttribute('aria-pressed',String(lens!==0))}
   const badge=$('#viewTitle');
   if(badge){
    badge.textContent=views[lens];badge.hidden=false;
    clearTimeout(showBadge);showBadge=setTimeout(()=>{badge.hidden=true},1680);
   }
   const sv=$('[data-cab="cycleRide"]');
   if(sv)sv.textContent=views[lens]+'  ›';
   for(let a of app.querySelectorAll('[data-cab=side]')){
    a.hidden=lens===0;a.textContent=lens===3?'Seat '+(seating%6+1):'Flip'
   }
   // Frame construction happens at the next draw. Never charge the
   // first frame of a new camera against the player's driving time.
   last=0;lastPaint=0
  };
  const liveLens=()=>{
   if(lens===0)return null;
   const shot={angle:lens,clear:true,flip:false,pan:0,pitch:0,zoom:1,rolling:true};
   if(lens===3){
    const k=seating%6;
    shot.flip=k>=3;
    const b=k%3;
    if(b>0){shot.pan=b===1?-.361:.361;shot.zoom=window.innerWidth<window.innerHeight?1.26:1.857;shot.pitch=.044}
    else {shot.zoom=1.052;shot.pitch=.029}
   }else shot.flip=seating%2===1;
   return shot
  };
  function windowSeat(){
   trip=Engineer.newWatch();scenic=true;
   $('.cab').classList.add('scenic');seating=0;d=fresh();
   show('live');switchLens(1);scene.resize()
  }
  function scenicControls(){
   return `<div class="rideTools" aria-label="Scenic trip">
   <div class="rideLabel"><em>With ${shift?'Alma':'Boone'}</em><strong>${dest.name}</strong></div>
   <div class="rideBtns">
    ${control('cycleRide','Trackside  ›','optical','title="Change view (T)"')}
    ${control('side','Flip','optical','title="Other side or next seat (F)"')}
    ${control('rideRate','1×','optical','title="Playback speed (R)"')}
    ${control('rideEnd',campaign?'Skip ride':'Routes','optical','title="End scenic ride"')}
   </div>
   <div class="rideTrack"><i></i></div></div>`
  }
  function restartDrive(){
   scenic=false;$('.cab').classList.remove('scenic');rate=1;seating=0;
   d=fresh();paper.reset();paper.write(d);stage='first';arrival=0;lastOrder='';lastGrade=0;switchLens(0);save(d);show('live');scene.resize()
  }
  function scenicStep(dt){
   let end=dt*rate;
   while(end>.000001&&!d.done){
    const t=Math.min(end,1/90);
    const fx=Engineer.steer(d,trip);
    if(fx&&rate<4)Sound.fx(fx);
    Drive.tick(d,t);end-=t
   }
   const bar=$('.rideTrack i');if(bar)bar.style.width=meter(d.pos)
  }
  function stateMusic(){Sound.start(options);Sound.change('drive');Sound.drive(d,run!=='live')}
  function screen(){
   app.innerHTML=`<main class="cab" data-view="0" data-mode="ready">
    <div id="cabTop" class="cabTop">
     <div class="cabName">${icon('train',22)}<span>NCR &nbsp;${shift?'12':'09'}</span></div>
     <div class="cabRoute"><strong>${c.title}</strong> ${icon('arrow',16)} <span>${dest.name}</span></div>
     <div class="utilities">${control('cycle',icon('turn',20),'iconbutton','aria-label="Change moving view" title="Change view (T)"')+control('photo',WindowSeat.glyph,'iconbutton','aria-label="Photo mode" title="Photo mode (V)"')+control('mute',icon(options.muted?'mute':'sound'),'iconbutton','aria-label="Toggle sound"')+control('full',icon('full'),'iconbutton expand','aria-label="Fullscreen"')+control('pause',icon('pause'),'iconbutton','aria-label="Pause drive"')}</div>
    </div>
    <div class="windscreen">
     <canvas id="trackScene" role="img" aria-label="Track ahead at ${dest.name}"></canvas>
     <span id="viewTitle" role="status" hidden></span><div class="paneLight"></div><div class="pillar pLeft"></div><div class="pillar pRight"></div>
     <div class="monitor" id="cabOrder"><i></i><div><strong id="taskText"></strong><span id="taskNote"></span></div></div>
     <section class="cabWire" aria-label="Dispatch radio" hidden>
      <div class="wireRow"><b id="wireHeading"></b><span id="wireTag"></span></div>
      <div id="wireInstruction" role="status"></div>
      <div class="wireBtns">${control('port','Q','wireKey')+control('starboard','E','wireKey')}</div>
      <div class="wireProgress"><i></i></div>
     </section>
     <div class="windTags"><span>${routeNumber(i)} &nbsp; / &nbsp; 08</span> <span>Due ${dest.time} • ${c.weather}</span></div>
    </div>
    <div class="driverDesk">
     <div class="cabBezel"></div>
     <div class="speedGauge">${dial()}<div id="velocity" class="srSpeed"></div></div>
     <div class="measurements">
      <div class="trackhead"><span>${icon('rail',15)} <b id="stopName">Platform</b></span><span id="distanceTo"></span></div>
      <div class="lineMeter" role="progressbar" aria-label="Progress to platform" aria-valuemax="${c.length}" aria-valuemin="0" aria-valuenow="0">
       <div id="traveled"></div>
       <i class="whistleWindow" style="left:${meter(c.whistle-c.window)};width:${meter(c.window)}"></i>
       <i class="speedWindow" style="left:${meter(c.from)};width:${meter(c.to-c.from)}"></i>
       ${d.duty?`<i class="orderWindow" style="left:${meter(job.start)};width:${meter(job.end-job.start)}"></i>`:''}
       <i class="brakeWindow" style="right:0;width:${meter(Drive.tolerance(d))}"></i>
       <div id="nextMark"></div><div id="stopMark"></div></div>
      <div class="dutyLights"><span id="bellGrade"><i></i>Horn <b></b></span><span id="speedGrade"><i></i>${c.speed} mph</span><span id="stopGrade"><i></i>Stop</span>${d.duty?'<span id="sealGrade"><i></i>Seal</span>':''}</div>
      <div class="brakeRead"><span>Full brake</span><b id="stoppingAt"></b></div>
     </div>
     <div class="switchPlate">
      <div class="controllerLabel"><span>Train brake</span><b id="throttleName"></b><span>Power</span></div>
      <div class="notches">${[-3,-2,-1,0,1,2,3,4].map(r=>control('n'+r,label(r),r<0?'redKey':r>0?'greenKey':'idleKey',`aria-label="${r<0?'Brake '+-r:r===0?'Coast':'Power '+r}"`)).join('')}</div>
      <div class="driveControls">${control('lower',icon('minus',16)+' Brake','notchKey')+control('horn',icon('sound',18)+' Horn','hornKey')+control('higher','Power '+icon('plus',16),'notchKey')}</div>
      <div class="keyInstructions">${useKey('↑ ↓','Notch')+useKey('B','Full brake')+useKey('C','Coast')+useKey('Space','Horn')}</div>
     </div>
    </div>
    ${scenicControls()}<section class="rb-recorder" aria-label="Run replay" hidden></section>
    <div class="cameraTools" hidden aria-label="Photo controls"></div>
    <div id="briefing" class="driveCover"><span class="eyebrow">Preparing the cab…</span></div></main>`;
   window.scrollTo(0,0)
  }
  function wire(){
   const order=Duty.radio(d),box=$('.cabWire');
   box.hidden=!order;
   const grade=Duty.grade(d),seal=$('#sealGrade');
   if(seal)seal.dataset.state=grade;
   if(run==='live'&&grade!==lastGrade&&grade)Sound.fx(grade>0?'ok':'bad');
   lastGrade=grade;
   if(!order){lastOrder='';return}
   box.classList.toggle('sealed',!!order.good);box.classList.toggle('missed',!!order.bad);
   text('#wireHeading',order.title);text('#wireInstruction',order.note);text('#wireTag',order.tag);
   const mark=order.title+Duty.index(d);
   if(run==='live'&&mark!==lastOrder&&!grade)Sound.fx('radio');
   lastOrder=mark;
   $('.wireBtns').hidden=!order.keys;
   if(order.keys){
    const words=order.keys.join('');
    for(let j=0;j<2;j++){
     let el=$(j?'[data-cab="starboard"]':'[data-cab="port"]');
     if(words!==lastDuty)el.innerHTML=useKey(j?'E':'Q',order.keys[j]);
     el.setAttribute('aria-pressed',String(order.selected===(j?1:-1)))
    }
    lastDuty=words
   }
   $('.wireProgress i').style.width=(100*(1-order.pos))+'%';
  }
  function hud(){
   wire();
   const aim=Drive.target(d),{dist,delta}=aim;
   let mph=d.v/m,gs=Drive.metrics(d);
   let [main,note,tone]=Drive.prompt(d);
   let speed=Math.round(mph);
   $('#speedNeedle').setAttribute('transform','rotate('+(-130+260*mph/70)+' 110 110)');
   text('#speedDigits',speed);text('#velocity',speed+' mph');
   text('#taskText',main);text('#taskNote',note);$('#cabOrder').className='monitor '+tone;
   text('#stopName',aim.lift?'Bridge zone':'Platform');
   text('#distanceTo',aim.lift&&!dist?'Inside':Drive.yards(dist)+' yd'+(dist<0?' past':''));
   const windowEl=$('.brakeWindow');
   if(windowEl.dataset.stop!==(aim.lift?'lift':'platform')){
    windowEl.dataset.stop=aim.lift?'lift':'platform';
    windowEl.style.left=meter(aim.begin);windowEl.style.width=meter(aim.width);windowEl.style.right='auto'
   }
   let line=$('.lineMeter');line.setAttribute('aria-valuenow',Math.min(c.length,Math.round(d.pos)));
   $('#traveled').style.width=meter(d.pos);$('#nextMark').style.left=meter(d.pos);
   $('#stopMark').style.left=meter(d.pos+Drive.distance(d));
   $('#stopMark').className=aim.far?'far':aim.inside?'inside':'';
   $('#bellGrade').dataset.state=gs.horn;$('#speedGrade').dataset.state=gs.slow;$('#stopGrade').dataset.state=gs.stop;
   text('#bellGrade b',d.blasts+'/'+c.horns);
   text('#stoppingAt',aim.inside?aim.lift?'In zone':'On target':Math.max(1,Drive.yards(delta))+' yd '+(aim.far?'past':'short'));
   $('.brakeRead').classList.toggle('aligned',aim.inside);
   $('.brakeRead').classList.toggle('overrun',aim.far);
   text('#throttleName',d.notch>0?'Power '+d.notch:d.notch<0?'Brake '+-d.notch:'Coasting');
   for(let el of app.querySelectorAll('.notches button')){
    let now='n'+d.notch===el.dataset.cab;
    if(el.getAttribute('aria-pressed')!==String(now))el.setAttribute('aria-pressed',String(now))
   }
   $('.hornKey').classList.toggle('call',Drive.active(d)&&d.blasts<c.horns);
   $('.hornKey').classList.toggle('blowing',d.delay>.23);
   const task=Drive.active(d)?'horn':d.pos>=c.from&&d.pos<=c.to?'limit':tone==='ok'?'brake':'run';
   if(run==='live'&&stage!==task&&['horn','brake','limit'].includes(task))Sound.fx('lock');
   stage=task
  }

  const goHome=()=>control('quit',shift?'Return to orders':campaign?'Return to train':'All routes','bare');
  function show(type){
   if(run==='photo'&&type==='lost')camera.close();
   run=type;$('.cab').dataset.mode=type;scene?.resize();
   const main=$('#briefing'),paused=type==='pause';
   const toggle=$('[data-cab="pause"]');
   toggle.innerHTML=icon(paused?'play':'pause');toggle.setAttribute('aria-label',paused?'Resume drive':'Pause drive');
   toggle.disabled=!['live','pause'].includes(run);$('[data-cab="photo"]').disabled=type==='lost';
   $('.cabWire').inert=type!=='live';$('.driverDesk').inert=type!=='live';main.hidden=type==='live';
   if(type==='live'){main.innerHTML='';last=0;stateMusic();hud();save(d);return}
   Sound.drive(d,true);
   let title,body,actions,pre=c.title+' / '+dest.name;
   if(type==='lost'){
    title='Cab view unavailable';
    body='<p>This view needs WebGL 2 with graphics acceleration. You can ride with the crew and play the full story.</p>';
    actions=campaign?control('boone',shift?'Ride with Alma':'Ride with Boone','primary')+goHome():control('backmenu','Main menu','primary');
   }else if(scenic){
    const finish=type==='finish';
    title=finish?dest.name:'Scenic trip paused';
    pre='Window seat · '+(shift?'Alma':'Boone')+' at the controls';
    body=`<p>${finish?'The doors open. The crew will see to the train.':'T changes the view. F moves you to another seat or the other side. R changes speed. V takes a photograph.'} This trip is unscored.</p>`;
    actions=(finish?control('rideEnd',campaign?(shift?'Return to orders':'Continue journey'):'All routes','primary'):control('take','Resume trip','primary'))+control('retry','Drive it yourself','secondary')+control('trainShot',WindowSeat.glyph+' Photo','secondary')+(finish?'':goHome());
   }else if(type==='finish'){
    let a=Drive.metrics(d);const record=score(i,a);
    title=a.stop===1&&Math.abs(a.offset)<=1?'Right on the mark':a.stars===3&&a.seal?'Clear all the way':a.stop===1?'Safe at the platform':'Past the stop mark';
    pre=dest.name+' / '+a.seconds+' sec';
    body=`<div class="goldMarks">${stars(a.stars)}</div><div class="resultRows">
     ${[[a.horn,'Crossing horn',d.blasts+' of '+c.horns+(c.horns>1?' blasts':' blast')],[a.slow,'Speed restriction',a.slow===1?'Kept to '+c.speed+' mph':'Limit exceeded'],[a.stop,'Platform',a.stop!==1?Drive.overrun(d).speed+' mph at cutoff':a.offset===0?'On the mark':Math.abs(a.offset)+' yd '+(a.offset>0?'past':'short')],...(d.duty?[[a.seal?1:-1,job.name,a.seal?job.pass:Duty.miss(d)]]:[])].map(([x,k,v])=>`<div class="${x===1?'green':''}">${icon(x===1?'check':'x',19)}<b>${k}</b><span>${v}</span></div>`).join('')}</div>
     ${finishMarks(d,a)}${a.stop===1?'':'<p class="passed-stop">The run ended at the far edge of the stopping zone. At that speed, full brake would have taken you about <b>'+Drive.overrun(d).past+' yd past</b> the mark.</p>'}
     <p class="cardBonus">${shift?(a.seal?cfg.bonus:'No supplies lost. The next order is yours.'):campaign?(a.stars===3?cfg.bonus:'Boone takes over for the next leg. No supplies lost.')+(a.seal?(cfg.echo?' Seal earned · −1 echo.':' Seal earned.'):''):record===24?'Chief engineer · all 24 stars earned.':'Best across all approaches · '+record+' / 24 stars'}</p>`;
    actions=control('accept',shift?'Return to orders':campaign?'Continue journey':i===7?'All routes':'Next drive','primary')+(paper.ready?control('review',icon('play',16)+' Replay','secondary','aria-label="Replay this drive"'):'')+control('retry','Retry','secondary')+control('trainShot',WindowSeat.glyph+' Train','secondary','aria-label="Photograph your train"')+(campaign||i===7?'':goHome());
   }else{
    title=paused?'Drive paused':c.title;
    pre=`${shift?'Train Twelve':campaign?'Journey':'Free drive'} &nbsp; / &nbsp; Approach to ${dest.name}`;
    const rider=cfg.formation?.flags||{};
    const routeNote=i===2?['The upper trestle runs above the river.','Our train is on the lower iron truss.','The quarry walls are close on both sides.'][cfg.formation?.crossing??0]:i===1&&rider.worker?'The bridge worker points to a second track on the left.':i===3&&rider.hands?'The signal hands have marked the safe pressure range.':i===5&&rider.warning?'Mara keeps the cut tape ready for the far gate.':'';
    body=`<p>${routeNote?routeNote+' ':''}${c.brief}</p><div class="lessons">
     <div>${icon('sound')}<span><b>Horn</b> &nbsp; ${c.horns===2?'Two blasts':'One blast'} after the W board. ${railwayTouchPhone?"Wait for the horn button to light up, then tap Horn.":"Wait for the horn button to light up, then press Space or Horn."}</span></div>
     <div>${icon('time')}<span><b>${c.speed} mph</b> &nbsp; Stay under the limit from the amber signal to the green signal.</span></div>
     ${d.duty?`<div class="lessonHighlight">${icon('radio')}<span><b>${job.name}</b> &nbsp; ${job.lesson} ${i===5||i===6?'Use the train controls.':railwayTouchPhone?'Tap the matching radio key.':'Use Q / E or tap the radio keys.'}</span></div>`:''}
     <div>${icon('pin')}<span><b>Stop within ${Drive.yards(Drive.tolerance(d))} yd</b> &nbsp; ${railwayTouchPhone?"Tap B3 when the brake estimate turns green. Leave it there until the train stops.":"Press B or B3 when the brake estimate turns green. Hold the setting until the train stops."}</span></div>
     </div><p class="thinTip">${railwayTouchPhone?"Choose a power or brake setting below the window. The controls at the top change the view, take a photo, mute or pause.":"Tap ↑ or ↓ to change power and brake. C coasts. Esc pauses. T changes view. V takes a photo."} ${shift?'The dispatcher’s seal earns extra wire.':campaign?'Three stars earn a supply bonus.':'Earn 24 stars and all eight seals.'}</p>`;
    actions=control('take',paused?'Resume drive':'Take controls','primary')+(paused?control('retry','Restart','secondary'):control('scenic','Window seat','secondary','title="Ride with the crew without scoring"'))+goHome();
    if(!paused)body+='<p class="rideHint">Window seat lets '+(shift?'Alma':'Boone')+' drive. No score or bonus.</p>';
   }
   main.innerHTML=`<section class="driverCard" role="dialog" aria-label="${title}" tabindex="-1"><div class="eyebrow">${pre}</div><h2>${title}</h2>${body}<div class="driverActions">${actions}</div></section>`;
   main.querySelector('.driverCard').focus({preventScroll:true});
  }
  function playback(){
   if(run!=='finish'||scenic||!paper.ready||!scene)return;
   const priorLens=lens,priorSeat=seating,root=$('.rb-recorder');
   run='review';$('.cab').dataset.mode=run;$('#briefing').hidden=true;
   $('.cabTop').inert=true;root.hidden=false;lens=1;seating=0;switchLens(lens);scene.resize();
   replay=Runback.begin({record:paper,c,D:Drive,U:Duty,control,icon,root,
    change:()=>{seating=0;switchLens(lens+1);scene.resize()},
    side:()=>{seating=(seating+1)%6;switchLens(lens)},
    draw:frame=>{scene.draw(frame,frame.seconds,liveLens());return views[lens]},
    exit:()=>{
     replay=null;run='finish';$('.cab').dataset.mode=run;root.replaceChildren();root.hidden=true;
     $('#briefing').hidden=false;$('.cabTop').inert=false;seating=priorSeat;switchLens(priorLens);
     scene.resize();scene.draw(d,d.seconds,liveLens());last=lastPaint=0;
     $('[data-cab=review]')?.focus({preventScroll:true})
    }
   });
   scene.resize();replay.paint();
  }
  function controlAction(cmd){
   if(!alive)return;
   Sound.start(options);
   if(cmd==='mute'){mute();$('[data-cab="mute"]').innerHTML=icon(options.muted?'mute':'sound');return}
   if(cmd==='full'){expand();return}
   if(run==='review'){replay?.act(cmd);return}
   if(cmd==='review'){playback();return}
   if(run==='photo'){camera.action(cmd);return}
   if((cmd==='photo'||cmd==='trainShot')&&scene&&['ready','live','finish','pause'].includes(run)){
    if(run==='live')save(d);
    Sound.drive(d,true);
    const prev=run;
    run='photo';$('.cab').dataset.mode=run;
    $('.cabWire').inert=true;$('.driverDesk').inert=true;$('#briefing').hidden=true;
    camera.enter(prev);if(cmd==='trainShot')camera.action('view1');else if(lens){camera.action('view'+lens);if(liveLens().flip)camera.action('cameraFlip');Object.assign(camera.lens,liveLens());camera.sync()}return
   }
   if(cmd==='scenic'&&run==='ready'){windowSeat();return}
   if(cmd==='rideEnd'&&scenic){if(campaign)accept(null);else exit(false);return}
   if((cmd==='cycle'||cmd==='cycleRide')&&run==='live'){
    seating=0;switchLens(lens+1);return
   }
   if(cmd==='side'&&run==='live'&&lens){seating=(seating+1)%6;switchLens(lens);return}
   if(cmd==='rideRate'&&scenic&&run==='live'){rate=rate===1?2:rate===2?4:1;text('[data-cab="rideRate"]',rate+'×');return}
   if(cmd==='pause'){if(run==='live'){save(d);show('pause')}else if(run==='pause')show('live');return}
   if(cmd==='take'){show('live');return}
   if(cmd==='quit'||cmd==='backmenu'){if(campaign&&d.seconds>0)save(d);exit(cmd==='backmenu');return}
   if(cmd==='boone'){accept(null);return}
   if(cmd==='retry'){restartDrive();return}
   if(cmd==='accept'&&run==='finish'){accept(Drive.metrics(d));return}
   if(run!=='live'||scenic)return;
   if(cmd==='port'||cmd==='starboard'){
    if(Duty.choose(d,cmd==='port'?-1:1)){
     if(i===4)Sound.pulses([cmd==='starboard']);
     else Sound.fx(i===0?'points':i===1?'lamp':i===2?'hose':i===3?'valve':i===7?'relay':'key')
    }
   }else if(cmd==='horn'){
    if(Drive.sound(d))Sound.fx('horn')
   }else{
    if(cmd==='lower')d.notch=Math.max(-3,d.notch-1);
    else if(cmd==='higher')d.notch=Math.min(4,d.notch+1);
    else if(/^n-?[0-4]$/.test(cmd))d.notch=Drive.limit(+cmd.slice(1),-3,4);
    Sound.fx('key');Sound.drive(d)
   }
   hud();paper.write(d,true);save(d)
  }
  function key(e){
   if(!alive||e.metaKey||e.ctrlKey||e.altKey)return;
   let k=e.key.toLowerCase(),cmd='';
   if(run==='review'&&k!=='m'){replay?.key(e);return}
   if(run==='photo'){camera.key(e);return}
   if(k==='m')cmd='mute';
   else if(k==='p'&&run==='pause')cmd='pause';
   else if(k==='v')cmd='photo';
   else if(k==='t')cmd='cycle';
   else if(k==='f'&&run==='live')cmd='side';
   else if(k==='r'&&scenic&&run==='live')cmd='rideRate';
   else if(k==='escape')cmd=['live','pause'].includes(run)?'pause':'quit';
   else if(!['live','arrival'].includes(run)&&k==='enter'&&e.target.tagName!=='BUTTON')cmd=run==='finish'?scenic?'rideEnd':'accept':run==='lost'?'quit':'take';
   else if(run==='live')cmd=({w:'higher',arrowup:'higher',s:'lower',arrowdown:'lower',' ':'horn',h:'horn',q:'port',e:'starboard',b:'n-3',c:'n0',p:'pause'})[k];
   if(cmd){e.preventDefault();if(!e.repeat)controlAction(cmd)}
  }
  function loop(now){
   if(!alive)return;
   anim=requestAnimationFrame(loop);
   let dt=last?Math.max(0,Math.min(.15,(now-last)/1000)):0;last=now;
   if(document.hidden)return;
   if(run==='review'){replay?.loop(dt);return}
   if(run==='live'){
    if(scenic)scenicStep(dt);else while(dt>.000001&&!d.done){const t=Math.min(dt,1/90);Drive.tick(d,t);dt-=t}
    if(!scenic)paper.write(d);
    if(now-lastMix>75){Sound.drive(d);lastMix=now}
    if(now-lastSave>2100){save(d);lastSave=now}
    if(now-lastHud>32||d.done){hud();lastHud=now}
    if(d.done){
     save(d);if(!scenic)Sound.fx(Drive.metrics(d).stop===1?'ok':'bad');
     arrival=now;run='arrival';$('.cab').dataset.mode='arrival';$('.driverDesk').inert=true;Sound.drive(d,true);Sound.fx('release')
    }
   }
   if(run==='arrival'&&now-arrival>=(options.motion?0:1120))show('finish');
   const gap=run==='live'||run==='arrival'?(options.graphics==='Low'?31:0):120;
   if(scene&&now-lastPaint>=gap&&run!=='photo'){scene.draw(d,d.seconds+(run==='ready'?now*.0005:run==='arrival'?(now-arrival)*.001:0),liveLens());lastPaint=now}
  }
  function pause(){if(run==='live')controlAction('pause');else if(run==='review')replay?.pause()}
  function close(){
   if(!alive)return;
   alive=false;clearTimeout(showBadge);cancelAnimationFrame(anim);listen.abort();scene?.dispose();scene=null;
   app.innerHTML='';Sound.change(shift?shift.west?'returnwest':'return':campaign?'report':'menu')
  }
  screen();hud();stateMusic();
  camera=WindowSeat.open({$,on,show,control,i,course:c,stamp:routeNumber,formation:cfg.formation,
   draw:output=>{scene.resize(output);scene.draw(d,d.seconds,camera.lens)},
   paint:fit=>{
    if(!scene)return;
    if(fit)scene.resize();
    scene.draw(d,d.seconds,run==='photo'?camera.lens:liveLens())
   }
  });
  on(app,'click',e=>{const b=e.target.closest('button[data-cab]');if(b&&!b.disabled){e.stopPropagation();controlAction(b.dataset.cab)}});
  on(document,'keydown',key);on(window,'resize',()=>{scene?.resize();lastPaint=0;if(run==='review')replay?.paint();if(run==='photo')scene?.draw(d,d.seconds,camera.lens)});
  on(document,'visibilitychange',()=>{if(document.hidden)pause()});on(window,'blur',pause);
  on(window,'pagehide',()=>{if(alive&&campaign&&d.seconds>0)save(d)});
  on($('#trackScene'),'webglcontextlost',e=>{if(alive){e.preventDefault();if(run==='review'){replay=null;$('.rb-recorder').hidden=true;$('.cabTop').inert=false}save(d);show('lost')}});
  requestAnimationFrame(()=>{
   if(!alive)return;
   try{
    scene=CabScene.init($('#trackScene'),c,options,cfg.formation);
    if(!scene){show('lost');return}
    scene.draw(d,0);if(cfg.scenicStart&&startState==='ready')windowSeat();else show(startState);anim=requestAnimationFrame(loop)
   }catch(e){console.warn('Cab unavailable',e);show('lost')}
  });
  return {close,pause}
 }
 return {open,menu,stars}
})();

/* The repair shop. Integer operations have a single meaning on every input
   device. Generate the machines from the printed work order, never load a
   solution from a player's file. No timers or frame-rate dependencies. */
const Works=(()=>{
 'use strict';
 const names=['Junction box','Load plan','The handlamp','Signal trace','Lock keeper','Working timetable','Lamp test','Sorting yard','Punch press'];
 const order=[0,1,2,3,4,5,6,7,8, 6,7,5,1,2,3,4,8,0, 7,6,1,4,5,0,2,3,8];
 const lessons=[
 'Turn a tile to run power from the incoming lead on the left to the outgoing lead on the right. Every brass stud needs current. Empty sockets stay empty.',
 'Select a load, then choose its bay. Match the tonnage on all three plates. You can move a load straight from one bay to another.',
 'All start on the near side. Send one or two across with the only lamp. Someone must walk it back. A pair takes as long as the slower walker. Get everyone over within the time limit.',
 'Adjust the dials until the two traces agree. Each dial changes the wave at a different rate. The error meter reads zero at a perfect match.',
 'Choose a tank to pour from, then a tank to fill. The flow stops at full or empty. Match all three painted marks without wasting any water.',
 'Tap any two tickets to swap their positions. Run the service from left to right, meeting every condition in the working notes.',
 'Match the pattern marked Target. Each button toggles its lamp and the ones immediately above, below, left and right.',
 'Move the rightmost wagon of one track to another track with a free berth. Line A must match the order on the consignment note, read from left to right.',
 'Slide the punched bands left or right. Each column must contain the number of holes printed above it. The bands wrap around.'
 ];
 const eq=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
 const sum=a=>a.reduce((x,y)=>x+y,0);
 const mod=(v,n)=>(v%n+n)%n;
 const cross=(w,h,i)=>[i,i>=w?i-w:-1,i<w*(h-1)?i+w:-1,i%w?i-1:-1,i%w<w-1?i+1:-1].filter(x=>x>=0);
 const rotate=b=>((b<<1)&15)|(b>>3);
 const spin=(b,r)=>r===0?b:spin(rotate(b),r-1);
 const choose=(seq,fn)=>{for(let i=0;i<seq.length;i++)if(fn(seq[i],i))return i;return -1};
 function rng(seed){
  let v=seed>>>0;
  return n=>{v=(Math.imul(1664525,v)+1013904223)>>>0;return Math.floor(v/4294967296*n)}
 }
 const mix=(r,a)=>{let b=a.slice();for(let j=a.length-1;j;j--){let k=r(j+1);[b[j],b[k]]=[b[k],b[j]]}return b};
 const range=n=>Array.from({length:n},(_,i)=>i);
 function bits(x){let j=0;while(x){x&=x-1;j++}return j}
 function linked(q,a){
  let active=new Set(),heads=[];
  if((a[q.entry]&8)!==0){active.add(q.entry);heads.push(q.entry)}
  while(heads.length){
   const t=heads.pop(),x=t%q.w;
   for(const [k,j,p] of [[1,t-q.w,4],[2,x===q.w-1?-1:t+1,8],[4,t+q.w,1],[8,x===0?-1:t-1,2]]){
    if((a[t]&k)&&(a[j]&p)&&!active.has(j)){active.add(j);heads.push(j)}
   }
  }
  return active
 }
 function signal(a){
  return range(96).map(j=>a.reduce((v,h,k)=>v+(h-4)*Math.sin((k+1)*Math.PI*j/24+k*.73),0))
 }
 const holes=(q,a)=>range(q.w).map(i=>a.reduce((v,k,j)=>v+q.bands[j][mod(i-k,q.w)],0));
 // Strict precedence, consecutive tickets, fixed position, and a single ticket between.
 const constraint=(a,[type,i,j])=>{const u=a.indexOf(i),v=a.indexOf(j);return [u<v,u+1===v,u===j,Math.abs(v-u)===2][type]};
 function done(q,a){
  switch(q.t){
   case 0:return !!(a[q.exit]&2)&&linked(q,a).size===q.nodes;
   case 1:return q.totals.every((n,i)=>n===sum(a.map((x,j)=>x===i?q.weights[j]:0)));
   case 2:return a[0]===q.all&&a[2]<=q.limit;
   case 3:case 4:case 5:case 6:return eq(q.goal,a);
   case 7:return a[0]===q.goal;
   case 8:return eq(holes(q,a),q.counts)
  }
 }
 const fromTo=(i,j)=>i*10+j;
 const ends=move=>[Math.floor(move/10),move%10];
 function move(q,a,code){
  if(!Number.isInteger(code)||code<0||code>100)return null;
  const b=a.slice(),[j,k]=ends(code),r=Math.floor(code/2),v=code%2?1:-1;
  switch(q.t){
   case 0:if(!b[code])return null;b[code]=rotate(b[code]);break;
   case 1:if(j>=b.length||k>3||b[j]===k)return null;b[j]=k;break;
   case 2:{
    if(!code||code>q.all||bits(code)>2||(code&(a[1]?a[0]:(q.all^a[0])))!==code)return null;
    b[0]^=code;b[1]^=1;b[2]+=Math.max(...q.time.map((t,i)=>(code>>i)&1?t:0));break
   }
   case 3:if(r>=a.length||a[r]+v<0||a[r]+v>8)return null;b[r]+=v;break;
   case 4:{
    if(j===k||j>2||k>2)return null;
    const d=Math.min(q.cap[k]-b[k],b[j]);if(!d)return null;
    b[j]-=d;b[k]+=d;break
   }
   case 5:if(j>=a.length||k>=a.length||j===k)return null;[b[j],b[k]]=[a[k],a[j]];break;
   case 6:if(code>=a.length)return null;for(const i of cross(q.w,q.h,code))b[i]^=1;break;
   case 7:
    if(j>2||k>2||j===k||!a[j]||a[k].length>=q.cap[k])return null;
    b[k]+=a[j].at(-1);b[j]=a[j].slice(0,-1);break;
   case 8:if(r>=a.length)return null;b[r]=mod(b[r]+v,q.w);break;
   default:return null
  }
  return b
 }
 const transfers=[1,2,10,12,20,21];
 function reach(q,start,goal){
  const key=a=>a.join('|'),nodes=new Map(),queue=[{a:start,path:[]}];
  nodes.set(key(start),queue[0]);
  for(let i=0;i<queue.length;i++){
   const {a,path}=queue[i];if(goal&&done(q,a))return path;
   for(const k of transfers){
    const b=move(q,a,k);if(!b||nodes.has(key(b)))continue;
    const pick={a:b,path:path.concat(k)};nodes.set(key(b),pick);queue.push(pick)
   }
  }
  return goal?null:queue
 }
 // Dijkstra on the positions of the walkers and their lamp.
 function walk(q,from){
  const key=a=>2*a[0]+a[1],pool=new Map([[key(from),{a:from,path:[]}]]),seen=new Set();
  for(;;){
   let pick;
   for(let [k,item] of pool)if(!seen.has(k)&&(!pick||item.a[2]<pick.a[2]))pick=item;
   if(!pick)return null;
   const {a,path}=pick;if(a[0]===q.all)return pick;
   seen.add(key(a));
   for(let i=1;i<=q.all;i++){
    let b=move(q,a,i);
    if(b&&(!pool.has(key(b))||pool.get(key(b)).a[2]>b[2]))pool.set(key(b),{a:b,path:path.concat(i)})
   }
  }
 }
 const permutations=new Map();
 function perms(n){
  if(!permutations.has(n)){
   let list=[];function next(a,rest){if(rest.length)rest.forEach(i=>next(a.concat(i),rest.filter(x=>x!==i)));else list.push(a)}
   next([],range(n));permutations.set(n,list)
  }return permutations.get(n)
 }
 // Each pressed switch and its neighbors change parity. Ask only for a
 // smallest set of presses. The biggest board has sixteen switches.
 function lamps(q,board){
  const mask=a=>a.reduce((out,x,i)=>out|(x<<i),0),target=mask(board)^mask(q.goal),flips=board.map((_,i)=>cross(q.w,q.h,i).reduce((x,j)=>x|1<<j,0));
  let best=board.length+1,answer=[];
  for(let mask=0;mask<(1<<board.length);mask++){
   const n=bits(mask);if(n>=best)continue;let m=0;
   for(let x=mask;x;x&=x-1)m^=flips[31-Math.clz32(x&-x)];
   if(m===target){best=n;answer=range(board.length).filter(i=>mask>>i&1)}
  }
  return answer
 }

 // Track names never change the legal moves, so keep a single distance
 // map for each yard size. All moves can be reversed.
 const yardsCache=new Map();
 function yard(q){
  const n=q.cap[0];if(yardsCache.has(n))return yardsCache.get(n);
  const order='ABCDEF'.slice(0,n),map=new Map(),bins=[];
  for(const item of reach(q,[order,'',''],false)){
   let {path,a}=item;
   if(a.every(Boolean))(bins[path.length]??=[]).push(a);
   map.set(a.join(' '),path.slice().reverse().map(k=>(k%10)*10+Math.floor(k/10)))
  }
  const table={map,bins,order};yardsCache.set(n,table);return table
 }
 function make(t,seed,level=0){
  const r=rng((seed*977+t*64007+level*7919)>>>0);
  r(10);r(10);
  const q={t,level,name:names[t],lesson:lessons[t]};
  const n=level;
  if(t===0){
   // Build one simple wire running east with vertical turns. Its two
   // endpoints are the only possible sockets at the left and right edges.
   const w=4+n,h=3+Math.min(1,n),goal=Array(w*h).fill(0),rows=[r(h)];
   for(let x=0;x<w;x++){
    let old=rows[x],to=r(h-1);if(to>=old)to++;rows.push(to);
    const start=x+old*w,end=x+to*w;
    goal[start]|=8;goal[end]|=2;
    let a=start;
    while(a!==end){let d=to>old?1:-1;goal[a]|=d===1?4:1;a+=d*w;goal[a]|=d===1?1:4}
   }
   const init=goal.map(x=>spin(x,r(4)));init[rows[0]*w]=spin(goal[rows[0]*w],1);
   Object.assign(q,{w,h,entry:rows[0]*w,exit:w-1+rows.at(-1)*w,nodes:goal.filter(Boolean).length,goal,init})
  }else if(t===1){
   q.weights=mix(r,[1,2,3,4,5,6,7,8,9,10,11]).slice(0,n+5);
   q.goal=mix(r,[0,1,2,0,2,1,0].slice(0,q.weights.length));
   q.totals=range(3).map(i=>sum(q.weights.map((x,j)=>q.goal[j]===i?x:0)));
   q.init=q.goal.map(()=>3)
  }else if(t===2){
   q.time=[1,r(2)+2,5+r(2),8+r(2),11+r(2),14+r(2)].slice(0,4+n);
   q.all=(1<<q.time.length)-1;q.init=[0,0,0];q.limit=walk(q,q.init).a[2]+[4,2,0][n]
  }else if(t===3){
   q.goal=range(3+n).map(i=>r(2)?r(4):5+r(4));q.init=q.goal.map(()=>4)
  }else if(t===4){
   q.cap=mix(r,[[8,5,3],[10,7,3],[12,7,5],[14,9,5],[16,9,7],[13,8,5],[17,10,7]].slice(n*2,n*2+3))[0];
   q.init=[q.cap[0],0,0];
   let turns=[3,5,7][n]+r(2);
   const list=reach(q,q.init,false);let candidates=list.filter(e=>e.path.length===turns&&e.a.filter(Boolean).length>=2);
   q.goal=(candidates[r(candidates.length)]||list.at(-1)).a;
  }else if(t===5){
   const num=4+n,goal=mix(r,range(num)),list=[];
   for(let i=0;i<num;i++){
    for(let j=i+1;j<num;j++){
     list.push([0,goal[i],goal[j]]);
     if(j===i+1)list.push([1,goal[i],goal[j]]);
     if(j===i+2)list.push([3,goal[i],goal[j]]);
    }
    if(n===0)list.push([2,goal[i],i]);
   }
   const rules=[];let remaining=perms(num);
   for(let l of mix(r,list)){
    if(remaining.length===1)break;
    const good=remaining.filter(p=>constraint(p,l));
    if(good.length<remaining.length){rules.push(l);remaining=good}
   }
   q.goal=goal;q.rules=rules;
   do{q.init=mix(r,goal)}while(q.init.filter((v,i)=>v!==goal[i]).length<3)
  }else if(t===6){
   q.w=n?4:3;q.h=n===2?4:3;
   const h=q.w*q.h;
   q.goal=range(h).map(i=>Number(n===0||i%q.w!==(n===1?1:Math.floor(i/q.w))));
   const taps=mix(r,range(h)).slice(0,[3,5,8][n]);
   q.init=taps.reduce((a,i)=>move(q,a,i),q.goal);
   if(done(q,q.init))q.init=move(q,q.init,0)
  }else if(t===7){
   const N=4+n;
   q.cap=[N,N-1,N-1];q.goal=mix(r,Array.from('ABCDEF').slice(0,N)).join('');
   const {bins,order}=yard(q),min=[5,8,11][n]+r(2),pool=bins[min]||bins.at(-1);
   q.init=pool[r(pool.length)].map(line=>Array.from(line,c=>q.goal[order.indexOf(c)]).join(''))
  }else if(t===8){
   q.w=6+n;
   q.bands=range(n+2).map((_,i)=>{
    let a;
    do{a=range(q.w).map(()=>r(2))}while(sum(a)<2||sum(a)>q.w-2||a.every((v,i)=>v===a[i%2]));return a
   });
   q.init=q.bands.map(()=>0);
   do{q.goal=q.bands.map(()=>r(q.w-1)+1);q.counts=holes(q,q.goal)}while(done(q,q.init));
  }else throw Error('Unknown work order');
  q.par=solution(q,q.init)?.length;
  return q
 }
 function solution(q,a){
  if(done(q,a))return [];
  const path=[];
  switch(q.t){
   case 0:a.forEach((x,i)=>{for(let j=0;j<3&&x!==q.goal[i];j++){x=rotate(x);path.push(i)}});break;
   case 1:a.forEach((x,i)=>{if(x!==q.goal[i])path.push(i*10+q.goal[i])});break;
   case 2:{const p=walk(q,a);return p&&p.a[2]<=q.limit?p.path:null}
   case 3:a.forEach((v,i)=>{let d=q.goal[i]-v;for(let j=0;j<Math.abs(d);j++)path.push(i*2+Number(d>0))});break;
   case 4:return reach(q,a,true);
   case 7:{let {map,order}=yard(q);return map.get(a.map(line=>Array.from(line,c=>order[q.goal.indexOf(c)]).join('')).join(' '))?.slice()||null}
   case 5:{const b=a.slice();for(let i=0;i<b.length;i++){let j=b.indexOf(q.goal[i]);if(i!==j){[b[i],b[j]]=[b[j],b[i]];path.push(i*10+j)}}break}
   case 6:return lamps(q,a);
   case 8:a.forEach((x,i)=>{let d=mod(q.goal[i]-x,q.w);if(d>q.w/2)d-=q.w;for(let j=0;j<Math.abs(d);j++)path.push(i*2+Number(d>0))});break
  }
  // Several loadouts or punched rosters may meet all published constraints.
  let state=a;
  for(let i=0;i<path.length;i++){state=move(q,state,path[i]);if(done(q,state))return path.slice(0,i+1)}
  return path
 }
 function state(q,keys=[]){
  if(!Array.isArray(keys)||keys.length>600)return null;
  let a=q.init;
  for(const code of keys){if(done(q,a))return null;a=move(q,a,code);if(!a)return null}
  return a
 }
 const wagons=['Milk','Mail','Sleepers','Grain','Glass','Stone'],yards=['A','B','C'];
 const row=(n,w)=>String.fromCharCode(65+Math.floor(n/w))+String(n%w+1);
 function advice(q,a){
  const path=solution(q,a);
  if(!path)return 'The time left is too short even for the quickest route. Undo a trip or reset the lamp.';
  if(!path.length)return 'All set. Check the order.';
  const c=path[0],[x,y]=ends(c);
  return [
   ()=>`Turn tile ${row(c,q.w)} clockwise once. The lit lead must touch both ends of each joint.`,
   ()=>`Move the ${q.weights[x]} t load to bay ${yards[y]}.`,
   ()=>`${a[1]?'Bring back':'Send'} the ${q.time.filter((v,i)=>c>>i&1).join(' and ')} minute walker${bits(c)===2?'s':''} with the lamp.`,
   ()=>`Turn dial ${1+(c>>1)} ${c%2?'up':'down'} to ${q.goal[c>>1]}.`,
   ()=>`Pour from tank ${yards[x]} into tank ${yards[y]}.`,
   ()=>`Exchange tickets ${x+1} and ${y+1}.`,
   ()=>`Press switch ${row(c,q.w)} once. You can do the remaining presses in any order.`,
   ()=>`Move wagon ${a[x].at(-1)} from track ${yards[x]} to track ${yards[y]}.`,
   ()=>`Shift band ${(c>>1)+1} one space ${c%2?'right':'left'}.`
  ][q.t]()
 }
 return {names,lessons,order,make,move,done,state,signal,holes,linked,advice,solution,bits,ends,fromTo,row,mix,rng,range,perms,constraint,wagons}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Works;

/* The Return Line, a play in three shifts. The line clerk's copy is
   deliberately incomplete. Both the questions asked and the work sent
   forward can affect later conversations. All prose is authored here. */
const ReturnBook=(()=>{
 'use strict';
 const people=[
 ['June Venn','Shipwright'],['Alma Price','Engineer, No. 12'],['Eli Saye','Rigger'],
 ['Ira Moss','Retired dispatcher'],['Hal Rusk','Division office'],['Della Loomis','Dining car'],
 ['Ira Moss','Night dispatcher'],['Len Venn','Porter'],['Arthur Bell','Signalman'],
 ['Boone Carr','Engineer, No. 9'],['Mara Holt','Signal technician'],['Tomás Reyes','Conductor'],
 ['Nell Ward','Night nurse'],['Kit Lyle','Apprentice'],['Agnes Ward','Light keeper'],
 ['Vern Hale','Forest warden'],['Rosa Bell','Fire captain'],['Julian Ames','Relay chief']
 ];
 const acts=[
  ['The relief','18 October 1983','From the coast to Mercy','A working train goes back for the people who missed the last one. A shipwright wants a line struck from her brother’s death certificate.'],
  ['Counterfoil','17 October 1953','The night office','Work through the surviving copies of a dispatcher’s shift. You can decide which evidence to bring home. What happened to the people in it is fixed.'],
  ['An open road','18 October 1983','From Mercy to the sea','Bring the passengers west. Settle an old debt. Decide who gets to use a voice after its owner is gone.']
 ];
 const art=['onshore','upland','divide','ward','goods','river','kiln','glass','evening'];
 const where=[
  ['Last Light','06:12'],['Saltglass slip','06:41'],['The Narrows','07:28'],['Caller’s Ridge','08:16'],['The Spillway','09:04'],['Blackpine','09:42'],['Widow’s Span','10:38'],['Hartwell Yard','11:23'],['Mercy Junction','12:05'],
  ['Mercy exchange','20:09'],['The baggage car','20:52'],['Hartwell platform','21:14'],['Bell’s crossing','21:51'],['Blackpine mill','22:16'],['Signal workshop','22:49'],['South gallery','23:11'],['The quarry cut','23:39'],['The night office','23:58'],
  ['Mercy Junction','13:20'],['Hartwell Yard','14:02'],['Widow’s Span','14:47'],['The Spillway','15:28'],['Blackpine','16:05'],['Caller’s Ridge','16:52'],['The Narrows','17:31'],['Saltglass Bay','18:14'],['Last Light','18:56']
 ];
 // Goods are counted at the refuge when picked up, never on promises.
 const way=(name,task,result,cost=0,people=0,lock='')=>({name,task,result,cost,people,lock});
 const card=(title,lead,lines,ask,items,query,job,decision,ways)=>({title,lead,lines,ask,items,query,job,decision,ways});
 const night={
 clear:'The first clear message on the restored wire is a complaint about the tea. You have never been so pleased to take a complaint.',
 home:'In the window of the dark lamp room there are two coffee cups. One has a saucer on top, to keep it warm.',
 silence:'The coast wire is cold. Instructions come by bicycle, signed at both ends in the same blue pencil.',
 loop:'Somewhere westbound, Train Nine is entering Mercy Junction again. Here on the pier, time goes on. The morning shift takes the keys.',
 gone:'The walking party from Nine has tied a handkerchief to a fence. A section car is going out to fetch them. You take the next engine.',
 echo:'A second passenger list comes through with your name on it. The operator of Twelve lays a thumb over the name and offers you the desk.'
 };
 const pages=[
 x=>card('Left luggage',
 night[x.o.end]+' The relief engine is yellow enough to see through fog. Under its windscreen wiper, tied on with picture wire, is a small brown boot.',
 [[1,'Nine gets the mail, the doctor and the good china. Twelve gets the things that fall off. Keep that in mind if you’re expecting a cup.'],
 [0,'Little brass heel. My dad put that on. I used to kick holes in the stairs.'],
 [1,'I’ve got two minutes to get off this pier. Is this going to take longer than two minutes?'],
 [0,'Thirty years so far. See that check inside? Every October I come down here with my half. I was nine the first time. This morning somebody finally had the parcel.']],
 [['What did you come for?',0,'An apology. A railway boat goes looking for a drowned boy, you expect it to go out past the end of the pier. My brother Len got half a tank of gas and a paragraph about his conduct.'],
 ['What fell off Nine?',1,x.o.transfers?'My yard’s full of borrowed coaches. Your fuel got them here. Most of the people are asleep. Let’s not tell them which way we’re pointed.':'Somebody’s record book. Last page says a road gang went to chalk the bad sleepers at Hartwell. Nobody’s seen them since.']],
 [['Parcel check','HARTWELL. Left luggage. One pair. October 17, 1953. The clerk has stamped directions on the back. AFTER THIRTY DAYS FORWARD TO SALTGLASS.'],
 ['The sole','A new staple pins the paper to the leather. It has caught two bright curls of yellow paint.'],
 ['Engine shop','Only Twelve got fresh paint this week. The paint inside the cab was still tacky when the night crew brought her to the pier.']],
 ['Where was the old check fastened to the boot?','On Twelve, very recently','At the 1953 parcel window','At the Saltglass forwarding desk','The staple went through wet yellow paint. Someone had the run of this engine before you boarded.'],
 'Power the pier phone before the yard starts charging for our berth.',
 'The dock foreman wants his last coil of wire back. June wants to test the parcel office line.',
 [way('Ring left luggage','June can speak to the clerk before his shift ends.','“Both boots came in,” the clerk says. “Fella took the other one for luck. Signed for it. L. Venn.” June holds the receiver out to you. Her hand is steady until you take it.',1),
 way('Return the coil','Let the dock clear its night watch. Take three dock hands to the refuge.','The youngest dock hand scrapes the heel with a knife. “My old man used to do it like this.” June borrows the knife and finishes the job.',0,3)]),
 x=>card('A boat called Tuesday',
 'Saltglass has acquired a second shoreline. The varnish on the ferry has turned white up to the handle of the wheelhouse door. June pulls a plug out of the bilge with her teeth.',
 [[0,'I built Tuesday on a Saturday. That was how far behind I was. Want to know what sank her?'],[2,'Some clown left a phone off the hook.'],[0,'Telephone pole. Came up straight through my bottom. There’s an inch of telephone company showing in the ladies’.'],
 [2,x.f.ferry?'Your pilot made both trips last night. He marked a safe channel with empty bleach bottles.':'Pilot’s at the outer bank. He’ll wait for us if we can tell him where the rails stop.']],
 [['Is there room to tow the boat?',0,'She’d tear out the axle of that pretty little engine. I could pull the winch, though. I machined the drum myself, the winter I was waiting for a divorce.'],
 ['Who else needs a lift?',2,'Four from the oyster beds got up on the sorting shed. They’ve been counting the trains. These days you get a different number depending on which way you look.']],
 [['Pilot’s chart','The outgoing channel runs under the west crane. At slack water the operator lowers its jib to the horizontal.'],
 ['Water glass','Silt is drifting inland. The tide has turned and is still pushing in.'],
 ['Shore photograph','The arm over the west channel hangs level. Two divers work on a motor housing stamped CRANE SLEW.']],
 ['What can the pilot trust just now?','The drift of the silt','The position of the crane arm','The hour on yesterday’s chart','The arm is out of service. The silt moves with the water, toward the stranded boat.'],
 'Put the deck loads on their marked bays. The forward rail is under strain.',
 'Tuesday’s last dry space will take the winch drum or the oyster crew.',
 [way('Take the crew','Bring four people off the roof. Leave the drum moored.','One man comes down in a good wool suit. He was going to ask a woman to marry him. The other three have been giving him advice since midnight.',0,4),
 way('Salvage the drum','The fish launch can reach the crew after the tide. Recover a coil.','June tapes a rag over the winch teeth. “So it won’t worry the paint.” On the roof a man in a good suit wraps his coat around somebody in shirtsleeves.',-1),
 way('Rig a second sling','Use the pilot’s safe markers to take both.','The man in the good suit kneels to fit the cotter pin. Three voices call out “Yes!” He blushes to the roots of his hair.',1,4,x.f.ferry?'':'Requires both ferry trips on Nine')]),
 x=>card('Bell rope',
 'A red rope comes up the gorge by itself. It settles around a stanchion in two half hitches. Eli, still halfway down the cliff, asks you to thank the fellow who caught it.',
 [[2,'I lost the bag with the big hooks. I’ve got a spoon, my sister’s house key and a perfectly good piece of apple pie.'],
 [1,'You’ve been down there twenty minutes.'],
 [2,'It was two pieces. I’ve got six down here. Read me the names off your list and I’ll check the hats. Hang on. There’s a woman here with a reel of wire she won’t let go of.'],
 [0,'Tell him I’ll hold the other end.']],
 [['What’s down on that wire?',2,'A biscuit tin on the end of it. There’s something wrong with the lid. I can see the whole bridge in it, the paint peeling off the rail. I’m on it, holding the rope.'],
 ['Why count their hats?',1,'Because a good foreman turns in the whole crew at the end of the job. My father went to three funerals before a foreman turned in his.']],
 [['Road gang payroll','Eight on the Hartwell gang. Two paid the morning rate, six the night rate. Each shift carries its own key to the tool cage.'],
 ['Six hats','You call the roll. Six people answer. A silver crescent on each hat matches the mark beside a night rate on the payroll.'],
 ['The cage','Two dry lunches. Both keys are gone. The timekeeper has paid out neither morning man.']],
 ['Who is still unaccounted for?','Both men on mornings','Two of the night crew','Nobody. Six is the full gang','The six on the ledge make up one shift. Two fresh lunches are packed for the next.'],
 'Get the rigging team over the buckled walkway with one working handlamp. They can lift all six from either anchor.',
 'Six workers come up. Eli has one descent left in him.',
 [way('Fetch the biscuit tin','Recover what the crew were guarding.','Eli brings up a lunch tin, punching dents out of it with his thumbs. A folded strip of thin blue paper has left its writing backward on the tin. He holds it to the window and squints.',0,6),
 way('Mark a way down','Fix a permanent rope to the ledge for the return run.','“In case you get any ideas.” Eli clips a small spoon to the rope. From the train, two bends later, you can still see the spoon wink.',0,6),
 way('Do both with the winch','Lower the drum over the lip. Eli can leave his rope.','When the tin comes up June coaxes the warped lid off with a thumb. Eli straps the spare line down with his belt and walks to the coach holding up his trousers.',1,6,x.k(1,0)?'Salvage the drum at Saltglass':'')]),

 x=>card('The hand on the dial',
 (x.k(2,1)?'The wind in Eli’s rope makes a low note inside the rail.':'The wet ink in the biscuit tin smells of violets.')+' At the ridge a woman in a red cardigan is picking copper splinters out of her palm. She says her name twice, then waits for a third.',
 [[3,'Ira Moss. Ira Moss. Good. If you hear it again, that’s the test machine. No need to stand up.'],
 [0,'You were on the desk when my brother died.'],
 [3,'I was on the desk when your brother was last seen. The man who wrote “died” was at a dance in Port Arthur. I remember his shoes. White.'],
 [1,x.f.cut?'They cut this place loose last night. So why is that needle moving?':x.f.disc?'Nine sent us a clean test disc. Nobody here to tell me what to do with it.':'We’ve got one length of clean tape. Could do with an idea where to put it.']],
 [['Ask Ira who carried the boot',3,'I did. There’s a rotten bit in the heel, where I kept the receipt. Listen, I can say the night of the seventeenth out loud or I can sit in your engine. Give me a few miles before you ask for both.'],
 ['Ask June to show you the heel',0,'Look along the welt. Dad stamped every pair with a fish and the more I grew the more the fish looked like a frying pan. There’s a hollow here where somebody’s had a go at it with a little knife.']],
 [['Handwritten test','Local pickup is mechanical. It reads vibration from the rail even with the transmitter disconnected. Feed motor runs on a separate dry cell.'],
 ['Recorded pulse','Three equal clicks, a longer gap, three clicks. Between the groups the gaps lengthen. Five seconds, then eight, then eleven.'],
 ['Yard crew','Men use groups of three to warn a train of work ahead. A stored copy repeats at exactly the same interval, down to a hundredth of a second.']],
 ['Which reading makes this a new warning?','The increasing interval','Three clicks per group','The battery running the motor','Someone striking the line by hand is tiring. Two signatures on the warning order are still missing.'],
 'Tune out the old test signal until the living pulse underneath comes clear.',
 'A fresh warning can reach one end of the line before the tower battery fails.',
 [way('Warn the crane crew','Hold traffic at the Spillway.','On the other end of the line the brake catches. A long yellow cable coasts past an empty cradle. The foreman reads back the order very slowly in a voice that sounds quite young.'),
 way('Tell the yard to look','Get the Hartwell crew out along the track early.','Three taps, pause, three taps. An answer comes from the east and for a moment you have two human hands finding one another in the dark.'),
 way('Bridge the channels','Use the inverse disc to call both ends.','The two foremen know each other. You let them have the last thirty seconds for a conversation about a lawn mower, which one of them has had since July.',1,0,x.f.disc?'':'Bring the inverse disc on Nine')]),
 x=>card('The darning needle',
 x.k(3,1)?'The crane is turning with its brake on. Eli kneels to fish six broken teeth out of the ratchet.':'By the time you get down to the dam the crew has propped the stopped crane with a length of rail.',
 [[2,'See my left hand? Flat on the wheel. My right one’s waving at you. Now look at that cage.'],
 [0,'How many teeth left?'],
 [2,'One. Is that a number you want me to give the men?'],
 [0,'Tell them I’m coming down. Find me a carpenter’s square. I can make one good tooth do the work of seven.']],
 [['Who is in the cage?',2,'Brothers. First one went down to open the sluice, second one went down to bring the first one his coat. I’ve got a sister and if I was up to my neck in water she’d say it was doing my hair good.'],
 ['Show Ira the warning record',3,'There’s a box on the form for the name of the man who warns you. No box for the fellow who never hears back. I put him in the margin so I’d remember to try him again.']],
 [['Gallery orders','Top wheel lets water from the reservoir into the lock. Tail wheel lets it out to the stream. Both are painted black.'],
 ['Wet chalk','One brother drew an arrow from the reservoir to the wheel under the crane. The other drew a fish on the wheel facing the forest.'],
 ['Downstream observer','I’m standing by the fish. The stream is two feet below the sill and falling.']],
 ['Which wheel will drain the lock?','The one with the fish','The wheel under the crane','Either wheel will do','The fish is downstream. The other wheel would let the reservoir in.'],
 'Set the three hydraulic tanks to the chalk marks. The cage can travel once the tail lock is empty.',
 'Both brothers come up. The older points out a party stranded in the south gallery.',
 [way('Send the cage again','Bring out five surveyors. Replace the broken ratchet with spare line.','The last man kisses the bracket June made. She takes the bracket off the crane and presents it to him in a handkerchief.',x.f.rosa||!x.k(3,1)?0:1,7),
 way('Open the footway','The surveyors will have to walk. Carry the two brothers and recover a coil.','The five men send up a list of things they need. Eli passes down his socks and, after some negotiation, the rest of his pie.',-1,2)]),
 x=>card('Two orders of toast',
 'By the time you find the diner it’s half a mile from the fire. Della Loomis took the brake off and let it roll. She’s serving fried potatoes out of the bottom half of a trombone case.',
 [[5,'They’re for the band. Weather like this, a man ought to be allowed to eat out of his own instrument.'],
 [0,'Two missing from Hartwell. One tall, one short. Any customers?'],
 [5,'Every Thursday. Tall one wants the crust off. Short one wants both crusts. Now it’s Tuesday, I get their order before I’ve got the bloody stove lit, and neither of them comes in.'],
 [3,'You still take orders down the wire?'],
 [5,'I still expect to be paid.']],
 [['Ask for the breakfast bill',5,'I sell the coffee, the cream comes free. See here? Two coffees and a charge for a whole bottle of milk. They take that back to the work gang when they’re sending the trolley uphill.'],
 ['Ask Alma about the band',1,'School orchestra. Fifteen children and a man who plays the triangle to give himself something to do with his hands. Could use their bus. It’s upside down in the Methodist parking lot.']],
 [['Waitress’s spike','Three slips on the spike. New ones go on top. Toast is between the noon order for soup and an early order of pie.'],
 ['Call ledger','Pie called from Blackpine. Soup booked for noon from Mercy. Between them, one four-minute call on the quarry siding.'],
 ['Kitchen rule','Every order received by phone goes straight on the spike, even if the food is to travel later.']],
 ['Where were the breakfast orders placed?','Quarry siding','Mercy kitchen','Blackpine depot','The order of receipt puts the two breakfasts on the quarry line. That siding is officially out of use.'],
 'Rebuild Della’s delivery sequence from the only unspoiled half of the sheet. The freight men will look up the trolley.',
 'The school orchestra needs a ride. The diner’s axle will fit the work flat that could carry that trolley.',
 [way('Couple the diner','Take the sixteen musicians in their own rolling kitchen.','One by one the players put their instruments up in the luggage nets. When the train moves, the cymbals give an exquisite little crash.',1,16),
 way('Borrow the axle','Keep the work flat. Della will shelter the band.','The man with the triangle waves his little steel beater as you pull away. Alma keeps time on the throttle.'),
 way('Fold down the extra berths','Load the band in an empty coach. Keep the flat.','A child props a huge bass against the cabin wall. The hollow body picks up the murmur of the wheels. You can hear one loose string sing us out of town.',0,16,x.f.tram&&x.o.transfers?'':'Run the timber tram and help Twelve on the first shift')]),
 x=>card('A whole inch of sky',
 (x.room?.[6]===0?'June sleeps with the reel in her hand. You have to wake her for the bridge. ':x.room?.[6]?'For a few seconds you can still feel a boat rocking. ':'')+'The two bridges lie across the gorge like the hands of a clock that has fallen behind. They almost touch, from the right spot. A thumbprint on the window tells you where to put your eye.',
 [[3,'That white mark on the bottom chord is where we hung the bell. You needed a good running start to pull the cord.'],
 [0,'You sent Len out across that in the dark.'],
 [3,'Yes.'],
 [0,'I’ve had a little speech ready for when you said you didn’t. Would you mind giving me a minute?']],
 [['Wait with June',0,'My big opening was “I have your order in your own hand.” My mother wrote that part. I’ll tell you the rest when I can do it without making her voice.'],
 ['Ask about the bell',3,'A kid on the far bank couldn’t see our signals in fog. So the crew hung up a bell. He’d ring to say he’d reached school. Terrible inconvenience when he learned to play tunes.']],
 [['Bell book','One ring for the crossing clear. Two, a worker still on the footboards. Three, an engine in trouble.'],
 ['Bridge log','07:20. Two rings. 07:21. One ring. A line through the second entry. On the carbon below it there is no second entry.'],
 ['Storm notes','The carbon sheet was removed at 07:25. The bell rope parted at 07:23. The timekeeper has kept every page.']],
 ['Which entry needs a second witness?','The single ring at 07:21','The double ring at 07:20','The time the carbon was lifted','The all-clear was written after the duplicate had been taken away. Someone backdated it.'],
 'Re-create the lamp pattern beside the crossing so a watcher on the far bank can read it.',
 'There’s a man on the bank with a wrench in his good hand. His jacket says Hartwell.',
 [way('Go out on foot','Bring the worker across. Take his own account before anyone else hears it.','Ed Shaw, from the morning shift. He will not walk on the gaps. Eli lays his two gloves palm down and moves them ahead of him one board at a time.',0,1),
 way('Send for the yard car','The track crew will collect him. Save the duplicate log and a spare line.','Ed sits on a sleeper with his boots over the edge. The car from Hartwell is already coming. You can tell by the small white birds it disturbs.',-1),
 way('Put the flat on the rails','Take Ed and the log. Keep the bridge closed to other traffic.','Ed makes Eli promise to keep his fear of heights to himself. Eli promises. Later you hear him teaching Ed how to tie a seat out of his belt.',0,1,x.k(5,0)?'The work flat needs the diner axle':'')]),

 x=>card('Somebody else’s lunch',
 (x.k(3,0)?'The yard search has just started.':'The yard dogs have had a two-hour start.')+' They’ve cornered somebody in a string of refrigerated vans. He is trying to teach them to sit.'+(x.room?.[1]?' When you knock, five ridiculous taps come straight back.':''),
 [[1,x.k(6,1)?'Message from Ed Shaw on the yard car. His partner Pete went off to report a fall of rock at the quarry.':'Ed’s feeling a little better. His partner Pete went off to report a fall of rock at the quarry.'],
 [2,'Pete! What are you doing in there?'],
 [4,'Actually it’s Hal. Somebody give the dogs a bit of room, will you? I’m wearing all the steak I could find.'],
 [0,'Get him a coat, Eli. I have a question for Mr. Rusk that could take a while.']],
 [['Why is Rusk in a refrigerator?',4,'I was bringing the men their lunch. I heard someone in here say “Leave it in the usual place, Mr. Rusk.” That was Len Venn’s voice. Thirty years I’ve had to think about it and I still did exactly what he said.'],
 ['Where would Pete go?',2,'His smokes are here. So’s his oilskin. So he went somewhere he’s been told a hundred times was warm and dry. I can think of half a dozen bad places.']],
 [['Ed’s statement','Both of us heard the orders on the wall speaker. Clear the quarry. Pete took his pry bar and went to move the rocks. I went to ring the bell.'],
 ['District circular','CLEAR THE QUARRY. In the event of a second slip, remove all staff, close the gates and wait for the district engineer.'],
 ['Blank lunch ticket','On the bottom in jam, the thumbprint of an adult. Deep scored line across it, just like Pete’s.']],
 ['Why did the crew split up?','They heard two meanings in one order','Pete was sent to open the gates','Ed had an order from the district engineer','Ed heard an evacuation. Pete heard a repair order. The rest of the circular never reached either of them.'],
 'Pull the five o’clock meat van out of the string and put the consist in the order the yard calls for. The dogs insist on supervising.',
 'Rusk is willing to help. The phone’s here in the yard. The district files are upstairs.',
 [way('Get a party to the gate','Order a full search for Pete. Rusk rides with us.','Hal spells the word EVACUATE over the phone and makes them spell it back. Then he wipes his shoes on yesterday’s timetable.',0,1),
 way('Open the district files','Read the orders before sending anyone in. Rusk rides with us.','Under DIVERSION OF TRAFFIC you find a single sheet. “An employee gave verbal clearance. Employee lost, no examination possible.” His name is on the other side.',0,1),
 way('Send Ed with the key','Share the task. Let Hal call the cut.','Ed turns a key in the cabinet and hands you thirty years in a shoe box. With his good hand he holds up a page to the window for June to read.',1,1,x.k(6,1)?'Bring Ed across the footboards yourself':'')]),
 x=>card('The place after twenty',
 'At Mercy they’re making beds between the lines on the basketball court.'+(x.room?.[3]?' A cedar wedge holds the scorer’s table level.':x.room?.[3]===0?' Under one leg of the scorer’s table, a menu from Train Nine.':'')+' Across the road, at the top of the hospital steps, Ira sets down a wooden box.',
 [[3,'I’ve kept the bottom copy of every order I sent that night. The railway took the white. My supervisor took the pink. Nobody ever asked for the blue.'],
 [0,'Nell Ward walked four of us down those steps. I was the tall one, if you can believe that. Twenty-three steps. I used to know every crack.'],
 [3,'Twenty-seven.'],
 [0,'The little boy only got up to twenty. Nell said, well, look at this. Here’s another one called Twenty. After that she let us name them. I think we were still doing it when the lights went.'],
 [4,'They’ve found Pete’s lamp in the cut. The ground’s moving. If we open the wrong gate we’ll take the town down with him. I need the original track plan.']],
 [['Ask where June was headed',0,x.f.nell?'The shelter. Len went back for my boots. And now I’m told four children climbed on a train last night. I’d like you to do something for me. Please don’t show me a picture of them.':'The annex shelter on the other side of the yard. We never got on that train. Len walked us to the steps and went back for my boots. When they showed me that line about a boy running away I was in my stockings.'],
 ['Ask what Ira kept off the forms',3,'Questions. Seventeen of them, more or less the same one. “Did you get all of that?” Here’s one I put down. See the little hooks under Venn?']],
 [['Witness list','Venn, Leonard. Age seventeen. Employed as a porter, wrote with the left hand.'],
 ['Original order pad','The right edge was scorched in a fire. Three bottom sheets are still attached. The pencil has left deep grooves through all three.'],
 ['Inquiry extract','The single white copy entered into evidence is typed, intact to the right edge, with no signature.']],
 ['Which record can recover the original handwriting?','The grooves in the blue sheets','The typed inquiry copy','The back of the witness list','The pressure went through the stack. The changes in direction show the hand that wrote each line.'],
 'Feed the blue sheets through the rolling punch. Align the torn feed holes and the office clock will start.',
 'There’s time to hear one person without the others in the room. The railway car will leave for the cutting in just over an hour.',
 [way('Seat Ira at her old desk','Give the operator the first reading.','Ira touches the sprung bell with the eraser end of a pencil. “I’d forgotten all about that noise.” At the second ring she puts on the headphones and sits up straight.'),
 way('Put the book in June’s lap','Let a family member read first.','June takes out a pair of enormous black reading glasses. “Forty next March,” she says. “If he could see me he’d have no idea who I am.”'),
 way('Bring in a clerk from the union','Make the reading a sworn record.','The clerk takes down June’s name, the time, the state of the weather, the name of every person present. Finally he comes to the empty chair. “Put him down too,” says Ira.',0,0,x.proof>=5||!x.k(7,0)?'':'File five sound findings or take the district key')]),

 x=>card('Good evening, number please',
 'Ira has pressed so hard you can feel the point of her pencil through three sheets of paper. Put your finger on the first full stop. A switch clicks in a room that burned down thirty years ago.',
 [[6,'Night service, Mercy. You can shout if it helps. It makes no difference on my end.'],
 [8,'Arthur at the crossing. I’ve got water up to the bottom nut on the bell. Can you put me through to Julian?'],
 [6,'Julian has left me a machine so I can talk to him when he isn’t here. If I had wanted that I’d have married him.'],
 [8,'Ask him how a bell rings under water. Ours just did.']],
 [['Hear the crossing again',8,'One ring for clear. Two if work’s still on the bridge. The fish have been giving me the all-clear for the past quarter hour, regular as a clock.'],
 ['Read Ira’s private column',6,x.k(8,0)?'I was going to put “marriage declined” in the book. I see I actually did. Down in REMEDIAL ACTION.':'Eight ten. Arthur speaking. Two men with timber at his post. Bell ringing while he has the clapper in his hand.']],
 [['Line diagram','Lamp 4 and bell 4 share a contact at the crossing. On the desk, the lamp lights whenever the contact closes.'],
 ['Arthur’s reading','Wire to the bell unhooked. Both ends visible on the plank. No change in the sound.'],
 ['Lamp board','Bulb 4 glows when Ira presses the test key. It stays dark while she listens to Arthur’s bell.']],
 ['What is certain about the sound?','It cannot be coming through contact 4','Ira’s fourth bulb is burned out','Arthur’s men are signaling clear','Both the break in the wire and the dark working lamp rule out the local contact.'],
 'Run the lamp test as Ira did. Confirm which desk lights were working.',
 'Choose the first page of the reconstruction. Your packets of film will last only so long.',
 [way('Copy the diagram','Keep the electrical evidence.','In the margin, traced round a coffee cup, is a little map of the town. Each house has a number and each number has a name.',1),
 way('Keep Arthur’s account','Take his signed statement and save the film.','“Clapper in my hand,” he has written, twice. In his third attempt he draws the hand, a wedding ring on one finger, a little metal pear in the palm.')]),
 x=>card('Two left feet',
 'A baggage car is standing beside the hospital. It has nowhere to go yet. Len Venn is using a crate as a desk. September’s pay envelope lies unopened under his elbow.',
 [[7,'Miss Moss? You know about people who spell things two ways, don’t you?'],
 [6,'I work for a man with three different middle initials.'],
 [7,'June’s on the list as Junior. If I cross it out does she still get a seat?'],
 [6,'Give her both. She’s a growing girl.'],
 [7,'I’ve wrapped up a pair of boots and I think I’ve done two lefts. Can you see if she’s got two rights on?']],
 [['Ask about the envelope',7,'I’m saving the money to buy a boat. There’s a man by the ferry with one sitting in his garden and he’s told me what he wants for it if I take the tree out first.'],
 ['Look in the parcel',7,'Pair of mine, pair of hers. Both steer to the left. You remember going to school in shoes with heels so hard you could tell if anybody was following you? Dad made the lot.']],
 [['Baggage book','J. Venn, ward parcel. Two entries in adjacent lines. First destination ANNEX. Second destination LAMP ROAD.'],
 ['Shoemaker’s bill','Small pair, brass heel plates. Size eleven, iron heel plates. Family discount, two pairs.'],
 ['Annex receipt','One parcel received. Heel plates show red rust. Green railway scarf folded on top.']],
 ['Whose boots came to the annex?','Len’s, with iron heels','June’s, with brass heels','Both pairs, tied together','The little pair went west in error. Iron rusted on the annex steps. The green scarf belonged to the porter.'],
 'Make up the baggage train. The van against the loading dock must leave on the right consist.',
 'A second receipt is pinned to the back of the page. It carries a home address.',
 [way('Cover the street address','File the receipt with the house number folded away.','A neat blank space appears on the negative. There’ll be no Sunday reporter waiting on those steps.'),
 way('Make a complete print','Keep the house number to trace the delivery.','A cheap lens turns the street name upside down. Read that way, the letter R that Len made with such care looks exactly like a child’s chair.',1)]),

 x=>card('The minute hand',
 'Ira’s desk clock keeps Pacific time. The foreman at Hartwell sets his pocket watch by the noon train. At the inquiry the two clocks will be placed on a green table and neither will be running.',
 [[6,'Hartwell, I’m holding the hospital cars for a written order. We’ve got more rain coming.'],
 [8,'Hal Rusk is out with his nice watch. He says if we’re one minute late it comes out of his pocket.'],
 [7,'Ask him if he’d like to put the rain in there too.'],
 [6,'Len. This is a working wire.'],
 [7,'So’s my boat, when I get her. I’ll have half the valley to work by six.']],
 [['Get Len to read the watch',7,'Silver lid’s new. Little initials in a churchy alphabet. He lets me wind it sometimes. I have to put it three minutes ahead. He says the rest of us need something to catch up with.'],
 ['Ask who has the written order',6,'Two minutes he’s allowed, to get it on paper. I’m holding a door open in my mind till I hear that pencil. Can you hear a pencil?']],
 [['Time service','Radio pips at 21:10. The office clock and the recording sheet agree to the second. Rusk’s watch shows 21:13.'],
 ['Foreman’s diary','21:15 by my watch. Permission to load the hospital train given to the porter. Signed H.R.'],
 ['Gate record','On office time, the doors of the baggage car were opened at 21:13.']],
 ['Which came first?','Permission, by one minute','The doors, by two minutes','Both at the same instant','Rusk was three minutes fast. His 21:15 was 21:12 on the office clock. Len waited a minute before he opened the doors.'],
 'Rebuild the order of the night’s freight services from the clock keeper’s notes.',
 'The reviewing officer compared every later entry to Rusk’s watch.',
 [way('Print the correction','Pay for a separate, timed photograph of the dials.','In the print a pale disc behind the minute hand turns out to be a thumb. Someone was trying to stop the watch while the photograph was taken.',1),
 way('Margin it in pencil','Save the film. The correction will carry your signature alone.','The pencil is very soft. The side of your hand takes a gray copy of the time.')]),
 x=>card('Three drums of copper',
 'Arthur Bell has borrowed a bottle of red ink from the nurse. Someone has put paper crosses on a wagonload of cable and booked it as medical freight.',
 [[8,'If I can get a pulse out over the river, we can talk to the pilot. If I write “three drums of wire,” they’ll be here at Christmas.'],
 [6,'If you write “medical,” I have to take something medical off.'],
 [12,'Leave me the oxygen. I can manage without the rest. And Arthur, that child of yours sent you a drawing.'],
 [8,'Is it a horse?'],
 [12,'It was a horse this morning. She’s put wheels on it.']],
 [['Read the rest of the call',12,'I need the small coach, the warm one. Nine has a stove. One of the men has promised me the loan of a nice steady stretcher. He has written CARPET on it.'],
 ['Ask Arthur about the horse',8,'Rosa turns six this week. Horse has to have a whistle. I’ve told her I’m a signalman and there’s limits to my jurisdiction.']],
 [['Cargo stencil','Three drums. Each two tons empty. Each carries one ton of copper.'],
 ['Entry in red','Medical stores, nine tons. Nothing removed on the branch.'],
 ['Pilot’s order','Keep one full drum on the crossing. Send two down to the boats.']],
 ['What should arrive at the boats?','Six tons in all','Nine tons in all','Three empty drums','Two loads of three tons each went down. One full drum of wire remained on the crossing.'],
 'Stow the remaining loads as the marked balance sheet requires. A wheel has started to rise off the rail.',
 'There is room for one name next to the false medical entry.',
 [way('Name Arthur as the sender','Keep the exact origin of the cable on the public copy.','At the bottom of the cargo sheet, in a different ink, a small wheeled horse draws a heavy load uphill.'),
 way('Name the shift','Shield an individual. Take a private print with his signature intact.','Arthur’s name curls under in the wash. June uses the end of a split match to ease it flat.',1)]),
 x=>card('Four for the walk',
 'In the mill office the telephone hangs by its cord. The operator can hear men lifting things off a flooded floor. A foreman calls a roll that includes the name of a girl.',
 [[8,'Della’s here. She came up to clock out for her father. The water’s higher in the lane than it is in the mill.'],
 [6,'Where’s her father?'],
 [8,'He finished work in May. He just likes to see his card come out at the end of the week.'],
 [6,'Arthur, leave the card in the clock. Get her up on the bench and put the phone in her hand. I need to hear her.']],
 [['See the card',8,'On the back he’s put all the days he took her to work with him. She was under the saw bench with a lunch pail the first time we heard the war was over.'],
 ['Listen to the night clerk',6,'I told them to read me every name slowly. It’s a bad trick, but while you’ve got a man talking to you, his hands will find things to keep busy with. A rope. A nail. Another hand.']],
 [['Material book','One brass disk, painted blue, for each person coming in. On the way out you drop your disk in the gate to lift the bar.'],
 ['Gate pail','Twenty-one blue pieces. Two nickel washers. Tokens issued tonight, twenty-five.'],
 ['Office chalk','Three men inside by the walkway. One girl at the clock. Four riggers waiting outside the gate. The foreman counted the washers with the tokens.']],
 ['How many people are still inside?','Four','Two','Six','Only the blue tokens count. Three men are already at the walkway. Della makes four.'],
 'The foreman joins the four riggers at the footway. Get all five over to the mill to open the freight gates. The lamp is low on oil.',
 'Della saw the porter after the time the report says he ran.',
 [way('Get a marked copy','Keep the clock stamp and the child’s pencil marks together.','Beside 22:24 in Della’s round hand. “Boy from station brought the towels & wanted to know had I learned to float.”',1),
 way('Keep the wet original','Retain its other side. The pencil may fade.','The back says “Mrs. Della Venn” six times, with different capital letters. The seventh name starts with a looping D and never gets finished.')]),
 x=>card('Part of a sentence',
 'A service bell goes three times. Julian Ames has made a test machine small enough to fit on a workbench. He has brought two children from the high school to read a safety notice into it.',
 [[17,'It runs a short loop of steel. When the wheel stops, there’s the last few seconds. It means you’ll never need to ask a man to repeat himself.'],
 [6,'What if I want the first few seconds?'],
 [17,'That’s the second wheel. It’s on order.'],
 [6,'Do the test again. Let me say where it starts this time.']],
 [['Read the demonstration slip',17,'The girl’s read the notice once and her brother’s taken the time. She wants another go. I promised the headmaster I’d wipe her voice off once we’d done.'],
 ['Look at the cutting bench',6,'Under Julian’s nail is a small scarlet thread. He once showed me how to splice the wire with it. He threaded the needle in the dark. I’d been asking for a hand with the curtains for a year.']],
 [['Machine label','The steel loop records for eight seconds. Incoming speech erases the oldest sound first. Stop the wheel to keep the latest eight.'],
 ['Call sheet','TEST ONLY. Eleven seconds. “Under no circumstances send the work train forward. Give the gang an hour to clear the cut.”'],
 ['Playback','Eight seconds in the girl’s voice. “Send the work train forward. Give the gang an hour to clear the cut.”']],
 ['What is missing from the playback?','The first three seconds','The last three seconds','A splice in the middle','The wheel recorded the end over the beginning. The girl has just given an order she would never give. Nobody needed to cut a thing.'],
 'Match the hum under the demonstration. Removing it reveals where the loop begins.',
 'A sample can go on the exhibit reel. The original listening room is still full of people.',
 [way('Play the whole demonstration','Use two exposures to preserve the warning and the abbreviated return.','A little cry comes out of the people round your table in Mercy. Hal Rusk lifts both hands from the paper and puts them in his lap.',2),
 way('Print the diagram alone','Keep the schoolgirl’s voice out of the exhibits.','A neat cutaway of the erasing head goes into the envelope. Ira runs a finger round the brass wheel, stopping it where she remembers it stopped.'),
 way('Join the test and the diagram','Use the earlier wire diagram to illustrate the gap without the school recording.','The drawing goes in the window. In daylight two little holes on the lower edge line up with the lugs on the machine. A second wheel was never fitted.',0,0,x.k(9,0)?'':'Copy the crossing diagram')]),

 x=>card('White water',
 'Ira keeps the gallery wire open. The nurse sings into the phone so they’ll know when the water reaches it. At the word “valentine” her voice gives out. Ira winds a length of cord round her wrist.',
 [[12,'Are you still there, Miss Moss?'],
 [6,'Yes, Sister. Clear as a bell.'],
 [12,'The man lying beside me was supposed to sing the other part. I think you’ve got the range for it. Would you mind terribly?'],
 [6,'I’d be obliged if you could give me the first word.'],
 [12,'I was rather hoping you’d know.']],
 [['Who was on the stretcher?',12,'Name in his cap says Bell. He’s got a little picture in there too. It’s the only thing he wanted brought out of the car with him. There was a lot of water by then.'],
 ['Turn the sheet over',6,'The line held for nine minutes. Mr. Bell took both my hands on Sunday and thanked me for my performance. I have it on very good authority that I sang the word “everything” eleven times.']],
 [['Hydraulic plan','Upper sluice empties into the quarry. Lower sluice drains the gallery to the river. Both locks share a wheelhouse.'],
 ['Gauge tracing','23:12. Gallery level falling. Quarry level unchanged. Wheelhouse key on loan to L. Venn.'],
 ['Nurse’s return','We got out by the river door. The other passage was dry and full of little white moths.']],
 ['Which sluice did Len open?','Only the lower one','Only the upper one','Both sluices','Water left the gallery without raising the quarry. There is a dry way from the quarry to the wheelhouse.'],
 'Match the levels after the stretcher party got through. Look for the dry passage on the plan.',
 'One strip in the file bears both a medical note and a pencil sketch.',
 [way('Trace the river door','Give the rescue crew precise directions.','Two hinges, an outward bar, eight twists of copper. On the paper the twists resemble a little staircase.'),
 way('Copy Nell’s note','Keep the names of those she got out.','Seven patients in her round hand, with the time after each. At the bottom she has written the last man’s name again. This time he answers.'),
 way('Develop both sides','Keep the names and the door.','The two halves of the paper meet against the light. One name lies directly over the narrow line leading out. It is spelled the way a boy used to spell his name before he got a job.',1,0,x.q(14,1)||x.k(13,0)?'':'Find the cutting bench or copy the mill time card')]),
 x=>card('Read it all back',
 'The relief siding is a thin pencil line under the rim of the quarry. Four lamps show where the hillside has begun to open. Len calls from a booth made out of a water barrel.',
 [[7,'The line’s clear. The line’s clear of people. Send nothing. Miss Moss, you could get the hospital in the hole up here.'],
 [6,'Clear of people. No traffic. Have you closed the gate?'],
 [7,'Yes. Will you tell June I have her other boot? I’ve gone and lost the ticket, but the man at the window knows me.'],
 [6,'Come and tell her yourself. Leave the lamp. We’ll come back in daylight for the lamp.']],
 [['Check the gate with Arthur',8,'I sent a man with fresh chalk at twenty to twelve. The boy had drawn a white cross on both sides. You’d have had to shut the gate to do the back of it.'],
 ['Pull out the receipt',7,x.k(0,0)?'It’s me, see? L. Venn. The other entry’s for the boot that went fifty miles west before the guard found it. At least one of us gets to go to the sea.':'My dad says if you put a name on the bottom of a piece of paper you’d better make sure you can read the top. I’ve folded the top in so it stays clean.']],
 [['Evidence spool','EXHIBIT B. Voice of porter. “The line’s clear. The line’s clear.”'],
 ['Uncut monitor','Ira’s desk wire runs right through to midnight. You hear the barrel creak. Len’s second “clear” runs straight into “of people.”'],
 ['Workshop docket','Copy for traffic office. Charge one extra operation. There’s a bright diagonal seam in the tape, just past the second “clear.”']],
 ['How did the official version lose the warning?','Someone cut the copy','The porter left without finishing','The first few seconds were overwritten','Julian’s short wheel loses the beginning. This time the beginning survived. Somebody chose the last word.'],
 'Align the feed holes to fit the short extract against the long monitor print.',
 'Which evidence should the investigator lead with?',
 [way('Show the cut','Lead with the physical splice.','Hal stops the reading to ask who kept the blade. “You did,” says Ira. “It’s there in the photograph holding your lunch paper down.”'),
 way('Read the rest aloud','Make them hear the boy’s words.','June goes on reading for a full minute after the place where the official copy ends. He remembered her boot. There’s a cough. Then another cough. Then he asks if there’s anything else.')]),
 x=>card('For immediate use',
 'The final entry in the book is a sheet of carbon paper, shiny with use. Hold it close to the lamp and the whole page shines back through the words. Len stands in the doorway behind Ira, dripping into his cap.',
 [[7,'Have you got a towel?'],
 [6,'My best one, apparently. What is that noise?'],
 [7,'Nine. They’ve put her on the quarry line.'],
 [6,'But I’ve got the stop right here.'],
 [7,'They can’t see it from there. Give me the towel.']],
 [['Look at the lamp he takes',6,'Red, with a cracked glass. I set it in his left hand. He put the towel round it so he could swing it out the side of the doorway without losing the flame. I could have gone. I was nearer.'],
 ['Listen through the floor',7,'You have to go while you can still hear the wheels separately. When it goes to one long note it’s too late to make a man see a little red thing. I do this for a living, Miss Moss.']],
 [['Stop order','Do not send Nine into the quarry. The full wording, left-handed signature and minute of the call all appear in pressure marks.'],
 ['Exception book','By authority of the acting shift supervisor, substitute the attached recording for the written stop. Transfer the rescue train to the quarry.'],
 ['Duty card','23:30–00:30. Acting supervisor, Harold Rusk. Night operator, Ira Moss. Station porter, Leonard Venn.']],
 ['Who had power to cancel the stop?','Hal Rusk','Len Venn','Ira Moss','Rusk signed for the shift. He had the power, even if the decision came from the office above him.'],
 'Restore the circuit from the night office to the last signal. See what the engine crew could actually see.',
 'The lamp comes up red. Nine took the curve too fast. The official record ends there. One page remains in the bottom of the box.',
 [way('Show June first','Put a family claim on Len’s last note.','She reads standing up. It’s a list of things he wanted for his boat. The first is “a floor.” There’s a little check next to it. She laughs until she has to sit on a bed.'),
 way('Put it with the order','Keep a public chain of custody.','Ira reads the back. “If you find this, make sure my sister gets the boat.” Someone has added the price of a bag of nails.'),
 way('Leave two copies','Give the family the original and the clerk a witnessed image.','Ira holds the page. June works the camera. In the picture you can see the note, the two thumbs keeping it flat, and a spot where she had to wait for the paper to dry.',1,0,x.k(8,2)||x.proof>=11?'':'Bring the union clerk or file eleven sound findings')]),

 x=>card('Passenger service',
 (x.room?.[0]?'On the fogged glass above a cot someone has drawn a star. You watched a little boy do that once before, a hundred miles from here. ':x.room?.[0]===0?'Nell’s spoon is in a jar on the scorer’s desk. Nobody can tell you how it got there. ':'Sun on the gymnasium floor. ' )+'Rusk hasn’t moved since you opened the book. A boy on the floor is doing up the man’s loose shoelace.',
 [[4,'I signed it. They gave me two routes and a coach full of people who couldn’t sit up. The quarry was two miles shorter.'],
 [1,'You saw a boy with a red light. How many cars stopped short of him?'],
 [4,'Three. I was in the third.'],
 [0,'I’d like you to stay in that chair, Mr. Rusk.'],
 [4,'Of course.'],
 [0,'It’s all right, you can look down. He’s tying you to it.']],
 [['Give Rusk the pencil',4,x.k(11,0)?'I recognize my watch. You’ll find I had rather good taste in those days. Give me the pencil. I shall have to start by putting all the times right.':'I couldn’t have told you what it said after “clear.” They brought me the short piece, and I liked what I heard. I’m willing to write that.'],
 ['Sit on the floor with June',0,x.q(6,0)?'Here’s the rest of my mother’s speech. “Please find enclosed his spare cap.” A whole life of speeches, she sent them one cap. I’d like it back.':'I’ve decided I’d like his cap back. My mother sent it to the company as proof he worked for them. I’ve got a peg here that needs a job.']],
 [['Refuge board',x.pax+' people came in on Twelve. The school will keep them here tonight. Evacuees for the outgoing trip are listed on a fresh sheet.'],
 ['Council instruction','Thirty-one hospital patients are to go to the coast. The pilot is sending a boat to meet each person on the list.'],
 ['Conductor’s tally','Thirty patients through the gate. At the side door a man on a stretcher has a blue patient card. The orderly with him has a white staff pass. Neither has been punched.']],
 ['What should the pilot reserve for patients?','Thirty-one places','Thirty places','Thirty-two places','The stretcher completes the list. The orderly travels on a staff pass. Nobody arriving from the eastbound trip is counted twice.'],
 'Build the westbound train. Send the bed coaches out first, then the freight the yard requests.',
 'All thirty-one patients have a place. Pick who will sit in the chair opposite Rusk on the way down.',
 [way('Give June the chair','Let the family question him on the record.','For twenty minutes she asks him about the paint on the third coach. At last he can say exactly what color it was. “That’s the one,” she says. “Tell me about the boy with the lamp.”',0,31),
 way('Ask Ira to take it','Have the two people who signed the orders read them together.','They get their first ten words on paper just as the train whistles for Hartwell. Under the two signatures they have drawn a line for a third.',0,31),
 way('Seat the union clerk','Take an independent account from both sides.','The clerk asks them to speak one at a time. When this fails, he rules a line down the page. Every so often the two lines of writing meet at the same word.',1,31,x.k(8,2)?'':'Invite the clerk to Mercy')]),
 x=>card('A warm, dry place',
 (x.k(7,1)?'A man at the quarry gate is trying to summon the rescue party on a disconnected phone.':'The search party has run a line of white string from the gate to the tunnel.')+' At the end of the chalk crosses a lamp burns on top of a pile of shale.',
 [[2,'Pete has one bad knee. I can tell you which one by the way he put those marks on the wall.'],
 [0,x.k(15,1)?'Nell’s paper says the inside was dry. Has anybody seen a door?':'Eight twists of wire. Two hinges. I could build you this door with my eyes shut.'],
 [2,'Three doors. No marks. Alma, I can’t hear him now.'],
 [1,'Eli, cup your hand over the lamp. Tell me what you can see.'],
 [2,'A moth. A little white one. It came out from under the door.']],
 [['Try the river door',2,'There’s a coat button in the mud holding on to a scrap of thread. That’s Pete’s. I lent him my Sunday jacket at Easter. He wore the damn thing under his overalls.'],
 ['Check in with Ed',1,x.k(6,1)?'He’s at the gate with the section car. Says Pete has a red tobacco tin and a wooden whistle to call his dog. Very small dog, by all accounts.':'Ed’s counting the time between knocks now. Asked me to tell you that Pete plays a good game of pool. Spent ten minutes explaining exactly how good.']],
 [['Door instructions','Bottom gate led into the river gallery before a landslip. Middle gate leads to a sealed dry chamber. Top gate opens directly into the flood.'],
 ['Recent work','The dry chamber and the river gallery were joined in 1968. The bottom gate was welded shut.'],
 ['Tally of knocks','Strongest through the middle panel. Short rust marks trickle down the bottom gate in a full line with no gap for hinges.']],
 ['Where should Eli enter?','Middle gate','Bottom gate','Top gate','Use the current entry, then follow the old route. The white moths still use it.'],
 'Match the rescue lamps to Eli’s panel. He will use them to find the way back through the dark.',
 'Pete is alive. He’s got a badly broken leg. As they lift him he points to a little niche in the rock.',
 [way('Bring him out now','Put Pete in the hospital coach. Leave the niche sealed.','Someone passes up the red tin. “Would you mind,” Pete says politely, “telling my dog the whistle’s broken?” Eli makes the sound with two fingers. A furious little bark comes from the gate.',0,1),
 way('Take a plaster impression','Copy the writing in the niche while the party lifts Pete.','A boy has scratched a date, a boat and two little rectangles into the stone. June lays the impression on her knee. “Those,” she says, “are cabins.”',x.k(15,1)?2:1,1),
 way('Light the niche from the car','Recover the old signal lamp whole.','The light reaches the back of the niche. Through cracked red glass something is still glowing. Outside in daylight there is only a dead moth inside a lamp.',0,1,!x.k(7,1)&&!x.k(5,0)&&!x.k(15,1)?'':'Send a search party, keep the flat and trace the door')]),
 x=>card('The weight of the air',
 'The wind has found a note in the trestle that makes your teeth hurt. Alma puts chalk around a rivet head, then looks away. When she looks back the rivet has walked the width of the line.',
 [[1,'The logging road’s gone. We’ll split at the bridge, meet again on the dam spur. I’m taking the low road. Anybody else?'],
 [0,'I’ll ride in the back.'],
 [1,'Engineering assessment?'],
 [0,'I want a good view of the sky. I’m going to be lying flat on the floor.'],
 [1,'You can do that up front. Move the lunch pail.']],
 [['Watch the little white line',1,'If I’d seen that on a ship I’d have asked to be put ashore. On a train I’ve got nine men at home sleeping soundly because I know exactly what a loose rivet costs.'],
 ['Check the worn step',0,x.k(6,1)?'Ed’s marked the place he sat. It’s wide enough for two. I was going to put Len’s name beside it, but I think we’ve had enough of writing on other people’s things.':'I’ve found the print of Eli’s glove on a board. A perfect hand. I can tell by the way the fingers turn in that he’s been climbing since he was quite little.']],
 [['Axle plate','Only the lower bridge has a weigh desk. The upper bridge has a wind restriction for empty or lightly loaded vans.'],
 ['Wind log','Gusts exceed the limit for empty cars. Loaded coaches may still cross up high in a short train.'],
 ['Yard slip','The empty box van is tall enough to catch the wind broadside. Its sliding door cannot be secured.']],
 ['Where can the empty van go?','On the low road with Alma','Last in the upper cut','First in the upper cut','Moving it up or down the order cannot change the area exposed to gusts. Keep it below the wind line.'],
 'Sort the ballast between the marked bays. Keep the wheels evenly loaded through the crosswind.',
 'There is a little space in the van after all. Two loads are waiting on the bank.',
 [way('Load the cot frames','Make room for four more at the next stop.','The wind finds the springs in the frames. They’re still humming when you turn onto the freight spur.'),
 way('Take the shop cable','Recover two spools for the last miles.','As the van passes the place where the two bridges seem to touch, its doors draw together and catch. Alma takes a bow.',-2),
 way('Hang the cable under the cots','Use the bridge worker’s rig. Keep the cots and a spool.','Ed steps onto the footboard. When he’s halfway along it he turns round to tell Eli he’s halfway along it. Eli keeps very still.',-1,0,x.k(6,2)||x.f.worker?'':'Bring Ed and his log, or admit the bridge worker on Nine')]),
 x=>card('A bell with wheels',
 x.f.rosa?'The spur runs up the back of the dam. Rosa Bell, the fire captain Nine brought down last night, has beaten you here by road. On the door of her truck is a horse with four square wheels.':'The spur runs up the back of the dam. Below you a fire truck is backing down to the wheelhouse. On its door is a horse with four square wheels. Captain Bell catches you staring.',
 [[16,x.room?.[4]!==undefined?'That’s the engine we kept by the milk door. Remember that house on the flour sack? Dad thought I’d drawn a horse. Course, I’d only ever seen the underside of the thing.':'My father kept the original in his hat. He thought it was a horse. It was a fire engine drawn by somebody who’d only seen one from underneath.'],
 [0,'I know a man who could touch that up for you.'],
 [16,'I’ve been offered improvements on that horse all my life. I think I’d miss his little feet.'],
 [1,x.k(4,0)?'Five surveyors on the wire from Mercy. They’ve given me the water figures for the lower road.':'We have five walkers coming off the footway. One’s in a pair of socks I think I recognize.']],
 [['Tell Rosa about the cable',16,x.k(12,0)?'I suppose they’ll say he stole it. All right. Make them come here and say it in front of the ward he ran it to.':'I’ll put his name to it if there’s a place for mine beside it. You get to do things on a fire line it takes the town a long time to agree you were allowed to do.'],
 ['Check the passenger lists',0,'I can tell what my brother’s handwriting will look like upside down from twenty feet away. I’ve had five goes at getting it right on a piece of paper and the best V I did was a W.']],
 [['Wheelhouse','A falling reservoir means the upper spillway is carrying water. A steady reservoir can still feed both galleries through the springs.'],
 ['Inspection tag','Test the cut below the sill itself. Water over four inches will lift a stretcher wheel.'],
 ['Measure','A wading mark at the bottom step stands two inches high. The upper gauge above the steps reads six.']],
 ['Can the stretcher party use the lower cut?','Yes. The sill reads two inches','No. The upper gauge reads six','Only if the reservoir is falling','The lower step is the only relevant reading. It is two inches under the limit.'],
 'Drain the service tanks to the inspection marks. Let Rosa’s fire engine through before closing the gate.',
 'The doctors have another four patients. The fire engine can bring them down the hill or stay with the pumps.',
 [way('Move them to Twelve','Fit four beds in the van.','Rosa kneels by the last patient and asks if he’s been comfortable. “I preferred the truck,” he tells her. She stands up beaming.',0,4,x.k(20,1)?'Load the cot frames on the bridge':''),
 way('Send them with Rosa','Leave a few hands at the pumps. Take spare wire.','At the first bend somebody sounds a very rude horn. The patients in the rear coach applaud. All four beds go down by road.',-1),
 way('Power the pumps by remote','Let the fire engine carry them. Keep the road watch on the train.','Rosa clips the wire with her father’s side cutters. The two pump men wave until her horse disappears over the crest.',1,2)]),

 x=>card('The girl at the clock',
 x.k(5,1)?'You double back along the ore tracks to Blackpine. Della got the children to the fairground. She stopped a passing truck by throwing a potato at it.':'You double back along the ore tracks to Blackpine. The band left one instrument on the bench. Its bell holds a shallow lake of gold light and a note asking for the return of the slide grease.',
 [[5,'For the better part of a year I was going to be called Venn too. The only one who hadn’t heard was Len.'],
 [0,'You put roses on the empty grave every year. I thought that was the union.'],
 [5,'Union wouldn’t spend that kind of money on the living. Where have you got to in your book?'],
 [3,x.k(13,0)?'I have your time card, Della. Did he bring you the towels himself?':'I’ve got the back of a card with a rather beautiful capital D.'],
 [5,'Let me see that.']],
 [['Ask about the towels',5,'It was one of those scratchy white ones from the sick ward. Had it wrapped round a lamp when he came back up. Said he’d got three cars clear. Wanted to borrow my little knife.'],
 ['Ask what Len planned to do',5,'Cut the hot line to the signal. The lamp was showing green again after the accident. I said to wait for a grownup and he pointed out he was older than I was. That put me in my place.']],
 [['Mill card','22:24. Len brings towels to the clock desk. Della clocks out at 23:41 and signs on at the relief kitchen.'],
 ['Relief ticket','00:18. The cook issues a paring knife to a porter with wet hair and a lamp. Someone has pinned the torn slip to a death certificate marked 23:59.'],
 ['Keeper’s process','The relief desk was in the van behind the clock house. Only crew who had escaped the wreck were treated there after midnight.']],
 ['What should be checked before certifying the time of death?','Who signed out the knife at 00:18','Who delivered linen at 22:24','Who left the mill at 23:41','The rescue slip places a porter at the relief desk after the wreck. Della puts a face to him.'],
 'Set the order of freight on the relief docket. Find the car that carried the damaged slip.',
 'Della asks you for something you didn’t expect. “Could you leave my married name off the radio? I haven’t had a chance to tell my husband.”',
 [way('Promise a private hearing','Della will tell June the rest. She keeps her name off the air.','The two women walk to the end of the platform. June returns wearing an apron with little roses on the front. Della has the good reading glasses.'),
 way('Ask for a signed statement','The board can use a witness number in public.','Della asks you for a pen and writes her name in tiny letters. Then she sets out to find a telephone. You hold a place for her by the fire.'),
 way('Use the clock’s own record','Let her keep the original. Put only the times on the wire.','“He did ask me, in a way,” she tells you after the others are gone. “I said I’d have to see the boat.”',0,0,x.k(13,0)&&!x.k(11,1)?'':'Keep the time card and a photographed clock correction')]),
 x=>card('A wire of our own',
 'At the ridge someone has made an aerial from a mattress. Every gust plays a chord.'+(x.room?.[5]!==undefined?' Mara hands you a recorder. In the dark your thumb finds the white key.':' A pair of work socks muffles the highest springs.'),
 [[10,x.f.cut?'That tower is dead. I checked with a field phone. And here’s a piece of wire I took off the post at eleven this morning.':x.o.end==='clear'?'You got the dispatch frequency back. What’s in this little loop has its own power supply.':'See this little loop of wire I found under the rack? Enough there to go once round the drum. Once.'],
 [3,'What does it say?'],
 [10,'It asks for the time. Every run it asks for the time. Can you take my place a minute?'],
 [0,'It’s my brother.'],
 [10,'I know. I started telling him.']],
 [['Tell him the exact time',7,'Thank you. Would you tell me when it gets to five? I’m coming off at five. I’ve got to be over at the ferry before they start on her with a saw.'],
 ['Let it turn without an answer',10,'Hear that? I’ve counted forty turns. He asks three times. Then he starts tapping his shoe against the leg of the desk for the other thirty-seven. It comes through best on the wooden part.']],
 [['Field wire','The contact under the record head has been folded open. A nail keeps it that way. The wire can be played, never recorded over.'],
 ['Margin test','On the first pass a small voice asks is it five yet. On the next pass it asks for a match to look at the clock.'],
 ['Rack facing','There is a second loop in series behind the first. It turns at a different speed, and is out of sight from the operating chair.']],
 ['What makes it unsafe to call this a live conversation?','The second loop can change what we hear','The boy’s question changes','The record head is blocked open','Two stored voices can take turns. Even Mara cannot show you what sits between the second loop and the rail.'],
 'Light the independent field line, through every brass stud. Leave the high tower out of the circuit.',
 'The two loops can come off the rack intact, but you will have to leave the springs behind.',
 [way('Bring the wire down','Keep the voice for June and the board.','Mara takes a little pepper tin out of her tool bag. She cleans it with an oily cuff. Two quiet circles of steel go into it, with a twist of paper between so they can’t talk to each other.'),
 way('Leave it in place','Fit a weather cover and borrow two spools for the field phones.','The boys with the mattress lower a bright green bathtub over the receiver. Long afterward the upper camp will give directions by it.',-2),
 way('Carry a safe listening copy','Remove the live drive. Make a copy that can’t feed a signal.','For once the boy asks the time and quite plainly has to wait. June holds the disc up to the sun. Through a small hole at the center she can see the whole valley.',1,0,(x.f.disc||!x.k(14,1))&&x.proof>=12?'':'Verify the recorder or keep the inverse disc, and file twelve sound findings')]),
 x=>card('Safe as houses',
 'The rail has rolled off its fastenings at the Narrows. The last car on the high side contains a man with a broken pelvis. The guard is kneeling by his ear, telling him each time the car is going to move.',
 [[2,x.k(2,0)?'Would’ve liked a line down here. I tell you what, we’ll take the first length out of the parcel net.':'See the spoon? That spoon’s been holding a place in the queue all day.'],
 [1,'The van will come to this end. It hurts him when we turn.'],
 [2,'I’ve got your feet, sir. Can you feel my hand on the left one?'],
 [1,'He can. And if you see his trousers, he’d be glad to have those back too.']],
 [['Ask what he said to Eli',2,'Man’s a bookmaker. He’s been giving me odds on us dropping him. It’s a little disheartening watching them come down like that.'],
 ['Speak to the shuttle driver',1,x.o.transfers>=2?'He owes your last shift a favor. The empty coaches Twelve sent down are here, coupled up and warm.':'He’s got two heated vans and a load of potatoes. Never seen a nicer place to spend an evening.']],
 [['Stretcher rule','Two lifters on each end when a patient crosses. A separate lamp carrier leads the group.'],
 ['Load test','Footway good for three people at a time. Service bridge alongside takes six. The rail deck above it is closed.'],
 ['First aid roll','One patient for the bay shuttle. Keep him level. Do not change bearers halfway across.']],
 ['Which deck carries the full stretcher party?','The service bridge','The footway','The rail deck','Four lifters, a patient and a lamp carrier make six. Take the service bridge beside the footway.'],
 'First, get the light riggers over the footway in pairs. Once they secure the heavier bridge the whole party can cross.',
 'Everyone reaches the waiting cars. Two watchmen want to stay to mark the break for a night train.',
 [way('Keep a staffed watch','Send down their coats and food on the rope.','Eli steals a spoon from the shuttle and fixes it to the line. One of the men below turns his mirror into the sun. For the length of the next curve there’s a point of light in your eyes.'),
 way('Take both watchmen','Hang an automatic warning lamp from the damaged rail.','The two men sit down and go straight to sleep on each other. Someone lays trousers over their knees. A loud objection comes from the stretcher.',x.k(2,0)?2:1,2),
 way('Exchange the watch','A waiting section crew takes over. Bring the tired men with you.','When you count heads there are suddenly two more. “I put them on the back,” says Alma. “Look again, I wrote it right there.” You can’t find the pencil mark until you tilt the paper sideways.',0,2,x.o.transfers>=2&&!x.k(2,0)?'':'Arrange two transfers for Twelve and fix the rope at the gorge')]),

 x=>card('The outstanding balance',
 'A man down by the slip has been working on a boat. Beautiful little thing, short as a bed. June measures the new strakes with the span of her hand. She knows who cut them.',
 [[0,'I did this one. Last winter. Fellow came in with a brown-paper pattern and half a dollar.'],
 [4,'It was the first thing we tried to settle after the inquiry. The amount outstanding on a boat. We could never get a signature for it.'],
 [0,'Thirty years I’ve been replacing bits of this boat. Do you mean to tell me I own it?'],
 [3,x.k(17,1)?'Yes. I can give you the name of the clerk who’ll swear to it.':'You own the nails too. We kept the bill.']],
 [['Look into the forward locker',0,x.k(10,1)?'This is the street on the receipt. The old fellow took in a little bundle tied with green wool. Dad must have paid his bill all those years. He never did much talking about Len.':'I can fit a decent cuddy up here if I move the knees. I see he’s started in on that himself. I can still tell when a boy’s driving nails with his left hand.'],
 ['Ask Ira who got there after midnight',3,'We sent a section car down from the west. There was one lamp still alight inside the cutting and a small kitchen knife stuck into a switch. The car came back with the driver’s coat full of moths.']],
 [['Pilot’s ledger','00:31. One boat paid for by money order. No receipt from the purchaser. The clerk carried the money down from the station.'],
 ['Pay office','Instruction to draw on next wages. Signed by L. Venn at noon on October 17, before he took the shift.'],
 ['Boatbuilder’s card','Clock checked by the ferry at 00:30. A little brown parcel was left here with the fare. One shoe inside. Call at Saltglass to collect.']],
 ['Does the payment prove Len got clear of the cut?','No. He signed before the accident','Yes. He paid at 00:31 in person','No. The clock was broken','A clerk brought the money. Someone else could have paid it even if Len never reached the boat.'],
 'Match the pitch of the pilot’s harbor receiver. There is a little wire in the locker and it is ringing.',
 'The old man brings out a brown parcel. June has the second boot halfway out when you catch a voice from under the dock. It’s a nine-year-old girl counting steps. She’s up to twenty.',
 [way('Let June listen alone','Give her as long as it takes to finish counting.','June holds up one finger for you to wait. Then she holds up two. At last she walks up the dock carrying both boots. She will never tell you the name of the last number.'),
 way('Have Ira certify the time','Enter the whole call in the book.','After twenty comes David. Then Ellen. Then Frank. The children named every step after a person who’d given them a hand. Ira goes back to the first blank page.'),
 way('Give the ferry the old boat','Put it into service with June at the oars. Take two people from the end of the pier.','June sits down hard on the thwart. The two men in the bow take their hats off as she backs the little boat into the lights of the harbor. The first two fares go into Len’s pay packet.',0,2,!x.k(17,1)||x.q(10,0)||x.k(19,1)?'':'Find the pay envelope, copy the boat or keep the family note')]),
 x=>card('Who is speaking?',
 (x.room?.[2]===0?'A woman at the door passes you a lamp. You find the notch without looking. ':x.room?.[2]?'A lamp chimney settles onto a brass rim. You know that sound. ':'')+'At Last Light one switch reaches every station. The other goes straight to the rails. Mara takes its handle off with a screwdriver and puts it in her tea.',
 [[10,'I’ve done what I can. If somebody wants to start another night like that they can go and find a dry teaspoon.'],
 [4,x.k(18,0)?'I’ve given Miss Venn my statement. She says it will do until I can tell it better.':x.k(18,1)?'Mrs. Moss and I have finished our statement. Where it says “we,” please put “I.”':'The union has both accounts. It took them two pencils. I’m afraid I had to borrow another one.'],
 [0,'There are people who are going to tell you what my brother would have wanted. I’m one of them. I’m not sure any of us ought to be allowed.'],
 [3,'The last train’s in. Shall I put you through?']],
 [['Ask what June would want',0,'I’d like to hear him ask for something stupid. I’d like to find out he can’t stand me. I’d like there to be time enough for all that. Failing that I’d like the company to send me a letter.'],
 ['Take the night book from Ira',3,'It takes two of you to hand over. The next operator counts all the trains. Till you agree on how many there are, nobody gets to go home. You’d be surprised how long two can sit here.']],
 [['Station circuit','The loudspeakers reach every waiting room. The microphones in those rooms feed back to this desk only. No connection to the signal interlocks.'],
 ['Rail circuit','A voice on the emergency rail can be interpreted as a movement order. Control key removed.'],
 ['Family jack','The red telephone goes to a booth in the next room. It is the only line with no return to the operator’s desk.']],
 ['Where can June say something you’ll never hear?','The booth on the family jack','Any station waiting room','A handset on the rail circuit','The private line has no operator return. For once a conversation can disappear.'],
 'Set the train register in the punch press. Account for the last arrivals before you release the line.',
 'The passengers are safe. You have the last few minutes on the wire. How will the railway remember this?',
 [way('Make the correction','Read the complete order into the public book in your own voice.','The printer finds room for the whole order. He brings the first proof up to the desk, still tacky. “Show me where it goes.”'),
 way('Give June the room','Leave the sworn record sealed. Hand over the red telephone.','June closes the glass door. She can see you through it. She points at the plug for the desk loudspeaker and waits.'),
 way('Open a public hearing','Let the living witnesses question each other. Keep the recordings off the air.','“Questions from the floor,” says the chairman, gathering up his papers. Three call lamps come on. He sits down again.',0,0,x.proof>=17&&(!x.k(22,0)||x.k(18,2))?'':'File 17 sound findings and choose a witness number, clock record or independent clerk'),
 way('Let the boy finish','Play the uncut desk wire from the stop order to the end of Len’s last call.','You put the old machine up to the microphone. June brings a second chair. “If I take your hand,” she says, “it doesn’t mean stop.”',0,0,x.k(23,2)&&!x.k(14,1)&&!x.k(17,0)?'':'Preserve the demonstration, enter the last note as evidence and bring a safe listening copy'),
 way('Ask for the next train','Hand the night book to the people who ran the relief. Let June start a ferry service.','Alma draws a line between the last two columns. Under service she puts “boat.” The bell from the old ferry is hanging on the porch. June gives you the rope.',0,0,x.k(25,2)&&x.pax>=56?'':'Put the boat to work and carry 56 people over both relief runs')])
 ];
 const titles=['In the margin','The price of a call','Questions from the floor','A boy asking for a towel','Tuesday, twice a day'];
 function finish(x){
  const a=x.picks[26];
  const question=[
   'A widow at Saltglass wants to know who paid for the lamp oil. The chairman says they can look into it. “I can hold,” she says.',
   'A sawyer at Blackpine reads out the figures on a pay envelope. Eleven cents short. The chairman asks him to check his addition. “I did,” he says. “Who paid for the lamp oil?”',
   'A nurse at Mercy reads out Rule Eight. A porter must carry a light. The chairman agrees. “Well,” she says, “whose money goes in the lamp?”'
  ][x.floor??0];
  const passages=[
   ['In the morning a printer comes up the hill carrying seven hundred little white slips. For a week your work is to go from station to station pasting a complete sentence over a short one. You never get it quite straight.',
    'At Hartwell a stranger waits for the paste to dry. He follows the new words with his finger. “Oh,” he says. He reads it a second time. You stay to watch him until the next train goes.'],
   ['You give her a pencil and a sheet of paper. The door shuts. Through the glass you watch a woman of thirty-nine sit down with a telephone between her knees and take off her shoes.',
    'She comes out with a bill for a local call. “Do I owe you for the full three minutes?” You take a small coin out of the till and give her change. For the rest of your life you will have to decide how to tell that part.'],
   [question+' It takes a whole hour and a set of receipts carried down in a hat.',
    'Len Venn bought the oil. His name is on the bill. In spring forty-six families get their money and a small, separate check for light.','The company sends June a letter. “Your brother was still on duty after midnight.” The registrar rules a line through 23:59. June waits for the ink to dry before she folds the two sheets together.'],
   ['The next day June asks you to play back just the two little squeaks before her brother speaks in the doorway. His wet shoes on the oilcloth. He always wiped his feet, she tells you, once he got inside.',
    'Last night, when he asked, “Have you got a towel?” half the waiting room went to look for one. By the time the wheel stopped, there were six towels on the desk.'],
   ['On Monday the first fare is an old woman with a rolled rug, a pie safe and a canary. June refuses the pie safe. The woman goes the long way round by rail and meets her canary on the other side.',
    'By winter the little boat has a sister and a printed schedule. June calls the second boat After Twenty. Every morning just before the first crossing, the two of them sit at the slip and knock together.']
  ];
  const codas=[
   x.k(24,1)?'The watchmen have sent back the trousers, washed and pressed. The bookmaker finds a ticket in one pocket. Five dollars on him making it home.':x.k(24,2)?'The relief crews send Eli an envelope of tiny spoons from every town where they stop. He wears one on a string under his shirt.':'Through two successive winters the watchmen keep the ropes at the Narrows. In spring, people come from miles around to see the cutlery tree.',
   x.k(13,1)&&x.k(22,0)?'Della takes her husband to the boat. It turns out he has been buying the roses since the winter she hurt her hip.':'Della opens her kitchen at five. Every Thursday morning two men from Hartwell have breakfast together. One plate never has a crust.',
   x.k(16,0)?'Rusk sends the blade in a matchbox. The board sends it back. He brings it in himself, on a Tuesday when the office is full of men collecting their pay.':'On the first day of his retirement Rusk delivers a cap in person. June tries it on before she lets him in.',
   x.k(25,2)?'A hole opens in the bottom of the boat on the fourth trip. June is delighted. She knows exactly how to fix it.':x.k(25,0)?'In the book June keeps on the dresser, after nineteen comes a little mark like two arms reaching up.':'The foreman of the hospital steps paints a name on every riser. By June the last three are worn smooth.'
  ];
  return {title:titles[a],lines:passages[a],codas}
 }
 return {where,acts,art,people,pages,titles,finish}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=ReturnBook;

/* Orr & Son, Station Arcade. The mark on a photograph is a line number,
   never text imported from a save. Replies have their own numbers. */
const NightAlbum=(()=>{
 'use strict';
 const people=[0,1,2,3,4,5,6,7,8,10,12,16,17];
 const photographer={
  0:'Six small ones. She’s had a letter from the bank asking for a picture of the whole firm. This is it.',
  1:'Alma brought my bicycle back on the footplate. The front wheel goes round beautifully. So does the seat.',
  2:'I only asked him to mend the strap. Now I can change a roll of film with my bad hand.',
  3:'Spent an hour painting out Mrs Moss’s hearing aid. She came back on the bus to have me put it in again.',
  4:'I asked him to think of somebody he liked. We sat here till I had to put the lights on. Came back after supper and said, “Ready now.”',
  5:'Had to go back thirty years in the book to see what to charge her. Dad kept Della under Breakfast.',
  6:'Miss Moss gave the boy the spare headset. Found him fast asleep listening to rain on the roof of the exchange at Blackpine.',
  7:'His little sister took this. I put her up on the stool and let her squeeze the bulb. That’s who he’s looking at.',
  8:'Paid in full. Mr Bell got the piano down the back stairs, across the tracks and into the hall in time for the dancing.',
  10:'Says the shutter sticks. Hadn’t noticed it myself. She could hear it over the phone.',
  12:'Six proofs returned. There’s a thumbprint in jam on the one she wants. In pencil underneath, “That was a vote.”',
  16:'One small print for the inside of a cap. Brought the cap along to be certain of the fit.',
  17:'Ames offered to build me a drying cabinet. The boy has asked him not to. I pay him a penny a print to hang them up. He’s saving for a bicycle.'
 };
 const from=id=>[6,7,8,12,17].includes(id)?1953:1983;
 const sheet=id=>id===17?'ames53':id<9?'cast3':'faces';
 const number=(j,n)=>j*16+n;
 const stop=key=>Math.floor(key/16);
 const pressed=(s,key)=>(s.prints||[]).includes(key);
 const shown=(s,j,page)=>{
  const h=s.history[j],d=s.now;
  if(!h&&(j!==s.history.length||s.after||j>=27))return {last:0,reply:-1};
  return {last:h||d.stage!=='talk'?page.lines.length:Math.min(d.line,page.lines.length),reply:h?h.ask:d.asked}
 };
 function lines(s,j,page){
  const view=shown(s,j,page);
  const row=(id,text,n)=>({id,text,j,n,key:number(j,n)});
  const a=page.lines.slice(0,view.last).map(([id,text],n)=>row(id,text,n));
  if(view.reply===0||view.reply===1){
   const [,who,t]=page.ask[view.reply];a.push(row(who,t,12+view.reply))
  }
  return a
 }
 function byKey(s,key,read){
  if(!Number.isSafeInteger(key)||key<0||key>429)return;
  const j=stop(key);
  if(j>s.history.length||j>26||s.after&&j===s.history.length)return;
  return lines(s,j,read(s,j)).find(t=>t.key===key)
 }
 function valid(s,read){
  if(s.prints===undefined)return true;
  if(!Array.isArray(s.prints)||s.prints.length>people.length)return false;
  const names=new Set();
  for(const key of s.prints){
   const row=byKey(s,key,read);
   if(!row||!people.includes(row.id)||names.has(row.id))return false;
   names.add(row.id)
  }
  return true
 }
 function files(s,read){
  const profiles=new Map(),prints=[];
  for(let j=0;j<=Math.min(s.history.length-(s.after?1:0),26);j++){
   const g=read(s,j);
   for(const row of lines(s,j,g)){
    if(!profiles.has(row.id))profiles.set(row.id,{id:row.id,clips:[],kept:null});
    const profile=profiles.get(row.id);profile.clips.push(row);
    if(pressed(s,row.key)){profile.kept=row;prints.push(row)}
   }
  }
  return {profiles,prints}
 }
 function mark(s,key,read){
  const line=byKey(s,key,read);
  if(!line||!people.includes(line.id))return;
  const rest=(s.prints||[]).filter(k=>byKey(s,k,read)?.id!==line.id);
  const on=!pressed(s,key);
  const replaced=on&&rest.length<(s.prints?.length||0);
  if(on)rest.push(key);
  if(rest.length)s.prints=rest.slice().sort((a,b)=>a-b);else delete s.prints;
  return {id:line.id,key,replaced,on}
 }
 function replay(s,draft,cursor){
  const a=s.prints?.filter(k=>stop(k)<cursor);
  if(a?.length)draft.prints=a.slice()
 }
 return {people,photographer,from,sheet,number,stop,pressed,shown,lines,byKey,valid,files,mark,replay}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=NightAlbum;


/* Port of the night train's receipt into a new shift. The receipt is a
   copy, so the new shift and the earlier train can travel independently. */
const ReturnLine=((B,W)=>{
 'use strict';
 const T=typeof module!=='undefined'&&module.exports?require('./trunk.js'):TrunkLine;
 const album=typeof module!=='undefined'&&module.exports?require('./album.js'):NightAlbum;
 const P=typeof module!=='undefined'&&module.exports?require('./pocket.js'):Pocket;
 const night=typeof module!=='undefined'&&module.exports?require('./line.js'):Rail;
 const endings=['clear','home','silence','loop','gone','echo'];
 const props=['kit','nell','ferry','agnes','disc','tram','rosa','cut','mill','hands','worker','dry','warning','master','ticket'];
 const num=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
 const obj=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
 const arr=(o,n)=>Array.isArray(o)&&o.length===n;
 const masks=a=>props.reduce((v,k,i)=>v+(a[k]?1<<i:0),0);
 const flags=o=>Object.fromEntries(props.map((v,i)=>[v,!!(o.flags>>i&1)]));
 const type='Dead Air Express / The Return Line';
 const routes={0:6,5:1,6:0,20:3,22:4,23:5,24:6,25:7};
 function ticket(s){
  if(!s||s.phase!=='ending')return null;
  return {seed:s.seed,end:s.ending,...(T.code(s)?{toll:T.code(s)}:{}),flags:masks(s.flags),transfers:[4,5,6].filter(i=>s.flags['special'+i]).length,people:s.people,archive:s.archive,mode:s.mode,knock:s.knock?.slice(),pocket:s.pocket?.map(v=>({...v}))}
 }
 const preset=(n,seed=1983)=>[
  {seed,mode:'standard',end:'clear',flags:masks({kit:true,nell:true,agnes:true,disc:true,tram:true,ferry:true,rosa:true,worker:true,ticket:true}),transfers:2,people:54,archive:7},
  {seed,mode:'standard',end:'home',flags:masks({kit:true,nell:true,agnes:true,cut:true,mill:true,warning:true}),transfers:1,people:39,archive:5},
  {seed,mode:'express',end:'silence',flags:masks({nell:true,hands:true,dry:true,cut:true}),transfers:0,people:23,archive:2}][n];
 const ticketOK=o=>obj(o)&&T.packet(o.toll)&&num(o.seed,0,999999)&&endings.includes(o.end)&&num(o.flags,0,(1<<props.length)-1)&&num(o.transfers,0,3)&&num(o.people,0,99)&&num(o.archive,0,9)&&['standard','express','story'].includes(o.mode)&&night.knockOK(o.knock)&&P.valid(o.pocket,false,8);
 const newPage=()=>({stage:'talk',line:0,asked:-1,read:0,finding:-1,moves:[],assisted:false,loan:false,ride:null});
 const start=(origin,index=0)=>({type,version:3,origin:{...origin},index,history:[],now:newPage(),saved:Date.now(),time:0});
 const scene=s=>Math.floor(s.history.length/9);
 const active=s=>Math.min(26,s.history.length);
 const stock=(a,o)=>(a===1?3:2)+(o.mode==='story'?2:0)+(a===0&&o.transfers>1?1:0);
 const reward=(n,good,ride)=>Number(good&&(n%3===2))+Number(ride?.seal===true);
 // A signed plan can cover one later order of its kind. A plan must
 // originate in an unaided job in this journey, never in a different save.
 function planFrom(s,i,d){
  if(i<9||i>=27||d.finding!==0||d.loan||d.assisted)return -1;
  for(let j=i-1;j>=0;j--){
   const h=s.history[j];
   if(W.order[j]===W.order[i]&&h&&h.plan===undefined&&!h.loan&&!h.assisted&&h.count>0&&
      !s.history.slice(j+1,i).some(v=>v.plan===j))return j
  }
  return -1
 }
 function context(s,n=s.history.length,checked=false){
  const o=s.origin,f=flags(o),picks=[],asks=[],answers=[],x={o,f,picks,asks,answers,proof:0,coin:stock(0,o),pax:0,craft:0,clean:0,runs:0,seals:0,
   k:(i,v=0)=>picks[i]===v,q:(i,v=0)=>asks[i]===v,solved:i=>answers[i]===0};
  if(n===27&&s.history[26]?.pick===2)x.floor=s.floor??0;
  x.room=Object.fromEntries(P.all(s).filter(t=>t.id<6||t.stop<n).map(t=>[t.id,t.cut]));
  for(let i=0;i<n;i++){
   const h=s.history[i];
   if(!obj(h)||!num(h.ask,0,1)||!num(h.finding,0,2)||!num(h.pick,0,4)||!num(h.count,0,600)||typeof h.assisted!=='boolean'||typeof h.loan!=='boolean'||h.loan&&!h.assisted||!rideOK(i,h.ride))return null;
   if(!checked&&(!Array.isArray(h.keys)||h.keys.length!==h.count))return null;
   if(h.plan!==undefined&&(!num(h.plan,0,i-1)||h.count!==0||planFrom(s,i,h)!==h.plan))return null;
   if(!checked&&!h.loan&&h.plan===undefined){
    const q=order(s,i),a=W.state(q,h.keys);
    if(!a||!W.done(q,a))return null
   }
   if(!checked&&h.loan&&h.keys.length!==0)return null;
   const page=B.pages[i](x),way=page.ways[h.pick];
   if(!way||way.lock||way.cost>x.coin)return null;
   picks.push(h.pick);asks.push(h.ask);answers.push(h.finding);
   x.coin+=reward(i,h.finding===0,h.ride)-way.cost;x.pax+=way.people;
   if(h.finding===0)x.proof++;
   if(!h.loan)x.craft++;if(!h.assisted)x.clean++;
   if(h.ride)x.runs++;if(h.ride?.seal)x.seals++;
   if((i+1)%9===0&&i<26)x.coin=stock((i+1)/9,o)+Math.min(1,x.coin)
  }
  return x
 }
 const flightCache=new Map();
 function machine(t,seed,n){
  const id=[t,seed,n].join('/');
  if(!flightCache.has(id)){
   if(flightCache.size>115)flightCache.delete(flightCache.keys().next().value);
   flightCache.set(id,W.make(t,seed,n))
  }
  return flightCache.get(id)
 }
 function order(s,i=active(s)){
  const n=Math.floor(i/9),o=s.origin;
  return machine(W.order[i],(o.seed+i*27703+o.flags*71)>>>0,o.mode==='story'?Math.max(0,n-1):o.mode==='express'?Math.min(2,n+1):n)
 }
 function rideOK(i,r){return r===null||Object.hasOwn(routes,i)&&obj(r)&&num(r.stars,0,3)&&typeof r.seal==='boolean'&&num(r.offset,-99,99)}
 const stages=['talk','reply','desk','verdict','machine','order','report','done'];
 function valid(s){
  try{
   if(!obj(s)||s.type!==type||s.version!==3||!ticketOK(s.origin)||!num(s.index,0,2)||!num(s.saved,0,9000000000000)||!Number.isFinite(s.time)||s.time<0||s.time>1e8||!Array.isArray(s.history)||s.history.length>27||!obj(s.now))return false;
   const h=s.history,i=h.length,d=s.now;
   if(d.roll!==undefined&&(i!==2||!num(d.roll,1,255)||!['desk','verdict','machine','order'].includes(d.stage)))return false;
   if(s.floor!==undefined&&(i!==27||h[26].pick!==2||!num(s.floor,0,2)))return false;
   if(s.answerKey!==undefined&&(!s.origin.knock||!num(s.answerKey,1,2)||i<25||i===25&&(d.stage!=='order'||s.after)))return false;
   if(!P.valid(s.pocket,true,i-1)||s.pocket?.some(v=>!Object.hasOwn(routes,v.stop)))return false;
   if(!context(s)||s.after!==undefined&&(typeof s.after!=='boolean'||s.after&&i===0))return false;
   if(s.cab!==undefined&&(!s.after||!Object.hasOwn(routes,i-1)||!(typeof module!=='undefined'&&module.exports?require('./drive.js'):Drive).valid(s.cab,routes[i-1])))return false;
   if(s.after&&i<27&&(d.stage!=='talk'||d.line!==0))return false;
   if(s.prints!==undefined&&!album.valid(s,current))return false;
   if(i===27||d.stage==='done')return i===27&&d.stage==='done'&&d.plan===undefined;
   if(!stages.includes(d.stage)||!num(d.line,0,current(s).lines.length+1)||!num(d.read,0,7)||!num(d.asked,-1,1)||!num(d.finding,-1,2)||!rideOK(i,d.ride)||typeof d.assisted!=='boolean'||typeof d.loan!=='boolean'||d.loan&&!d.assisted)return false;
   if(s.now.stage==='report')return false;
   const k=stages.indexOf(d.stage);
   if((d.asked<0)!==(k===0)||(d.finding<0)!==(k<3)||k>=3&&d.read!==7||k<2&&d.read!==0||k!==5&&d.ride!==null)return false;
   if(k<4&&(d.assisted||!arr(d.moves,0))||d.loan&&(k!==5||!arr(d.moves,0)))return false;
   if(d.plan!==undefined&&(!num(d.plan,0,i-1)||k!==5||!arr(d.moves,0)||planFrom(s,i,d)!==d.plan))return false;
   let a=order(s,i),b=W.state(a,d.moves);if(!b||k===5&&!d.loan&&d.plan===undefined&&!W.done(a,b))return false;
   return true
  }catch{return false}
 }
 function current(s,n=active(s)){
  const g=B.pages[n](context(s,n,true)),call=T.note(s.origin.toll,n);
  if(call)g.lead=call+' '+g.lead;
  return g
 }
 const rank=(s,n=active(s))=>W.mix(W.rng(s.origin.seed+n*5499+8100),[0,1,2]);
 function stamp(s){s.saved=Date.now();return true}
 function tick(s,what,n){
  let i=s.history.length,d=s.now;
  if(s.after){
   if(what!=='ride'||!n||!rideOK(i-1,n))return false;
   const h=s.history[i-1],r=h.ride;
   if(!r||r.stars<n.stars||r.stars===n.stars&&Math.abs(n.offset)<Math.abs(r.offset))h.ride={...n,seal:!!(n.seal||r?.seal)};
   if(n.seal)h.ride.seal=true;
   return stamp(s)
  }
  if(i===27)return false;
  const q=order(s),page=current(s),k=d.stage;
  switch(what){
   case 'next':
    if(k==='talk'&&d.line<=page.lines.length)d.line++;
    else if(k==='reply')d.stage='desk';
    else if(k==='verdict')d.stage='machine';
    else if(k==='machine'&&W.done(q,W.state(q,d.moves)))d.stage='order';
    else return false;break;
   case 'readall':if(k!=='talk')return false;d.line=page.lines.length+1;break;
   case 'ask':if(k!=='talk'||d.line!==page.lines.length+1||!num(n,0,1))return false;d.asked=n;d.stage='reply';break;
   case 'item':if(k!=='desk'||!num(n,0,2))return false;d.read|=1<<n;break;
   case 'find':if(k!=='desk'||d.read!==7||!num(n,0,2))return false;d.finding=n;d.stage='verdict';break;
   case 'step':{
    if(k!=='machine'||d.moves.length>=600)return false;
    const a=W.state(q,d.moves);if(!a||W.done(q,a)||!W.move(q,a,n))return false;d.moves.push(n);break
   }
   case 'undo':if(k!=='machine'||!d.moves.length)return false;d.moves.pop();break;
   case 'reset':if(k!=='machine')return false;d.moves=[];break;
   case 'hint':if(k!=='machine')return false;d.assisted=true;break;
   case 'fileplan':{
    if(k!=='verdict'&&(k!=='machine'||d.moves.length))return false;
    const prev=planFrom(s,i,d);if(prev<0)return false;d.plan=prev;d.stage='order';break
   }
   case 'lend':if(k!=='machine')return false;d.assisted=true;d.loan=true;d.moves=[];d.stage='order';break;
   case 'answerKey':if(i!==25||k!=='order'||!s.origin.knock||s.answerKey||!num(n,1,2))return false;s.answerKey=n;break;
   case 'choose':{
    if(k!=='order'||!num(n,0,page.ways.length-1))return false;
    const a=page.ways[n];if(a.lock||a.cost>context(s,i,true).coin)return false;
    s.history.push({...(d.plan!==undefined?{plan:d.plan}:{}),ask:d.asked,finding:d.finding,pick:n,count:d.moves.length,assisted:d.assisted,loan:d.loan,keys:d.moves,ride:d.ride});
    s.now=i===26?{stage:'done'}:newPage();break
   }
   default:return false
  }
  return stamp(s)
 }

 // Keep the exact earned choices, prints, time and work. The source book is
 // never a destination in this route, even if all other slots are occupied.
 function lastOrder(s){
  if(!s||s.after||s.history?.length!==27||!valid(s))return null;
  const d=JSON.parse(JSON.stringify(s)),h=d.history.pop();
  delete d.floor;delete d.cab;d.after=false;
  d.now={stage:'order',line:current(d,26).lines.length+1,read:7,asked:h.ask,finding:h.finding,moves:h.keys.slice(),loan:h.loan,assisted:h.assisted,ride:h.ride};
  if(h.plan!==undefined)d.now.plan=h.plan;
  return valid(d)?d:null
 }
 return {lastOrder,planFrom,ticket,ticketOK,flags,preset,start,context,valid,order,machine,rank,tick,scene,active,current,reward,routes,type}
})(typeof module!=='undefined'&&module.exports?require('./book.js'):ReturnBook,typeof module!=='undefined'&&module.exports?require('./works.js'):Works);
if(typeof module!=='undefined'&&module.exports)module.exports=ReturnLine;

/* On the examining table. The single rail below each reconstruction works by
   touch, mouse, keyboard and gamepad. File text remains directly available. */
const Examination=(()=>{
 'use strict';
 const tables={
  0:[1,'Move the lamp','Rake the light across the leather. Watch the two ends of the staple.','Left luggage · Item 718','Sweep lamp'],
  3:[1,'Wind the paper past the needle','The ridge receiver punched a moving roll of paper. A long gap separates each group of three.','Rail pickup · Dry cell','Read to end'],
  6:[1,'Draw the carbon sheet aside','Compare the book with the carbon that lay under it. A line drawn with the carbon in place leaves two marks.','Bridge office · Morning log','Lift carbon'],
  8:[1,'Rub with the side of a pencil','The point went through three sheets. Work across the pad to feel out the shape of the letters.','Night orders · Bottom sheet','Take rubbing'],
  9:[2,'Press and release the test key','Check the bulb yourself. The other circuits are closed for the night.','Mercy exchange · Local loop','Test lamp'],
  11:[0,'Turn the foreman’s minute hand','Set the silver watch to the time in Rusk’s diary. Read the office clock beside it.','Time service · 17 October','Set to 21:15'],
  14:[2,'Run the demonstration','Follow the girl’s reading. At each mark a second of new sound passes the head. Watch the first words when the wire comes round again.','School demonstration · Test only','Run to end'],
  16:[1,'Draw the desk wire into line','Match the opening words of the uncut wire to the exhibit reel. Check which words are still there when the exhibit runs out.','Desk monitor · Master & exhibit','Align words'],
  17:[0,'Shade the reverse of the stop','Read the impression left under the carbon. Find whose name was there before the clerk typed up the inquiry.','Mercy · Dispatch register','Take rubbing'],
  19:[1,'Lower the tracing onto the plan','Line up the survey pins. The heavy marks show work carried out after the wreck.','River gallery · Change order 68','Lay tracing'],
  23:[2,'Turn the rack around','Look behind the front drum. Follow the thin wire out of sight of the operator.','Field set · Two speeds','See behind'],
  25:[2,'Pull the shop card out of its sleeve','A message on the reverse is in a different hand. There are marks on both sides of the envelope.','Saltglass · Settled accounts','Turn over']
 };
 const info=i=>tables[i],at=(i,j)=>tables[i]?.[0]===j;
 const row=(n,fn)=>Array.from({length:n},(_,k)=>fn(k)).join('');
 const s=(x,y,r=0,z=1)=>`translate(${x} ${y}) rotate(${r}) scale(${z})`;
 const txt=(x,y,str,size=20,c='#302925',anchor='start',font='mono',extra='')=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="${anchor}" style="font-family:var(--${font});font-size:${size}px" ${extra}>${str}</text>`;
 const rule=(a,b,c,d,stroke='#524538',w=2,dash='')=>`<path d="M${a},${b}L${c},${d}" stroke="${stroke}" stroke-width="${w}" ${dash?'stroke-dasharray="'+dash+'"':''}/>`;
 const oval=(x,y,rx,ry,c,k='none',w=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${k}" stroke-width="${w}"/>`;
 const box=(x,y,w,h,c,r=0,k='none',v=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${k}" stroke-width="${v}"/>`;
 const grad=(id,colors,orient='x')=>`<linearGradient id="ex-${id}" x1="0%" y1="0%" x2="${orient==='y'?0:100}%" y2="${orient==='x'?0:100}%">${colors.map((v,j)=>`<stop offset="${j/(colors.length-1)}" stop-color="#${v}"/>`).join('')}</linearGradient>`;
 const gold='url(#ex-gold)',silver='url(#ex-metal)',ivory='url(#ex-stock)',navy='#1d3941',ink='#2f2621',red='#9c382d',teal='#35635c',bevel='url(#ex-case)',coal='#131a1c';
 const paper=(x,y,w,h,c=ivory)=>box(x+6,y+9,w,h,'#130c08',3)+box(x,y,w,h,c,2)+box(x,y,w,h,'url(#ex-fibers)',2);
 const pin=(x,y,r=7,a=40)=>oval(x+1,y+2,r+1,r+1,'#251a14')+oval(x,y,r,r,gold)+`<path transform="${s(x,y,a)}" d="M${-r*.69},0h${1.38*r}" stroke="#3c2417" stroke-width="${r*.29}"/>`;
 const rod=(x,y,w,h)=>box(x+1,y+7,w,h,'#151112aa',4)+box(x,y,w,h,'url(#ex-rod)',4,'#2f2016',1.8);
 const grid=(x,y,w,h,p,c='#678280')=>`<g opacity=".3">${row(Math.floor(w/p)+1,j=>rule(x+j*p,y,x+j*p,y+h,c,1))}${row(Math.floor(h/p)+1,j=>rule(x,y+j*p,x+w,y+j*p,c,1))}</g>`;
 const radial=(id,stops)=>`<radialGradient id="ex-${id}">${stops.map(([p,c,t])=>`<stop offset="${p}" stop-color="${c}" stop-opacity="${t}"/>`).join('')}</radialGradient>`;
 const defs=`<defs>
  ${grad('gold',['6c4623','9e6b34','f7d189','c08846','805226','f1cf8b','82572f'],'d')}
  ${grad('rod',['684624','f4cf83','d5ac61','76522b','54351d'],'y')}
  ${grad('metal',['403e36','939488','eee6cc','fbf0d9','8c8c80','5f5546','cec1a1'],'d')}
  ${grad('stock',['af8e62','d3b888','efddb1','dbbd8b'],'d')}
  ${grad('case',['1a2526','3b4b47','203338','111d22'],'d')}
  ${grad('hide',['1e0f0b','4a2413','96532a','6d311b','4d2011','3b190d'],'d')}
  ${grad('wood',['3d241b','754027','582d1d','301b16'],'y')}
  ${radial('glow',[[0,'#fffaab',1],[.24,'#ffc763',.95],[.6,'#f49437',.38],[1,'#ff9835',0]])}
  ${radial('ray',[[0,'#ffdd90',.36],[.64,'#fff4ca',.11],[.91,'#ffe7b1',.045],[1,'#ffd287',0]])}
  ${radial('shade',[[.58,'#071113',0],[1,'#010509',.56]])}
  <pattern width="211" height="23" id="ex-fibers" patternUnits="userSpaceOnUse">${row(24,j=>rule(j*91%211,j*3.3%23,(j*91%211)+2+j*37%16,j*3.3%23-.7,j%3?'#34202213':'#fbf1ce1a',.86))}</pattern>
  <pattern id="ex-board" width="570" height="131" patternUnits="userSpaceOnUse"><rect width="570" height="131" fill="url(#ex-wood)"/>
  ${row(23,j=>`<path d="M0,${6*j} q104 -11,198 1 t372 -1" fill="none" stroke="${j%3?'#291e1644':'#dc915021'}" stroke-width="${j%4*.38+.44}"/>`)}
  ${rule(0,0,570,0,'#130f0b',6)}${rule(0,4,570,4,'#be7d4644',1)}</pattern>
  <pattern id="ex-threads" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M-1 1l2 -2 M0 8l8 -8 M7 9l2 -2" stroke="#2018103b" stroke-width="2"/></pattern>
 </defs>`;
 function chamber(body,tip){
  return `<svg viewBox="0 0 900 366" role="img" aria-label="${tip}" xmlns="http://www.w3.org/2000/svg">
   ${defs}<rect width="900" height="366" fill="url(#ex-board)"/>${body}
   <rect width="900" height="366" fill="url(#ex-fibers)" opacity=".62"/>
   <rect width="900" height="366" fill="url(#ex-shade)" opacity=".74"/></svg>`
 }
 function boot(t){
  const x=148+455*t,light=Math.max(0,Math.min(1,(t-.45)*3));
  return `<g transform="rotate(-6 430 190)">
   ${paper(147,36,470,258)}${txt(191,94,'PARCEL OFFICE',32,ink)}
   <path d="M493 20q11 76 47 119q22 27 117 59q91 4 112 61q4 48 -150 50l-260 -5L300 160L285 -42L475 -42Z" fill="#2a1810" stroke="#1c120e" stroke-width="8"/>
   <path d="M471 -29L520 112Q551 172 657 188Q745 204 754 260Q754 287 652 288L534 270L459 217L335 221Q319 150 336 5Z" fill="url(#ex-hide)" stroke="#402417" stroke-width="4"/>
   <path d="M330 182Q409 144 475 181Q533 252 650 268L757 252L756 282Q629 321 534 289L464 240L343 254Z" fill="#301c15" stroke="#120906" stroke-width="4"/>
   <path d="M345 188Q417 160 468 189Q531 260 657 277L750 264M368 169L381 44" stroke="#db9a57" stroke-width="3" stroke-dasharray="7 6" fill="none"/>
   ${row(5,j=>`<g transform="${s(450+j*19,16+j*32,-21)}">${oval(0,0,11,10,gold)}${oval(0,0,5,5,coal)}<path d="M1 2L87 13" stroke="#2d190f" stroke-width="10"/><path d="M1 -1L87 10" stroke="#c79654" stroke-width="2"/></g>`)}
   ${box(346,227,116,53,'#492819',5)}${rod(338,258,140,21)}${pin(360,270,7,-16)}${pin(450,267,7,66)}
   <g transform="translate(143 88) rotate(9)">
    <path d="M8 9H309L363 57V171L316 203H8Z" fill="#20151183"/>
    <path d="M0 0H300L352 48V163L302 194H0Z" fill="url(#ex-stock)" stroke="#976d3e" stroke-width="3"/>
    ${txt(24,39,'HARTWELL  •  718',21,red)}${rule(26,52,283,52,red)}${txt(22,96,'Left luggage',34,ink,'start','serif')}
    ${txt(26,139,'17  OCT  1953',25,navy)}${txt(26,168,'ONE PAIR',17,navy)}
    ${oval(314,91,13,13,gold)}${oval(314,91,7,7,ink)}
   </g>
   <path d="M461 222L524 193" stroke="#29120c" stroke-width="14" stroke-linecap="round"/>
   <path d="M460 217L524 188" stroke="#bfb3a2" stroke-width="9" stroke-linecap="round"/>
   <path d="M459 214L524 185" stroke="#fff2cd" stroke-width="2"/>
   <g opacity="${.28+.72*light}"><path d="M460 222q-7 25 -29 10q-8 -16 14 -18q7 4 6 14M521 198q27 11 31 -14q-4 -13 -18 -11q-10 13 5 16" fill="none" stroke="#ffcd22" stroke-width="7"/></g>
  </g>
  ${box(0,0,900,366,'#0c0e12',0).replace('/>',' opacity="'+(.59-.39*t)+'"/>')}
  ${oval(x,180,331,323,'url(#ex-ray)')}
  <g transform="${s(x,336)}">${rod(-36,-26,72,26)}${box(-48,-18,96,54,bevel,6)}${rod(-53,-25,106,9)}</g>
  ${light>.34?`<g opacity="${light}"><path d="M531 188l139 -103h125" fill="none" stroke="#f7d184" stroke-width="2"/>${oval(524,193,29,29,'none','#f7d184',2)}${txt(793,70,'PAINT',23,'#ffdb81','end')}</g>`:''}`
 }

 const cabinet=()=>box(28,21,844,336,'#160e0a',20)+box(28,13,844,336,bevel,17,'#93744a',3)+box(40,24,820,312,'none',8,'#8f9b7c70',1.5)+pin(54,42,7)+pin(846,42,7,212)+pin(54,320,7,-27)+pin(846,320,7,75);
 function roll(t){
  const track=[0,169,416,741],x=199-169*t;
  const idlers=[63,785].map(n=>`<g transform="${s(n,64)}">
    ${box(0,0,53,222,silver,6,'#080f13',3)}
    ${box(10,0,12,222,'#ffedce47',3)}
    ${row(6,i=>box(12,13+i*36+6*t,28,11,ink,2))}
   </g>`).join('');
  return cabinet()+`<clipPath id="ex-width">${box(88,65,719,220,'white')}</clipPath>
   <g clip-path="url(#ex-width)">
    ${box(0,30,900,271,ivory)}
    <g transform="translate(${x} 0)">${grid(-200,56,1100,241,13,'#477365')}
     ${row(35,j=>rule(j*26,75,j*26,90,navy,1.3))}
     ${track.map((left,j)=>`<g transform="translate(${left} 0)">
       <path d="M-20 186H0l5 -63l5 82l4 -19h2l5 -63l5 82l4 -19h2l5 -63l5 82l4 -19h35" stroke="${red}" stroke-width="3.6" fill="none"/>
       ${j<3?rule(81,186,track[j+1]-left-19,186,red,3.6)+rule(42,232,track[j+1]-left,232,ink,2,'5 5')+txt(15+(track[j+1]-left)/2,262,['5 s','8 s','11 s'][j],24,navy,'middle'):''}
      </g>`).join('')}
    </g>
   </g>${idlers}
   ${txt(450,49,'N C R    /    RECEIVER  4B',18,'#e6d7b4','middle')}
   <g transform="translate(${138+599*t} 0)">${rule(0,66,0,286,'#652015bc',2.5)}
    ${rod(-26,59,52,18)}<path d="M-13 76H13L0 107Z" fill="${gold}" stroke="${ink}"/>
   </g>
   ${txt(450,317,'CALLER’S RIDGE   •   18 OCT   /   ORIGINAL ROLL',19,'#ebd3a4','middle')}`
 }
 function book(t){
  const same=`${rule(23,86,359,86,teal,3)}${rule(119,85,119,272,red,1.5)}
   ${row(4,j=>rule(23,132+j*46,358,132+j*46,teal,1.3))}
   ${txt(29,71,'TIME     BELL    /    WATCH',20,teal)}
   ${txt(34,119,'07:20',23,ink)}${txt(140,119,'Two rings',29,navy,'start','serif','font-style="italic"')}`;
  const clip=`<g transform="${s(57,26,-1)}">${paper(0,0,382,299)}
    ${txt(27,38,'WIDOW’S SPAN   /   18 OCT',21,ink)}${same}
    ${txt(34,165,'07:21',23,ink)}${txt(140,165,'One ring',28,navy,'start','serif','font-style="italic"')}
    ${rule(35,160,296,147,red,4)}${rule(32,149,311,162,red,2)}
    ${pin(354,26,6)}</g>`;
  return clip+`<g transform="${s(472,27,1)}">${paper(0,0,382,299,'#cad5cd')}
   ${txt(27,38,'OFFICE COPY   /   BLUE',21,navy)}${same}
   <g transform="${s(381*t,0,t*2)}">
    ${box(0,0,382,298,'#152534',2,'#273a49',1.5)}
    ${box(0,0,382,298,'url(#ex-threads)')}
    ${row(5,j=>rule(28,73+j*46,360,73+j*46,'#a9cecb26',1.6))}
    ${txt(22,57,'CARBON    •    ROOM 2',21,'#b2c8c1')}
    <path d="M0 245v53h56Z" fill="#8caeaa"/>${rule(19,281,35,281,ink,3)}
    </g>${pin(352,26,7,85)}</g>`
 }
 function shade(t,last){
  const x=103+669*t,y=t===1?220:126+84*Math.cos(t*32);
  const print=(a,b,font)=>txt(136,a,b,font,'#fff0cf','start','serif','font-weight="bold" font-style="italic"');
  return `<g transform="rotate(-2 450 180)">
    ${paper(70,26,760,312,'#d3d7c7')}
    ${row(17,k=>oval(92,44+17.25*k,6,6,'#553922'))}
    ${txt(139,73,'MERCY     /    ORDERS  •  17 OCT 1953',22,navy)}
    ${rule(118,85,772,85,teal,3)}
    ${row(4,j=>rule(117,140+j*58,775,140+j*58,teal,1))}
    <clipPath id="carbon-drag"><rect x="98" y="88" width="${679*t}" height="230"/></clipPath>
    <g clip-path="url(#carbon-drag)">
     ${row(50,j=>`<path d="M${111+j*13.9} 293l${18+10*Math.cos(j)} -182" stroke="${j%2?'#3939369a':'#484f4399'}" stroke-linecap="round" stroke-width="${13+j%4*3}"/>`)}
     ${print(144,last?'Do not send Nine':'No. 9    /    23:58',37)}
     ${print(202,last?'into the quarry.':'… clear of …',43)}
     ${print(266,last?'Leonard Venn':'L. Venn',46)}${last?txt(584,266,'23:58',30,'#fff0cf'):''}
     ${rule(136,275,434,272,'#eee6ca',2.1)}
    </g>
    <path d="M818 26q-30 9 -12 18l-16 9l24 21l-6 15l17 24l-26 12l12 16l-21 17l22 31l-20 32l17 15l-32 31l33 38l-20 33H846V26Z" fill="url(#ex-board)" stroke="#493027" stroke-width="7"/>
    <g transform="${s(x,y,-46)}"><path d="M0 0l64 -12v24Z" fill="#bc965b"/><path d="M0 0l20 -4v8Z" fill="#242522"/>
     ${box(64,-12,300,24,'#c18a23',0,'#643711',1.2)}${box(64,-12,300,7,'#e7bb46')}
     ${box(339,-14,42,28,silver,2)}${box(381,-12,28,24,'#c45d50',3)}
    </g>
   </g>`
 }
 function bell(t){
  const bulbs=row(5,j=>{
   const lit=j===3&&t>.35;
   return `<g transform="${s(156+j*147,132)}">
    ${oval(1,7,61,61,'#121b1b')+oval(0,0,60,60,gold)+oval(0,0,53,53,coal)+oval(0,0,44,44,lit?'#fff080':'#70553a','#54432c',4)}
    ${oval(-13,-17,19,11,'#fffcd42b')}
    ${lit?oval(0,0,117,117,'url(#ex-glow)'):''}
    ${txt(0,14,'0'+(j+1),38,lit?'#87461d':'#efe4be','middle','sans')}
   </g>`
  });
  return cabinet()+bulbs+rod(109,225,683,8)+`<g transform="translate(0 ${25*t})">
   ${box(543,235,102,56,'#0b1213',12)}${box(549,234,87,38,ivory,8,'#ad8558',2)}${txt(592,261,'TEST',23,ink,'middle')}
   </g>${txt(453,316,'MERCY   /   DISTRICT  4    •    600 Ω',18,'#d9cbad','middle')}`
 }
 function dial(x,y,r,add,cap){
  const hand=(rot,size,width,c)=>`<g transform="rotate(${rot})"><path d="M0,${-size}L${width} -18L3 18H-3L${-width} -18Z" fill="${c}"/></g>`;
  const hours=9+add/60;
  return `<g transform="${s(x,y,0,r)}">
   ${oval(3,6,140,140,'#120c09a8')+oval(0,0,140,140,x>450?silver:gold)+oval(0,0,133,133,'#302421')+oval(0,0,126,126,ivory)}
   ${row(60,k=>`<path transform="rotate(${6*k})" d="M0 -121v${k%5?7:14}" stroke="${navy}" stroke-width="${k%5?1.3:3}"/>`)}
   ${row(12,j=>txt(93*Math.sin(j*Math.PI/6),8-93*Math.cos(j*Math.PI/6),j||12,24,ink,'middle','serif'))}
   ${txt(0,-38,'NORTH COAST',12,teal,'middle','sans')}
   ${hand(hours*30,72,7,ink)}${hand(add*6,114,5,navy)}
   ${pin(0,0,8,23)}
   ${box(-94,154,188,36,'#151e1e',5,'#be9461')+txt(0,179,cap,23,'#e6cf9c','middle')}
  </g>`
 }
 function time(t){
  let a=10+Math.round(t*2);
  return `${box(630,-50,51,99,silver,8)}${row(7,k=>rule(630,2+4*k,681,2+4*k,ink,1.7))}
   ${dial(239,153,1,a,'OFFICE  '+(9+12)+':'+a)}${dial(658,153,1,a+3,'RUSK  21:'+(a+3))}`
 }

 const wheel=(x,y,r,a,col=gold)=>`<g transform="${s(x,y,a,r/100)}">
  ${oval(3,4,100,100,'#080f0f')+oval(0,0,98,98,col)+oval(0,0,91,91,'#291d18','#1c150d',2)}
  ${row(9,j=>oval(0,0,63+j*3,63+j*3,'none',j%2?'#765135':'#53311d',1))}
  ${oval(0,0,59,59,col,'#211c13',2)}
  ${row(6,j=>`<g transform="rotate(${j*60})">${oval(0,-38,9,16,coal)}</g>`)}
  ${pin(0,0,18,60)}${pin(0,-95,4,0)}</g>`;
 function wire(t){
  const n=Math.round(11*t),start=Math.max(0,n-8);
  const words=['UNDER','NO','CIRCUMSTANCES','SEND','THE WORK','TRAIN','FORWARD.','GIVE THE GANG','AN HOUR','TO CLEAR','THE CUT.'];
  const lines=[words.slice(start,Math.min(4,n)).join(' '),words.slice(4,Math.min(7,n)).join(' '),words.slice(7,Math.min(9,n)).join(' '),words.slice(9,n).join(' ')];
  return cabinet()+`${wheel(182,176,115,495*t)}
   ${rod(249,167,97,22)}
   <path d="M223 67Q290 84 325 175Q330 269 214 280" fill="none" stroke="#eadcbd" stroke-width="3"/>
   ${box(306,148,31,62,silver,4)}${box(372,66,425,207,coal,5,'#859589',3)}
   ${txt(378,51,'ON WIRE  /  LAST EIGHT SECONDS',17,'#e4cda6')}
   ${lines.map((v,j)=>txt(394,112+44*j,v,25,'#ffdb98')).join('')}
   ${row(11,j=>box(373+j*39,287,33,12,j>=n?'#0d1615':j<start?'#bd644b':'#88dec0',3))}
   ${txt(182,321,num2(n)+' s',24,'#e6d7b4','middle')+txt(373,324,start?start+' s overwritten':'Ready',16,'#ffdfa2')}`
 }
 const num2=v=>String(v).padStart(2,'0');
 function splice(t){
  const text=['The line’s clear.','The line’s clear','of people.','Send nothing.'];
  const strip=(x,y,n)=>{
   const widths=[169,177,115,150],w=n===2?359:630;
   let pos=16;
   return `<g transform="translate(${x} ${y})">
    ${box(0,0,w,93,ivory,3,'#35261a',1)}
    ${row(Math.floor(w/16),j=>[8,79].map(a=>box(5+16*j,a,7,5,ink,.6)).join(''))}
    ${text.slice(0,n).map((v,j)=>{
     let n=pos;pos+=widths[j];return txt(n,55,v,22,j>=2?red:ink,'start','serif','font-weight="bold" textLength="'+(widths[j]-16)+'" lengthAdjust="spacingAndGlyphs"')
    }).join('')}
    ${n===2?`<path d="M353 0l-8 93" stroke="${red}" stroke-width="4"/>`:''}</g>`
  };
  return cabinet()+`${txt(141,61,'B   /   TRAFFIC OFFICE',19,'#ecd4aa')}
   ${wheel(98,127,43,-23,silver)}${wheel(804,127,43,62,silver)}
   ${box(115,123,691,8,'#5e3921')}
   ${strip(143,78,2)}
   ${txt(141,212,'A   /   DESK WIRE',19,'#ecd4aa')}
   ${strip(143-(1-t)*412,225,4)}
   <path d="M497 62L482 329" stroke="#f07751" stroke-width="2.5" stroke-dasharray="6 6"/>
   <path d="M482,60H512L497,80Z" fill="#f37456"/>
   ${txt(597,61,'EXHIBIT ENDS',17,'#f89978')}`
 }
 function gallery(t){
  const gate=(x,y,w,label)=>{
   let a=box(x,y,w,29,'#132c3e',3,'#f7eed1',2)+txt(x+10,y+21,label,19,'#ffe0a5');return a
  };
  const strip=`<path d="M105 232L244 232L438 119L621 119L675 91H771 M312 192L439 260H724V193H654" fill="none" stroke="#a1c9c1" stroke-width="46"/>
   <path d="M105 232L244 232L438 119L621 119L675 91H771 M312 192L439 260H724V193H653" fill="none" stroke="${navy}" stroke-width="37"/>
   ${gate(110,218,103,'BOTTOM')}${gate(535,105,96,'MIDDLE')}${gate(688,78,71,'TOP')}
   ${txt(438,267,'RIVER GALLERY',19,'#cfe2d7')}
   ${txt(413,125,'DRY',18,'#cfe2d7')}`;
  return `${paper(57,23,787,317,'#143749')+grid(59,27,780,312,13,'#98b4b5')}
   ${txt(94,64,'NORTH COAST  |  SURVEY  1953',20,'#d5e5e4')}
   ${strip}
   <g transform="${s(0,-252*(1-t))}">
    ${box(85,39,732,278,'#fff3d009',0,'#c09a67',2)}
    ${txt(711,309,'1968',21,'#ffd892')}
    ${rule(114,199,212,267,'#ff8252',8)+rule(212,199,114,267,'#ff8252',8)}
    ${rule(441,139,441,239,'#ffdd8b',6,'9 5')}
    ${txt(463,196,'CUT THROUGH',19,'#ffe09d')}
    ${[100,800].map(x=>oval(x,303,11,11,'none','#f2c873',3)).join('')}
   </g>${pin(100,303,7,35)+pin(800,303,7,-17)}`
 }
 function rack(t){
  const second=wheel(685,174,111,-58*t,silver)+rod(638,68,114,9)+rod(664,289,121,8);
  return cabinet()+second+`<path d="M264 103L564 81Q680 27 780 126L782 248Q684 319 580 216L330 237" fill="none" stroke="#fbc269" stroke-width="4"/>
   <g transform="${s(541*t,0)}">
   ${box(275,49,554,253,'#141b1d',7,'#997954',3)}
   ${row(18,k=>box(306+28*k,72,15,70,coal,8))}
   ${rod(296,163,494,8)}
   ${txt(549,233,'DO NOT ERASE',26,'#bba986','middle')}
   ${pin(318,274)+pin(785,274)}
   </g>
   ${wheel(204,167,118,103*t)}
   ${box(354,147,85,96,'#2a3033',4,'#806338',4)}
   ${box(370,162,53,56,ivory,4)}
   <path d="M389 206L460 81" stroke="#12191b" stroke-width="10"/><path d="M391 205L463 78" stroke="#dcd4bd" stroke-width="5"/><path d="M450 71L475 86" stroke="#dcd4bd" stroke-width="6"/>
   ${txt(205,321,'FIELD SET  599',18,'#e9ce93','middle')}${t>.7?txt(674,322,'REAR LOOP',18,'#e9ce93','middle'):''}`
 }
 function ledger(t){
  return `${paper(48,46,800,278,'#ab8351')}
   <g transform="${s(59+t*337,54,-2+3*t)}">
   ${paper(0,0,434,259)}
   ${txt(32,45,'SALTGLASS    /    SHOP',22,red)}${rule(28,63,402,63,red,2.2)}
   ${txt(35,105,'00:30   ·   Clock set by ferry',22,navy,'start','serif')}
   ${txt(35,152,'Small parcel in brown paper.',25,ink,'start','serif','font-style="italic"')}
   ${txt(35,191,'One shoe. Please collect.',25,ink,'start','serif','font-style="italic"')}
   ${rule(37,206,400,206,teal)}
   ${txt(314,240,'PAID',27,red)}
   </g>
   <path d="M50 48L396 90V253L439 273V321H50Z" fill="#d4b172" stroke="#7d5833" stroke-width="2"/>
   <path d="M52 46L50 323L285 183Z" fill="#e1c389" stroke="#97723b" stroke-width="2"/>
   ${pin(348,205,11)}
   ${txt(94,137,'TO BE HELD',23,ink)}
   ${txt(94,175,'L. Venn',33,navy,'start','serif','font-style="italic"')}`
 }
 const draw={0:boot,3:roll,6:book,8:t=>shade(t,false),9:bell,11:time,14:wire,16:splice,17:t=>shade(t,true),19:gallery,23:rack,25:ledger};
 function state(i,t){
  const p=Math.round(t*11),minutes=10+Math.round(t*2);
  return ({
   0:t<.5?'The staple goes through both layers.':'Yellow paint on both ends of the staple.',
   3:t<.32?'Three pulses in each group. Follow the spaces.':t<.82?'Five seconds. Then eight. Keep turning the roll.':'Five seconds. Eight. Eleven. The paper is moving at a steady speed.',
   6:t<.58?'There’s a blue sheet underneath.':'On the lower sheet only the double ring appears.',
   8:t<.43?'You can feel the pencil marks through the sheet.':'Someone has pressed hard on the pencil. Part of a name is coming through.',
   9:t<.35?'Arthur’s line is quiet. The bulb is dark.':'Lamp 4 lights. The bulb is good.',
   11:'Rusk 21:'+String(minutes+3)+'   ·   Office 21:'+String(minutes),
   14:p+' s read   ·   '+Math.max(0,p-8)+' s lost   ·   '+Math.min(p,8)+' s kept',
   16:t<.9?'The two copies begin with the same words.':'On Ira’s wire the air still moves after the second “clear.”',
   17:t<.66?'A capital N, then another.':'“Do not send Nine into the quarry.” Signed Leonard Venn.',
   19:t<.85?'The old chart shows separate galleries.':'A new passage connects the chambers. The bottom gate is sealed.',
   23:t<.73?'A nail holds the recording contacts apart.':'A second wheel is turning behind the first.',
   25:t<.71?'The shop kept this card for thirty years.':'The shop checked its clock just before the payment.'
  })[i]
 }
 function display(i,t){
  return chamber(draw[i](t),state(i,t))
 }
 const threshold=i=>({0:50,3:82,6:58,8:86,9:36,11:82,14:96,16:90,17:66,19:86,23:74,25:72})[i]??100;
 return {at,info,display,state,threshold,ids:Object.keys(tables).map(Number)}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Examination;

const ENVELOPES=[[6,12,8,24,26,28,30,27,23,21,19,17,13,7,7,7,6,6,7,6,7,7,7,26,12,16,21,16,41,33,28,24,18,11,7,6,6,6,6,6,32,9,27,15,33,30,14,23,24,17,24,13,16,19,19,21,16,7,6,6,6,5,5,6,6,5,5,5,5,27,18,8,31,10,5,13,35,29,16,20,30,10,28,25,20,24,18,10,7,7,7,7,6,7,6,6,6,7,7,7,4,6,15,42,41,32,14,14,31,28,20,3,5,13,14,6,5,5,5,4],[3,3,10,13,29,31,33,35,33,28,26,22,18,16,13,4,3,3,3,3,4,4,4,4,4,4,4,4,4,21,17,12,20,10,20,22,20,17,11,4,2,3,3,4,4,4,4,4,3,4,4,3,3,3,3,3,3,3,3,3,4,3,3,3,3,3,3,3,3,3,3,2,3,3,3,3,3,32,42,40,38,33,31,15,3,18,16,13,11,24,21,9,19,20,15,11,11,20,13,14,18,16,14,11,9,7,12,13,10,12,11,8,4,3,4,4,4,3,4,3],[4,4,4,5,41,42,19,38,20,7,31,32,32,31,29,31,30,19,5,5,26,22,11,13,21,20,18,15,8,5,3,3,3,2,1,1,1,1,1,1,1,1,1,4,4,6,7,18,5,11,23,31,5,18,18,38,37,34,27,4,30,36,33,32,37,32,19,3,23,27,25,21,18,13,4,4,4,4,4,5,4,4,5,4,4,5,4,19,33,29,34,35,35,26,30,25,29,39,33,17,27,25,18,12,11,19,16,8,6,18,20,18,10,4,4,4,4,4,4,4],[5,4,5,34,31,5,7,30,36,26,20,7,28,21,22,12,33,29,22,20,24,35,33,34,30,24,26,26,27,25,17,8,14,26,17,15,15,17,16,7,8,4,5,5,5,5,5,6,6,6,5,6,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,4,5,4,5,5,5,5,5,6,5,5,5,6,5,5,5,5,5,5,5,6,5,6,5,5,5,24,42,28,24,18,4,34,39,30,36,28,28,31,25,17,22,6,23,20,15,5,4,5,5,5,5],[4,5,5,33,21,33,42,14,10,24,38,36,27,27,37,34,33,28,16,17,11,22,18,9,3,13,12,4,5,5,5,5,5,5,5,4,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,4,4,4,4,5,5,4,4,4,4,4,5,5,5,14,19,39,40,36,36,31,16,21,28,23,31,30,26,27,28,28,28,26,26,20,17,18,4,21,4,10,26,12,20,21,9,24,9,25,23,19,19,20,20,17,13,5,2,1,1,1,1,1],[5,5,7,38,42,33,12,32,26,9,36,34,26,35,20,10,4,21,25,20,10,5,10,13,6,5,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,42,42,28,15,14,13,25,28,25,26,21,7,7,6,5,6,6,6,6,6,6,5,6,5,5,5,4,5,8,33,21,41,40,31,34,11,11,34,39,26,21,30,26,25,23,33,32,28,27,24,19,21,6,17,6,14,32,30,26,23,7,18,13,18,14,25,25,25,24,25,21,12,4,7,4,5,4,4,2],[1,3,3,4,24,42,41,30,24,22,31,42,41,39,38,28,8,22,32,34,36,32,27,18,9,8,12,33,31,28,22,16,4,3,2,2,2,2,2,27,22,15,4,6,35,36,30,12,4,13,7,29,27,34,34,41,33,36,37,27,29,26,21,13,3,2,3,3,3,3,3,3,3,2,1,1,2,2,2,3,14,33,27,37,41,37,29,15,15,7,6,35,35,36,31,10,25,35,38,36,24,24,29,25,30,17,15,12,25,25,20,16,6,3,3,3,3,3,3,3],[1,2,2,17,33,28,15,30,19,18,15,26,27,21,6,8,24,33,37,31,29,23,10,13,7,22,28,27,25,22,20,6,3,2,2,2,19,18,19,32,31,30,27,9,25,20,24,18,12,13,11,24,9,7,11,12,21,19,20,16,4,3,2,2,2,2,2,2,2,2,1,1,1,1,1,2,2,4,18,27,6,5,40,42,26,7,28,21,4,25,31,30,17,19,23,30,33,19,21,31,30,20,8,4,6,22,28,31,32,30,26,22,11,3,3,3,3,3,2,2],[2,3,3,26,35,27,34,27,14,10,29,21,39,42,19,3,6,31,33,34,34,12,20,19,24,2,27,29,18,9,13,14,4,20,8,27,31,26,15,14,26,12,13,8,23,20,12,3,2,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,2,1,1,1,1,1,1,1,1,2,10,31,25,36,25,15,17,22,6,6,21,3,31,36,38,35,33,25,26,10,25,28,4,5,26,26,23,15,4,8,9,7,3,2,2,2,2],[1,2,5,3,11,37,34,31,27,11,7,4,2,2,2,2,2,2,2,2,2,28,4,7,38,23,7,29,17,29,37,34,4,33,36,33,25,13,10,8,27,40,36,28,11,28,32,29,16,22,17,25,31,30,29,22,3,2,2,2,2,2,2,2,2,2,6,35,13,25,27,42,25,22,32,33,25,4,3,2,3,39,36,17,37,33,17,3,4,32,21,35,22,4,17,12,35,33,33,31,5,4,25,11,22,29,8,22,22,15,5,2,2,2,2,2,2,2,2,2]];
// All music and spoken performances are pre-rendered local tracks. The live
// receiver, carriage rattle and mechanical controls respond to play via Web Audio.
const Sound=(()=>{
 let ctx,mix,amb,noise,hum,music,train,analyzer,samples,pulseGroup=[],duck=1,voice,opts,voiceEnd,radioGate,noiseBuf,lastTick=0,hasInput=false;
 let endProp=null,quietRoom=false;
 let radioPlaying=-1,mode='menu',masterFx,hiss=.002,att=1,engine,driveVol=.31;
 
 // Stagger longer cues, never restart one just because the screen changed.
 // Each act has a different opening. Between sides of the record we hear
 // only the room, the wind or the running gear.
 const sides={
  night:['score','current','call'],
  return:['after','slip','call','current'],
  case53:['carbon','current','carbon','call'],
  returnwest:['current','after','call','slip'],
  coda:['slip','after','carbon']
 };
  // Use an audio gain node on devices that leave media volume to the side buttons.
 const nativeVolume=(()=>{try{const test=new Audio();test.volume=.5;return test.volume===.5}catch{return false}})();
 const routed=new WeakMap();
 function connectFader(el,node){
  const source=node||ctx.createMediaElementSource(el),gain=ctx.createGain();
  gain.gain.value=0;source.connect(gain);gain.connect(ctx.destination);routed.set(el,gain);
 }
 function levelOf(el,v){
  v=Math.max(0,Math.min(1,v));
  if(el.isReel||nativeVolume){el.volume=v;return}
  try{
   if(!routed.has(el)&&ctx)connectFader(el);
   const g=routed.get(el);
   if(g){g.gain.setTargetAtTime(v,ctx.currentTime,.008);return}
  }catch{}
  el.muted=v===0;
 }

 const records=new Map();
 let room='night',position=0,fade=0,reprise=0,gap=false,focus=1;
 function volume(){
  if(!opts)return;
  const m=opts.muted||quietRoom?0:opts.volume/100*opts.music/100*duck;
  records.forEach(q=>levelOf(q.el,Math.max(0,Math.min(1,m*q.mix))))
 }
 function progress(){
  let on=false;
  records.forEach(q=>{
   const target=q.el===music?att*focus:0,step=q.el===music?.068:.114;
   q.mix+=(target-q.mix)*step;
   if(Math.abs(target-q.mix)<.003){
    q.mix=target;if(!target&&q.el!==music&&!q.el.paused)q.el.pause()
   }else on=true
  });
  volume();
  if(!on&&fade){clearInterval(fade);fade=0}
 }
 function soften(){
  if(!fade)fade=setInterval(progress,47);
  progress()
 }
 function cue(id){
  if(!TRACKS[id])id='score';
  if(!records.has(id)){
   const el=new Audio(TRACKS[id]);el.preload='auto';levelOf(el,0);
   const q={el,mix:0};
   records.set(id,q);
   el.addEventListener('ended',()=>{
    if(music!==el||gap)return;
    gap=true;
    const t=mode==='menu'?10000:mode==='coda'?19000:room==='case53'?62000:room==='night'?24000:43000;
    clearTimeout(reprise);
    reprise=setTimeout(()=>{
     gap=false;
     const songs=sides[room];position=(position+1)%songs.length;
     cue(songs[position])
    },t)
   })
  }
  const next=records.get(id).el;
  if(music!==next&&next.ended)next.currentTime=0;
  music=next;soften();
  if(!document.hidden&&music.paused)music.play().catch(()=>{})
 }
 function choose(m){
  const next=sides[m]?m:m==='drive'?room:'night';
  if(room!==next||!music){
   room=next;gap=false;clearTimeout(reprise);position=0;
   cue(sides[room][0])
  }else{
   soften();
   if(!gap&&music.paused&&!document.hidden)music.play().catch(()=>{})
  }
 }

 function apply(p){
  opts=p;
  const master=p.muted?0:p.volume/100,m=quietRoom?0:master;
  if(endProp)levelOf(endProp,Math.min(1,master*p.effects/100));
  if(ctx){mix.gain.setTargetAtTime(m,ctx.currentTime,.04);
  amb.gain.setTargetAtTime(p.ambience/100*(mode==='menu'?.5:1),ctx.currentTime,.05);
  masterFx.gain.setTargetAtTime(p.effects/100,ctx.currentTime,.05)}
  if(train)levelOf(train,Math.min(1,m*p.ambience/100*(mode==='menu'||mode==='ending'?.025:mode==='brief'?.27:mode==='report'?.36:.24)*(voice?.7:1)));
  if(train&&mode==='case53')levelOf(train,m*p.ambience/100*.025);
  if(train&&mode==='coda')levelOf(train,m*p.ambience/100*.04);
  if(train&&mode==='drive')levelOf(train,Math.min(1,m*p.ambience/100*driveVol));
  volume();
  if(voice&&(!ctx||nativeVolume||routed.has(voice)))levelOf(voice,Math.min(1,p.voice/100*m));
 }
 function start(p){
  hasInput=true;opts=p;
  try{
   if(!ctx){
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    const g=(parent,n)=>{let v=ctx.createGain();v.gain.value=n;v.connect(parent);return v};
    mix=g(ctx.destination,0);amb=g(mix,0);masterFx=g(mix,0);
    noiseBuf=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate);
    let a=noiseBuf.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
    const bed=(freq,kind,vol)=>{
     const h=ctx.createBiquadFilter();h.type=kind;h.frequency.value=freq;h.Q.value=.5;
     const n=ctx.createBufferSource();n.buffer=noiseBuf;n.loop=true;
     const v=g(amb,vol);n.connect(h);h.connect(v);n.start(0,Math.random()*2);return v;
    };
    noise=bed(1900,'bandpass',0);bed(720,'lowpass',.095);bed(4500,'highpass',.008);
    hum=g(amb,.033);
    [49.3,50.4,98.2,147.2].forEach((hz,i)=>{const o=ctx.createOscillator();o.frequency.value=hz;o.connect(g(hum,1/(1+i)));o.start()});
    setInterval(()=>{if(!document.hidden&&mode==='play'&&ctx.state==='running'){clack(.04);clack(.026,.148)}},1380);
   }
   if(ctx.state==='suspended')ctx.resume().catch(()=>{});
   apply(p);
  }catch(e){}
 }
 function tune(level=0){hiss=level;if(ctx&&noise)noise.gain.setTargetAtTime(level,ctx.currentTime,.05)}
 function change(m,amount=1){
  focus=amount;mode=m;att=m==='menu'||m==='ending'||m==='coda'?1:m==='case53'?.79:m==='returnwest'?.68:m==='return'?.76:m==='incident'?.68:m==='report'?.57:m==='brief'?.43:m==='drive'?.27:.12;
  if(mode!=='drive'){
   if(train)train.playbackRate=1;
   if(engine){engine.g.gain.setTargetAtTime(0,ctx.currentTime,.04);engine.air.silence()}
  }
  if(m!=='play')tune(0);
  if(!hasInput||!opts)return;
  choose(m);
  if(!train){train=new Audio(TRACKS.train);train.loop=true;train.preload='auto'}
  if(train.paused&&!document.hidden)train.play().catch(()=>{});
  apply(opts);
  
 }
 function clack(n,d=0,tone=230,len=.095,control=false,clock){
  if(!ctx)return;const b=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
  b.buffer=noiseBuf;f.type='bandpass';f.frequency.value=tone;f.Q.value=1.45;
  b.connect(f);f.connect(g);g.connect(control?masterFx:amb);let t=(clock??ctx.currentTime)+d;g.gain.setValueAtTime(n,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);
  b.start(t,Math.random());b.stop(t+len+.01);return b
 }
 function tone(freq,t0,length,n,type='sine',clock){
  if(!ctx)return;
  const g=ctx.createGain(),o=ctx.createOscillator(),t=(clock??ctx.currentTime)+t0;o.frequency.value=freq;o.type=type;
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(n,t+.012);
  g.gain.exponentialRampToValueAtTime(.0001,t+length);o.connect(g);g.connect(masterFx);o.start(t);o.stop(t+length+.02);return o
 }
 function fx(kind='key'){
  if(!ctx)return;
  if(kind==='tune'){let now=performance.now();if(now-lastTick<40)return;lastTick=now;clack(.18,0,2500,.027,true);return}
  if(kind==='radio'){tone(685,0,.082,.045);tone(1053,.094,.14,.036);return}
  if(kind==='points'){clack(.75,0,230,.18,true);clack(.59,.185,460,.17,true);clack(.37,.24,1320,.05,true);return}
  if(kind==='paper'){clack(.13,0,1810,.074,true);clack(.073,.031,3270,.115,true);return}
  if(kind==='valve'){clack(.32,0,1940,.43,true);clack(.26,.045,754,.42,true);return}
  if(kind==='release'){clack(.34,0,890,1.28,true);clack(.28,.15,3120,.84,true);clack(.38,.61,326,.17,true);return}
  if(kind==='lamp'){clack(.56,0,784,.08,true);clack(.3,.058,2450,.083,true);return}
  if(kind==='relay'){clack(.41,0,765,.099,true);clack(.24,.06,1110,.088,true);tone(1531,.107,.098,.041);return}
  if(kind==='hose'){clack(.74,0,670,1.21,true);clack(.32,.08,1450,1.46,true);clack(.19,.22,2860,.88,true);return}
  if(kind==='lock'){clack(.32,0,1800,.14,true);tone(912,.075,.16,.066);return}
  if(kind==='horn'){[185,277,371,467].forEach((f,i)=>tone(f,0,2,.044/(1+i*.4),'triangle'));clack(.35,.25,385,1.8,true);return}
  if(kind==='bad'){tone(122,.02,.3,.045,'square');return}
  if(kind==='ok'){tone(989,.02,.55,.065);tone(1974,.02,.37,.013);return}
  clack(.34,0,1240,.061,true);clack(.14,.037,580,.06,true);
 }
 function clearPulses(){
  for(const node of pulseGroup)try{node.stop()}catch{}
  pulseGroup.length=0;
 }
 // A key at the desk, the latch inside the tunnel, or a pebble on timber.
 // Schedule the complete phrase on the audio clock so the gaps survive low frame rates.
 function wire(mark,room=0){
  if(!ctx||opts?.muted)return;
  clearPulses();
  const keep=node=>{pulseGroup.push(node);node.onended=()=>{const n=pulseGroup.indexOf(node);if(n>=0)pulseGroup.splice(n,1)}};
  const clock=ctx.currentTime;
  for(const ms of mark){
   const t=.007+ms/1000;
   keep(clack(room===1?.39:.55,t,[985,705,505][room],.084,true,clock));
   keep(tone([474,350,306][room],t,.102,.11,'sine',clock));
   keep(clack(.14,t+.044,room===0?2170:931,.046,true,clock));
   if(room===1){keep(clack(.105,t+.117,610,.15,true,clock));keep(clack(.067,t+.232,550,.18,true,clock))}
  }
 }
 function pulses(pattern,bell=false){
  if(!ctx)return;
  if(pattern.length>1)clearPulses();
  let delay=pattern.length===1?.008:.12;
  const remember=node=>{pulseGroup.push(node);node.onended=()=>{let i=pulseGroup.indexOf(node);if(i>=0)pulseGroup.splice(i,1)}};
  pattern.forEach(l=>{
   remember(clack(bell?.27:.55,delay,bell?1480:700,bell?.05:l?.38:.13,true));
   if(bell){remember(tone(1084,delay,.37,.08));remember(tone(2291,delay,.28,.022));delay+=.31}
   else{remember(tone(l?395:480,delay,l?.35:.1,.09));delay+=l?.45:.22}
  })
 }
 function stop(complete=false){
  clearPulses();
  if(voice){voice.pause();voice.onended=null;voice=null}
  duck=1;radioPlaying=-1;analyzer=null;samples=null;
  if(voiceEnd){let f=voiceEnd;voiceEnd=null;f(complete===true)}
  if(opts)apply(opts);
 }
 function speak(i,end){
  stop();
  if(i<0||!TRACKS['voice'+i]||!opts||opts.muted||opts.voice===0||opts.volume===0){end?.();return false}
  const a=new Audio(TRACKS['voice'+i]);voice=a;voiceEnd=end;radioPlaying=i;duck=.24;apply(opts);
  try{
   const src=ctx.createMediaElementSource(a),low=ctx.createBiquadFilter(),high=ctx.createBiquadFilter(),amp=ctx.createGain();
   high.type='highpass';high.frequency.value=195;
   low.type='lowpass';low.frequency.value=3700;
   amp.gain.value=1.17;src.connect(high);high.connect(low);low.connect(amp);if(nativeVolume)amp.connect(ctx.destination);else {connectFader(a,amp);levelOf(a,opts.muted||quietRoom?0:opts.volume*opts.voice/10000)}
   analyzer=ctx.createAnalyser();analyzer.fftSize=1024;samples=new Uint8Array(analyzer.fftSize);amp.connect(analyzer);
  }catch(e){}
  a.onerror=()=>{if(voice===a)stop()};a.onended=()=>{if(voice===a)stop(true)};a.play().catch(()=>{if(voice===a)stop()});return true;
 }
 function endEffect(){if(endProp)endProp.pause();endProp=null}
 function prop(i){
  endEffect();
  if(!opts||!TRACKS['last'+i]||opts.muted||!opts.volume||!opts.effects)return;
  const effect=endProp=new Audio(TRACKS['last'+i]);
  apply(opts);effect.onended=()=>{if(endProp===effect)endProp=null};
  effect.play().catch(()=>{if(endProp===effect)endProp=null})
 }
 function quiet(on){if(quietRoom===on)return;quietRoom=on;if(opts)apply(opts)}
 function sleep(){endEffect();quiet(false);stop();records.forEach(q=>q.el.pause());train?.pause();if(ctx)ctx.suspend().catch(()=>{})}
 // Mechanical effects only. These looped noise bands follow the train, including
 // across saves. Fading them together keeps the cab quiet in pause and photo mode.
 function makeAir(){
  const group=ctx.createGain();group.gain.value=0;group.connect(amb);
  const band=(frequency,q)=>{
   const b=ctx.createBufferSource(),pass=ctx.createBiquadFilter(),g=ctx.createGain();
   const p=ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain();
   b.buffer=noiseBuf;b.loop=true;pass.type='bandpass';pass.Q.value=q;pass.frequency.value=frequency;
   g.gain.value=0;b.connect(pass);pass.connect(p);p.connect(g);g.connect(group);b.start(0,Math.random()*2);
   return (vol,pan=0,pitch=frequency)=>{
    const t=ctx.currentTime;
    g.gain.setTargetAtTime(vol,t,.072);p.pan?.setTargetAtTime(pan,t,.094);pass.frequency.setTargetAtTime(pitch,t,.066)
   }
  };
  const spray=band(1570,.71),roar=band(171,1.65),whine=band(473,19),wind=band(368,.69);
  let last=-1,previous=-1,shut=false,gear=0,axle=0;
  const ramp=x=>Math.max(0,Math.min(1,x));
  const silence=()=>{group.gain.setTargetAtTime(0,ctx.currentTime,.029);last=-1};
  function hear(d){
   const z=d.pos,i=d.i,job=d.duty,now=d.seconds;
   const reset=last!==i||z<previous;
   const zone=(a,b,lip)=>ramp((z-a+lip)/lip)*ramp((b+lip-z)/lip);
   const enclosed=i===3?zone(250,404,10):i===5?zone(284,625,12):0;
   const exposed=i===6?zone(214,661,75):i===7?zone(205,650,111):i===4?zone(247,650,80):0;
   const rumble=ramp(d.v/19);
   const ghost=i===1?Duty.ghostFront(z)-z:124;
   const pass=1-ramp(Math.max(0,ghost,-ghost-63)/41);
   const dam=i===3?zone(110,231,35)-zone(435,566,29):0;
   const bridge=i===6&&job?.lift>0&&job.lift<Duty.gate.duration;
   let chan=0,sh=0,low=0,wh=0,f=500,rf=182;
   group.gain.setTargetAtTime(1,ctx.currentTime,.053);
   wind(.023+.062*rumble+.064*exposed+.114*enclosed, .21*Math.sin(.94*now),231+rumble*310+enclosed*182);
   if(pass>0){
    chan=-.47-.44*pass;sh=pass*.098;low=pass*.45;
    wh=.34*pass;f=448+51*Math.tanh((ghost+5)*.095);rf=118+28*Math.tanh(ghost*.17);
    let n=Math.floor(-ghost/7.81);
    if(ghost<0&&ghost>-62.8&&axle!==n&&!reset)clack(.19,0,510,.177);
    axle=n
   }else if(dam){
    chan=.76*dam;sh=.159*Math.abs(dam);low=.338*Math.abs(dam);
    rf=213+22*Math.sin(z*.31)
   }else if(bridge){
    const step=Math.floor(job.lift*6.82);
    chan=.26;sh=.057;low=.322;wh=.43;f=627+57*Math.sin(job.lift*3.1);
    if(step!==gear&&!reset){clack(.27,0,472,.13);clack(.26,.041,141,.126)}
    gear=step
   }else if(i===2&&job){
    for(let j=0;j<2;j++){
     const a=now-job['splash'+(j+1)];
     if(job['splash'+(j+1)]>=0&&a<1){sh=.158*(1-a);chan=job.side*.72}
    }
   }else if(enclosed){
    low=.35*enclosed*rumble;sh=.076*enclosed;rf=197+d.v*3;
    wh=.14*enclosed*rumble;f=611+9*d.v
   }else if(exposed){low=.164*exposed;sh=.034*exposed;chan=-.57}
   const closed=i===6&&job?.lift>=Duty.gate.duration;
   if(closed&&!shut&&!reset){clack(.76,0,173,.51);clack(.47,.139,493,.28)}
   if(i===5&&!reset&&(z>=365&&previous<365||z>=480&&previous<480)){clack(.52,0,471,.32);clack(.38,.04,2501,.247)}
   roar(low,chan,rf);spray(sh,chan);whine(wh,chan,f);
   shut=closed;previous=z;last=i;
   return enclosed
  }
  return {hear,silence}
 }
 function drive(d,idle=false){
  const {v,notch,pos:position}=d;
  if(!ctx||!train||mode!=='drive')return;
  if(!engine){
   let g=ctx.createGain();g.gain.value=0;g.connect(amb);
   let motors=[1,1.034,2.01,3.012,4.04].map((k,j)=>{
    let o=ctx.createOscillator(),level=ctx.createGain();o.type='sine';o.frequency.value=35*k;
    level.gain.value=[.62,.43,.29,.21,.13][j];o.connect(level);level.connect(g);o.start();return {o,k}
   });
   train.preservesPitch=false;
   engine={g,motors,joint:-1,brake:0,air:makeAir()}
  }
  const tunnel=idle?0:engine.air.hear(d);if(idle)engine.air.silence();
  const t=ctx.currentTime,load=Math.max(0,notch),rpm=30+v*.8+load*4.5;
  engine.g.gain.setTargetAtTime(idle?.011:.061+.018*load,t,.09);
  for(let m of engine.motors)m.o.frequency.setTargetAtTime(rpm*m.k,t,.26);
  const joint=Math.floor(position/12);
  if(!idle&&joint!==engine.joint&&v>1){clack(.15,0,310,.12);clack(.112,Math.min(.31,2.1/v),223,.145)}
  engine.joint=joint;
  if(!idle&&notch<engine.brake&&notch<0)clack(.29,0,3300,.72);
  engine.brake=notch;
  tune(idle?.002:.006+.0011*v+(notch<0?.074*Math.min(1,v/8):0));
  driveVol=idle?.071:(.18+.52*Math.min(1,v/26))*(1-.33*tunnel);
  levelOf(train,Math.min(1,(opts.muted?0:opts.volume/100)*opts.ambience/100*driveVol));
  let rate=.72+.022*v;
  if(Math.abs(train.playbackRate-rate)>.026)train.playbackRate=rate
 }
 function wake(){if(!hasInput)return;start(opts);change(mode,focus)}
 function waveform(){
  if(!analyzer||!samples||!voice)return null;
  analyzer.getByteTimeDomainData(samples);
  return samples;
 }
 return {context:()=>ctx,levelOf,prop,endEffect,quiet,waveform,wire,clearPulses,start,apply,change,fx,tune,stop,speak,pulses,drive,sleep,wake,get radioPlaying(){return radioPlaying}};
})();

(()=>{
'use strict';
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)], app=$('#app'),overlay=$('#overlay');
const {pad,clamp,stops,cast,styles,plan,route,jobs,work,roll}=Rail;
const esc=t=>String(t??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[x]);

const applePhone=/iPhone|iPad|iPod/i.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
const homeShortcut=applePhone&&!(navigator.standalone||matchMedia('(display-mode: standalone)').matches);
const webTool=()=>applePhone?
 (homeShortcut?ib('addSite','addSite','How to add this game to your Home Screen','expand'):'')
 :document.fullscreenEnabled?ib('fullscreen','full','Toggle fullscreen','expand'):'';

const iconPaths={
 addSite:'M12 16V2m-5 5 5-5 5 5M6 10H3v12h18V10h-3',
 post:'M2 4.5h20v15H2zM2 5l10 8.4L22 5M2 19l7.5-7.8M22 19l-7.5-7.8',
 radio:'M12 13v8m-4 0h8 M12 12a1.5 1.5 0 1 0 0-3 1.5 1.5 0 1 0 0 3 M8 6a6 6 0 0 0 0 9m8-9a6 6 0 0 1 0 9 M5 3a10 10 0 0 0 0 15M19 3a10 10 0 0 1 0 15',
 train:'M5 16V5Q5 2 12 2T19 5V16Q19 18 17 18H7Q5 18 5 16ZM5 10H19M12 4V10M8 14h1m6 0h1M8 18l-3 4m11-4 3 4M7 20h10',
 rail:'M4 21L9 3M20 21L15 3M7 6H17M6 10H18M4 15H20M2 21H22',
 log:'M5 2H19V22H5zM8 2V22M11 7H16M11 11H16M11 15H15M3 6H6M3 12H6M3 18H6',
 map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17M15 5v17',
 fuel:'M4 21V4q0-1 1-1h8q1 0 1 1v17M2 21H16M4 10H14M14 13h2q2 0 2 2v2q0 2 2 2t2-2V9l-4-4M19 6v4h3',
 hp:'M12 2c3 2 6 3 9 3v6q-1 7-9 11-8-4-9-11V5q4 0 9-3Zm-5 9h3l1-3 2 6 1-3h3',
 parts:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
 box:'M2 6h20v15H2zM3 6l3-3h12l3 3M6 6v15M18 6v15M10 11h4',
 people:'M3 20v-2q0-5 6-5t6 5v2 M9 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7 M16 4q5 3 0 6 M17 14q4 1 4 6',
 noise:'M1 12h3l2-6 4 13 3-16 3 15 2-9 2 3h3',
 knob:'M4 5h16M4 12h16M4 19h16M8 3v4M15 10v4M10 17v4',
 menu:'M4 6h16M4 12h16M4 18h16',
 pause:'M7 4h3v16H7ZM14 4h3v16h-3Z',
 save:'M4 3h13l4 4v14H3V3Z M7 3v6h9V3 M7 21v-8h10v8',
 check:'M4 13l5 5L20 6',play:'M6 3l14 9-14 9z',stop:'M5 5h14v14H5z',next:'M4 4l11 8L4 20zM19 4v16',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',up:'M5 15l7-7 7 7',down:'M5 9l7 7 7-7',minus:'M4 12h16',plus:'M4 12h16M12 4v16',x:'M5 5l14 14M5 19L19 5',
 arrow:'M3 12h18m-7-7 7 7-7 7',
 back:'M21 12H3m7-7-7 7 7 7',
 settings:'M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8ZM10 2h4l1 3 2 1 3-1 2 4-2 2v2l2 2-2 4-3-1-2 1-1 3h-4l-1-3-2-1-3 1-2-4 2-2v-2L2 9l2-4 3 1 2-1Z',
 sound:'M3 9h4l6-5v16l-6-5H3zM16 8q4 4 0 8m3-11q6 7 0 14',
 mute:'M3 9h4l6-5v16l-6-5H3zM17 9l5 6m0-6-5 6',
 full:'M8 3H3v5M16 3h5v5M3 16v5h5m13-5v5h-5',
 power:'M12 2v10M7 5a9 9 0 1 0 10 0',star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3M12 14v3',
 help:'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20 M9 9a3 3 0 1 1 5 2q-2 1-2 3M12 17v.2',
 time:'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M12 6v6l4 2',
 tape:'M2 5h20v15H2zM5 20l2-4h10l2 4M7 9a2 2 0 1 0 0 4 2 2 0 0 0 0-4h10a2 2 0 1 1 0 4H7',
 water:'M12 2Q5 10 5 15a7 7 0 0 0 14 0q0-5-7-13z',
 wrench:'M14 4a6 6 0 0 0-4 7l-8 8 3 3 8-8a6 6 0 0 0 8-7l-4 4-4-4 4-4z',
 skip:'M3 5l9 7-9 7zM12 5l9 7-9 7z',
 bridge:'M2 16h20M6 21V4M18 21V4M2 10l4-5q6 12 12 0l4 5M10 11v5M14 11v5',
 ticket:'M2 6h20v4a2 2 0 0 0 0 4v4H2v-4a2 2 0 1 0 0-4zM15 6v2m0 3v2m0 3v2',
 light:'M9 8h6l3 14H6zM8 8V4l4-2 4 2v4zM6 5L2 3m16 2 4-2M11 17h2v5',
 compass:'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M16 7l-3 6-6 3 3-6 6-3',
 turn:'M3 4v6h6M3 10a9 9 0 1 1 2 8',
 rain:'M5 14A4 4 0 0 1 6 6a6 6 0 0 1 11 1q5 0 5 4 0 3-3 3m-11 1-2 5m7-5-2 5m7-5-2 5',
 pin:'M12 22Q4 13 4 9a8 8 0 0 1 16 0q0 4-8 13zm0-10a3 3 0 1 0 0-6 3 3 0 0 0 0 6',
 marker:'M4 4h16v16H4zM9 4v16M4 12h16',
 export:'M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5',
 import:'M12 16V3m-5 5 5-5 5 5M4 16v5h16v-5'
};
const I=(k,size=19)=>`<svg class="ic" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24"><path d="${iconPaths[k]||iconPaths.radio}"/></svg>`;
const btn=(act,html,cls='',attrs='')=>`<button type="button" data-do="${act}" class="${cls}" ${attrs}>${html}</button>`;
const ib=(act,k,title,cls='')=>btn(act,I(k),`iconbutton ${cls}`,`aria-label="${title}" title="${title}"`);
const portrait=(i,size=64)=>`<span class="portrait" role="img" aria-label="${cast[i][0]}" style="--size:${size}px;background-position:${i%3*50}% ${Math.floor(i/3)*50}%"></span>`;
const num=n=>String(n).padStart(2,'0'), fm=f=>(f/10).toFixed(1);
const mark=`<svg viewBox="0 0 64 30" width="62" height="30" aria-hidden="true" class="mark"><path d="M0 15H16M20 9V21M26 4V26M32 0V30M38 5V25M44 9V21M48 15H64" stroke="currentColor" stroke-width="3.4"/></svg>`;
const stamp=`<div class="stamp">${mark}<span>DEAD AIR <em>EXPRESS</em></span></div>`;
// Each edition owns its own slots, settings, collection and recovery copies.
const storeKey='dae31.1983.';
let shadow={},local=window.railway?.writable!==false,notesTimer;
const nativeKey=key=>window.railway&&key!=='options';
function read(key,fallback=null){
 if(!local&&Object.hasOwn(shadow,key))return shadow[key];
 try{const v=nativeKey(key)?window.railway.read(key):localStorage.getItem(storeKey+key);return v?JSON.parse(v):shadow[key]??fallback}catch{return shadow[key]??fallback}
}
function write(key,value){
 shadow[key]=value;
 try{
  if(nativeKey(key)){if(!window.railway.write(key,JSON.stringify(value)))throw Error('No progress file')}
  else localStorage.setItem(storeKey+key,JSON.stringify(value));
  return true
 }
 catch{local=false;shadow[key]=JSON.parse(JSON.stringify(value));return false}
}
const touchDesk=()=>navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches;
const defaults={volume:78,voice:95,music:50,ambience:58,effects:70,muted:false,motion:matchMedia('(prefers-reduced-motion: reduce)').matches,graphics:railwayTouchPhone?'High':'Ultra',large:false,contrast:false,auto:true,assist:false};
const preferences=read('options',{}),optionsFromDisk={...defaults};
for(const [k,v] of Object.entries(defaults)){
 const x=preferences?.[k];
 if(typeof v==='boolean'&&typeof x==='boolean'||typeof v==='number'&&Number.isInteger(x)&&x>=0&&x<=100||k==='graphics'&&['Low','High','Ultra'].includes(x))optionsFromDisk[k]=x;
}
let options=optionsFromDisk,s=null,p=null,view='menu',slot=read('slot',0),mode='standard',draftSeed=0,whichSlot=0;
if(![0,1,2].includes(slot))slot=0;
let panel='',memory=-1,focusCar=0,mapPick=-1,lastFocus,returnPanel='',pendingImport,logPage=-1,requestClose=0;
let cabSession=null;
let current=-1,tuneTimer,seekTimer=0,drag=null,txTimeout,anim,held=false,clockTime=performance.now(),drawing=null,lastMove=0;
const seen=()=>s.heard[0]&&s.heard[1];
const stopsKnown=()=>Number(s.heard[0])+Number(s.heard[1]);
const ids=['fuel','hp','parts','people','noise'],labels={fuel:'Fuel',hp:'Hull',parts:'Parts',people:'Aboard',noise:'Echo'};
function reduce(){return options.motion}
function gameOptions(){
 document.body.classList.toggle('reduce',reduce());document.body.classList.toggle('large',options.large);document.body.classList.toggle('contrast',options.contrast);document.body.dataset.quality=options.graphics;
 Sound.apply(options);write('options',options)
}
function validSave(n){
 const v=read('slot'+n);if(Vault.valid(v))return v;
 const back=read('backup'+n);return Vault.valid(back)?back:null;
}
function ranks(){
 const all=read('drives',{}),out={};
 for(let i=0;i<8;i++){
  let d=all?.[i];
  if(Number.isInteger(d?.stars)&&d.stars>=0&&d.stars<=3&&Number.isInteger(d?.offset))out[i]=d;
 }
 return out
}
function recordDrive(i,metrics){
 const rank=ranks(),old=rank[i];
 if(Vault.better(old,metrics))rank[i]={...metrics};
 if(old?.seal||metrics.seal)rank[i].seal=true;
 Vault.extend(rank[i],old,metrics);write('drives',rank);Medals.scores(rank);return Object.values(rank).reduce((a,row)=>a+row.stars,0)
}
const driveReward=()=>s.fuel<=4?'fuel':s.hp<=2?'hp':s.parts<12?'parts':s.fuel<20?'fuel':s.hp<8?'hp':'';
const rewardName=r=>r==='parts'?'part':labels[r]?.toLowerCase();
function startDrive(i,campaign=false,crossing=-1,scenicStart=false){
 if(cabSession||!Drive.runs[i]||campaign&&(!s||s.phase!=='report'||s.i!==i))return;
 if(campaign&&Rail.callNeeded(s)){action('takeCall');return}
 if(!campaign&&i===2&&![0,1,2].includes(crossing)){
  if(!panel)display();
  openPanel('crossings',null,'runs');return
 }
 if(panel)dismiss(true);
 Sound.stop();clearTimeout(tuneTimer);cancelAnimationFrame(anim);drawing=null;
 const resource=campaign?driveReward():'';
 const close=()=>{cabSession.close();cabSession=null;window.scrollTo(0,0)};
 const leave=back=>{close();display();if(!campaign&&!back)openPanel('runs')};
 const accept=a=>{
  close();
  if(!campaign){
   if(i<7&&a){startDrive(i+1);return}
   display();openPanel('runs');return
  }
  action('onward')
 };
 cabSession=Cab.open({app,options,i,campaign,scenicStart,exit:leave,score:recordDrive,accept,icon:I,
  restore:campaign&&s.approach,formation:campaign?{cars:[...s.cars],people:s.people,guests:guests(),flags:{...s.flags},crossing:s.history[2]?.pick??0}:{cars:[],people:31,guests:[],flags:{},crossing:i===2?crossing:0},
  code:campaign?Watch.variant(s,191+i)%256:Math.floor(Math.random()*256),story:campaign&&s.mode==='story',echo:campaign?s.noise:0,
  mute:()=>{options.muted=!options.muted;gameOptions()},
  expand:()=>action('fullscreen'),
  bonus:resource?'Three stars · +1 '+rewardName(resource)+' when you continue.':'Three stars · Train fully stocked.',
  save:d=>{if(campaign){s.approach=d;save()}}
 })
}
function save(){
 if(!s)return;
 const mailBit=NightMail.bit(s.mail);
 if(mailBit&&!(postMask()&mailBit))write('posts',postMask()|mailBit);
 if(s.archive){
  const reels=tapeMask();
  let merged=reels;
  for(let h of s.history)if(h.heard[2])merged|=1<<h.i;
  if(s.heard[2])merged|=1<<s.i;
  if(reels!==merged)write('tapes',merged);
 }
 const old=read('slot'+slot);
 if(Rail.valid(old)&&old.i!==s.i&&old.seed===s.seed)write('backup'+slot,old);
 s.saved=Date.now();write('slot'+slot,s);write('slot',slot);write('currentPart',0);Medals.journey(s);
 if(!local&&!$('#saveNotice'))announce('Local saving unavailable. Use Export from the pause menu.');
}
function tapeMask(){const n=read('tapes',0);return Number.isInteger(n)?n&511:0}
function recordTabs(tab){
 const items=[['collection','star','Night',Object.keys(awards()).length,6,false],['returns','rail','Return',numberOfLetters(Shift.countMask()),5,'returns'],['tapes','tape','Wire',stops.filter((_,j)=>tapeMask()&(1<<j)).length,9,true],['posts','post','Mail',numberOfLetters(postMask()),6,'posts']];
 return '<div class="recordNav archives">'+items.map(([key,sym,title,n,total,id])=>btn(key,I(sym,17)+title+' · '+n+'/'+total,id===tab?'selected':'',id===tab?'aria-current="page"':'')).join('')+'</div>'
}
function returnShelf(){
 const bits=Shift.countMask(),help=['Enter a complete correction in the public book.','Keep a line private for June.','File 17 correct findings before the last stop. Arrange a witness number, a clock record or an independent clerk.','Save the school demonstration, submit the last note as evidence and take a safe listening copy.','Put the boat to work and carry at least 56 people on the two relief runs.'];
 const row=(name,k)=>bits&(1<<k)?'<div class="collect sr-known">'+I('check',20)+'<div><b>'+name+'</b><p>Return '+num(k+1)+' · Filed</p></div></div>':'<div class="collect">'+I('lock',18)+'<div><b>Return '+num(k+1)+'</b><details class="hint-door"><summary>Show a hint</summary><p>'+help[k]+'</p></details></div></div>';
 return recordTabs('returns')+'<p class="archiveIntro">Conclusions across all return journeys. Open a finished book to revisit the last choice in a separate slot.</p>'+ReturnBook.titles.map(row).join('')
}
function tapeLibrary(n){
 const mask=tapeMask(),ids=stops.map((_,j)=>j).filter(j=>mask&(1<<j));
 if(!ids.length)return '<p>Tune the hidden signal on the third memory button at any stop to preserve its recording here.</p>';
 let selected=ids.includes(n)?n:ids[0];
 const site=stops[selected],ref=plan({...Rail.start(1),i:selected}),voices=selected?[selected+1]:[0,1];
 const recording=j=>`<div class="tapeLine">${ib('replay:'+j,'play','Play or stop recording','clip')}<blockquote>“${Rail.voices[j]}”</blockquote></div>`;
 const finalText=`<div class="letter"><div class="eyebrow">Recovered note / 18 October 1953</div><p>Agnes,</p><p>Four children got down the hospital steps in the dark today. We held hands and counted all the way to the bottom. I had to make the steps up past twenty because the little one can count only to twenty, and he wanted us to keep going.</p><p>When the train comes in, count the small pairs of boots. If there are four, I did what I came here to do. You can go to bed. You can put the light out.</p><p>Love, Nell</p></div>`;
 return `<div class="logtabs tapeTabs">${stops.map((t,j)=>btn('tapeStop:'+j,pad(j+1),'tab '+(j===selected?'on':''),(mask&(1<<j)?'':'disabled')+' aria-label="'+t.name+'"')).join('')}</div>
 <div class="tapeStill">${sceneArt(selected)}</div>
 <div class="tapeTitle"><h3>${site.name}</h3><span>${site.time}</span></div>
 <p>${ref.notes}</p>
 ${voices.map(recording).join('')}
 ${mask===511?finalText:'<p class="tiny">Recover all nine recordings across any number of journeys to find the letter in the box.</p>'}`
}
function awards(){
 const source=read('awards',{}),out={};
 for(const id of Object.keys(Rail.endings)){
  const entry=source?.[id];
  if(Number.isInteger(entry?.people)&&Number.isInteger(entry?.seed))out[id]=entry;
 }
 return out
}
const notifyEnd=()=>{
 let archive=awards();archive[s.ending]={when:Date.now(),people:s.people,seed:s.seed,...(s.ending==='clear'&&lastSpeaker()>=0?{speaker:lastSpeaker(),sisters:sisters()}:{})};write('awards',archive);
};
function announce(t){
 const a=$('#announce');a.textContent=t;a.classList.add('show');clearTimeout(notesTimer);notesTimer=setTimeout(()=>a.classList.remove('show'),3700)
}
function soundButton(){return ib('sound',options.muted?'mute':'sound',options.muted?'Enable sound':'Mute sound','soundBtn')}
function utility(inGame=false){
 return `<div class="utilities">${soundButton()}${applePhone&&inGame?'':webTool()}${inGame?ib('pause','pause','Pause and options (Esc)'):ib('settings','settings','Settings')}</div>`
}
const sceneArt=(n,extra='')=>`<div class="art panorama ${extra}" role="img" aria-label="${stops[n].name} landscape" style="--land:var(--act${Math.floor(n/3)+1});--offset:${n%3*50}%"></div>`;
function showMenu(){
 view='menu';s=null;p=null;current=-1;
 const savefile=validSave(slot),pending=Shift.pending();
 const readback=!pending&&read('currentPart',0)===1?Shift.get(Shift.last()):null;
 const finish=readback?.history.length===27,nightDone=!pending&&!finish&&savefile?.phase==='ending',have=!!(pending||savefile||finish);
 const resume=finish?'readEnding':nightDone?'carryNight':pending?'rt:resume:'+Shift.last():'continue';
 const resumeLabel=finish?'Review conclusion':nightDone?'Continue to Part II':'Continue';
 const menuItem=(id,txt,attr)=>{
  const note=({new:'Part I',runs:'Free drive','rt:route':'Chapters'})[id];
  return btn(id,txt+(note?'<span class="menu-tag">'+note+'</span>':'')+I('arrow',21),attr)
 };
 app.innerHTML=`<main class="menu">
 <div class="cover art"></div><canvas id="weather" aria-hidden="true"></canvas><div class="edge"></div>
 <div class="topTools">${utility()}</div>
 <div class="brandBlock"><div class="wordmark">
 <div class="eyebrow brandtop">${mark}<span>North Coast Railway</span><i></i>09</div>
 <h1 aria-label="Dead Air Express"><svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1280" height="624" viewBox="0 0 468 228" class="dae-lettering" aria-hidden="true"><defs>
 <g id="daeFirst"><g transform="translate(0 0) scale(0.91322 1)"><path transform="translate(0.000 0)" fill-rule="evenodd" d="M1 0H34Q61 0 61 25V75Q61 100 34 100H1Z M26 20V80H29Q36 80 36 73V27Q36 20 29 20Z"/><path transform="translate(67.150 0)" fill-rule="evenodd" d="M1 0H49V21H25V39H45V59H25V79H50V100H1Z"/><path transform="translate(122.300 0)" fill-rule="evenodd" d="M0 100 16 0H50L66 100H41L39 81H25L22.5 100Z M27 63H37L32.5 21Z"/><path transform="translate(193.450 0)" fill-rule="evenodd" d="M1 0H34Q61 0 61 25V75Q61 100 34 100H1Z M26 20V80H29Q36 80 36 73V27Q36 20 29 20Z"/><path transform="translate(306.750 0)" fill-rule="evenodd" d="M0 100 16 0H50L66 100H41L39 81H25L22.5 100Z M27 63H37L32.5 21Z"/><path transform="translate(377.900 0)" fill-rule="evenodd" d="M0.5 0H25.5V100H0.5Z"/><path transform="translate(409.050 0)" fill-rule="evenodd" d="M1 0H35Q61 0 61 24V36Q61 51 50 57L64 100H38L28 63H25.5V100H1Z M25.5 19V45H30Q37 45 37 37V27Q37 19 30 19Z"/><g transform="translate(281.100 0)" fill="url(#daeSignal)"><rect x="-16.3" y="42" width="4.6" height="16" rx="1.25"/><rect x="-9.3" y="34.5" width="4.6" height="31" rx="1.25"/><rect x="-2.3000000000000007" y="22.5" width="4.6" height="55" rx="1.25"/><rect x="4.699999999999999" y="31.5" width="4.6" height="37" rx="1.25"/><rect x="11.7" y="39" width="4.6" height="22" rx="1.25"/></g></g></g><g id="daeTrain"><g transform="translate(0 109) scale(0.99014 1)"><path transform="translate(0.000 0)" fill-rule="evenodd" d="M1 0H49V21H25V39H45V59H25V79H50V100H1Z"/><path transform="translate(54.550 0)" fill-rule="evenodd" d="M0 0H26L33 31L40 0H65L49 48L65 100H39L32 67L25 100H0L16 48Z"/><path transform="translate(124.100 0)" fill-rule="evenodd" d="M1 0H35Q59 0 59 23V43Q59 66 34 66H25V100H1Z M25 19V47H29Q36 47 36 39V26Q36 19 29 19Z"/><path transform="translate(188.650 0)" fill-rule="evenodd" d="M1 0H35Q61 0 61 24V36Q61 51 50 57L64 100H38L28 63H25.5V100H1Z M25.5 19V45H30Q37 45 37 37V27Q37 19 30 19Z"/><path transform="translate(257.200 0)" fill-rule="evenodd" d="M1 0H49V21H25V39H45V59H25V79H50V100H1Z"/><path transform="translate(311.750 0)" fill-rule="evenodd" d="M35 36V24Q35 18 30 18Q25 18 25 24V27Q25 33 31 37L45 46Q59 55 59 69V76Q59 101 30 101Q1 101 1 78V63H25V76Q25 82 30 82Q35.5 82 35.5 75V72Q35.5 66 30 62L16 53Q1 44 1 28V24Q1 -1 30 -1Q59 -1 59 23V36Z"/><path transform="translate(376.300 0)" fill-rule="evenodd" d="M35 36V24Q35 18 30 18Q25 18 25 24V27Q25 33 31 37L45 46Q59 55 59 69V76Q59 101 30 101Q1 101 1 78V63H25V76Q25 82 30 82Q35.5 82 35.5 75V72Q35.5 66 30 62L16 53Q1 44 1 28V24Q1 -1 30 -1Q59 -1 59 23V36Z"/></g></g>
 <linearGradient id="daeCream" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#fff5d8"/><stop offset="1" stop-color="#f4dfb3"/></linearGradient><linearGradient id="daeRed" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#ff8054"/><stop offset="1" stop-color="#e04424"/></linearGradient><linearGradient id="daeSignal" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#ffe3a1"/><stop offset="1" stop-color="#f0ac54"/></linearGradient>
 <pattern id="daeInk" width="112" height="92" patternUnits="userSpaceOnUse"><path d="M103 35l0.20 -.25v0.71ZM81 23l0.30 -.25v0.32ZM48 12l0.61 -.25v0.48ZM100 56l1.33 -.25v0.53ZM63 49l0.28 -.25v0.66ZM43 35l0.74 -.25v0.23ZM55 47l0.92 -.25v0.73ZM16 9l1.27 -.25v0.53ZM20 46l1.31 -.25v0.62ZM84 11l0.07 -.25v0.41ZM31 17l0.46 -.25v0.14ZM30 62l0.28 -.25v0.37ZM110 75l1.31 -.25v0.14ZM107 41l1.11 -.25v0.27ZM53 57l0.67 -.25v0.54ZM94 58l0.91 -.25v0.66ZM39 41l1.22 -.25v0.36ZM24 10l0.62 -.25v0.33ZM21 9l0.70 -.25v0.35ZM101 26l1.32 -.25v0.52ZM109 61l0.46 -.25v0.18ZM77 3l0.40 -.25v0.48ZM52 21l0.88 -.25v0.72ZM109 51l1.34 -.25v0.16ZM36 40l0.53 -.25v0.74ZM13 74l0.13 -.25v0.73ZM36 50l0.57 -.25v0.20ZM22 85l0.91 -.25v0.67ZM41 90l0.58 -.25v0.25ZM84 47l0.61 -.25v0.33ZM54 85l0.30 -.25v0.56ZM69 71l1.09 -.25v0.31ZM43 25l0.20 -.25v0.66ZM36 75l0.51 -.25v0.51ZM49 90l1.31 -.25v0.57ZM105 87l1.08 -.25v0.23ZM64 14l0.30 -.25v0.48ZM29 1l0.81 -.25v0.62ZM58 35l0.49 -.25v0.45ZM4 9l0.57 -.25v0.49ZM94 86l1.07 -.25v0.51ZM48 63l0.74 -.25v0.24ZM26 67l4.60 -.25v0.70ZM69 68l0.11 -.25v0.53ZM63 50l0.53 -.25v0.47ZM110 41l0.26 -.25v0.22ZM94 76l0.48 -.25v0.58ZM93 35l1.27 -.25v0.39ZM35 9l0.79 -.25v0.33ZM96 29l1.23 -.25v0.14ZM4 32l1.34 -.25v0.58ZM102 79l0.96 -.25v0.45ZM104 83l0.05 -.25v0.53ZM86 33l0.12 -.25v0.73ZM41 80l4.60 -.25v0.63ZM31 84l0.27 -.25v0.53ZM31 58l1.34 -.25v0.52ZM99 5l1.28 -.25v0.74ZM57 6l0.36 -.25v0.40ZM75 77l0.10 -.25v0.13ZM20 49l0.68 -.25v0.68ZM10 65l0.30 -.25v0.35ZM61 17l1.17 -.25v0.36ZM39 91l0.74 -.25v0.19ZM10 77l0.31 -.25v0.28ZM68 75l4.60 -.25v0.31ZM59 18l0.73 -.25v0.17ZM65 19l1.16 -.25v0.29ZM32 63l0.14 -.25v0.69ZM78 9l0.01 -.25v0.16ZM10 37l0.32 -.25v0.28ZM37 65l1.25 -.25v0.72ZM78 51l0.92 -.25v0.65ZM78 76l0.75 -.25v0.22ZM63 67l0.69 -.25v0.25ZM36 53l0.97 -.25v0.70ZM30 22l0.51 -.25v0.70ZM78 34l1.21 -.25v0.42ZM8 56l0.32 -.25v0.74ZM6 61l0.62 -.25v0.32ZM19 65l0.09 -.25v0.61ZM90 5l0.23 -.25v0.20ZM16 84l0.73 -.25v0.74ZM72 42l1.30 -.25v0.44ZM56 62l0.72 -.25v0.36ZM78 19l0.10 -.25v0.17ZM23 89l0.88 -.25v0.40ZM100 7l0.14 -.25v0.32ZM109 70l0.43 -.25v0.58ZM98 45l1.25 -.25v0.26ZM13 1l1.18 -.25v0.38ZM29 90l0.77 -.25v0.38ZM20 70l1.19 -.25v0.76ZM70 22l0.06 -.25v0.48ZM43 22l0.12 -.25v0.46ZM70 50l0.15 -.25v0.64ZM26 1l1.23 -.25v0.67ZM54 85l4.60 -.25v0.27ZM37 78l0.30 -.25v0.44ZM56 60l0.26 -.25v0.57ZM108 23l1.04 -.25v0.18ZM51 36l0.63 -.25v0.46ZM31 79l0.81 -.25v0.46ZM105 47l0.11 -.25v0.25ZM76 91l0.60 -.25v0.73ZM57 58l0.06 -.25v0.32ZM109 14l1.14 -.25v0.61ZM2 74l0.63 -.25v0.59ZM46 83l1.03 -.25v0.30ZM39 84l1.08 -.25v0.56ZM97 57l0.62 -.25v0.35ZM24 0l1.15 -.25v0.33ZM72 35l0.58 -.25v0.21ZM92 11l0.75 -.25v0.57ZM71 73l0.63 -.25v0.27ZM63 29l0.07 -.25v0.35ZM16 5l0.11 -.25v0.14ZM89 26l0.80 -.25v0.13ZM4 59l0.77 -.25v0.62ZM78 38l0.28 -.25v0.61ZM88 63l1.13 -.25v0.15ZM31 87l0.98 -.25v0.16ZM3 39l0.32 -.25v0.54ZM50 61l0.81 -.25v0.37ZM14 65l0.38 -.25v0.49ZM78 32l1.04 -.25v0.59ZM103 16l0.79 -.25v0.33ZM90 11l1.14 -.25v0.30ZM93 5l0.95 -.25v0.63ZM13 79l0.99 -.25v0.36ZM33 42l0.05 -.25v0.22ZM51 46l1.20 -.25v0.67ZM30 75l1.22 -.25v0.38ZM38 73l1.07 -.25v0.17ZM57 70l0.37 -.25v0.70ZM73 89l4.60 -.25v0.69ZM33 67l0.64 -.25v0.62ZM72 21l0.84 -.25v0.47ZM11 64l0.02 -.25v0.51ZM111 71l1.18 -.25v0.59ZM72 54l1.22 -.25v0.54ZM24 17l1.12 -.25v0.57ZM48 85l0.66 -.25v0.40ZM66 62l0.79 -.25v0.48ZM75 42l0.47 -.25v0.18ZM47 77l0.74 -.25v0.44ZM59 60l0.70 -.25v0.64ZM10 55l0.48 -.25v0.46ZM18 33l0.79 -.25v0.48ZM42 58l1.12 -.25v0.58ZM79 63l0.62 -.25v0.26ZM83 78l0.78 -.25v0.66ZM93 66l0.90 -.25v0.20ZM3 47l0.16 -.25v0.75ZM2 5l4.60 -.25v0.40ZM102 51l0.64 -.25v0.43ZM87 82l0.77 -.25v0.41ZM37 58l1.31 -.25v0.32ZM53 62l1.08 -.25v0.24ZM74 22l0.51 -.25v0.36ZM111 33l4.60 -.25v0.28ZM106 77l0.56 -.25v0.62ZM19 34l1.05 -.25v0.32ZM14 10l1.32 -.25v0.28ZM19 53l4.60 -.25v0.75ZM64 16l0.24 -.25v0.76ZM28 32l0.75 -.25v0.64ZM5 31l0.15 -.25v0.67ZM68 19l0.52 -.25v0.67ZM55 75l0.22 -.25v0.27ZM78 64l1.03 -.25v0.34ZM99 11l0.56 -.25v0.32ZM13 37l0.79 -.25v0.53ZM44 43l1.34 -.25v0.35ZM77 25l0.63 -.25v0.32ZM59 61l0.17 -.25v0.49ZM54 61l0.74 -.25v0.72ZM19 22l0.08 -.25v0.34ZM81 81l0.70 -.25v0.53ZM69 5l0.10 -.25v0.63ZM95 70l0.35 -.25v0.34ZM20 84l0.57 -.25v0.59ZM82 86l0.14 -.25v0.61ZM21 8l0.20 -.25v0.24ZM97 22l0.72 -.25v0.57ZM15 26l0.41 -.25v0.53ZM69 45l1.23 -.25v0.53ZM75 6l0.14 -.25v0.23ZM15 13l0.89 -.25v0.31ZM50 54l0.84 -.25v0.24ZM12 22l0.60 -.25v0.35ZM55 75l0.16 -.25v0.66ZM98 88l0.73 -.25v0.17ZM35 48l0.09 -.25v0.61ZM66 2l0.15 -.25v0.39ZM60 24l1.18 -.25v0.26ZM37 77l4.60 -.25v0.44ZM5 69l0.16 -.25v0.71ZM48 70l0.82 -.25v0.45ZM38 76l0.08 -.25v0.55ZM72 88l0.75 -.25v0.69ZM22 81l0.86 -.25v0.65ZM44 51l1.10 -.25v0.22ZM90 83l0.98 -.25v0.73ZM96 13l1.22 -.25v0.21ZM65 3l1.07 -.25v0.25ZM58 30l0.67 -.25v0.16ZM82 59l0.43 -.25v0.53ZM99 27l0.67 -.25v0.36ZM107 32l4.60 -.25v0.76ZM72 13l1.01 -.25v0.31ZM87 78l0.13 -.25v0.23ZM99 51l0.29 -.25v0.14ZM61 36l0.31 -.25v0.52ZM80 46l1.04 -.25v0.51ZM3 67l0.81 -.25v0.66ZM20 71l0.34 -.25v0.57ZM13 10l4.60 -.25v0.28ZM48 66l0.64 -.25v0.74ZM51 48l0.03 -.25v0.58ZM108 65l0.59 -.25v0.38ZM4 41l0.51 -.25v0.60ZM84 54l1.20 -.25v0.75ZM94 32l0.16 -.25v0.51ZM74 76l1.20 -.25v0.57ZM74 88l1.21 -.25v0.47ZM34 76l0.58 -.25v0.43ZM68 69l0.94 -.25v0.58ZM23 2l1.25 -.25v0.68ZM39 12l0.63 -.25v0.71ZM26 2l4.60 -.25v0.38ZM6 3l0.24 -.25v0.53ZM17 82l0.10 -.25v0.54ZM55 32l0.96 -.25v0.22ZM18 78l0.34 -.25v0.38ZM98 44l1.08 -.25v0.63ZM95 67l0.28 -.25v0.28ZM88 5l0.38 -.25v0.36ZM79 88l4.60 -.25v0.34ZM97 21l1.02 -.25v0.36ZM36 33l0.59 -.25v0.23ZM108 88l0.90 -.25v0.55ZM53 84l0.51 -.25v0.14ZM1 46l0.17 -.25v0.71ZM13 56l0.11 -.25v0.32ZM71 26l1.16 -.25v0.57ZM91 47l0.14 -.25v0.59ZM109 75l0.84 -.25v0.72ZM83 79l0.68 -.25v0.30ZM62 18l1.18 -.25v0.49ZM9 33l0.86 -.25v0.38ZM3 36l0.10 -.25v0.26ZM108 16l0.34 -.25v0.70ZM82 18l0.48 -.25v0.41ZM31 12l0.28 -.25v0.46ZM16 18l1.21 -.25v0.48ZM31 72l0.94 -.25v0.42ZM38 82l1.08 -.25v0.43ZM52 47l0.46 -.25v0.32ZM58 45l4.60 -.25v0.50ZM91 65l0.87 -.25v0.26ZM53 84l0.55 -.25v0.63ZM11 82l0.20 -.25v0.33ZM45 39l0.30 -.25v0.21ZM52 40l0.18 -.25v0.73ZM104 71l1.25 -.25v0.66ZM68 26l4.60 -.25v0.31ZM87 74l0.16 -.25v0.50ZM23 55l0.26 -.25v0.17ZM110 5l1.35 -.25v0.52ZM92 82l1.09 -.25v0.18ZM107 31l1.11 -.25v0.48ZM55 61l0.36 -.25v0.73ZM17 27l0.75 -.25v0.36ZM96 76l0.50 -.25v0.50ZM33 79l1.12 -.25v0.21Z" fill="#251e15"/></pattern></defs>
 <g transform="translate(26 6) skewX(-4.5)"><use xlink:href="#daeFirst" x="0" y="5" fill="#090f12" stroke="#090f12" stroke-width="3" stroke-linejoin="round" opacity="1"/><use xlink:href="#daeFirst" x="0" y="1" fill="#09171a" stroke="#111b1d" stroke-width="1.5" stroke-linejoin="round" opacity="1"/><use xlink:href="#daeTrain" x="0" y="5" fill="#090f12" stroke="#090f12" stroke-width="3" stroke-linejoin="round" opacity="1"/><use xlink:href="#daeTrain" x="0" y="1" fill="#09171a" stroke="#111b1d" stroke-width="1.5" stroke-linejoin="round" opacity="1"/><use xlink:href="#daeFirst" x="0" y="1.83" fill="#987259" stroke="#987259" stroke-width="0.76" stroke-linejoin="round" opacity="1"/><use xlink:href="#daeFirst" x="0" y="-0.75" fill="#fff7e1" stroke="none" stroke-width="0" stroke-linejoin="round" opacity="1"/><use xlink:href="#daeFirst" x="0" y="0.48" fill="url(#daeCream)" stroke="none" stroke-width="0" stroke-linejoin="round" opacity="1"/><use xlink:href="#daeFirst" x="0" y="0" fill="url(#daeInk)" stroke="none" stroke-width="0" stroke-linejoin="round" opacity="0.34"/><use xlink:href="#daeTrain" x="0" y="1.83" fill="#882e1c" stroke="#882e1c" stroke-width="0.76" stroke-linejoin="round" opacity="1"/><use xlink:href="#daeTrain" x="0" y="-0.75" fill="#ffab79" stroke="none" stroke-width="0" stroke-linejoin="round" opacity="1"/><use xlink:href="#daeTrain" x="0" y="0.48" fill="url(#daeRed)" stroke="none" stroke-width="0" stroke-linejoin="round" opacity="1"/><use xlink:href="#daeTrain" x="0" y="0" fill="url(#daeInk)" stroke="none" stroke-width="0" stroke-linejoin="round" opacity="0.34"/></g></svg><span class="dae-type">DEAD AIR EXPRESS</span></h1>
 <span class="railstripe"></span></div>
 <div class="sr-subline"><i></i>The Return Line</div>
 <p class="premise">Nine stops to the coast.<br>The radio is picking up the dead.</p>
 <div class="menuList">
 ${have?menuItem(resume,resumeLabel,'primary wide'):menuItem('new','New journey','primary wide')}
 ${have?`<div class="resumeNote">${finish?Shift.preview(readback):nightDone?Rail.endings[savefile.ending][0]:pending?Shift.preview(pending):num(savefile.i+1)+' &nbsp;/&nbsp; '+stops[savefile.i].name+(Watch.modern(savefile)?'':' · Classic')}</div>`+menuItem('new','New journey','minor wide'):''}
 ${menuItem('rt:route','The four shifts','minor wide')}
 ${menuItem('load','Load journey','minor wide')}
 ${menuItem('runs','Drive the train','minor wide')}
 <div class="sr-pair">${btn('rt:shop',I('wrench',17)+'Practice shop','minor')+btn('rt:honors',I('star',17)+'Badges','minor')}</div>
 <div class="sr-pair small">${btn('guide','How to play','linkBtn')+btn('collection','Terminal records','linkBtn')}</div>
 </div></div>
 <div class="bottomTools"><span>17 OCT 1983 &nbsp; / &nbsp; WESTBOUND</span>${btn('credits','Credits','linkBtn')}${btn('changes','What’s new <b>3.1.1</b>','linkBtn releaseLink')}${window.railway?btn('exit','Quit','linkBtn exitLink'):''}</div></main>`;
 Sound.change('menu');paintWeather();
}
function weatherIcon(t){return ['RAIN','SNOW'].includes(t)?I('rain',14):I('noise',14)}
function header(){
 let buttons=[['radio','Radio'],['train','Train'],['map','Route'],['log','Log']];
 return `<header class="topbar${s.mail?' mailRoute':''}">${stamp}<nav aria-label="Workstations">${buttons.map(([k,title],i)=>btn('view:'+k,`${I(k,18)}<span>${title}</span>`,view===k?'active':'',`aria-pressed="${view===k}" title="${title} (${i+1})"`)).join('')}${s.mail?btn('post',I('post',18)+'<span>Mail</span>',NightMail.due(s)?'hasPost':'','title="Night Mail (5)" aria-label="Night Mail'+(NightMail.due(s)?', new evidence':'')+'"'):''}</nav>${utility(true)}</header>`
}
function stats(){
 return `<div class="resources">${ids.map(k=>`<div class="resource ${k} ${(k==='fuel'&&s.fuel<=3)||(k==='hp'&&s.hp<3)||(k==='noise'&&s.noise>=4)?'danger':''}">${I(k,18)}<span>${labels[k]}</span><b>${s[k]}${k==='hp'?'<small>/8</small>':k==='noise'?'<small>/6</small>':''}</b></div>`).join('')}<i></i>
 <div class="time">${s.clock>0?I('time',16)+'<strong id="clock">'+Math.ceil(s.clock)+'s</strong>':`${weatherIcon(p.site.weather)} ${p.site.time}`}</div></div>`
}
function chapter(){
 return `<div class="eyebrow"><i class="pilot"></i> Stop ${num(s.i+1)} / 09 <span class="pipe"></span> ${p.site.region}</div>`
}
function scene(){
 const id=s.i,site=p.site;
 return `<section class="vista">${sceneArt(id)}<canvas id="weather" aria-hidden="true"></canvas><div class="screenShade"></div>
 <div class="place">${chapter()}<h2>${site.name}</h2><p>${site.objective}</p></div>
 <div class="distance">${I('pin',15)} Mile ${site.mile} <i></i> ${site.weather}</div></section>`
}
function meter(e){
 return Object.entries(e).filter(([k,n])=>n).map(([k,n])=>`<span class="change ${(k==='noise'?n>0:n<0)?'spend':'gain'}">${I(k,16)}${n>0?'+':''}${n} ${k==='parts'&&Math.abs(n)===1?'Part':labels[k]}</span>`).join('');
}
function footer(){
 const readiness=seen();
 let objective=readiness?(s.solved?'Signal verified':'Compare the evidence'):'Log both calls';
 const free=Watch.request(s)&&!Watch.order(s).lock;
 let go=!readiness?view==='radio'?'seek':'view:radio':!s.solved?'puzzle':view!=='map'?'view:map':free?'field':!Siding.blocked(s)?'branch':'pick:'+defaultPick();
 let txt=({seek:'Seek next','view:radio':'Open radio',puzzle:'Signal desk','view:map':s.i===8?'Final order':'Choose route',field:'Review rescue',branch:'Explore sidings'})[go]||(s.i===8?'Review ending':'Review route');
 return `<footer class="railFoot">
 <div class="stepDots">${stops.map((x,i)=>`<span class="${i===s.i?'on':i<s.i?'done':''}"></span>`).join('')}</div>
 <div class="footHint"><strong>${objective}</strong><span>${stopsKnown()}/2 calls &nbsp; · &nbsp; ${2-s.spent} crew order${s.spent===1?'':'s'} left</span></div>
 <div class="footAct">${ib('guide','help','How to play (?)','help')}
 ${view!=='map'&&view!=='train'&&Watch.request(s)&&!Watch.aided(s)?fieldLink(true):''}
 ${view!=='train'?btn('view:train',I('train')+'<span>Assign crew</span>','secondary crewButton'):''}
 ${btn(go,txt+I('arrow',19),'primary')}</div></footer>`
}
function showBrief(){
 const site=p.site;
 app.innerHTML=`<main class="story${s.i===0?' story-start':''}"><div class="storyTools">${stamp}${utility(true)}</div>
 <div class="storyArt">${sceneArt(s.i)}<canvas id="weather" aria-hidden="true"></canvas></div>
 <div class="storyText"><div class="storyIntro"><div class="eyebrow">${s.i<3?'17':'18'} OCT 1983 &nbsp; / &nbsp; ${site.time} &nbsp; / &nbsp; ${site.weather}</div>
 <h2>${site.name}</h2><div class="routeLine">${stops.map((st,n)=>`<i class="${n<=s.i?'lit':''}"></i>`).join('')}</div>${WardKey.brief()}</div>
 <div class="storyRight">${s.history.at(-1)?.incident&&!s.history.at(-1).incident.early?`<p class="outcome">${esc(s.history.at(-1).incident.text)}</p>`:''}<p class="narrative">${p.brief}</p><p class="goal">${I('compass')}${site.objective}</p>${postSlip()}${reliefBrief()}
 <div class="storyActions">${btn('begin',(s.i?'Take the watch':'Open the radio')+I('arrow'),'primary')}${btn('guide','How to play','bare')}</div></div></div></main>`;
 if(s.i===6&&s.knock)WardKey.ring(1);
}
function storyPlate(name,index,alt){
 return `<div class="art panorama" role="img" aria-label="${esc(alt)}" style="--land:var(--${name});--offset:${index*50}%"></div>`;
}
function endingArt(id){
 const sel=ServiceTicket.plate(id);
 return storyPlate(...sel,Rail.endings[id][0]);
}
function incidentScreen(){
 const d=Rail.interlude(s),early=s.beforeDrive,when=early?Rail.callTime(s.i):stops[s.i+1].time;
 app.innerHTML=`<main class="story incident"><div class="storyTools">${stamp}${utility(true)}</div>
 <div class="storyArt">${storyPlate('interludes',d.image,d.title)}${btn('seeChoices','View choices'+I('arrow',15),'jumpChoices')}</div>
 <div class="storyText"><div class="storyIntro"><div class="eyebrow">${early?'En route to '+stops[s.i+1].name:'Arriving at '+stops[s.i+1].name} &nbsp;/&nbsp; ${when}</div><h2>${d.title}</h2>
 <div class="caller">${portrait(d.who,51)}<div><b>${cast[d.who][0]}</b><p>${cast[d.who][1]}</p></div></div>
 <p class="narrative">“${d.line}”</p><div class="incidentStats">${ids.map(k=>`<span>${I(k,15)} ${s[k]} ${labels[k]}</span>`).join('')}</div></div>
 <div class="storyRight"><p class="after">${d.note}</p><div class="choices">${d.choices.map((ch,i)=>btn('incident:'+i,`<div class="routeBody"><b>${ch.title}</b><span>${ch.line}</span></div><div class="orderCost">${ch.lock?'Insufficient supplies':meter(ch.effect)||I('arrow')}</div>`,'routeOption',ch.lock?'disabled':'')).join('')}</div></div></div></main>`
}
function showPeople(){
 const v=s.flags, crew=[0,1,2], riders=[v.nell?3:null,v.kit?4:null,v.mill?6:null,v.rosa?7:null,v.julian?8:null,v.agnes?5:null].filter(n=>n!==null);
 const row=(i)=>`<div class="entry">${portrait(i,56)}<div><strong>${cast[i][0]} &nbsp; <small>${cast[i][1]}</small></strong><p>${cast[i][2]}</p></div></div>`;
 const upgrades=['Second pump','Signal finder','Extra berths'].filter((_,i)=>s.mods[i]);
 return `<div class="logTop"><div class="eyebrow">${s.cars.length+3} cars &nbsp; / &nbsp; ${s.people} aboard</div></div>
 ${postBookmark()}${onboardAdvice()}<p class="manifestHead">On duty</p>${crew.map(row).join('')}
 <p class="manifestHead">Traveling with us</p>${riders.map(row).join('')}
 <p>${[v.nell?'Four children from Mercy.':'',v.worker?'The bridge worker.':'',v.hands?'Two signal hands.':'',v.pier?'Seven people from the outer pier.':'',s.i===0&&s.phase!=='report'?'Kit Lyle is on the steps of the engine.':''].filter(Boolean).join(' ')} ${s.people-Watch.jobs.filter(j=>Watch.aided(s,j.id)).reduce((sum,j)=>sum+j.people,0)-crew.length-riders.length-(v.nell?4:0)-(v.worker?1:0)-(v.hands?2:0)-(v.pier?7:0)-(s.i===0&&s.phase!=='report'?1:0)} other passengers.</p>
 ${fieldHistory()}${s.cars.map(carView).join('')}<p class="manifestHead">Installed equipment</p><p>${upgrades.join(' · ')||'Factory fittings. Upgrade each car from the Train view.'}</p><div class="buttonrow">${btn('close','Back to work','primary')}</div>`;
}



function showReport(){
 const e=s.history.at(-1),end=s.phase==='ending',call=Rail.callNeeded(s),reply=!end&&e.incident?.early?e.incident:null;
 let title=end?Rail.endings[s.ending][0]:esc(reply?.choice||e.choice);
 let label=end?'Part I · Night report':reply?Rail.callTime(s.i)+' · '+esc(reply.name):e.timeout?'Switch missed':'Departure confirmed';
 const f=s.flags;
 const after=[f.mercy&&'Four children reach the sea.',f.kit&&'Kit saves the last punched ticket.',f.tram&&'All thirteen people from Blackpine share a table at the station.',f.agnes&&f.nell&&'Agnes takes her sister’s cold hand at the door.',f.ferry&&'The ferry crew lights the harbor lamps.'].filter(Boolean);
 app.innerHTML=`<main class="story report ${end?'final':''}"><div class="storyTools">${stamp}${utility(!end)}</div>
 <div class="storyArt">${end?endingArt(s.ending):reply?storyPlate('interludes',Rail.interlude(s).image,reply.name):sceneArt(s.i)}<canvas id="weather" aria-hidden="true"></canvas></div>
 <div class="storyText"><div class="storyIntro"><div class="eyebrow">${label} &nbsp; / &nbsp; ${num(s.i+1)} of 09</div>
 <h2>${title}</h2><div class="changes">${end?`${I('people')} ${s.people} aboard &nbsp;·&nbsp; ${I('tape')} ${s.archive}/9 fragments`:meter(reply?.delta||e.delta)}</div>${!end?Exchange.offer()+(reply?'':newlyAboard(e)):`<div class="souvenirs">${Exchange.stubs()}${s.mail?.reply?btn('post',I('post')+'Mail reply','letterLink'):''}${tapeMask()===511?btn('letter',I('tape')+'Read Nell’s letter','letterLink'):''}${btn('stub',I('ticket')+'Journey ticket','letterLink')}</div>`}</div>
 <div class="storyRight">${end?endingText(s.ending,lastSpeaker(),sisters()):`<p class="narrative">${esc(reply?.text||e.text)}</p>${!reply&&e.extra?'<p class="after">'+esc(e.extra)+'</p>':''}${!reply&&e.gap?'<p class="warn">Short by '+e.gap+' fuel. Coasting cost '+e.gap*2+' hull.</p>':''}`}
 ${end?reliefEnding():''}
 ${end&&!(s.ending==='clear'&&testimony())&&!['echo','gone','loop'].includes(s.ending)&&after.length?`<p class="after">${after.join(' ')}</p>`:''}
 ${end?s.pocket?.length?btn('compartment',I('tape',17)+'Room tone · Your tape','p-link'):'':!call&&guests().length?btn('compartment',Compartment.title(s,guests()),'p-link'):''}
  ${end?'':Exchange.reminder()}<div class="storyActions">${end?btn('rt:fromnight','Part II · The relief'+I('arrow'),'primary')+btn('debrief','Journey log'+I('log'),'secondary')+btn('home','Main menu','bare'):call?btn('takeCall',I('radio')+'Answer '+cast[Rail.interlude(s).who][0].split(' ')[0],'primary')+btn('debrief','Journey log','bare'):btn('driver',(s.approach?s.approach.done?'Drive report':'Resume drive':'Take the controls')+I('train'),'primary')+(!s.approach?btn('scenicTrip',I('compass',18)+' Window seat','secondary'):'')+btn('onward',(s.approach?.done?'Continue journey':'Ride with Boone')+I('arrow'),'secondary')+btn('debrief','Journey log','bare')}</div>
 ${end?'':`<p class="tiny">${call?'Incoming call before the approach to '+stops[s.i+1].name+'. You can take the controls or ride with Boone after answering.':s.approach?.done?'Your approach is complete. Continue to log the result and collect any bonus.':'Optional drive into '+stops[s.i+1].name+'. Three stars earn supplies. A dispatcher’s seal clears one echo. '+(s.approach?'Ride with Boone skips to the next stop.':'Pick Window seat to watch the trip, or ride with Boone to skip ahead.')}</p>`}
 ${end?`<p class="tiny">Timetable ${s.seed} &nbsp; · &nbsp; ${styles[s.mode][0]} &nbsp; · &nbsp; ${Object.keys(awards()).length} of 6 first-night endings</p>`:''}</div></div></main>`;
}


function near(freq=s.freq){return p.rs.findIndex(z=>Math.abs(z.freq-freq)<=1)}
function pct(f){return (f-880)/2}
function receiver(){
 let x='';
 for(let i=0;i<=100;i++){
  x+=`<span class="tick ${i%10===0?'major':i%5===0?'mid':''}" style="left:${i}%">${i%10?'':'<i>'+(88+i/5)+'</i>'}</span>`;
 }
 const stationMarks=p.rs.map((r,i)=>`<span class="stationMark ${i===2?'ghost':''} ${i===2&&!s.known&&!options.assist?'unseen':''}" style="left:${pct(r.freq)}%"></span>`).join('');
 const presets=p.rs.map((r,i)=>{const shown=i<2||s.known||options.assist;return btn('contact:'+i,`<span class="lamp"></span><span class="memid">M${i+1}</span><b>${shown?fm(r.freq):'— — —'}</b><i>${s.heard[i]?I('check',15):''}</i>`,'rocker chan'+i+(s.heard[i]?' logged':'')+(current===i?' selected':''),`title="${shown?'Tune '+fm(r.freq)+' MHz':'Trace this hidden signal'}" aria-label="${shown?'Tune '+fm(r.freq)+' MHz':'Find hidden frequency'}"`)}).join('');
 return `<section class="receiver" aria-label="Radio receiver"><div class="screw tl"></div><div class="screw tr"></div><div class="screw bl"></div><div class="screw br"></div>
 <div class="unithead"><span class="unitname">${I('radio',17)} NM–83 &nbsp; <small>FIELD RECEIVER</small></span><span class="band">FM &nbsp; / &nbsp; 88–108</span><span class="live"><i></i> POWER</span></div>
 <div class="glass">
 <div class="readrow"><span class="frequency" id="readout">${fm(s.freq)}</span><span class="mhz">MHz</span>
 <div class="strength"><div id="bars">${Array.from({length:10},(_,i)=>`<i style="height:${22+i*8}%"></i>`).join('')}</div><span id="signal">SEARCHING</span></div></div>
 <canvas id="scope" width="700" height="64" aria-hidden="true"></canvas>
 <div class="dial" id="dial" role="slider" tabindex="0" aria-label="Tune receiver in tenths of a megahertz" aria-valuemin="88" aria-valuemax="108" aria-valuenow="${fm(s.freq)}">
 <div class="scaler">${x}${stationMarks}<div class="needle" style="left:${pct(s.freq)}%"></div></div></div>
 </div>
 <div class="controlrow">
 <div class="tunerbox">
 ${ib('fine:-1','minus','Tune down 0.1 MHz','fine')}
 <button class="knob" id="knob" aria-label="Tuning knob. Drag, scroll, or use arrow keys." title="Drag up or right to tune higher"><span><i></i></span></button>
 ${ib('fine:1','plus','Tune up 0.1 MHz','fine')}</div>
 <div class="switchbank">
 <div class="micro"><span>CHANNEL MEMORY</span><span id="count">${stopsKnown()}/2 CALLS</span></div>
 <div class="memories">${presets}</div>
 <div class="tunehint">${touchDesk()?'Tap M1 and M2 for calls · M3 for tape':'<span>Drag dial</span><span>← → Fine tune</span><span>Space to seek</span>'}</div></div>
 </div></section>`;
}
function stationAside(){
 const line=s.i;
 if(seen()){
  if(s.solved)return ['The bell’s matched. You have the switch.','Got the car number. Get the door open.','Watch the load if you take on anyone else.','The lock’s open. Have we enough bunks?','We’ve got a way through.','Now you can cut the power or keep a copy.','Before you open that gate, see who’s standing beside you.','The pilot’s waiting on your light.','The microphone is yours.'][line];
  return 'Both calls are in the log. The signal desk is free.'
 }
 if(stopsKnown())return p.rs[s.heard[0]?1:0].title+' is still on the wire.';
 if(s.heard[2])return 'I can still hear both of them behind that voice.';
 return [
  'Same woman on both lines. You can take the calls on M1 and M2. I’ll keep a copy.',
  'Two cars calling, one boy missing. I’ll put the knocks on the speaker.',
  s.flags.kit?'Tell Kit he can have the seat. I want him away from that window.':'He left his mug on the heater. I’ll get it in a minute.',
  'My dad wired that mill. Hear how it hums? Our kitchen used to do that.',
  s.flags.rosa?'Rosa’s got me a radio in each gallery. Water’s up around the batteries.':'The batteries in the north gallery are up on bricks. We’ve still got both lines.',
  'I spent two summers splicing test tape up there. He paid me by the foot.',
  s.knock?'That bell’s been out of service for years. Wait a minute. Have you got that little key?':'Tomás is on the phone. One small problem. I’m looking right at him.',
  'The keeper’s been calling every ten minutes since we left. Bit of a shock to hear her breathing on the other end.',
  'That red lamp takes a second to warm up. Give it a second, will you?'
 ][line]
}
function message(){
 const r=p.rs[current],found=current>=0;
 let help=s.solved?p.proof:p.bulletin;
 let body=`<div class="msgTop"><span class="eyebrow"><i class="pilot ${found?'mint':''}"></i>${found?r.type:'Watch orders'}</span><span class="idcode">${found?fm(r.freq)+' MHz':'RADIO  /  09'}</span></div>`;
 if(found){
  const play=r.voice>=0||s.i===1&&current<2;
  body+=`<div class="caller">${portrait(r.who,54)}<div class="who"><h3>${r.title}</h3><span>${cast[r.who][0]} &nbsp;·&nbsp; ${cast[r.who][1]}</span></div>
  ${play?ib('listen',Sound.radioPlaying===r.voice&&r.voice>=0?'stop':'play',r.voice>=0?'Play or stop this call':'Listen to the knock','listen'):''}</div>
  <blockquote>“${r.body}”</blockquote><div class="reading ${current===2?'ghostReading':''}">${I(current===2?'tape':'noise',18)}<span>${r.reading}</span>${s.i===0&&current<2?ib('knock','sound','Play the bell pattern','knock'):''}</div>`;
 }else{
  body+=`<div class="caller">${portrait(1,54)}<div class="who"><h3>Mara Holt</h3><span>Signal tech &nbsp;·&nbsp; Radio car</span></div></div>
  <blockquote>“${stationAside()}”</blockquote>
  <div class="reading">${I('radio',18)}<span>${[0,1].filter(i=>!s.heard[i]).map(i=>fm(p.rs[i].freq)+' MHz').join(' &nbsp; / &nbsp; ')||'Both calls logged'}</span></div>`;
 }
 return `${body}<div class="dispatchNote">${current===2&&Watch.charged(s)?chargedLine():''}<p><b>${s.solved?'Verified':'Field note'}</b> ${help}</p></div><div class="msgActions">
 ${seen()?btn('puzzle',I(s.solved?'check':'knob')+(s.solved?'Test complete':'Signal desk'),'test'):btn('seek',I('next',16)+'Seek '+(stopsKnown()?'second':'first')+' call','test')}
 ${btn('contact:2',I('tape',16)+(s.heard[2]?'Replay fragment':s.known||options.assist?'Hidden signal':'Dead band'),'bare smallAction')}</div>${seen()?sidingOffer():''}`;
}
function sidingOffer(){
 if(s.phase!=='play'||!Siding.dispatch[s.i]||s.spurs?.[s.i]||s.spent>=2)return '';
 const last=s.spent===1,lock=Siding.blocked(s),names={1:'Medics or fuel tender',3:'Evacuees or carriage works',5:'Listening post or snowplow depot',7:'Six fishers or the cable wharf'};
 return btn('branch',I('rail',20)+`<span><b>${last?'Last order · ':''}Siding</b> ${names[s.i]}<small>${lock?esc(lock)+' · ':''}1 fuel + 1 crew order${last?' · Other work closes this siding.':''}</small></span>`+I('right',15),'siding-nudge'+(last?' last':''))
}
function radioScreen(){
 return `${scene()}<div class="consoleLayout">${receiver()}<section id="message" class="message" aria-label="Reception and evidence">${message()}</section></div>`;
}
function trainScreen(){
 const n=focusCar,cars=['Engine','Radio car','Coach'];
 let info=[s.flags.kit?'Kit is back. Repairs restore 3 hull.':'Boone can recover diesel or patch the running gear.',s.mods[1]?Rail.investigative(s)?'Finder fitted. The band is narrower. Line up the traces to keep each recording.':'The signal finder reveals the dead band automatically.':'Ask Mara to mark the hidden frequency and shield this recording.',s.mods[2]?'The extra berths are ready for a combined pickup.':'Fit extra berths before the fire at Blackpine.'];
 return `<div class="trainroom">
 <div class="trainArt carLight-${cabinColor()}"><canvas id="weather" aria-hidden="true"></canvas>
 <div class="trainHotspots">${cars.map((x,i)=>btn('car:'+i,`<span>${num(i+1)} &nbsp; ${x}${s.crew[i]?' ✓':''}</span>`,i===n?'picked':'',`aria-pressed="${i===n}"`)).join('')}</div>${consist()}</div>
 <div class="workroom"><div class="foreman"><div class="eyebrow">Crew orders &nbsp; / &nbsp; ${2-s.spent} remaining</div><div class="caller">${portrait(n,69)}<div class="who"><h3>${cast[n][0]}</h3><span>${cast[n][1]} &nbsp;·&nbsp; ${cars[n]}</span></div></div>
 <p>${s.crew[n]?esc(s.events.find(t=>t.startsWith(cast[n][0].split(' ')[0])))+' · Complete.'+(s.spent<2?' Choose another car.':' No orders left.'):info[n]}</p>
 <div class="crewQuick">${cars.map((name,i)=>btn('car:'+i,name+(s.crew[i]?' ✓':''),i===n?'active':'')).join('')}${btn('manifest',I('people',15)+(s.cars.length?' '+(s.cars.length+3)+' cars':' Manifest'),'manifestBtn')}</div>${n===2&&guests().length?btn('compartment',Compartment.title(s,guests()),'p-link p-narrow'):''}${fieldLink()}</div>
 <div class="orders">${sidingOffer()}${jobs[n].map(([label,desc,ico],j)=>{
 const {e,lock}=work(s,n,j);
 if(n===0&&j<2)desc=j?'Use a spare part on the underframe.':!Watch.modern(s)||s.mode==='story'?'Draw from the auxiliary tank.':s.cars.includes(1)?Rail.investigative(s)?(s.reserve?s.reserve+' free draw'+(s.reserve===1?'':'s')+' left. Then 1 part per draw.':'Tender fitted. One spare valve per draw.'):'The fuel tender covers the parts.':Watch.fuelCost(s)?'Fit two spare valves to reclaim diesel.':s.reserve+' free draw'+(s.reserve===1?'':'s')+' left. Then 2 parts per draw.';
 if(n===0&&j===2){
  const has=s.cars.includes(1),cap=has?3:2;
  desc=s.mods[0]?'Already fitted.':'Add 1 to every future draw. Up to '+cap+' fuel'+(has?' with the tender.':' per draw.');
 }
 if(n===1&&j===0&&Watch.charged(s))desc='Mark the fragment and shield its echo.';
 if(n===1&&j===2&&Watch.modern(s))desc=Rail.investigative(s)?'Tighten the tuning range. Shield all recordings.':'Locate and shield every wire fragment.';
 return btn('work:'+j,`${I(ico,21)}<div><b>${label}</b><span>${desc}</span></div><div class="orderCost">${lock||meter(e)||'Mark + shield'}</div>`,'order',lock?'disabled':'')
 }).join('')}</div></div></div>`;
}
/* Local art coordinates, used for the line, the route preview and the interactive station pins.
   The contour under the active leg is the actual path taken after you throw the switch. */
const bearings=[[137,350],[382,413],[606,417],[803,345],[1056,387],[1309,283],[1535,357],[1762,427],[2084,417]];
const atlasXY=(x,y)=>`left:${x/21.72}%;top:${(y-87)/5.40}%`;
const legShape=(i,k)=>{
 const [x,y]=bearings[i],[X,Y]=bearings[i+1],h=[-83,82,0,129][k]||0;
 const m=(X+x)/2,n=(y+Y)/2+h;
 return `M${x} ${y}C${x+54} ${y} ${m-74} ${n} ${m} ${n}S${X-54} ${Y} ${X} ${Y}`
};
function approved(i){
 if(!s.solved)return false;
 if([0,1,4,6].includes(s.i))return i===p.live;
 if(s.i===2){const a=Watch.response(s,plan);return a?i<2&&a.weights[i]>=a.load:i===p.live}
 return s.i===8?i===3:i===2
}
function defaultPick(){
 const list=route(s),k=list.findIndex((o,j)=>!o.lock&&approved(j));
 return k>=0?k:list.findIndex(o=>!o.lock)
}
function mapSVG(){
 let roads='',labels='',train='',k=defaultPick();
 for(let i=0;i<9;i++){
  const [x,y]=bearings[i],now=i===s.i,past=i<s.i,active=now||past,h=s.history[i],board=s.spurs[i];
  if(i<8){
   let picks=now?route(s).map((o,j)=>j):[h?.pick??2];
   for(let j of picks){
    const d=legShape(i,j);
    roads+=`<g class="road ${past?'covered':now?'fork'+(k===j?' selected':''):'ahead'}" ${now?'data-line="'+j+'"':''}>
     <path class="roadBed" d="${d}"/><path id="rail${i}-${j}" d="${d}"/></g>`
   }
  }
  if(Siding.dispatch[i]){
   const shift=board?.i===1?-1:1,dx=i===7?-40:61;
   roads+=`<g class="spurLine ${board?'visited':''}"><path d="M${x} ${y} q${dx} 0 ${dx} ${103*shift}"/><rect x="${x+dx-7}" y="${y+103*shift-7}" width="14" height="14" rx="1"/></g>`
  }
  if(now){
   const last=s.history[i-1];
   const path=last?legShape(i-1,last.pick??2):'M4 395 Q52 382 137 350';
   const anim=reduce()?'':`<animateMotion begin="0s" dur="1.14s" path="${path}" fill="freeze" calcMode="spline" keyTimes="0;1" keyPoints="0;1" keySplines=".23 .65 .39 1"/>`;
   train=`<g class="engineMark" transform="${reduce()?'translate('+x+' '+y+')':''}">${anim}<path d="M-75-6v-17h34v17zM-37-6v-21h21l5 6h12l6 9v6z" fill="#fdba58" stroke="#10191b" stroke-width="3"/><path d="M-69-16h23M-32-18h9m4 0h5" fill="none" stroke="#192736" stroke-width="5"/><circle cx="-65" cy="-5" r="5"/><circle cx="-50" cy="-5" r="5"/><circle cx="-28" cy="-5" r="5"/><circle cx="-9" cy="-5" r="5"/><circle cx="5" cy="-12" r="5" fill="#fff5b2"/></g>`;
  }
  const below=[0,2,4,6,8].includes(i);
  const marks=[board?'Siding':null,Watch.request(s,i)?Watch.aided(s,i)?'Rescued':past?'Missed':'SOS':null].filter(Boolean);
  labels+=`<span class="townPin ${now?'liveTown':past?'passedTown':'upcoming'} ${below?'below':'above'}" style="${atlasXY(x,y)}">
   <i></i>${btn('station:'+i,`<span>${stops[i].name}</span><small>${now?'HERE':past?'✓':stops[i].time}${marks.length?' · '+marks.join(' · '):''}</small>`,'townTag',`aria-label="${stops[i].name}, ${now?'current stop':past?'journey entry':'forecast'}, ${marks.join(', ')}"`)}
  </span>`
 }
 return `<div class="atlasBody"><svg viewBox="0 87 2172 540" preserveAspectRatio="none" role="img" aria-label="North Coast Railway from Mercy Junction to Last Light. Current stop ${p.site.name}">${roads}${train}</svg>${labels}</div>`
}
function centerAtlas(){
 const el=$('.chart');if(!el)return;
 const w=$('.atlasBody').offsetWidth,f=bearings[s.i][0]/2172;
 el.scrollLeft=clamp((f+.025)*w-el.clientWidth*.46,0,w-el.clientWidth);
 const trace=i=>{all('.fork').forEach(g=>g.classList.toggle('selected',Number(g.dataset.line)===i))};
 all('.switches .routeOption').forEach((b,j)=>{
  for(let ev of ['pointerenter','focus'])b.addEventListener(ev,()=>trace(j));
  for(let ev of ['pointerleave','blur'])b.addEventListener(ev,()=>trace(defaultPick()))
 });
}
function postedStation(i){
 const st=stops[i],h=s.history[i],aid=Watch.request(s,i),sid=s.spurs[i],now=s.i===i;
 return `<div class="dispatchStill">${sceneArt(i)}</div><div class="dispatchMeta"><b>${st.time} &nbsp; / &nbsp; ${st.weather}</b><span>${st.region} · Mile ${st.mile}</span></div>
 ${h?`<p><strong>${esc(h.choice)}</strong> &nbsp; ${h.heard[2]?'Recorded':'Fragment missed'}</p><p>${esc(h.text)}</p><div class="changes">${meter(h.delta)}</div>`:`<p>${Watch.modern(s)?Watch.forecast[i]:st.objective}</p>`}
 ${aid?`<div class="fieldSummary"><b>${Watch.aided(s,i)?'Rescued':h?'Missed':'Rescue call'} &nbsp; / &nbsp; ${aid.title}</b><p>${h?Watch.aided(s,i)?aid.story:aid.miss:aid.reason+' Reserve '+cast[aid.who][0].split(' ')[0]+' and '+aid.price+' parts.'}</p></div>`:''}
 ${Siding.dispatch[i]?`<p>${sid?'Detour · '+esc(sid.title):h?'Stayed on the main line.':'Optional siding · '+Siding.dispatch[i].map(o=>o[0]).join(' or ')}</p>`:''}
 ${Watch.charged(s,i)&&!h?'<p class="warn">Strong echo · Ground the recording with a trace, the signal finder or a listening car.</p>':''}
 <div class="buttonrow">${h?btn('review:'+i,'Journey log','secondary'):now&&aid?btn('field','View rescue','secondary'):now&&Siding.dispatch[i]?btn('branch','Siding control','secondary'):''}${btn('close','Back to map','primary')}</div>`
}
function missionPicture(j){
 return `<div class="dispatchStill"><div class="art" role="img" aria-label="${j.reason}" style="background-image:var(--rescues${j.id<4?1:2});background-position:50% ${(.65+32.88*(j.id%4)).toFixed(3)}%;background-size:101% 405%"></div></div>`
}
function fieldLink(short=false){
 const j=Watch.request(s);
 if(!j)return '';
 const done=Watch.aided(s),d=Watch.order(s),name=cast[j.who][0].split(' ')[0];
 return btn('field',I(done?'check':'radio',19)+(short?`<b>${done?'Rescued':'Rescue call'}</b>`:`<span><b>${j.title}</b><small>${done?'Aboard · '+j.people+' rescued':name+' · '+(d.lock||j.price+' parts · '+j.people+' waiting')}</small></span>`)+(!short?I('right',15):''),'fieldLink '+(short?'fieldSmall ':'')+(done?'served':''))
}
function showField(){
 const j=Watch.request(s),done=Watch.aided(s),deal=Watch.order(s),loss={...j.loss};
 if(Watch.feedback(s))loss.noise=(loss.noise||0)+Watch.feedback(s);
 return `${missionPicture(j)}<div class="rescueIntro">${portrait(j.who,57)}<div><b>${cast[j.who][0]}</b><p>${done?j.story:j.reason+' '+j.act}</p></div></div>
 ${done?`<p class="green">Rescue complete · ${j.people} safely aboard.</p>`:`<div class="fieldCosts"><div><b>Send the crew</b><div class="changes">1 order &nbsp; ${meter(deal.e)}</div></div><div><b>Leave the call</b><div class="changes">${s.mode==='story'?'No damage':meter(loss)}</div></div></div>
 ${s.mode!=='story'?`<p class="tiny">Unanswered calls leave an open line. Each earlier miss adds 1 echo to the next missed rescue, up to 2 extra.</p>`:''}`}
 ${!done&&!deal.lock&&s.spent===1?sidingOffer():''}
 <div class="buttonrow">${done?btn('close','Return','primary'):btn('close','Back','bare')+btn('sendAid',deal.lock||'Send '+cast[j.who][0].split(' ')[0],'primary',deal.lock?'disabled':'')}</div>`
}
function chargedLine(){
 if(!Watch.charged(s))return '';
 return Watch.shielded(s)?'<div class="grounded">Grounded · This recording is safe.</div>':`<div class="hotTape">${I('noise',16)} Strong carrier · +1 Echo on departure if recorded. Mara can shield it.</div>`
}
function askBoone(text){
 const tip=`<div class="fuelPlan">${I('fuel',16)}<span>${text}</span></div>`;
 return Rail.investigative(s)?`<details class="engineersNote"><summary>Ask Boone about fuel</summary>${tip}</details>`:tip
}
function fuelPlan(){
 if(!Watch.modern(s)||s.i!==5||s.fuel>=8||s.spurs[5])return '';
 return askBoone('Leave here with 8 fuel if you want a choice at every stop. The snowplow depot has diesel.')
}
function fuelOffer(cost,gap,h){
 if(!cost)return '<p>This is the final transmission.</p>';
 const draw=work(s,0,0);
 const fee=Watch.fuelCost(s),terms=fee?(fee===1?'Tender · 1 part per draw':'2 parts per draw'):Rail.investigative(s)&&s.reserve?s.reserve+' free draw'+(s.reserve===1?'':'s')+' left':s.cars?.includes(1)?'Tender · no parts needed':!Watch.modern(s)||s.mode==='story'?'No parts needed':s.reserve+' free draw'+(s.reserve===1?'':'s')+' left';
 const horizon=Watch.modern(s)&&s.i===4&&!h.ending;
 const low=s.fuel<cost+3||horizon||s.i===5||s.i===6&&s.fuel<6;
 return `<div class="fuelOffer"><div class="changes">${I('fuel',17)}<span>${cost} fuel needed · ${s.fuel} in tank</span></div>
  ${gap?`<b class="warn">Short by ${gap} fuel. Coasting costs ${gap*2} hull.</b>`:''}
  ${low?`<div class="pumpInfo"><span>Boone · ${terms}</span>${draw.lock?'<span>'+draw.lock+'</span>':btn('refuel','Recover diesel (+'+draw.e.fuel+(fee?' / −'+fee+' part'+(fee===1?'':'s'):'')+') '+I('right',14),'bare')}</div>`:''}
  ${horizon?askBoone('Plan for 8 fuel at Caller’s Ridge. That keeps every rescue within reach. The snowplow depot can top us up there.'):''}
 </div>`
}
function previewRoute(k){
 let o=route(s)[k],h=Rail.preview(s,k),ex=Watch.penalty(s),cost=o.cost-(ex.fuel||0),gap=h.gap,verified=approved(k)&&!o.lock;
 const known=s.solved||![0,1,2,4,6].includes(s.i)||o.icon==='skip',advice=known&&['gone','echo'].includes(h.ending)?(h.ending==='echo'?'Six echo will overwhelm the train.':'The engine will break down.') :gap*2>=s.hp?'The fuel shortage will destroy the engine.':'';
 const risk=known&&!verified&&s.solved&&[0,1,2,4,6].includes(s.i)&&k<2;
 return `<p>${o.desc}</p>
  <div class="commitProof ${risk?'unsafe':''}">${verified?I('check',17)+' Verified · ':risk?'Contradicts the reading · ':''}${s.solved?p.proof:p.bulletin}</div>
  ${fuelOffer(cost,gap,h)}
  ${Object.keys(ex).length?`<div class="openLines"><span>Unresolved calls &amp; wire</span> ${meter(ex)} ${Watch.request(s)&&!Watch.aided(s)?btn('field','View rescue','bare'):''}</div>`:''}
  ${o.cost&&known?`<div class="projected"><small>AFTER DEPARTURE</small><div class="changes">${ids.map(key=>`<span class="${h.delta[key]?(key==='noise'?h.delta[key]<0:h.delta[key]>0)?'green':'warn':''}">${I(key,15)} ${labels[key]} ${s[key]+h.delta[key]}</span>`).join('')}</div></div>`:''}
  ${advice?`<p class="warn">${advice} This choice ends your journey.</p>`:''}
  <div class="buttonrow">${btn('close','Go back','secondary')+mainButton('depart',s.i===8?k===3&&Watch.modern(s)?s.reels?.step===2?'Choose first voice':s.reels?'Resume reel '+(1+s.reels.step):'Mix the tapes':'Transmit':'Commit route')}</div>`
}


// The consist changes with the trip. A rider's note is advice from someone you've actually picked up.
function guests(){
 const f=s.flags;
 return [[f.nell,3],[f.kit,4],[f.mill,6],[f.rosa,7],[f.julian,8],[f.agnes,5]].filter(([v])=>v).map(([,i])=>i)
}
function ridingTip(){
 const f=s.flags;
 const tips=[
 [1,'I rang Mercy myself. Only one of those bells can have the count I gave it.'],
 [f.nell?3:2,f.nell?'Kit showed the children how he knocks for his mother. Quick ones first. One of the little ones is still practicing on my knee.':'Don’t ask him his name. Both of them know it. Get his mother to give you the knock.'],
 [f.kit?4:0,f.kit?'We’d make the short one with an empty car. Watch that needle when the last man gets on.':'The steel’s on there even when the bridge is empty. Knock it off both tickets.'],
 [f.nell?3:2,'The orchard’s got a carpenter. Save one order and he can fit the berths when we stop.'],
 [f.rosa?7:0,f.rosa?'That high-water mark was my height in the third grade. The surge is still coming. There’s a ladder behind the intake if we get caught.':'I trust the gauge. I’d trust it more if I knew what was coming round the bend.'],
 [f.mill?6:1,'See the leader hanging off the right-hand spool? That’s the end you feed back in.'],
 [f.julian?8:2,f.julian?'I can hear the old machine in this tunnel. Punch the number that starts with the digit in today’s book.':'Compare the first punch on both tickets. Never let the wrong conductor aboard.'],
 [f.nell?3:2,f.nell?'That’ll be my sister on the inner quay. Don’t just go to her. Let the pilot have enough time to come back.':'Wind the clock back one round trip from high tide. Keep four fuel for the buoy.'],
 [f.agnes?5:f.julian?8:1,f.agnes?'When Nell and I sang into the machine we left one side running backward. Match the gaps in her voice. The silence between words is ours.':'When two signals arrive together with opposite polarity, they cancel. Get the peaks above the troughs.']
 ];
 if(s.solved){
  const checked=[
   [1,'There. Look at the sheet they’re waving. Whatever you do with the switch, don’t let them see you going by with all the lights on.'],
   [2,'He’s twenty in March. He comes to me once a week to see if I can put it forward.'],
   [f.kit?4:0,f.kit?'When I was little I used to hold my breath all the way over. I’ll be twenty before we get to the other side of this one.':'I’ve worked this gorge eleven years. Never once looked straight down.'],
   [f.nell?3:2,s.mods[2]?'Thirteen places made up. If we take them all, I’ll have to get somebody to share a blanket.':'We’ll have to fit more berths to take all thirteen. I can give up mine.'],
   [f.rosa?7:0,f.rosa?'If we have to wade, you put your back to the wall and let me go first. I mean it.':'Up there, behind the blue shed. That’s where they’ll have left the diesel.'],
   [1,'A copy that takes the echo out. Do you know how many hours of my life I spent trying to get him to make me one of those?'],
   [2,'We’ve a good number now. I’ll try it on the latch. Make sure you can see both my hands.'],
   [f.nell?3:2,f.nell?'I can’t see her from here. Will you tell me when she comes out? She’ll have her hair up.':'If we get both lots, I’ll want somebody on the step. That first jump’s a long one.'],
   [f.agnes?5:1,f.agnes?'Mind where you put your tea. That handle comes off in your hand.':'Levels hold. I can leave you the room if you like.']
  ];
  return checked[s.i]
 }
 if(!Watch.modern(s)&&s.i===2)return [0,'Subtract the steelwork from the gross limit.'];
 if(Rail.investigative(s)&&s.i===6)return [f.julian?8:2,f.traced?'I can compare the punch to the rubbings we took at Hartwell. Keep them handy if the gate sticks.':f.warning?'I kept your warning on a spool. I’ll play it at the gate if we make a mistake.':'Count the punch on the conductor’s stub. A forgery looks authentic until you check the extra row.'];
 if(Rail.investigative(s)&&s.i===3&&s.mods[2])return [f.nell?3:2,'I’ve made up thirteen bunks. If the center tooth fits, no one sleeps in the aisle.'];
 return tips[s.i]
}
function consist(){
 const riders=guests();
 const sleeper=`<svg viewBox="0 0 122 22" class="occupancy" aria-hidden="true">${Array.from({length:12},(_,i)=>{
  const n=clamp(s.people-i*5,0,5);
  return `<g transform="translate(${i*10+1} 2)"><rect x="0" y="1" width="8" height="14" rx="2" fill="${n>0?'#ffbf6e':'#37515a'}" stroke="${n?'#ffd085':'#476168'}" stroke-width=".8"/>
  ${n?`<path d="M0 15V${12-i%3} Q4 ${7-i%3} 8 ${13-i%3}V15Z" fill="#4c3026"/><circle cx="4" cy="${8-i%3}" r="${1.5+n*.18}" fill="#4c3026"/>`:''}</g>`
 }).join('')}</svg>`;
 return `<div class="consist">
 ${btn('manifest',`<b>${I('people',16)} ${s.people} aboard</b>${sleeper}`,'aboardTag',`aria-label="${s.people} aboard, open passenger manifest"`)}
 <div class="cabGuests">${riders.map(i=>btn('guest:'+i,portrait(i,34),'guest',`title="${cast[i][0]}" aria-label="Talk to ${cast[i][0]}"`)).join('')}</div>
 <div class="sideCars">${s.cars.map((j,i)=>btn('coach:'+j,`<span class="carMini">${storyPlate('cars',j,Siding.cars[j][0])}</span><span><small>CAR · ${num(4+i)}</small>${Siding.cars[j][0]}</span>`,'coachChip')).join('')}</div>
 </div>`
}
function rideAlong(i){
 const notes=[
 'A hard stop leaves a mark in the brass. I’ll show you how to line it up before we reach the light.',
 'Every tape tonight has two voices in it. One of them might be yours.',
 'I write the names in pencil now. When the paper dries you can still read them.',
 'There’s a boy who counts every step. I’ve promised not to let him run out of numbers.',
 'When we’re not speaking, Mum knocks back with her foot. Says her hands are still mad at me.',
 'Had one night off to get my appendix out. The fellow who kept the lamp lit for me left his slippers under my desk.',
 'I thought I’d know how a forest sounded when it burned. I didn’t think I’d hear the church bell.',
 'Two on stretchers. The one that wants to get up, give her a job she can do lying down.',
 'I built a machine to save the last thing people said. I didn’t build it for what they said next.'
 ];
 let [who,advice]=ridingTip();
 const quote=i===who?advice:notes[i];
 return `<div class="entry guestTalk">${portrait(i,98)}<div><strong>${cast[i][1]}</strong><p>“${quote}”</p></div></div>
 <p>${cast[i][2]}</p>${guests().includes(i)&&s.phase!=='ending'?btn('compartment:'+i,I('tape',18)+'Visit '+cast[i][0].split(' ')[0]+' in the coach','p-link'):''}<div class="buttonrow">${i!==who?btn('guest:'+who,'Ask '+cast[who][0].split(' ')[0],'secondary'):''}${btn('close','Back to the train','primary')}</div>`
}
function newlyAboard(h){
 const g=({nell:3,kit:4,mill:6,rosa:7,julian:8,agnes:5}),additions=guests().filter(i=>Object.keys(g).some(k=>g[k]===i&&h.flags?.includes(k)));
 const field=Watch.request(s);
 if(!additions.length&&!(field&&Watch.aided(s)))return '';
 return `<div class="joined">${additions.map(i=>`<span>${portrait(i,38)} ${cast[i][0]}</span>`).join('')}${field&&Watch.aided(s)?`<span>${I('people',17)} +${field.people} rescued on site</span>`:''}</div>`;
}
function cabinColor(){
 return ['low','low','span','alpine','flood','alpine','tunnel','salty','dawn'][s.i]
}
function fieldHistory(){
 let done=Watch.jobs.filter(j=>Watch.aided(s,j.id));
 if(!done.length)return '';
 return '<p class="manifestHead">Field rescues</p>'+done.map(j=>`<div class="fieldCard">${missionPicture(j)}<div><strong>${stops[j.id].name} &nbsp; / &nbsp; +${j.people}</strong><p>${j.story}</p></div></div>`).join('')
}
function onboardAdvice(){
 const [who,tip]=ridingTip();
 return `<div class="entry trainTip">${portrait(who,53)}<div><strong>${cast[who][0]} · On watch</strong><p>“${tip}”</p></div></div>`
}

/* The 1983 operator's desk. Each mechanical instrument also has a numeric input. */
function extraClue(){return Rail.updated(s)?s.mode==='story'&&s.attempt>0:s.mode==='story'||s.known||s.attempt>=2}
// Describe the control that the player is actually operating.
function deskHint(){
 if(keyMode)return p.hint;
 if(s.i===0)return 'Tap the bell with '+p.answer[0]+' rings. Press just the room number from that line. The board fills in the zero.';
 if(s.i===4)return 'Add each surge to its gauge. Slide to the smaller total. Use + and − to move one foot at a time.';
 if(s.i===7)return p.hint.split('. ')[0]+'. The hour is set. Adjust the minutes with the slider or the + and − buttons.';
 return p.hint
}
function refreshHint(){
 if(s.solved)return;
 const h=$('#deviceHint');
 if(h)h.textContent=deskHint();
 const msg=$('#testStatus');
 if(!msg)return;
 msg.textContent=extraClue()?deskHint():'Use the instrument or number wheels. You can retry.';
 msg.classList.remove('warn')
}
function clueButton(){
 const who=ridingTip()[0],name=cast[who][0];
 return `<div class="minorTip">${btn('clue',I('help',16)+'<span>Ask '+name.split(' ')[0]+' for a hint</span>','quietHelp','aria-expanded="false" aria-controls="spokenClue"')}
  <div id="spokenClue" hidden role="status"><div class="clueLine">${portrait(who,36)}<p><strong>${name}</strong> · <span id="deviceHint">${deskHint()}</span></p></div></div></div>`
}
function instruction(){
 if(Rail.investigative(s)&&!s.solved&&!keyMode){
  const cue=['Match the rings to the live line, then choose the room.','Send the family knock. Timing doesn’t matter.','Set the scale to the higher safe load.','Fit the three teeth, from left to right.','Set the gauge to the lower predicted level.','Wire the reel for reverse playback.','Punch the genuine ticket, one digit per row.','Set the latest departure for both pickups.','Balance the three returns against the reference.'];
  return cue[s.i]
 }
 if(keyMode||s.solved)return s.solved?'Compare the two readings with your test.':p.probe;
 return ({
  0:'Ring the bell that matches the live exchange, then press the room number on that line.',
  1:'Send Kit’s knock back to the car. Tap Short and Long in order, then test the relay.',
  2:'Set the scale to the higher load limit. Subtract each span’s steel weight from the gross figure.',
  3:'Fit the three teeth of the tram key. Use the two outer cuts from the mill and the middle cut from the church.',
  4:'Set the gauge to the lower water level after the surge. Add each reading to its own surge first.',
  5:'Connect the three leads in reverse playback order. Start at the right-hand socket.',
  6:'Punch one hole in each row of the ticket. Copy the three digits on the genuine extension, in order.',
  7:'Wind the clock back from high tide by one round trip. Find the latest departure for both pickups.',
  8:'Set each return so its total with the input reads 9. You’ll use these levels to cancel the echo.'
 })[s.i]
}
function roomBell(){
 const bells=p.rs.slice(0,2).map((r,i)=>{
  const count=Number(r.reading.match(/\d+/)[0]);
  return btn('strike:'+count,`<svg viewBox="0 0 46 44" width="37" height="36" aria-hidden="true"><path d="M6 30 Q13 28 13 19Q13 6 23 6Q33 6 33 19Q33 28 40 30V33H6Z" fill="currentColor" stroke="#765830" stroke-width="1.5"/><path d="M15 25Q19 18 18 14M13 30H32" fill="none" stroke="#fff0bb" stroke-width="2"/><circle cx="23" cy="36" r="3" fill="#c18a41"/><path d="M7 11L3 7M39 11L43 7M34 5L36 0M11 4L10 1" stroke="currentColor" stroke-width="2"/></svg><span>${count} rings</span>`,'brassBell',`aria-pressed="${s.digits[0]===count}"`)
 }).join('');
 const nums=Array.from({length:9},(_,i)=>btn('room:'+(i+1),''+(i+1),'roomKey',`aria-label="Room ${i+1}" aria-pressed="${s.digits[2]===i+1}"`)).join('');
 return `<div class="bellBoard"><div class="bells">${bells}</div><div class="roomKeys">${nums}</div></div>`
}
function keys(){
 const key=p.answer.split('').map(Number);
 const brass=`<svg class="keyProfile" viewBox="0 0 360 60"><defs><linearGradient id="brass" x1="0" y1="0" x2="0" y2="100%"><stop offset="0" stop-color="#9b6029"/><stop offset=".2" stop-color="#f3c16a"/><stop offset=".7" stop-color="#ba8141"/><stop offset="1" stop-color="#885227"/></linearGradient></defs><path fill-rule="evenodd" d="M10 31Q10 10 31 10H50L60 20H331L350 31L338 39H60L50 49H31Q10 49 10 31ZM24 30a8 9 0 1 0 16 0a8 9 0 1 0 -16 0" fill="url(#brass)" stroke="#c0955a"/><path d="M52 27H335M52 31H320" stroke="#6e4a21" stroke-width="1.4"/>
 ${s.digits.map((v,j)=>`<path d="M${59+j*108} 37h29 v${v?3+v*1.55:1}l-5 4h-17l-7-4z" fill="${v?'url(#brass)':'#253438'}" stroke="#ffc271"/>`).join('')}</svg>`;
 return `<div class="tramKey">${brass}<div class="keyRack">${key.map((v,j)=>{
  const idx=Watch.variant(s,21+j)%3;
  const chips=[0,1,2].map(k=>{
   const n=1+(v+k-idx+8)%9;
   return btn('cut:'+j+':'+n,''+n,'tine',`aria-pressed="${s.digits[j]===n}" aria-label="Tooth ${j+1}, depth ${n}"`)
  });
  return '<div>'+chips.join('')+'</div>'
 }).join('')}</div></div>`
}
function coupon(){
 return `<div class="coupon"><div class="ticketHdr"><span>N.C.R. · NIGHT TICKET</span><b>17 OCT 1983</b></div>
 ${[0,1,2].map(i=>`<div class="punchrow"><b>${['I','II','III'][i]}</b>${Array.from({length:10},(_,n)=>btn('punch:'+i+':'+n,n,'paperHole',`aria-pressed="${perforated[i]&&s.digits[i]===n}" aria-label="Punch ${n} in row ${i+1}"`)).join('')}</div>`).join('')}</div>`
}
let perforated=[false,false,false];
function dialControl(code,n,b){
 if(code==='strike'){s.digits[0]=n;s.digits[1]=0;Sound.pulses(Array(n).fill(false),true)}
 if(code==='room'){s.digits[1]=0;s.digits[2]=n}
 if(code==='cut'||code==='punch'){s.digits[n]=Number(b);perforated[n]=true}
 replaceDevice();save()
}
let hunt;
function traceScope(){
 const carrier=p.rs[2].freq,finder=Rail.investigative(s)&&s.mods[1],span=finder?s.solved?7:15:s.solved?12:38;
 const low=s.solved||finder?clamp(carrier-(2+Watch.variant(s,40+s.i)%(span-3)),953,991-span):953;
 let freq=clamp(s.freq,low,low+span);
 if(freq===carrier||s.freq<low||s.freq>low+span)freq=low+(carrier<low+span/2?span:0);
 hunt={freq,carrier,low,span};
 return `<p>${finder?'The finder has isolated a narrow, shielded band.':s.solved?'The test narrowed the signal to one small stretch of glass.':'The signal desk can narrow the search. You can also sweep by hand.'} Follow the strongest pulse. Lock the channel when the two traces meet.</p>
 <div class="caseScope"><div class="scanTop"><b id="tuneValue"></b><span id="clarity"></span></div>
 <svg viewBox="0 0 480 110" preserveAspectRatio="none" class="traceScope" role="img" aria-label="Wire signal meter"><path id="referenceTrace"/><path id="wireTrace"/></svg>
 <div class="padGroup">${ib('trim:-1','minus','Tune down one tenth')}<input type="range" id="scan" min="${low}" max="${low+span}" value="${freq}" step="1" aria-label="Carrier frequency">${ib('trim:1','plus','Tune up one tenth')}</div>
 <div class="scanFoot"><span>${fm(low)}</span><strong id="direction" aria-live="polite"></strong><span>${fm(low+span)}</span></div></div>
 ${chargedLine()}<p id="wire-instructions" class="tiny">${finder||Watch.shielded(s)?'The shield is in place. No crew order needed.':'Mara can pinpoint a carrier and shield the coach with one crew order. For direct access, enable Reveal hidden frequencies in Settings.'}</p>
 <div class="buttonrow">${(finder||Watch.shielded(s)?'':btn('findcar','Visit Mara','secondary'))+btn('recordTape',I('tape')+' Lock channel','primary','disabled')}</div>`
}
function checkScan(f,sound=false){
 const {low,span,carrier}=hunt;
 const raw=clamp(Math.round(f),low,low+span);hunt.freq=raw;
 const gap=raw-carrier,energy=Math.pow(1-Math.abs(gap)/(span+1),1.15);
 const sample=(x,k)=>Math.sin(x*.052+k)*(.74+.35*Math.cos(.027*x+1))+Math.sin(.085*x+k)*.13+Math.sin(.208*x)*.07;
 const line=(shift=0,amp=1)=>Array.from({length:240},(_,i)=>{
  let x=i*2;return (i?'L':'M')+x+' '+(54+32*sample(x,shift)*amp+Math.sin(x*11)*1.3*shift).toFixed(1)
 }).join('');
 $('#scan').value=raw;$('#scan').setAttribute('aria-valuetext',fm(raw)+' megahertz');
 $('#tuneValue').textContent=fm(raw)+' MHz';$('#clarity').textContent=Math.round(energy*100)+'% signal';
 $('#referenceTrace').setAttribute('d',line());
 $('#wireTrace').setAttribute('d',line(Math.sign(gap)*(1-energy)*3.7,.18+.82*energy));
 $('#direction').textContent=gap?(s.solved?gap>0?'← Tune lower':'Tune higher →':energy<.4?'Weak signal':energy<.75?'Carrier rising':'Nearly there'):'Carrier locked';
 $('[data-do="recordTape"]').disabled=!!gap;
 $('.caseScope').classList.toggle('tuned',!gap);
 if(sound){Sound.fx(gap?'tune':'lock');Sound.tune(.032*(1-energy))}
}
function commitTape(){
 if(panel!=='trace'||hunt.freq!==hunt.carrier)return;
 changeView('radio');tune(hunt.carrier,true);
}


// The inverse transmission. Assemble the two stations from real recordings in this save.
let mix=null;
const survivorLines=[
 'Boone grips the handset. “Train Nine is in. Leave the points open. There’s a lot of track behind us, and we’re going to need it again.”',
 'Mara unplugs one headphone. “North Coast exchange. Tell me where it hurts.”',
 'Tomás reads the last page. “Last two on the list. The baby in the yellow coat. The baby in the blue coat. Both safe.”',
 'Nell leans over the microphone. “Four pairs of boots, Agnes. Did you count them?” She leaves the line open for an answer.',
 'Kit knocks twice on the mouthpiece. A woman down the line knocks back in the family code. “Mom? It’s me. I got back on the train.”',
 'Agnes lifts the handset. “It’s morning, Nell. I can put the lamp out now.” In the window the flame winks out.',
 'Vern calls the axe crews on the ridge. “We’ve got six weeks before the ground freezes. Bring seedlings.”',
 '“Blackpine, this is Rosa. Everyone who left the church is safe. Every single one.” She puts down the handset and sits on the floor.',
 '“All stations. Call in the names of the living. I’ll write them down myself.” Julian waits for a second copy of his own voice. It never comes.'
];
const lastSpeaker=()=>survivorLines.findIndex((_,i)=>s.flags['voice'+i]);
function spokenLine(n,together){
 if(n===3&&together)return 'Nell leans over the microphone. “Four pairs of boots, Agnes. Did you count them?” Agnes squeezes her hand. “Eight,” she says. “Ten with yours.”';
 if(n===5&&together)return 'Agnes lifts the handset. “It’s morning, Nell. I can put the lamp out now.” Nell cups a hand around the flame. Together they blow it out.';
 return survivorLines[n]||''
}
const sisters=()=>!!(s.flags.agnes&&s.flags.nell);
const testimony=()=>spokenLine(lastSpeaker(),sisters());
function lastTransmission(n,together){
 if(!Number.isInteger(n)||n<0||n>8)return '';
 return `<div class="wrapVoice"><p class="lastVoice">${spokenLine(n,together)}</p>
 ${TRACKS['voice'+(27+n)]?ib('replay:'+(27+n),'play','Play the first transmission','clip'):''}</div>`
}
function endingText(id,n,together=false){
 const [,lead,tail]=Rail.endings[id],chosen=id==='clear'&&Number.isInteger(n)&&n>=0&&n<=8;
 if(!chosen)return `<p class="narrative">${lead}</p><p class="after">${tail}</p>`;
 return `<p class="narrative">The reels spin in opposite directions. One by one, the echoes go quiet. A light comes on above the microphone.</p>
 ${lastTransmission(n,together)}<p class="after">A dispatcher answers. “Nine, we have your lights. Welcome home.” By noon the first rescue train is heading inland.</p>`
}
function saveMix(){
 if(!mix||s.i!==8)return;
 const m=mix;s.reels={rounds:m.rounds.slice(),step:m.step,selected:m.selected,slip:m.slip,reverse:m.reverse,moves:m.moves};save()
}
function prepareMix(){
 const tapes=s.history.filter(h=>h.heard[2]).map(h=>h.i);if(s.heard[2])tapes.push(8);
 const idx=Watch.variant(s,131)%Math.max(1,Math.floor(tapes.length/2));
 const num=Watch.variant(s,155);
 const stay=s.reels&&s.reels.rounds.every(n=>tapes.includes(n))?s.reels:null;
 const rest=tapes.filter(t=>t!==tapes[idx]);
 const second=Rail.investigative(s)?rest[Watch.variant(s,169)%rest.length]:tapes.at(-1);
 mix={tapes,rounds:stay?.rounds||[tapes[idx],second],num,step:stay?.step||0};
 if(mix.step===2)openPanel('speak');else loadMix(stay)
}
function loadMix(stay){
 const j=mix.step,n=mix.rounds[j],f=Watch.variant(s,75+j);
 const rest=mix.tapes.filter(i=>i!==n);
 const a=rest[f%rest.length];rest.splice(rest.indexOf(a),1);
 const b=rest[(f>>>4)%rest.length],choices=[a,b];choices.splice((f>>>7)%3,0,n);
 const off=3+(f>>>10)%8,goal=(f&1)?off:-off;
 Object.assign(mix,{station:n,choices,selected:a,goal,slip:0,reverse:false,moves:0});
 if(stay&&choices.includes(stay.selected))Object.assign(mix,{selected:stay.selected,slip:stay.slip,reverse:stay.reverse,moves:stay.moves||0});
 saveMix();openPanel('mix',null);
}
function reelFor(n){
 if(n===0)return plan({...s,i:0}).live;
 return n+1
}
function reelFace(){
 return `<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="#1d201f" stroke="#9c9791" stroke-width="1"/><circle cx="24" cy="24" r="19" fill="#302725" stroke="#aaa295"/><circle cx="24" cy="24" r="11" fill="#918375" stroke="#d3baa1" stroke-width="2"/>${[0,120,240].map(i=>`<path d="M19 7Q24 4 29 7L27 22H21Z" transform="rotate(${i} 24 24)" fill="#d7c3a7"/>`).join('')}<circle cx="24" cy="24" r="4" fill="#172022" stroke="#d3baa1"/></svg>`
}
function lostTag(m){return m.step===1&&Rail.investigative(s)}
function reelIndex(m){
 const subjects=['The ward and the water tower','A child’s knock on a boxcar','The diver’s second cylinder','A loose pin in the church bell','The siren and the floodgates','Julian’s first test recording','A warm ticket with no name','Two sisters on opposite shifts','Footsteps on a wooden platform'];
 return '<details class="reel-index"><summary>Open the wire index</summary>'+m.choices.map(i=>'<div><b>'+stops[i].name+'</b><span>'+subjects[i]+'</span></div>').join('')+'</details>'
}
function mixDesk(){
 const m=mix,n=m.station,id=reelFor(n),lost=lostTag(m);
 return `<div class="inputVoice">${ib('replay:'+id,'play','Play Nell’s recording','clip')}<div><b>“${Rail.voices[id]}”</b><small id="mixTag">${lost?'INPUT · Time illegible':'INPUT · '+stops[n].time+' / '+stops[n].region}</small></div></div>
 ${lost?'<p class="mixOrder">The ink has run. Which stop did Nell call from? Match her words, then cancel the echo.</p>'+reelIndex(m):'<p class="mixOrder">Find the return reel with the same time. Flip its polarity, then slide the tape until the peaks mirror one another and the echo falls to zero.</p>'}
 <div class="mixReels">${m.choices.map(j=>btn('spool:'+j,reelFace()+`<span><small>${stops[j].time}</small>${stops[j].name}</span>`,'spool','aria-pressed="'+(j===m.selected)+'"')).join('')}</div>
 <div class="caseScope phasePanel"><div class="scanTop"><b>INPUT / RETURN</b><span id="residual"></span></div>
 <svg viewBox="0 0 600 122" preserveAspectRatio="none" class="traceScope mixTrace" aria-label="Input and return waveform"><path id="zero" d="M0 61H600"/><path id="primaryWave"/><path id="cancelWave"/></svg>
 <div class="padGroup">${btn('invert','+ Normal','invert','aria-pressed="false"')}${ib('slip:-1','left','Slip tape left')}<input type="range" min="-12" max="12" id="slip" value="0" aria-label="Return tape alignment">${ib('slip:1','right','Slip tape right')}</div>
 <div id="nullMessage" role="status"></div></div>
 <div class="buttonrow">${btn('helpMix','Ask Mara','bare')+btn('splice',m.step?'Seal the mix':'Splice first reel','primary','disabled')}</div>`
}
function turnMix(code,n){
 if(!mix||panel!=='mix')return;
 const m=mix,before=m.slip;
 if(code==='spool'&&m.choices.includes(n))m.selected=n;
 if(code==='invert')m.reverse=!m.reverse;
 if(code==='slip')m.slip=clamp(m.slip+n,-12,12);
 if(code==='align')m.slip=n;
 if(code==='helpMix'){
  if(lostTag(m)&&!m.confirmed){
   m.confirmed=true;
   $('#mixTag').textContent='INPUT · '+stops[m.station].time+' / '+stops[m.station].region;
   m.selected=m.station
  }else if(m.selected!==m.station)m.selected=m.station;
  else if(!m.reverse)m.reverse=true;
  else m.slip=m.goal
 }
 const correct=m.selected===m.station,phase=m.slip-m.goal;
 if(before!==m.slip&&correct&&m.reverse)m.moves=Math.min(4,m.moves+1);
 const byEar=lostTag(m)&&!m.confirmed,listenFirst=byEar&&m.moves<4||s.mode==='express'&&m.step===1&&!Rail.updated(s)&&m.moves<4;
 const solved=correct&&m.reverse&&!phase;
 if(code==='splice'&&solved){
  Sound.stop();Sound.fx('ok');m.step++;
  if(m.step===2){saveMix();openPanel('speak')}else loadMix();
  return
 }
 if(code){saveMix();Sound.fx(solved?'lock':'tune')}
 for(let b of all('.spool'))b.setAttribute('aria-pressed',b.dataset.do==='spool:'+m.selected);
 const polarity=$('.invert');polarity.setAttribute('aria-pressed',m.reverse);polarity.textContent=m.reverse?'− Inverted':'+ Normal';
 $('#slip').value=m.slip;
 const path=(i,dy,shift)=>ENVELOPES[reelFor(i)].map((v,j)=>`M${shift*4+61+j*4} 61v${dy*Math.max(v*1.2,1)}`).join('');
 $('#primaryWave').setAttribute('d',path(m.station,-1,0));
 $('#cancelWave').setAttribute('d',path(m.selected,m.reverse?1:-1,phase));
 let base=ENVELOPES[reelFor(m.station)],ret=ENVELOPES[reelFor(m.selected)];
 let residual=0,scale=0;
 for(let j=-24;j<144;j++){const a=base[j]||0,b=ret[j-phase]||0;residual+=Math.abs(a+(m.reverse?-b:b));scale+=a+b}
 $('#residual').textContent='Echo '+(solved?0:Math.max(1,Math.round(100*residual/scale)))+'%';
 $('#nullMessage').textContent=byEar&&!m.reverse?'Choose the stop and flip the polarity.':!correct?byEar?'The voices overlap. Try a different stop.':'The time stamp differs. Try another reel.':!m.reverse?'Matched tape · Flip the polarity.':phase?listenFirst?'Mirror the peaks across the center line. Mara can help.':(phase>0?'← Slip left':'Slip right →')+' to align the peaks.':'Silence · Ready to splice.';
 $('.phasePanel').classList.toggle('tuned',solved);
 $('[data-do="splice"]').disabled=!solved
}
function chooseVoice(){
 const available=[...guests().reverse(),1,2,0];
 return `<div class="quietScene">${storyPlate('interludes',2,'A quiet tape deck at the end of the line')}</div><p>The reels are still. A light comes on over the microphone. Who will be the first voice on the restored line?</p>
 <div class="speakerChoices">${available.map(n=>btn('air:'+n,portrait(n,48)+`<span>${cast[n][0]}<small>${cast[n][1]}</small></span>`,'voiceChoice')).join('')}</div>
 <p class="tiny">Both reels are sealed. Your work is saved.${s.mode==='express'?' The clock has stopped.':''}</p>
 <div class="buttonrow">${btn('switchBack','Change final order','bare')}</div>`
}

/* The traveling post office. These panels share the game's focus, dismissal,
   portable save and keyboard handling. No timers run over the evidence. */
let parcel=-1;
function postMask(){
 const n=read('posts',0);return Number.isInteger(n)?n&63:0
}
const numberOfLetters=mask=>mask.toString(2).replaceAll('0','').length;
const postIcons=[
 'M12 5.8a2.1 2.1 0 1 1 .01 0M12 6v15M7 9h10M3 13l-1 5 5-2M21 13l1 5-5-2M3.5 15Q6 21 12 21t8.5-6',
 'M12 2 6 10h3l-5 5h4l-5 4h18l-5-4h4l-5-5h3zM12 18v4',
 'M12 2l3 6.4 7 .9-5.1 5 1.2 7.1-6.1-3.3-6.1 3.3 1.2-7.1-5.1-5 7-.9z',
 'M14 11a5.2 5.2 0 1 1 3 2L8 22H3v-5h3v-3h4zM17 7h.01',
 'M12 2a10 10 0 1 1-.01 0M12 9a3 3 0 1 1-.01 0M12 2v7m0 6v7M2 12h7m6 0h7M5 5l5 5m4 4 5 5M5 19l5-5m4-4 5-5'
];
function stampIcon(j){
 return `<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85"><path d="${postIcons[j]}"/></svg>`
}
function mailPrint(id,edition=0){
 const tint=['#97432c','#135a59','#364d68'][id],night='#152e32',glow='#ffdb83',sheet='#f8ebbd';
 const trees=Array.from({length:36},(_,n)=>{
  const x=(n*137)%637-6,y=189+(n*13)%32,h=37+(n*37)%80;
  return `<path transform="translate(${x} ${y}) scale(${(h/97).toFixed(2)})" d="M-35 8l15-18-11 3 21-29-12 3 15-25-10 4L0-96l17 42-9-5 14 26-11-3L30-8l-11-2L34 8z"/>`
 }).join('');
 const hatch=Array.from({length:24},(_,j)=>`<path d="M${j*25-10} 236l43 -16m-17 12 18-7"/>`).join('');
 const flecks=Array.from({length:40},(_,j)=>`<circle cx="${12+((j*227+4)%608)}" cy="${(j*53+13)%126}" r="${j%3===1?1.86:1.07}"/>`).join('');
 const picture=[
  `<g transform="translate(262 101) rotate(-7)" stroke="${night}" stroke-width="4" stroke-linejoin="round">
    <path fill="${glow}" d="M67 -17C27 -33-23 -79-66 -89Q-29 -48-38 -19Q-80 -18-144 13L-72 18-135 63Q-46 45 1 22Q37 62 17 111Q79 70 95 13Q132 4 149 -25L176 -35 144 -42Q119 -68 98 -43Z"/>
    <path d="M-52 -77Q19 -3 65 -13M-38 -19l100 9M-109 45l109 -23M1 23l84-19M30 92q44-47 17-74M47 73q35-37 17-57M66 56l16-42" fill="none" stroke-width="3"/>
    <path d="M22 -21Q51 -29 72 -6L62 5 21 10-7 -4Z" fill="${tint}"/>
    <circle cx="38" cy="-7" r="9" fill="${sheet}"/><circle cx="124" cy="-35" r="3.5" fill="${night}"/>
   </g>`,
  `<g transform="translate(196 95)" stroke="${night}" stroke-width="6" stroke-linejoin="round">
   <g fill="${glow}">${[-1,1].map(k=>`<g transform="translate(${k*114+119} 0) scale(${k} 1)">
    <path d="M0 124l-2-63 19-84h26L20 59v65M-68 126l9-65H29l-2 19H-50l-6 46Z"/><path d="M9 21h27M11 10h27"/></g>`).join('')}
    <path d="M99 64h31l5 66H89z"/><path fill="${sheet}" d="M-3 46L40 1H187l42 45-17 37-18-12-23 13-23-11-28 13-23-13-22 11-21-12-34 13z"/>
    <path fill="${tint}" d="M35 19h47Q72 45 59 45T35 19M142 19h47Q179 45 166 45T142 19"/>
    <path fill="none" stroke="${sheet}" d="M53 9q-13-10 0-21T53-38M171 9q14-10 0-21t0-26"/>
    <path d="M91-24l9 43h28l11-43z"/><path d="M112-23v-47m1 49 28-43M107-36L84-52" fill="none"/>
    <circle fill="${tint}" cx="113" cy="-71" r="10"/><circle fill="${tint}" cx="141" cy="-63" r="14"/><circle fill="${tint}" cx="86" cy="-53" r="10"/>
   </g></g>`,
  `<g transform="translate(284 115) rotate(-12)" stroke="${night}" stroke-width="5">
   <path fill="${glow}" d="M-21 -78a21 21 0 1 1 42 0v21h-42Z"/>
   <circle cy="67" r="19" fill="${sheet}"/>
   <path fill="${glow}" d="M-105 55C-50 24-86 -80 0-80S50 22 105 55L106 67H-106Z"/>
   <path d="M-62 -16Q12 1 62-16M-74 30Q0 48 73 30M-99 51Q0 64 99 51M-37-44Q-11-68 24-61" fill="none"/>
   <path fill="none" stroke="${sheet}" stroke-width="8" d="M-123-51q-34 45-5 76M-150-69q-41 53-13 108M136-55q21 49-5 73M163-65q35 68-11 106"/>
   </g>`
 ][id];
 return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${NightMail.books[id].name}" width="620" height="250" viewBox="0 0 620 250" preserveAspectRatio="xMidYMid slice">
  <path fill="${tint}" d="M0 0H620V250H0z"/><g fill="${sheet}">${flecks}<circle cx="${edition?143:493}" cy="83" r="55"/></g>
  <path fill="${sheet}" opacity=".62" d="M0 145L87 36l36 54 27-16 67 57 72-55 36 19 47-46 95 80 91-66 62 49v123H0z"/>
  <path fill="${night}" opacity=".77" d="M0 144l103-78-25 51 41-19 87 78 112-72 100 39 139-56 63 53v96H0z"/>
  <g fill="${night}">${trees}<path d="M0 158q95 45 220 26t400 1v65H0z"/></g>
  <g stroke="${sheet}" fill="none" opacity=".36">${hatch}</g>${picture}
  <path d="M9 9H611V241H9z" stroke="${sheet}" stroke-width="2" fill="none" opacity=".7"/></svg>`
}
function postBag(){
 return `<p class="bagIntro">Take one optional case. Follow three leads and choose who gets the reply. Missed leads stay in the mailbag until the last order. Express pauses while you read.</p>
  <div class="bagList">${NightMail.books.map((b,i)=>btn('takePost:'+i,`<span class="bagArt">${mailPrint(i)}</span><span><b>${b.name}</b><small>${b.pitch}</small><em>${b.file.map(r=>stops[r[0]].name).join(' · ')}</em></span>${I(i===parcel?'check':'right')}`,'bagChoice'+(i===parcel?' picked':''),'aria-pressed="'+(i===parcel)+'"')).join('')}</div>
  <div class="buttonrow">${btn('takePost:-1','Travel without mail','secondary')+btn('close','Back to setup','bare')}</div>`
}
function postSetup(){
 return `<div class="row setup postalSetup"><span>Night Mail <small>Optional</small></span>${btn('postBag',I('post',18)+(parcel<0?'Choose a case':NightMail.books[parcel].name)+I('right',15),'postSelect')}</div>`
}
function postBookmark(){
 if(!s?.mail)return '';
 const m=s.mail,b=NightMail.books[m.id],row=NightMail.stage(m),due=NightMail.due(s);
 const label=m.reply?'Delivered':due?row?'New evidence':'Ready to deliver':'Next · '+stops[row[0]].name;
 return btn('post',`${I('post',18)}<span>Night Mail · ${b.name}</span><b>${label}</b>`,'postBook'+(due?' fresh':''))
}
function postSlip(m=s?.mail){
 if(!m||m.reply||!NightMail.due(s))return '';
 const row=NightMail.stage(m);
 return `<p class="postBrief">${I('post',18)} ${row?row[2]+' · Open Mail during your watch.':'Choose a delivery in Mail before your final order.'}</p>`
}
function postCard(n){
 const id=Math.floor(n/2),b=NightMail.books[id],choice=b.ends[n%2];
 return `<section class="inkCard" style="--post:${b.ink}"><div class="inkArt">${mailPrint(id,n%2)}</div>
  <div class="typeLine"><span>North Coast Mail</span><span>${b.paper}</span></div>
  <h3>${choice[3]}</h3><p>${choice[4]}</p><em>${choice[5]}</em>
  <div class="typeLine"><span>18 OCT 1983</span><span>WESTBOUND &nbsp; / &nbsp; 09</span></div></section>`
}
function postArchive(){
 const bits=postMask();
 return recordTabs('posts')+`<p class="archiveIntro">Each parcel has two possible recipients. Choose a case under Night Mail when you board.</p><div class="postGallery">${NightMail.books.map((b,i)=>`<section><div class="bookArt">${mailPrint(i)}</div><h3>${b.name}</h3>${b.ends.map((r,k)=>bits&(1<<(i*2+k))?btn('reply:'+(i*2+k),'<span>'+r[0]+'<small>'+r[3]+'</small></span>'+I('right',16),'postOpen'):`<div class="postLocked">${I('lock',14)} Reply ${k+1}</div>`).join('')}</section>`).join('')}</div>`
}
function postTool(m,e){
 const sym=NightMail.marks,d=m.draft;
 if(e.kind==='stamp'){
  const slots=[0,1,2].map(n=>`<span class="${d[n]===undefined?'empty':'inked'}">${d[n]===undefined?'0'+(n+1):stampIcon(d[n])}</span>`);
  return `<div class="brassMachine"><div class="postDie" aria-live="polite" aria-label="Selected order ${d.map(j=>sym[j]).join(', ')}">${slots.join('')}</div>
   <div class="stampRack">${sym.map((name,i)=>btn('postMove:'+i,stampIcon(i)+'<small>'+name+'</small>',d.includes(i)?'down':'','aria-pressed="'+d.includes(i)+'"')).join('')}</div>
   <p>Tap three punches in order, left to right. Tap again to remove one.</p></div>`
 }
 if(e.kind==='roll'){
  const n=d[0]||0,lo=NightMail.read(e.strip,n),hits=[];
  for(let j=0;j<10;j++)if(lo[j]&&e.fixed[j])hits.push(j+1);
  const strip=a=>`<div class="paperBand">${a.map((x,j)=>`<i class="${x?'open':''} ${hits.includes(j+1)?'aligned':''}"></i>`).join('')}</div>`;
  return `<div class="brassMachine"><div class="rollLegend"><span>Fixed</span><span>${n<10?'Face up':'Turned over'}</span></div>
   <div class="stripReadout" role="img" aria-label="Upper holes at ${e.fixed.flatMap((x,i)=>x?[i+1]:[]).join(', ')}. Lower holes at ${lo.flatMap((x,i)=>x?[i+1]:[]).join(', ')}."><div class="tenth">${lo.map((_,i)=>`<b>${i+1}</b>`).join('')}</div>${strip(e.fixed)}${strip(lo)}</div>
   <div class="rollLegend" aria-live="polite">Paired holes &nbsp; ${hits.join(' · ')||'None'}</div>
   <div class="rollKeys">${btn('postMove:left','← Left','secondary')+btn('postMove:flip',I('turn',16)+'Flip','secondary')+btn('postMove:right','Right →','secondary')}</div>
   <p>Move the lower strip. Its ends wrap around. Only two open holes in the same column make a pair.</p></div>`
 }
 const selected=d[0];
 const grid=[3,2,1,0].map(j=>`<div class="floorRow"><span>${j+1}</span>${e.grid[j].map((k,i)=>btn('postMove:'+(j*4+i),stampIcon(k)+'<small>'+sym[k]+'</small>',selected===j*4+i?'on':'','aria-label="Floor '+(j+1)+', column '+(i+1)+', '+sym[k]+'" aria-pressed="'+(selected===j*4+i)+'"')).join('')}</div>`);
 return `<div class="brassMachine houseTool">
   <div class="floorRow address"><span>F</span><b>1</b><b>2</b><b>3</b><b>4</b></div>
   ${grid.join('')}<p aria-live="polite">${d.length?'Floor '+(Math.floor(selected/4)+1)+' · Column '+(1+selected%4):'Pick a window. Floors count from the bottom.'}</p></div>`
}
function postReadout(failure=false){
 const m=s.mail,e=NightMail.proof(s);
 const canSubmit=m.draft.length===e.target.length;
 return `${postTool(m,e)}
  <div class="postMarks">${btn('postMove:reset',I('turn',16)+'Reset','bare')+btn('postMove:hint',I('help',16)+(m.hint?'Hide hint':'Ask for a hint'),'bare','aria-expanded="'+m.hint+'"')}</div>
  ${m.hint?`<p class="postHelp">${e.hint}</p>`:''}
  <div class="postVerdict" role="status">${failure?NightMail.wrong(e.kind):''}</div>
  <div class="buttonrow">${btn('close','Keep for later','bare')+btn('postTest','Check evidence'+I('arrow',18),'primary',canSubmit?'':'disabled')}</div>`
}
function postDesk(){
 const m=s.mail,j=m.log.length,b=NightMail.books[m.id],row=NightMail.stage(m);
 const all=`<div class="postSpine">${b.file.map((r,n)=>`<span class="${n<j?'done':n===j&&s.i>=r[0]?'on':''}">${n<j?I('check',14):num(n+1)} ${stops[r[0]].name}</span>`).join('')}</div>`;
 if(m.reply)return postCard(m.id*2+m.reply.k)+postActions(m.id*2+m.reply.k);
 if(!row)return all+`<div class="postEnd">${postArtHeader(b,'The last address',b.file[2][9])}
 <p>Choose a recipient, then deliver the reply. You can change your choice until you send it.</p>
 ${b.ends.map((v,k)=>btn('postDeliver:'+k,`<span><b>${v[0]}</b><small>${v[1]}</small></span><span class="changes">${actualReward(v[2])}</span>${I('right',19)}`,'replyChoice','aria-pressed="false"')).join('')}</div><div class="buttonrow">${btn('close','Keep for later','bare')+btn('postSeal','Deliver reply','primary','disabled')}</div>`;
 if(!NightMail.due(s)||s.phase!=='play'){
  return all+postArtHeader(b,b.paper,b.intro)+`${m.log.map((a,q)=>postLogEntry(b.file[q],a)).join('')}
   <p class="postNext">${s.phase==='ending'?'The mail car has closed.':'Next lead · '+stops[row[0]].name+' · '+stops[row[0]].time}</p>
   <div class="buttonrow">${btn('close','Return to train','primary')}</div>`
 }
 const known=NightMail.source(s,row),e=NightMail.proof(s);
 return all+`<div class="postGrid">
  <div class="postNotes">
   <div class="waybill" style="--post:${b.ink}">
   <div class="typeLine"><span>File 0${j+1}</span><span>${stops[row[0]].time}</span></div>
   <h3>${row[2]}</h3><p>${row[7]}</p>
   <ol><li>${e.clues[0]}</li><li>${e.clues[1]}</li></ol></div>
   <div class="postWitness">${known?portrait(row[3],48):I('log',30)}<div><strong>${row[known?5:6]}</strong>
   ${known?`<p>“${row[8]}”</p>`:'<p>The operator left a copy in the mail car.</p>'}
   <b>${e.clues[2]}</b></div></div>
   <details class="postTrail"><summary>Open the envelope${j?' and earlier leads':''}</summary><p>${b.intro}</p>${m.log.map((a,q)=>postLogEntry(b.file[q],a)).join('')}</details>
  </div>
  <div id="postalTool">${postReadout()}</div>
 </div>`
}
function postArtHeader(b,name,text){
 return `<div class="postArtHead"><div>${mailPrint(NightMail.books.indexOf(b))}</div><section><div class="eyebrow">${name}</div><p>${text}</p></section></div>`
}
function postLogEntry(row,record){
 return `<div class="postLog"><strong>${row[2]} &nbsp; · &nbsp; ${row[record.witness?5:6]}</strong><p>${row[9]}</p></div>`
}
function actualReward(d){
 const delta=Rail.difference(s,d);
 return Object.values(delta).some(Boolean)?meter(delta):'<small>No change</small>'
}
function postSolved(){
 const m=s.mail,b=NightMail.books[m.id],j=m.log.length-1,row=b.file[j],next=NightMail.stage(m);
 return postArtHeader(b,'Filed · '+row[2],row[9])+`<div class="buttonrow">${NightMail.due(s)?mainButton('post',next?'Next lead':'Choose a delivery'):btn('close','Return to train','primary')}</div>
 ${next&&s.i<next[0]?`<p class="postNext">Next lead · ${stops[next[0]].name} · ${stops[next[0]].time}</p>`:''}`
}
function postJournal(i){
 if(!s.mail)return '';
 const m=s.mail,b=NightMail.books[m.id];
 const logs=m.log.map((r,j)=>r.i===i?postLogEntry(b.file[j],r):'').join('');
 const message=m.reply?.i===i?`<div class="postLog"><strong>Delivered · ${b.ends[m.reply.k][0]}</strong><div class="changes">${meter(m.reply.delta)}</div></div>`:'';
 return logs||message?`<div class="postHistory"><div class="eyebrow">Night Mail / ${b.name}</div>${logs}${message}</div>`:''
}
function postActions(n){
 return `<div class="buttonrow">${btn('savePost:'+n,I('export',17)+'Save postcard','secondary')+btn('close','Return','primary')}</div>`
}
function postAct(k,a,n,code){
 switch(k){
  case 'postBag':openPanel('postBag',0,'new');return;
  case 'takePost':parcel=n;openPanel('new');return;
  case 'post':if(s?.mail)openPanel('post');return;
  case 'posts':openPanel('posts');return;
  case 'reply':if(postMask()&(1<<n))openPanel('reply',n,'posts');return;
  case 'savePost':if(postMask()&(1<<n))savePostcard(n);return;
  case 'postMove':{
   if(panel!=='post'||!s?.mail||!NightMail.set(s,/^\d+$/.test(a)?n:a))return;
   save();Sound.fx('tune');const tool=$('#postalTool');tool.innerHTML=postReadout();
   tool.querySelector('[data-do="'+code+'"]')?.focus({preventScroll:true});
   if(a==='hint'&&s.mail.hint)tool.querySelector('.postHelp')?.scrollIntoView({block:'nearest'});
   return
  }
  case 'postTest':{
   if(panel!=='post'||!s?.mail)return;
   const result=NightMail.check(s);save();
   if(result){display();openPanel(NightMail.stage(s.mail)?'postSolved':'post');Sound.fx('ok')}
   else if(result===false){
    Sound.fx('tune');$('#postalTool').innerHTML=postReadout(true);
    $('[data-do="postTest"]')?.focus({preventScroll:true});
    $('.postVerdict')?.scrollIntoView({block:'nearest'})
   }
   return
  }
  case 'postDeliver':{
   if(panel!=='post'||!s?.mail||s.mail.reply||![0,1].includes(n))return;
   const seal=$('[data-do="postSeal"]');if(!seal)return;
   document.querySelectorAll('.replyChoice').forEach(el=>el.setAttribute('aria-pressed',el.dataset.do==='postDeliver:'+n?'true':'false'));
   seal.disabled=false;seal.setAttribute('aria-label','Deliver reply · '+NightMail.books[s.mail.id].ends[n][0]);
   seal.scrollIntoView({block:'nearest'});Sound.fx('tune');return
  }
  case 'postSeal':{
   const selected=$('.replyChoice[aria-pressed="true"]');if(!selected)return;
   const k=Number(selected.dataset.do.split(':')[1]);
   if(panel!=='post'||!s?.mail||!NightMail.deliver(s,k,Rail))return;
   save();display();openPanel('post');Sound.fx('ok');return
  }
 }
}
async function savePostcard(n){
 const b=NightMail.books[n>>1],r=b.ends[n%2];
 const url=URL.createObjectURL(new Blob([mailPrint(n>>1,n%2)],{type:'image/svg+xml'}));
 try{
  const img=new Image();img.src=url;await img.decode();
  const out=document.createElement('canvas');out.width=1800;out.height=1540;
  const g=out.getContext('2d');g.fillStyle='#f4e5c0';g.fillRect(0,0,out.width,out.height);
  for(let j=0;j<45000;j++){
   g.fillStyle=j%2?'#87582912':'#fffbdd75';
   g.fillRect((j*3781.2687)%1800,(j*12536.1123)%1540,1.89+j%4,1+j%3)
  }
  g.strokeStyle=b.ink;g.lineWidth=3;g.strokeRect(34,34,1732,1472);
  g.drawImage(img,61,62,1678,677);
  g.fillStyle=b.ink;g.font='bold 26px Consolas, monospace';
  g.fillText('N O R T H   C O A S T   M A I L    /    0 9',137,830);
  g.textAlign='right';g.fillText(b.paper.toUpperCase()+'    ·    18 OCT 1983',1663,830);
  g.textAlign='left';g.font='bold 79px Georgia, serif';g.fillText(r[3],134,951,1510);
  g.fillStyle='#1b312f';g.font='44px Georgia, serif';
  let line='',y=1051;
  for(let word of r[4].split(' ')){
   const part=(line?line+' ':'')+word;
   if(g.measureText(part).width<=1492)line=part;
   else{g.fillText(line,136,y);line=word;y+=62}
  }
  g.fillText(line,136,y);
  g.font='italic 48px Georgia, serif';g.fillStyle=b.ink;g.fillText(r[5],136,1427);
  const blob=await new Promise(resolve=>out.toBlob(resolve,'image/png'));
  if(!blob)throw Error('Export failed');
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Dead-Air-Postcard-0'+(n+1)+'.png';
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),35000);
  announce('Postcard ready · PNG')
 }catch{announce('Could not save the postcard. Your reply is still in Terminal records.')}
 finally{URL.revokeObjectURL(url)}
}

/* Optional requests on the route sheet. Passenger counts stay separate. */
function r12View(){
 const units=Relief.manifest(s.flags).length;
 const distant=Array.from({length:60},(_,i)=>{
  let x=i*17,h=62+Math.cos(i*4.76)*19+Math.cos(i*.22)*14;
  return `<path d="M${x} 136l-23 9 13-19-12 3 12-18-8 3 13-${h-25} 11 ${h-25}-6-3 10 18-6-3 14 19Z"/>`
 }).join('');
 const body=(x,n)=>`<g transform="translate(${x} 74)">
  <rect x="0" y="0" width="208" height="61" rx="6" fill="#0c3438"/><path fill="#123033" d="M-2 10Q1-5 15-5H190Q210-5 211 10Z"/>
  <path fill="#fdcc66" d="M2 11H207V42H2Z"/><path fill="#e38d38" d="M2 46H207V50H2Z"/>
  ${Array.from({length:9},(_,i)=>`<rect x="${i*22+8}" y="15" width="17" height="21" rx="3" fill="${n<=units?'#fff2bb':'#214144'}"/>`).join('')}
  <path d="M7 61H191M19 67H58M147 67H191" stroke="#091f26" stroke-width="7"/>
  ${[21,52,149,178].map(t=>`<circle cx="${t}" cy="66" r="9" fill="#0a2428" stroke="#8f7a58" stroke-width="2"/>`).join('')}
 </g>`;
 return `<svg class="specialVignette" role="img" aria-label="Train 12 at the coast, ${units} coaches lit" viewBox="0 0 940 182">
  <path fill="#f0ce88" d="M0 0H940V182H0Z"/>
  <circle cx="698" cy="55" r="45" fill="#fff9d9"/>
  <path fill="#c3895e" d="M0 82L98 33l22 16 42-15 63 48 51-8 93-57 70 33 60-13 62 46 96-18 31 17L801 44l26 7 113-29V170H0Z"/>
  <path fill="#586660" d="M0 76L161 44l76 52 81-29 66 8 83-33 66 20 89 39 47-23 68-5 113-33 90-8V169H0Z"/>
  <g fill="#2c4a46">${distant}</g><path fill="#173135" d="M0 120h940v62H0Z"/>
  <path d="M0 150H940" stroke="#b59a69" stroke-width="5"/>
  <path d="M0 165H940" stroke="#0b2227" stroke-width="19" stroke-dasharray="13 20"/>
  ${body(36,3)+body(248,2)+body(460,1)}
  <g transform="translate(668 58)">
   <path d="M0 17h110V3h68l10 8 8 32 25 11 4 28H0Z" fill="#cf7623"/>
   <path d="M0 17h110V3h68l10 8 8 32 25 11 2 8H0Z" fill="#ffcb55"/>
   <path d="M0 14h102v6H0zM98 4h92l-9-6h-76zM15 8h20v10H15zM114 11h32v29h-32zM151 11h31l7 29h-38zM0 66h225v13H0Z" fill="#113538"/>
   <path d="M164 13h10l-14 25h-6z" fill="#325759"/>
   <path d="M-4 80H230M18 84H62M148 84H191" stroke="#091f26" stroke-width="8"/>
   <path d="M2 60H188L203 56H223" stroke="#b34727" stroke-width="7" fill="none"/>
   <path d="M7 26h42v25H7Z" fill="#334749"/><path d="M8 30h39M8 36h39M8 42h39M8 48h39" stroke="#a8996f" stroke-width="2"/>
   <text fill="#173135" font-size="34" font-weight="900" x="55" y="51">12</text>
   <path fill="#fff7c7" d="M216 47h11v8h-11z"/>
   ${[19,57,151,185].map(t=>`<circle cx="${t}" cy="82" r="10" fill="#0a2428" stroke="#8f7a58" stroke-width="3"/>`).join('')}
  </g><path stroke="#f5d9a3" stroke-width="2" fill="none" d="M7 7H933V175H7Z"/></svg>`
}
function reliefRequest(){
 if(!Relief.available(s))return '';
 const j=Relief.at(s.i),sent=Relief.done(s.flags,s.i);
 return btn('relief',I(sent?'check':'train',18)+`<strong>Train 12</strong><span>${sent?'Fuel sent · '+j.people+' safe':'Optional · '+j.fuel+' fuel for '+j.people+' people'}</span>`+I('right',16),'specialOffer'+(sent?' paid':''))
}
function reliefSheet(){
 const j=Relief.at(s.i),sent=Relief.done(s.flags,s.i),n=Relief.safe(s.flags);
 return `${r12View()}
  <div class="specialFacts"><b>Relief train &nbsp; / &nbsp; ${n} safe</b><span>Train 09 &nbsp; · &nbsp; ${s.fuel} fuel</span></div>
  <div class="specialRequest">${sent?j.dispatch:'“'+j.letter+'”'}</div>
  <p class="tiny">${sent?'We’ll listen for the report at the next stop.':'They take the coast cutoff to Last Light. These passengers travel on Train 12, separately from your own. No crew order is needed.'}</p>
  <div class="specialLine">${Relief.jobs.map(k=>`<span class="${Relief.done(s.flags,k.i)?'sent':k.i===s.i?'here':''}"><b>${k.place}</b><small>${Relief.done(s.flags,k.i)?k.people+' safe':s.i>k.i?'Passed':k.i===s.i?k.fuel+' fuel':'Ahead'}</small></span>`).join('')}</div>
  ${sent?'':`<p class="fuelConfirm">${Relief.canSend(s)?'After the transfer you’ll have <strong>'+ (s.fuel-j.fuel)+' fuel</strong>. Each unit you’re short on departure costs 2 hull. You have '+s.hp+'. The cans can’t come back.':'Keep at least one fuel in your tank. You need '+(j.fuel+1)+' to make this transfer.'}</p>`}
  <div class="buttonrow">${btn('close',sent?'Back to route':'Keep the fuel',sent?'primary':'bare')}
  ${sent?'':btn('supply12',I('fuel',17)+'Leave '+j.fuel+' fuel','primary',Relief.canSend(s)?'':'disabled')}</div>`
}
function reliefBrief(){
 if(!Rail.updated(s))return '';
 if(s.i===4)return `<p class="postBrief">${I('train',18)} Train 12 needs diesel for a relief run. Check Route to offer fuel.</p>`;
 if(!Relief.done(s.flags,s.i-1))return '';
 return `<p class="postBrief">${I('train',18)}<span><b>Train 12</b> &nbsp; ${Relief.at(s.i-1).answer}</span></p>`
}
function reliefHistory(i){
 if(!Relief.done(s.flags,i))return '';
 const j=Relief.at(i);
 return `<div class="entry logOutcome" data-leg="relief"><div><strong>Train 12 · ${j.name} · −${j.fuel} fuel</strong><p>${s.i>i?j.answer:j.dispatch}</p></div></div>`
}
function reliefEnding(){
 const n=Relief.safe(s.flags);
 if(!n)return '';
 return `<p class="outcome"><b>Train 12 · ${n} safe</b> &nbsp; ${s.i<8?'The relief train gets through. A carful of passengers wait by the radio to hear from you.':n===18?'Three yellow cars stand on the sea pier. The teacher has a new lesson for her class. Eighteen names, and the sound of every one answering.':'Across the tracks, the relief driver holds up a battered diesel can. Someone has filled it with wildflowers.'}</p>`
}

let targetSpur=0,glowTile=-1;
function carView(id){
 return `<div class="addCar">${storyPlate('cars',id,Siding.cars[id][0])}</div><div class="carname"><strong>${Siding.cars[id][0]}</strong><small>${id===1&&Rail.investigative(s)?(s.mode==='story'?'The tender came with two fuel. It adds one to every draw. No parts are needed.':'The tender came with two fuel. It adds one to every draw and halves the cost after your two free draws.'):Siding.cars[id][1]}</small></div>`
}
function sidingLink(){
 if(!Siding.dispatch[s.i])return '';
 const saved=s.spurs[s.i];
 return btn('branch',I('rail',23)+`<span><b>${saved?esc(saved.title):'Explore sidings'}</b><small>${saved?'Detour complete':Siding.blocked(s)||'Optional · 1 fuel + 1 crew order'}</small></span>`+I('right',15),'sidelink')
}
function switches(){
 let v=s.spurs[s.i];if(v){
  const car=Siding.dispatch[s.i][v.i][4];
  return `<p>${esc(v.story)}</p><div class="changes">${meter(v.delta)}</div>${car>=0?carView(car):''}<div class="buttonrow">${btn('close','Return to route','primary')}</div>`;
 }
 const {states,types}=Siding.layout(s),{lit,exit}=Siding.path(s),group=Siding.dispatch[s.i].map(row=>row[4]===1&&Rail.investigative(s)?[row[0],s.mode==='story'?'Gain two fuel now. Add one fuel to every draw. No parts needed.':'Gain two fuel. Each draw adds one extra. After the two free draws, pay one part instead of two.',...row.slice(2)]:row);
 const block=Siding.blocked(s),estimate=Siding.preview(s,targetSpur);
 const after=(estimate?.delta.fuel||0)+s.fuel;
 const fuelWarning=Watch.modern(s)&&s.i===5&&!block&&after<8;
 const reserveNote=fuelWarning?'Budget 8 fuel to keep all the rescue options open. You can refuel at the snowplow depot now.':'';
 const cells=types.map((bend,i)=>{
  const angles=states[i]*90;let ports=Siding.ports(bend,states[i]);
  let label=ports.map(j=>['north','east','south','west'][j]).join(' to ');
  const d=bend?'M30 0 A30 30 0 0 0 60 30':'M30 0V60';
  return btn('switch:'+i,`<svg viewBox="0 0 60 60" width="60" height="60" aria-hidden="true"><g transform="rotate(${angles} 30 30)"><path d="${d}" stroke-width="20" stroke-dasharray="3 6" stroke="#716d5d"/><path d="${d}" stroke-width="12" stroke="currentColor"/><path d="${d}" stroke-width="7" stroke="#12272a"/></g></svg>`,'railTile '+(lit.has(i)?'conduct ':'')+(i===glowTile?'hint':''),`aria-label="Row ${Math.floor(i/5)+1}, column ${i%5+1}, ${label}. Rotate."`)
 }).join('');
 const cards=group.map(([title,desc],j)=>btn('target:'+j,`<div class="exitLetter">${j?'B':'A'}</div><div><b>${title}</b><small>${Siding.names[j]} · ${s.favor[j]} visit${s.favor[j]===1?'':'s'}</small><p>${desc}</p></div>`,'targetChoice '+(j===targetSpur?'targetOn':''),`aria-pressed="${j===targetSpur}"`)).join('');
 const finish=exit===targetSpur&&!block;
 const steps=`<div class="yardLegend"><span>${I('fuel',15)} ${s.fuel} fuel</span><span>${I('people',15)} ${2-s.spent} order${s.spent===1?'':'s'}</span><span>${I('time',15)} Detour costs 1 of each</span></div>`;
 return `<p>Choose a destination, then rotate the track tiles to connect the train on the left to A or B. You can visit one siding here.</p>
 <div class="targets">${cards}</div>
 ${estimate?`<div class="yardPreview"><span>After ${targetSpur?'B':'A'} &nbsp; · &nbsp; ${after} fuel &nbsp; · &nbsp; ${s.spent?'no orders':'1 order'} left</span>${s.favor[targetSpur]%2?`<b>${targetSpur?'Union reserve · +2 fuel':'Relief bonus · −2 echo'}</b>`:''}</div>`:''}
 ${reserveNote?askBoone(reserveNote):''}
 <div class="yardshell"><div class="trainPointer">${I('train',25)}${I('right',15)}</div><div class="gridTracks">${cells}</div><div class="ends"><strong class="${exit===0?'connect':targetSpur===0?'goal':''}">A</strong><strong class="${exit===1?'connect':targetSpur===1?'goal':''}">B</strong></div></div>
 ${steps}
 <div class="yardResult"><span class="${finish?'green':''}">${block|| (finish?'Line open · '+group[exit][0]:exit>=0?'Line to '+(exit?'B':'A')+' open. Select it or reroute.':'Connect the rails to depart')}</span>${btn('yardhint','Hint for '+(targetSpur?'B':'A'),'bare')}</div>
 <div class="buttonrow">${btn('close','Stay on main line','bare')}${btn('sideTrip',finish?'Visit '+(exit?'B':'A')+I('arrow'):'Take detour','primary',finish?'':'disabled')}</div>`
}
function redrawSwitches(focus){
 const el=$('#yard');const scroll=$('.panel').scrollTop;el.innerHTML=switches();
 if(focus)$('[data-do="'+focus+'"]')?.focus({preventScroll:true});
 $('.panel').scrollTop=scroll;
}



function mapScreen(){
 const list=route(s);
 return `<div class="maproom"><div class="chart">${mapSVG()}</div><div class="routeArea">
 <div class="mapIntro"><div class="choiceHead"><div class="eyebrow">Switch order &nbsp; / &nbsp; ${num(s.i+1)}</div>${btn('allRoutes','View all '+list.length+' choices'+I('arrow',14),'route-jump')}</div><h2>${s.i===8?'Last transmission':p.site.name}</h2>
 <p>${s.solved?p.proof:p.bulletin}</p>
 ${seen()?btn('puzzle',I(s.solved?'check':'knob')+(s.solved?'Signal verified':'Use signal desk'),'test'):btn('view:radio','Log both calls first'+I('arrow'),'secondary')}${fieldLink()}${sidingLink()}${reliefRequest()}${fuelPlan()}
 </div>
 <div class="switches" tabindex="-1" role="group" aria-label="${list.length} routes">${list.map((o,i)=>btn('pick:'+i,`<div class="routeIcon">${I(o.icon,22)}<small class="route-number">${i+1}/${list.length}</small></div><div class="routeBody"><b>${o.title}${approved(i)&&!o.lock?I('check',16):''}</b><span>${o.lock||o.desc}</span></div><div class="price">${o.lock?I('lock'):o.cost?(I('fuel',17)+o.cost+(o.cost>s.fuel?'<em>Short</em>':'')):I('arrow',18)}</div>`,'routeOption '+(o.lock?'locked':approved(i)?'verified':''),(!seen()||o.lock)?'disabled':'')).join('')}</div></div></div>`;
}
function logContent(n){
 let a=n<0?s.i:n, entry=s.history[a],ref=plan({...s,i:a}),found=entry?.heard||s.heard;
 const when=entry?.incident?.early?Rail.callTime(a):stops[a+1]?.time;
 const incident=entry?.incident?`<div class="entry logOutcome" data-leg="call"><div><strong>${when} · ${esc(entry.incident.name)} · ${esc(entry.incident.choice)}</strong><p>${esc(entry.incident.text)}</p><div class="changes">${meter(entry.incident.delta)}</div></div></div>`:'';
 const arrival=entry?.cab?`<div class="entry logOutcome" data-leg="arrival"><div><strong>${stops[a+1].time} · ${Drive.runs[a].title} · ${Cab.stars(entry.cab.stars)}</strong><p>Platform error · ${Math.abs(entry.cab.offset)} yd. ${entry.cab.bonus?'+1 '+rewardName(entry.cab.bonus)+' earned.':''} ${entry.cab.seal?'Dispatcher’s seal · '+Duty.tours[a].name+(entry.cab.quiet?' · −1 echo':''):''}</p></div></div>`:'';
 return `<div class="logTop"><div><div class="eyebrow">Operator’s journal &nbsp; / &nbsp; ${ref.site.time}</div><h2>${ref.site.name}</h2></div><div class="logReels">${I('tape',21)} ${s.archive} / 9</div></div><p>${ref.bulletin}</p>${WardKey.journal(a)}
 ${ref.rs.map((c,i)=>found[i]?`<div class="entry">${portrait(c.who,45)}<div><strong>${c.title} <small>· ${fm(c.freq)} MHz</small></strong><p>${c.body}</p><div class="entryNote">${c.reading}</div></div>${c.voice>=0?ib('replay:'+c.voice,'play','Replay recording','clip'):''}</div>`:`<div class="entry pending">${I(i===2?'tape':'radio')} ${i===2?'Wire fragment':'Call 0'+(i+1)} · No recording</div>`).join('')}
 ${!entry&&s.i===a?onboardAdvice()+postBookmark():''}
 ${postJournal(a)}${reliefHistory(a)}${Exchange.receipt(s,a)}
 ${s.spurs[a]?`<div class="entry logOutcome" data-leg="siding"><div><strong>Detour · ${esc(s.spurs[a].title)}</strong><p>${esc(s.spurs[a].story)}</p><div class="changes">${meter(s.spurs[a].delta)}</div></div></div>`:''}
 <p class="tiny">${esc((entry?.events||s.events).filter(x=>!x.startsWith('Night Mail ·')).join('  /  '))}</p>
 ${entry?`<div class="entry logOutcome" data-leg="departure"><div><strong>${esc(entry.choice)}</strong><p>${esc(entry.text)}</p>${entry.extra?'<p>'+esc(entry.extra)+'</p>':''}<div class="changes">${meter(entry.delta)}</div></div></div>`:''}
 ${entry?.incident?.early?incident+arrival:arrival+incident}
 ${entry?.ending==='clear'&&testimony()?'<p class="lastVoice">'+testimony()+'</p>':''}`;
}
function logPanel(){
 let a=logPage<0?s.i:logPage;
 return `<div class="logroom"><nav class="index" aria-label="Journey journal">${stops.map((t,i)=>btn('journal:'+i,`<small>${num(i+1)}</small> ${t.name}${i<s.i||s.history[i]?I('check',14):''}`,i===a?'active':'',i>s.i?'disabled':'')).join('')}</nav><section class="journal">${logContent(a)}</section></div>`;
}
function display(){
 cancelAnimationFrame(anim);
 clearTimeout(tuneTimer);stopSeek();drag=null;Sound.tune(0);
 if(Shift.active()){Shift.render(true);return}
 if(!s){showMenu();return}
 Siding.init(s);p=plan(s);
 if(s.phase==='brief')showBrief();if(s.phase==='incident')incidentScreen();
 if(s.phase==='report'||s.phase==='ending')showReport();
 if(s.phase==='play'){
   app.innerHTML=`<main class="play ${view}View">${header()}${stats()}<div id="desk">${view==='radio'?radioScreen():view==='train'?trainScreen():view==='map'?mapScreen():logPanel()}</div>${footer()}</main>`;
   if(view==='radio')bindControls();
   if(view==='map')centerAtlas();
 }
 Sound.change(s.phase);paintWeather();clockTime=performance.now();
}


const mainButton=(action,t,extra='')=>btn(action,t+I('arrow',18),'primary',extra);
const range=(key,label)=>`<label class="row setting"><span>${label}</span><input type="range" min="0" max="100" value="${options[key]}" data-set="${key}"><b>${options[key]}</b></label>`;
const toggle=(key,label)=>btn('toggle:'+key,`<span>${label}</span><span class="toggle ${options[key]?'on':''}"><i></i></span>`,'row setting',`role="switch" aria-checked="${!!options[key]}"`);
const choices=(a,k)=>a.map(x=>btn('choose:'+x,x,x===k?'active':'')).join('');
let keyMode=false,knocks=[],patchOrder=[];
const dialKinds={0:'Ward exchange',3:'Tram key',6:'Ticket punch',1:'Knock relay',2:'Load tester',4:'Water gauge',5:'Tape patch bay',7:'Harbor clock',8:'Return mixer'};
function device(s){
 if(s.solved)return `<div class="testSolved">${I('check',23)} <b>${s.digits.join('')}</b> · Line matched ${s.testGift?s.i===8?' · −1 echo':' · +1 part':''}</div>`;
 const codebox=`<div class="combination">${s.digits.map((v,i)=>`<div>${ib('wheel:'+i+':1','up','Increase digit '+(i+1))}<button type="button" class="digit" data-digit="${i}" data-do="wheel:${i}:1" aria-label="Digit ${i+1}, value ${v}">${v}</button>${ib('wheel:'+i+':-1','down','Decrease digit '+(i+1))}</div>`).join('')}</div>`;
 if(!dialKinds[s.i])return codebox;
 const switcher=btn('entryMode',keyMode?'Use '+dialKinds[s.i].toLowerCase():'Use number wheels','deviceSwitch');
 if(keyMode)return codebox+switcher;
 const score=Number(s.digits.join(''));
 let control='';
 switch(s.i){
 case 0:control=roomBell();break;
 case 3:control=keys();break;
 case 6:control=coupon();break;
 case 1:{
  control=`<div class="tapline" role="status" aria-label="Knock sequence">${knocks.map(k=>k?'━':'•').join(' ')||'Waiting for input'}</div>
  <div class="padGroup">${btn('tap:0','• Short','metalpad')+btn('tap:1','━ Long','metalpad')+ib('clearDevice','turn','Clear knocks')}</div>
  <div class="gaugeFoot">Repeat the family knock in the right order. No timing needed.</div>`;
  break}
 case 2:case 4:{
  const bridge=s.i===2,unit=bridge?'tons':'feet',min=bridge?90:30,max=bridge?180:100;
  const reading=clamp(score,min,max),ptr=(reading-min)/(max-min)*100;
  control=`<div class="instruments"><div class="gaugeFace">
  <div class="gaugeValue"><small>${bridge?'Safe load':'High water'}</small> <b id="pressure">${reading}</b> ${unit}</div>
  <div class="gaugeRail"><i id="needle2" style="left:${ptr}%"></i></div>
  <div class="rangeNums"><span>${min}</span><span>${(min+max)/2}</span><span>${max}</span></div></div>
  <div class="padGroup">${ib('slide:-1','minus','Decrease reading')}<input type="range" aria-label="${bridge?'Safe load':'High water'}" class="setGauge" min="${min}" max="${max}" value="${reading}">${ib('slide:1','plus','Increase reading')}</div></div>`;break}
 case 5:{
  const input=p.rs[0].reading.match(/\d+/)[0].split('');
  control=`<div class="patchbay"><div class="patchSockets">${input.map((v,i)=>btn('patch:'+i,`<span>${v}</span><i></i>`,'patch p'+i,'aria-label="'+['Left','Middle','Right'][i]+' socket, '+v+'" '+(patchOrder.includes(i)?'disabled':'') )).join('')}</div>
  <svg viewBox="0 0 300 60" preserveAspectRatio="none">${patchOrder.map((j,i)=>`<path class="wire p${j}" d="M${50+j*100} 0C${50+j*100} 45 ${50+i*100} 10 ${50+i*100} 60"/>`).join('')}</svg>
  <div class="patchSockets outputs">${[0,1,2].map(i=>`<div class="patch p${patchOrder[i]}"><i></i><span>${input[patchOrder[i]]||'·'}</span></div>`).join('')}</div></div><div class="padGroup"><small>Tap the input reels in playback order.</small>${ib('clearDevice','turn','Disconnect wires')}</div>`;break}
 case 7:{
  const m=score>=500?clamp(score-500,0,59):0;
  const ticks=Array.from({length:60},(_,i)=>`<path d="M70 7v${i%5?4:9}" transform="rotate(${i*6},70,70)" stroke="currentColor" stroke-width="${i%5?1:2}"/>`).join('');
  control=`<div class="analogClock"><svg class="tideFace" aria-hidden="true" viewBox="0 0 140 140"><circle cx="70" cy="70" r="68" fill="#ede0c4"/>${ticks}
   <path id="hourHand" stroke="#312721" d="M70 70V36" stroke-width="5" transform="rotate(${150+m/2},70,70)"/>
   <path id="minuteHand" stroke="#a64c2d" d="M70 78V18" stroke-width="3" transform="rotate(${m*6},70,70)"/><circle cx="70" cy="70" r="4" fill="#47332a"/></svg>
   <div><strong id="clockOut">05:${pad(m)}</strong><input type="range" min="0" max="59" value="${m}" class="setGauge" aria-label="Minutes after five"><div class="padGroup">${ib('slide:-1','minus','One minute earlier')}${ib('slide:1','plus','One minute later')}</div></div></div>`;break}
 case 8:{
  const a=p.rs[0].reading.match(/\d+/g).map(Number);
  control=`<div class="mixer">${a.map((v,i)=>`<div><span>In ${v}</span><input type="range" aria-label="Return level ${i+1}" min="0" max="9" class="fader" data-fader="${i}" value="${s.digits[i]}"><span id="out${i}">${s.digits[i]}</span><b id="paired${i}" class="${v+s.digits[i]===9?'green':''}">= ${v+s.digits[i]}</b></div>`).join('')}</div><div class="gaugeFoot">Each row must sum to 9. Adjust the three returns.</div>`;
  break}
 }
 return `<section class="apparatus">${control}</section>`+switcher;
}
function replaceDevice(){
 const target=$('#instrument');
 if(!target)return;
 const focus=target.contains(document.activeElement)?document.activeElement.dataset.do:'';
 target.innerHTML=device(s);
 if($('#probe'))$('#probe').textContent=instruction();
 if(focus){
  const previous=target.querySelector('[data-do="'+focus+'"]:not([disabled])');
  const next=previous||target.querySelector('.patch:not([disabled])')||$('[data-do="test"]');
  next?.focus({preventScroll:true})
 }
}
function adjustGauge(el){
 let v=Number(el.value);
 if(s.i===7){
  $('#hourHand').setAttribute('transform','rotate('+(150+v/2)+',70,70)');
  $('#minuteHand').setAttribute('transform','rotate('+(6*v)+',70,70)');
  $('#clockOut').textContent='05:'+pad(v);v+=500;
 }else{
  $('#pressure').textContent=v;$('#needle2').style.left=100*(v-el.min)/(el.max-el.min)+'%';
 }
 s.digits=pad(v,3).split('').map(Number);Sound.fx('tune');save();
}
function dialStart(){
 keyMode=false;knocks=[];patchOrder=[];numPos=0;perforated=s.digits.map(Boolean);
 if(!s.solved&&s.digits.join('')==='000'){
  if(s.i===2)s.digits=[0,9,0];
  if(s.i===4)s.digits=[0,3,0];
  if(s.i===7)s.digits=[5,0,0];
 }
}
function submitTest(){
 if(!keyMode){
  if(s.i===6&&!perforated.every(Boolean)){s.attempt++;return false}
  if(s.i===1){
   const code=p.rs[p.live].reading.match(/\d+/g).slice(1).map(Number);
   const target=[...Array(code[0]).fill(0),...Array(code[1]).fill(1)];
   s.digits=(target.join('')===knocks.join('')?p.answer:'000').split('').map(Number);
  }
  if(s.i===5){
   const input=p.rs[0].reading.match(/\d+/)[0];
   // On old tapes digits can repeat. A patch is a physical route, not just a number.
   const complete=patchOrder.length===3;
   s.digits=complete?patchOrder.map(n=>Number(input[n])):[0,0,0];
   if(!complete||patchOrder.join('')!=='210'){s.digits=[0,0,0];s.attempt++;return false}
  }
 }
 return Rail.test(s);
}



function openPanel(k,data,back=''){
 LastWatch.cancel();
 if(panel==='srTable')Loupe.halt();
 if(panel==='ward')WardKey.halt();
 if(!panel)lastFocus=document.activeElement;
 stopSeek();clearTimeout(tuneTimer);Sound.stop();Sound.tune(0);panel=k;returnPanel=back;app.inert=true;
 let title='',pre='North Coast Railway',content='',extra='';
 if(k==='telephone')({title,pre,content,extra}=Exchange.sheet());
 if(k==='bill')({title,pre,content,extra}=Exchange.bill());
 if(k==='ward')({title,pre,content,extra}=WardKey.sheet(data));
 if(k.startsWith('sr'))({title,pre,content,extra}=Shift.showDialog(k,data));
 if(k==='relief'&&Relief.available(s)){
  const job=Relief.at(s.i);
  title=job.name;pre='Optional / Train 12 at '+stops[s.i].name;extra=' roomier';content=reliefSheet()
 }
 if(k==='postBag'){title='Night Mail';pre='Optional / Westbound';extra=' roomier';content=postBag()}
 if(k==='post'||k==='postSolved'){
  const book=NightMail.books[s.mail.id];
  title=book.name;pre='Night Mail · '+(s.mail.reply?'Delivered':s.mail.log.length+' of 3 leads')+(s.mode==='express'&&s.phase==='play'?' / Clock paused':'');
  extra=' roomier';content=k==='post'?postDesk():postSolved()
 }
 if(k==='returns'){title='Terminal records';pre='North Coast Railway';extra=' roomier';content=returnShelf()}
 if(k==='posts'){title='Terminal records';pre='North Coast Railway';extra=' roomier';content=postArchive()}
 if(k==='reply'){pre='Night Mail / Delivered';title=NightMail.books[data>>1].name;extra=' roomier';content=postCard(data)+postActions(data)}
 if(k==='letter'){title='Nell’s letter';pre='All nine fragments / Night archive';const lib=tapeLibrary(8);content=lib.slice(lib.indexOf('<div class="letter">'))+'<div class="buttonrow">'+btn('close','Return','primary')+'</div>'}
 if(k==='guest'){title=cast[data][0];pre='Aboard Train 09';content=rideAlong(data)}
 if(k==='coach'){const info=Siding.cars[data];title=info[0];pre='Coupled at '+stops[data===2?5:1].name;content=carView(data)+`<p>${['Tomás can hear the children sleeping. Each main-line pickup clears one echo without using a crew order.',Rail.investigative(s)?(s.mode==='story'?'Boone can draw up to '+(s.mods[0]?3:2)+' fuel per order.':'Boone can draw from the tender with just one spare valve after the free reserve runs out.'):'Boone no longer needs spare valves to recover fuel. Each draw brings in an extra unit.','Mara has the remaining frequencies. The listening car also keeps strong carriers from raising the echo.'][data]}</p><div class="buttonrow">${btn('manifest','Manifest','secondary')+btn('close','Return','primary')}</div>`}
 if(k==='station'){title=stops[data].name;pre='Timetable / '+num(data+1)+' of 09';content=postedStation(data)}
 if(k==='field'){const j=Watch.request(s);title=j.title;pre=(Watch.aided(s)?'Rescue log':'Rescue call')+' / '+p.site.name;content=showField()}
 if(k==='crossings'){
  title='Which way to Blackpine?';pre='Free drive / Cinder pass';extra=' roomier';
  const ways=[
   ['Upper trestle','Timber deck above the moonlit river.'],
   ['Lower truss','Between the girders of an old iron span.'],
   ['Quarry line','A narrow cut through the snow and rock.']
  ];
  content=`<p>Pick a line out of Widow’s Span. They join before the first fire and share one score.</p>
   <div class="spanMenu">${ways.map(([title,line],j)=>btn('freeCross:'+j,`<span class="crossView" style="background-image:var(--crossing${j})"></span><span class="crossInfo"><strong>${title}</strong><small>${line}</small></span>${I('right',18)}`,'spanSelect')).join('')}</div>
   <div class="buttonrow">${btn('close','Back to routes','secondary')}</div>`
 }
 if(k==='runs'){title='Drive the train';pre='Cab routes / Free drive';extra=' roomier';content=Cab.menu(ranks())}
 if(k==='branch'){pre='Branch line / '+p.site.name;title=s.spurs[s.i]?.title||'Siding control';extra=' roomier';content=`<div id="yard">${switches()}</div>`}
 if(k==='manifest'){title='Passenger manifest';pre='Train 09';content=showPeople()+(guests().length&&s.phase!=='ending'?btn('compartment',Compartment.title(s,guests()),'p-link'):'');extra=' roomier'}
 if(k==='incident'){
  let d=Rail.interlude(s),option=d.choices[data];mapPick=data;
  title=option.title;pre='Aboard the train';
  content=`<p>${option.line}</p><div class="commitProof">${meter(option.effect)||'Your supplies will stay the same.'}</div>
  ${option.effect.noise>0&&s.noise+option.effect.noise>=6?'<p class="warn">This decision will push the echo to six and end your journey.</p>':''}
  <div class="buttonrow">${btn('close','Go back','secondary')+mainButton('acceptIncident','Confirm')}</div>`;
 }
 if(k==='pause'){
  title='Watch paused';pre=local?'Saved on this device':'Temporary session';
  content=`<div class="stack">${mainButton('close','Resume watch')+btn('settings','Settings'+I('settings'),'minor')+btn('guide','How to play'+I('help'),'minor')+btn('export','Export save'+I('export'),'minor')+btn('load','Load journey'+I('log'),'minor')+btn('home','Return to title'+I('arrow'),'minor')}</div>`;
 }
 if(k==='addSite'){
  title='Add to Home Screen';pre='Dead Air Express';
  content='<p>In Safari, tap <b>Share</b>. Depending on your layout, it may be inside the page menu.</p>'+
   '<p>Choose <b>Add to Home Screen</b>. If you see <b>Open as Web App</b>, turn it on. Tap <b>Add</b> and launch the game from its train icon.</p>'+
   '<p class="tiny">Start here or from your Home Screen and keep using the same one. To carry a journey across, use Load journey and Back up all, then Import save in the other copy. Keep an internet connection for pictures and sound.</p>'+
   '<div class="buttonrow">'+btn('close','Got it','primary')+'</div>';
 }
 
 if(k==='new'){
  title='New journey';pre='Part I of IV   /   Train 09 west';
  content=`<div class="modeSet">${Object.entries(styles).map(([id,vals])=>btn('mode:'+id,`<span>${I(id==='express'?'time':id==='story'?'log':'radio',21)}</span><div><b>${vals[0]}</b><small>${vals[1]}</small></div>${id===mode?I('check'):''}`,'mode '+(id===mode?'picked':''),`aria-pressed="${id===mode}"`)).join('')}</div>
  ${postSetup()}
  <div class="row setup"><label for="seed">Timetable seed</label><div class="seedbox"><input inputmode="numeric" type="number" min="1" max="999999" id="seed" value="${draftSeed}" aria-describedby="seednote">${ib('roll','turn','Roll a new timetable')}</div></div>
  <div class="row setup"><span>Save slot</span><div class="slots">${[0,1,2].map(i=>btn('slot:'+i,`${num(i+1)} ${validSave(i)?'Saved':'Empty'}`,i===whichSlot?'active':'')).join('')}</div></div>
  <p class="tiny" id="seednote">The seed changes call frequencies, puzzle readings and live routes.</p>
  <div class="buttonrow">${mainButton('confirmNew','Board the train')}</div>`;
 }
 if(k==='overwrite'){
  pre='Save slot '+num(whichSlot+1);title='Replace this journey?';
  const old=validSave(whichSlot);
  content=`<p>${old?stops[old.i].name+' · '+styles[old.mode][0]:''}. Export this save first if you want to keep it.</p><div class="buttonrow">${btn('cancelReplace','Go back','secondary')+btn('exportold','Export','secondary')+btn(pendingImport?'doimport':'start','Replace save','primary')}</div>`;
 }
 if(k==='load'){
  title='Load journey';pre=local?'Local saves':'Temporary saves';extra=' roomier';
  content=`<h4>Night journeys · Part I</h4><div class="stack">${[0,1,2].map(i=>{let st=validSave(i),recovered=st&&!Vault.valid(read('slot'+i));return btn('loadslot:'+i,`<strong>${num(i+1)}</strong><div><b>${st?stops[st.i].name:'Empty slot'}</b><small>${st?(st.phase==='ending'?'Finished · ':recovered?'Backup · ':'')+styles[st.mode][0]+' · '+st.people+' aboard'+(st.mail?' · '+NightMail.books[st.mail.id].name:Rail.updated(st)?'':Watch.modern(st)?' · 2.0':' · Classic'):''}</small></div>${st?I('arrow'):''}`,'mode',st?'':'disabled')}).join('')}</div>
 ${s?'':Shift.loadList()}<div class="buttonrow">${btn('import','Import save'+I('import'),'secondary')}${s?btn('export','Export current'+I('export'),'secondary'):btn('saveAll','Back up all'+I('save'),'secondary')}</div><p class="tiny">${s?'For a full backup, open Load journey on the title screen.':'Back up all includes six slots, records, endings, badges and practice scores. Import save also accepts 2.0 and 2.1 backups and individual journeys.'}</p><p class="tiny">${window.railway?'Saves belong to this Windows profile. Use Back up all to move them to a new device or to another edition.':'Saves stay in this browser on this device. Back up before switching devices or clearing website data.'}</p>`;
 }
 if(k==='restore'&&restoreSet){
  title='Restore backup';pre='Choose saved data';content=restoreList();
 }
 if(k==='confirmBackup'&&restoreSet){
  const danger=[...restoreSet.file.slots.map((v,i)=>v&&restoreSet.chosen[i]&&validSave(i)?'night '+num(i+1):'').filter(Boolean),...Shift.danger(restoreSet.file.line,restoreSet.chosen)];
  title='Replace saved progress?';pre='Confirm restore';
  content=`<p>This replaces saved progress for ${danger.join(', ')}. You can back up your current game before continuing.</p><div class="buttonrow">${btn('close','Go back','bare')+btn('saveAll','Back up all','secondary')+btn('replaceBackup','Replace selected','primary')}</div>`;
 }
 if(k==='importslot'){
   title='Choose a save slot';content=`<p>Import the journey at ${stops[pendingImport.i].name}.</p><div class="buttonrow">${[0,1,2].map(i=>btn('importto:'+i,'Slot '+(i+1)+(validSave(i)?' · Saved':''),'secondary')).join('')}</div>`;
 }
 if(k==='padHelp'){
  pre='Operator’s handbook';title='Controls';extra=' roomier';content=Controls.help()+'<div class="buttonrow">'+btn('close','Back','primary')+'</div>'
 }
 if(k==='settings'){
  title='Settings';pre='Preferences / Saved locally';
  content=`<div class="row setting"><span>Visual quality</span><div class="slots">${choices(['Low','High','Ultra'],options.graphics)}</div></div>
  ${toggle('motion','Reduce motion')+toggle('large','Large text')+toggle('contrast','High contrast')+toggle('assist','Reveal hidden frequencies')+toggle('auto','Autoplay voice recordings')+toggle('muted','Mute all audio')}
  <div class="divider"></div>${range('volume','Master')+range('music','Score')+range('voice','Radio voice')+range('ambience','Train & weather')+range('effects','Controls & signals')}
  <div class="buttonrow">${btn('padHelp','Controls','secondary')+btn('reset','Restore defaults','bare')+btn('close','Done','primary')}</div>`;
 }
 if(k==='guide'){
  pre='Operator’s handbook';title='How to play';extra=' roomier';
  content=`<div class="guide">
  <h4>${I('ticket')} Four shifts, one ticket</h4><p>Start a new journey with Train Nine. You’re the radio operator. Your objective tonight is to get as many people to Last Light as you can. Any ending gives you a ticket for the three return shifts. You can also start Part II from The four shifts at the title.</p>
  <h4>${I('radio')} The ward bell</h4><p>At Mercy, choose Answer the girl before opening the radio to give her a knock of her own. Tap the brass key two to nine times or try Mara’s signal. Only the timing between taps is kept. Every knock leaves a visible mark and the operator’s journal lets you play it back.</p>
  <div class="buttonrow">${btn('rt:help','Parts II–IV · Guide','secondary')+btn('padHelp',I('knob')+'Controls','secondary')}</div>
  <h4>${I('radio')} 01 / Work the radio</h4><p>Drag the scale or turn the knob. Set the needle to either amber marker and hold for a moment. The memory buttons tune directly. <kbd>Space</kbd> seeks an unheard call. Compare both readings with the field note. All clues are printed, including the sounds.</p>
  <h4>${I('knob')} 02 / Investigate</h4><p>Use the signal desk after both calls. Operate the local instrument or enter the three-digit result on the number wheels. A correct test confirms the evidence, narrows the search for a hidden broadcast and adds a spare part if you have room. The last test clears one echo instead. Wrong answers cost only time. Open the passenger hint if you need a nudge.</p>
  <p>Story marks the hidden channel for you after a test. Each stop hides a wire fragment between the main stations. Watch for a signal peak near the middle of the dial. You can also use Mara’s trace or enable hidden frequencies in Settings. Find at least five fragments and preserve the ridge archive for a chance to clear the network.</p>
  <p>The telephone on a departure slip leads to an optional collect call. Pair each letter with a number by matching their short and long rings. Read the instruction on the board each time. The later relays change the pattern. Fit one lead is available if you need help. The train can still leave without a call.</p>
  <h4>${I('train')} 03 / Give crew orders</h4><p>Train lets you select a car. Use up to two different crew members once per stop. Spare parts pay for repairs and permanent upgrades. Extra berths matter at Blackpine. Spent orders reset at the next stop.</p>
  <p>Open the route map to see rescue calls. Click a station name to read its forecast. Four extra calls appear each night. Reserve the right crew member and 2–3 parts for each rescue. Missed calls can cost fuel or hull and make other abandoned lines louder. On Story these losses are waived.</p>
  <p>Outside Story, Boone’s first two fuel orders are free. Each later draw costs two parts. On new journeys the fuel tender reduces that to one part and adds one extra fuel per draw. Strong recordings can add one echo at departure. The finder protects future recordings and narrows the search band. To skip tuning, spend an order on Mara’s trace, couple the listening car or use Settings.</p>
  <h4>${I('map')} 04 / Throw the switch</h4><p>Open Route and choose one option. Review the cost before committing. Each missing unit of fuel costs two hull. A broken hull or six echo ends the journey. Echo measures how much of the dead signal has crossed into the train.</p>
  <p>From The Spillway through The Narrows, open Train 12 on the Route map to leave diesel for another rescue crew. Transfers are optional and final. The relief train carries its own passengers. Look for a lit coach for every transfer on the sea pier at Last Light.</p>
  <p>Siding control opens on the Route map at stops 2, 4, 6 and 8. Save one order and a unit of fuel to visit an optional destination. Every second Coast Relief visit clears two echo. Every second Freight Union visit adds two fuel. See your extra cars in the train manifest.</p><p>At Last Light, match the time stamps on the recovered reels, invert them and align their waveforms. Ask Mara for step-by-step help. The final mix is untimed. On Express, use the peaks for the first few adjustments on reel two. After sealing the mix, choose who speaks first.</p><p>In Express, the 90-second timer runs during work, including the signal desk and route confirmation. If you run out of time the train takes the bypass or the first listed order. Help, settings, and pause stop the clock.</p>
  <h4>${I('train')} 05 / Drive the approach</h4><p>After a departure you can take the controls or ride with Boone. Each approach has three stars and a dispatcher’s seal. Sound the horn at the bell. Observe the marked speed limit. Press B or choose B3 when the full-brake estimate turns green and stay on the brake. Three stars earn a spare part, fuel or a repair if there is room. Each approach also has its own job. Follow the radio to earn that line’s seal and remove one echo if present. Q and E operate the two marked switches. At the lift bridge the brake display targets the striped zone first. Stop there and hold the brake until the pilot lowers the span. The display then switches back to the platform. Free drives at the title screen leave your journey unchanged.</p>
  <p>The blue strip shows the horn window and the amber strip marks the slow zone. The white line tracks your position. The triangle shows where full brake would stop you. Use ↑ and ↓ to step through power, coast and brakes. You can select any setting directly. P1 is low power, P4 is full power. C coasts, B is full brake and Space sounds the horn.</p>
  <h4>${I('post')} 06 / Take the Night Mail</h4><p>Choose a case under New journey to carry a letter. Open Mail during your watch to compare stamps, find a window or line up punched strips. Each case has three leads. If a witness missed the train, look for a written copy with the same clue. You can return to an earlier lead before placing the final order.</p>
  <p>Choose one of two recipients to finish the delivery and collect a postcard. See all your replies in Terminal records. The mail desk pauses Express, and working a case costs no crew orders.</p>
  <h4>${I('log')} Controls and saving</h4><p><kbd>1</kbd> Radio &nbsp; <kbd>2</kbd> Train &nbsp; <kbd>3</kbd> Route &nbsp; <kbd>4</kbd> Log &nbsp; <kbd>5</kbd> Mail if carried<br><kbd>← →</kbd> Fine tuning · <kbd>Shift</kbd> + arrow for faster tuning.<br><kbd>Esc</kbd> Pause or back · <kbd>M</kbd> Mute · <kbd>?</kbd> Help</p>
  <p>In the cab, <kbd>P</kbd> pauses or resumes the drive. <kbd>V</kbd> freezes the view for a photograph. Choose Cab, Trackside, Train or Coach. Press <kbd>T</kbd> to cycle through them. Press <kbd>F</kbd> to swap sides outside or change ends of the coach. Drag to frame it, zoom and save a PNG.</p><p>The game saves locally after every decision. Use Pause to export a portable copy. A different seed gives different signal readings and routes.</p>
  </div><div class="buttonrow">${btn('close','Got it','primary')}</div>`;
 }
 if(k==='trace'){pre='M3 / Wire fragment';title='Find the dead band';content=traceScope()}
 if(k==='mix'){title=mix.step?'Silence the return':'Match the master';pre='Last Light / Reel '+(mix.step+1)+' of 2';extra=' roomier';content=mixDesk()}
 if(k==='speak'){title='First transmission';pre='Last Light / On air';extra=' roomier';content=chooseVoice()}
 if(k==='puzzle'){
  title=s.solved?'Signal verified':(dialKinds[s.i]||'Signal desk');pre='Test circuit / '+p.site.name;
  content=`<p id="probe">${instruction()}</p><div class="observations">${p.rs.slice(0,2).map(r=>`<div><strong>${r.title}</strong><span>${r.reading}</span></div>`).join('')}</div>
  <p class="faint">${p.bulletin}</p>
  <div id="instrument">${device(s)}</div>${s.solved?chargedLine():''}
  <div id="testStatus" class="${s.solved?'green':''}" role="status">${s.solved?p.proof:extraClue()?deskHint():'Use the instrument or number wheels. You can retry.'}</div>
  ${!s.solved&&!extraClue()?clueButton():''}
  <div class="buttonrow">${s.solved?btn('glide',s.heard[2]?'Replay fragment':s.known||options.assist?'Hear the fragment':'Trace fragment','secondary')+btn('toplan','Choose route','primary'):btn('close','Back','bare')+btn('test',I('power')+'Test signal','primary')}</div>`;
 }
 if(k==='commit'){
  mapPick=data;title=route(s)[data].title;
  pre='Confirm order / '+p.site.name;content=previewRoute(data)
 }
 if(k==='collection'){
  pre='North Coast Railway';title='Terminal records';extra=' roomier';
  let aw=awards();
  content=recordTabs(false)+Object.entries(Rail.endings).map(([id,val])=>aw[id]?btn('ending:'+id,`<div class="endStill">${endingArt(id)}</div><div><b>${val[0]}</b><p>Timetable ${aw[id].seed} · ${aw[id].people} aboard</p></div>${I('right')}`,'collect savedEnding'):`<div class="collect">${I('lock')}<div><b>Undiscovered</b><details class="hint-door"><summary>Show a hint</summary><p>${({silence:'Cut the coast transmitter.',loop:'Let the voices through.',home:'Find the keeper and a final recording.',clear:'Balance the signal with five fragments.',gone:'Run out of hull.',echo:'Let too many voices aboard.'})[id]}</p></details></div></div>`).join('');
 }
 if(k==='ending'&&awards()[data]){
  pre='Terminal records / Endings';title=Rail.endings[data][0];extra=' roomier';
  content=`<div class="tapeStill">${endingArt(data)}</div>${endingText(data,awards()[data].speaker,awards()[data].sisters===true)}<div class="buttonrow">${btn('close','Back to records','primary')}</div>`
 }
 if(k==='tapes'){
  pre='Nell Ward / Night archive';title='Terminal records';extra=' roomier';
  content=recordTabs(true)+'<p class="archiveIntro">Wire fragments from the nine stops. Your own coach recordings stay in Room tone on the journey where you made them.</p>'+tapeLibrary(data)
 }
 if(k==='debrief'){
  pre='Timetable '+s.seed+' / '+styles[s.mode][0];title='Journey log';extra=' roomier';logPage=data??s.i;
  content=`<div class="logtabs">${s.history.map((h,i)=>btn('review:'+i,pad(i+1),'tab '+(i===logPage?'on':''))).join('')}</div>${logContent(logPage)}<div class="buttonrow">${btn('export','Export save','secondary')+btn('close','Close','primary')}</div>`;
 }
 if(k==='stub'&&s?.ending){
  pre='Train 09 / Passenger copy';title='Journey ticket';extra=' roomier';content=ServiceTicket.content(s)
 }
 if(k==='changes'){
  pre='North Coast Railway / Version 3.1.1';title='Collect from Clover';extra=' roomier';
  content=`<div class="tel-art" role="img" aria-label="The pay phone at Mercy Hill" style="--strip:0%"></div>
  <div class="guide">
   <h4>Meet the passengers</h4><p>Eleven passengers have new portraits in the coach. Look at what each one brought aboard, ride in 3D or keep a sound. With one or more recordings you can save Mara’s sleeve for your own tape.</p>
   <h4>Work the switchboard</h4><p>Look for a telephone on your departure slips at Mercy, Blackpine and Saltglass. Make the connections by ear or by eye. The night calls change who you hear from on the return trip.</p>
   <h4>Watch the approach again</h4><p>Replay a drive from the results while it’s still on the recorder. Follow your train from four angles, slow the film or pull the tape back to a missed signal. Your score stays put. A resumed drive only keeps the stretch after the reload.</p>
   <h4>Choose your seat</h4><p>Choose Window seat on the departure slip to watch the ride. Driving yourself? Try to stop within three yards with three stars. Keep moving and leave B3 alone in the last 120 yards for a smooth stop. Your bests are under Drive the train.</p>
   <h4>Open the records</h4><p>Move the instrument to reveal a finding, or ask the clerk to read it. After the last order you can revisit your final choice in another slot. See which endings you have found under Terminal records.</p>
   <h4>Take the relief train</h4><p>At the end of the night, continue on Train Twelve. Return to the mountains at dawn, work a long-closed office in 1953 and get a train to the coast before the road goes under. Twenty-seven stops, nine instruments and five conclusions follow the night shift.</p>
   <h4>Take a shortcut you earned</h4><p>On the return journey, operating a machine without hints or help earns a signed plan. When the same machine comes up again, make a correct finding to use the plan once. You can still work the machine yourself.</p>
   <h4>Choose what to keep</h4><p>Spend wire and film on your own terms. Hear a witness out or question someone else. Check the Night book to see what came of your orders. From Part II, select a speaker’s portrait to keep a line. Under Faces on the line you can change your selection and save the print. Carry one shift forward or replay a whole part after finishing.</p>
   <h4>Put it to work</h4><p>Visit the practice shop for three rounds of rotating work orders. Earn service badges across all six save slots. Bring a controller or use keyboard, mouse or touch.</p>
   <h4>Keep your original save</h4><p>This edition and 3.1 share slots on the same website. The offline HTML file uses its own slots. To bring a 2.0, 2.1 or 3.0 journey along, open Load journey in the original, select Back up all, then Import save here. Older trips keep their puzzle readings and fuel rules.</p>
  </div><div class="buttonrow">${btn('guide','How to play','secondary')+btn('close','Back','primary')}</div>`
 }
 if(k==='exit'&&window.railway){
  title='Close the game?';pre='End shift';
  content='<p>'+(local?'Your journeys are saved locally.':'Saving is unavailable. Export a backup before closing.')+'</p><div class="buttonrow">'+btn('close','Stay here','primary')+btn('quitGame','Quit','secondary')+'</div>'
 }
 if(k==='credits'){
  title='Dead Air Express';pre='The Return Line / 3.1.1';
  content=`<p>An original railway survival mystery. Story, design and programming created with OpenAI Codex.</p><div class="guide"><h4>Art and graphics</h4><p>Original illustrations and distant skies made with OpenAI image generation. The cab uses a custom WebGL 2 renderer with 3D railway scenery, weather and lighting.</p><h4>Audio</h4><p>The score, carriage ambience, sounds from the coach and voice performances were created with OpenAI Sound. Web Audio renders the engine, passing train, spillways, bridge winch and radio controls. The broadcasts and the surviving desk wire have transcripts. The rest of the story unfolds in writing and pictures.</p><h4>Setting</h4><p>North Coast Railway, its locations and its passengers are fictional.</p></div><div class="buttonrow">${btn('close','Return','primary')}</div>`;
 }
 overlay.innerHTML=`<div class="backdrop"><section role="dialog" aria-modal="true" aria-labelledby="dialogName" class="panel ${k}Panel${extra}" tabindex="-1">${k==='speak'?'':ib('close','x','Close','cross')}<div class="eyebrow">${esc(pre)}</div><h2 id="dialogName">${esc(title)}</h2>${content}<div class="modalClock" role="timer">${countdownActive()?Math.ceil(s.clock)+' seconds to switch':''}</div></section></div>`;
 if(k==='ward')WardKey.setup();
 if(k==='srTicket'||k==='srTable'||k==='srPrint')Shift.paint();
 if(k==='trace')checkScan(hunt.freq);
 if(k==='stub'&&s?.ending)ServiceTicket.paint(s,$('#departureStub'));
 if(k==='mix')turnMix();
 $('.panel').focus({preventScroll:true});clockTime=performance.now();
}
function dismiss(force=false){
 if(!force&&panel==='speak'){announce('Choose a voice, or use Change final order. Your splices are saved.');return}
 const last=panel;let prev=returnPanel;
 if(last==='srTable')Loupe.halt();
 MonitorWire.cancel();
 if(last==='ward')WardKey.halt();
 if(last==='telephone')Sound.clearPulses();
 if(['tapes','debrief','mix','ending'].includes(last))Sound.stop();
 if(last==='trace')Sound.tune(0);
 if(last==='puzzle'&&s)view==='radio'&&updatePresets();
 panel='';returnPanel='';overlay.innerHTML='';app.inert=false;clockTime=performance.now();
 if(prev&&!force){openPanel(prev);return}
 if(s?.phase==='play'&&view==='radio'){tuneUI();if(near()>=0&&current<0)lockOn(near(),false)}
 lastFocus?.isConnected&&lastFocus.focus({preventScroll:true});
}


function sigLevel(){
 const d=Math.min(...p.rs.map(r=>Math.abs(r.freq-s.freq)));
 return Math.max(0,1-Math.max(0,d-1)/13)
}
function tuneUI(){
 if(!s||view!=='radio'||panel||!$('#readout'))return;lastMove=performance.now();
 $('#readout').textContent=fm(s.freq);
 $('.needle').style.left=pct(s.freq)+'%';
 $('#dial').setAttribute('aria-valuenow',fm(s.freq));
 $('#knob span').style.transform='rotate('+((s.freq-880)*5.4-120)+'deg)';
 const v=sigLevel();
 all('#bars i').forEach((el,j)=>el.classList.toggle('on',j<Math.round(1+v*9)));
 $('#signal').textContent=current>=0?'ON AIR':v>.6?'TUNING':v>0?'CARRIER':'SEARCHING';
 $('.glass').classList.toggle('aired',current>=0);
 Sound.tune(current>=0?.009:.04+.075*(1-v));
}
function updatePresets(){
 if(!$('.memories'))return;
 all('.rocker').forEach((b,i)=>{
  b.classList.toggle('selected',current===i);
  b.classList.toggle('logged',s.heard[i]);
  b.querySelector('i').innerHTML=s.heard[i]?I('check',15):'';
  if(i===2&&s.known){b.querySelector('b').textContent=fm(p.rs[i].freq);b.title='Tune '+fm(p.rs[i].freq)+' MHz';b.setAttribute('aria-label',b.title);$('.stationMark.ghost').classList.remove('unseen')}
 });
 $('#count').textContent=stopsKnown()+'/2 CALLS';
}
function updateListening(){
 const b=$('.listen');if(b)b.innerHTML=I(Sound.radioPlaying>=0?'stop':'play');
 all('[data-do^="replay:"]').forEach(el=>{
  const playing=Sound.radioPlaying===Number(el.dataset.do.split(':')[1]);
  el.innerHTML=I(playing?'stop':'play');el.setAttribute('aria-label',playing?'Stop recording':'Replay recording');
 })
}
function playCall(){
 if(current<0)return;
 if(options.muted){announce('Sound is muted. Press M to listen.');return}
 let c=p.rs[current];
 if(c.voice>=0){
  if(Sound.radioPlaying===c.voice)Sound.stop();
  else {Sound.speak(c.voice,updateListening)}
  updateListening();
 }else if(s.i<=1)playCode();
}
function playCode(){
 if(current<0||current>1)return;
 const n=p.rs[current].reading.match(/\d+/g).map(Number);
 if(s.i===0)Sound.pulses(Array(n[0]).fill(false),true);
 if(s.i===1)Sound.pulses([...Array(n[1]).fill(false),...Array(n[2]).fill(true)]);
}
function lockOn(i,manual){
 if(!s||panel||s.phase!=='play'||view!=='radio'||i<0)return;
 current=i;s.freq=p.rs[i].freq;
 const changed=Rail.hear(s,i);save();Sound.fx('lock');tuneUI();
 $('#message').innerHTML=message();updatePresets();
 $('.railFoot').outerHTML=footer();
 if(manual&&touchDesk()&&innerWidth<=820&&!drag){
  const ctl=$('.controlrow'),card=$('#message'),gap=innerHeight>=510?106:8;
  if(card&&ctl){
   const y=ctl.getBoundingClientRect().top;
   if(y>gap+40&&card.getBoundingClientRect().bottom>innerHeight-12){
    window.scrollBy({top:Math.max(0,y-gap),behavior:reduce()?'instant':'smooth'})
   }
  }
 }
 if((changed||manual)&&options.auto&&!options.muted)playCall();
 if(i===2&&changed)announce('Fragment recovered · '+s.archive+' of 9'+(Watch.charged(s)&&!Watch.shielded(s)?' · +1 echo on departure':''));
}
function tune(n,exact=false){
 if(!s||panel||view!=='radio'||s.phase!=='play')return;
 clearTimeout(tuneTimer);s.freq=clamp(Math.round(n),880,1080);Sound.fx('tune');
 const i=near();
 if(current>=0&&i!==current){
  current=-1;Sound.stop();$('#message').innerHTML=message();updatePresets()
 }
 tuneUI();
 if(exact&&i>=0){lockOn(i,true);return}
 if(i!==current&&i>=0)tuneTimer=setTimeout(()=>{if(!drag&&near()===i)lockOn(i,true)},230);
}
function stopSeek(){cancelAnimationFrame(seekTimer);seekTimer=0}
function seek(i){
 if(!s||panel)return;stopSeek();
 let dest=i??(!s.heard[0]?0:!s.heard[1]?1:current===0?1:0);
 if(dest===2&&!s.known&&!options.assist){openPanel('trace');return}
 let f0=s.freq,f1=p.rs[dest].freq,t0=performance.now(),len=reduce()?0:Math.min(590,Math.abs(f1-f0)*4.2+105);
 Sound.stop();
 const go=ts=>{
  if(panel||!s||s.phase!=='play'||view!=='radio')return;
  let x=len?clamp((ts-t0)/len,0,1):1;
  if(x<1){tune(f0+(f1-f0)*(1-(1-x)**2));seekTimer=requestAnimationFrame(go)}
  else{seekTimer=0;tune(f1,true)}
 };seekTimer=requestAnimationFrame(go)
}
function bindControls(){
 const knob=$('#knob'),dial=$('#dial');
 function input(e){
  const b=$('.scaler').getBoundingClientRect();
  if(drag.dial)tune(880+200*(e.clientX-b.x)/b.width);
  else tune(drag.f+(e.clientX-drag.x-(e.clientY-drag.y))*.39);
 }
 for(let el of [knob,dial]){
  el.addEventListener('wheel',e=>{e.preventDefault();Sound.start(options);stopSeek();tune(s.freq+(e.deltaY>0?-1:1)*(e.shiftKey?5:1))},{passive:false});
  el.addEventListener('pointerdown',e=>{if(e.button!==0)return;Sound.start(options);stopSeek();el.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,f:s.freq,dial:el===dial};if(drag.dial)input(e)});
  el.addEventListener('pointermove',e=>{if(drag&&el.hasPointerCapture(e.pointerId))input(e)});
  el.addEventListener('lostpointercapture',()=>{if(!drag)return;drag=null;tune(s.freq,near()>=0)});
 }
 tuneUI();
 if(current<0&&near()>=0)lockOn(near(),false);
}
function paintWeather(){
 cancelAnimationFrame(anim);
 const c=$('#weather'),scope=$('#scope');
 if(!c&&!scope)return;
 const cm=c?.getContext('2d'),g=scope?.getContext('2d');
 const quality=options.graphics, weather=s?.phase==='ending'?({home:'DAWN',clear:'DAWN',silence:'DAWN',gone:'SNOW',echo:'DAWN',loop:'MIST'}[s.ending]):view==='menu'?'RAIN':p?.site.weather||'MIST';
 const count=quality==='Ultra'?240:quality==='High'?125:50;
 const parts=Array.from({length:count},()=>[Math.random(),Math.random(),Math.random(),Math.random()]);
 const menu=view==='menu',car=view==='train'&&s?.phase==='play';
 let lightX,lightY,lightW,lightH;
 let w=0,h=0,W=0,H=0,frame=0,prev=0;
 const size=()=>{
  let d=quality==='Low'?1:Math.min(2,devicePixelRatio||1);
  if(c){
   w=c.width=Math.round(c.clientWidth*d);h=c.height=Math.round(c.clientHeight*d);
   if(menu||car){
    const ratio=car?3:1672/941,compact=innerWidth<=660&&!car;
    lightH=compact?h*.75:Math.max(h,w/ratio);lightW=lightH*ratio;
    lightX=(w-lightW)*(compact?.65:innerWidth<=999?.62:.5);
    lightY=(h-lightH)*(compact?0:car||innerWidth/innerHeight>=1.9?.56:.5);
   }
  }
  if(scope){W=scope.width=Math.round(scope.clientWidth*d);H=scope.height=Math.round(scope.clientHeight*d)}
 };
 size();drawing=size;
 function loop(t){
  anim=requestAnimationFrame(loop);
  if(document.hidden||panel&&frame>1||reduce()&&frame>1&&lastMove<t-120)return;
  if(t-prev<(quality==='Low'?48:quality==='High'?30:14))return;prev=t;frame++;
  if(c&&w&&h){
   cm.clearRect(0,0,w,h);
   if(!reduce()&&quality!=='Low'){
    const t1=t*.001;
    cm.save();cm.globalCompositeOperation='lighter';
    const glow=(px,py,r,k,am)=>{
     let cx=lightX+lightW*px,cy=lightY+lightH*py,sz=lightW*r;
     cm.globalAlpha=am;
     let light=cm.createRadialGradient(cx,cy,1,cx,cy,sz);
     light.addColorStop(0,k);light.addColorStop(.24,k+'64');light.addColorStop(1,k+'00');
     cm.fillStyle=light;cm.fillRect(cx-sz,cy-sz,2*sz,2*sz)
    };
    if(menu){
     let flicker=.21+.056*Math.sin(3.42*t1)+.039*Math.sin(7.9*t1);
     glow(.588,.394,.068,'#ffab4c',flicker);glow(.586,.462,.066,'#ffba60',flicker);
     glow(.459,.165,.019,'#fe3126',.13+.55*Math.pow(.5+.5*Math.cos(t1*2.5),6));
     glow(.987,.548,.017,'#ff2e1d',.31+.12*Math.cos(t1*2.55))
    }else if(car){
     glow(.026,.511,.032,'#ffcc6b',.31+.056*Math.cos(t1*5.45));
     for(let a of [.203,.34,.557,.707,.818,.895])glow(a,.49,.043,'#ffb053',.076+.037*Math.sin(t1*4.4+a*60));
    }else if(s?.i===3&&s.phase!=='ending'){
     cm.fillStyle='#ed8045';
     for(let j=0;j<31;j++){
      let [a,b,z]=parts[j],life=(b+t1*(.081+.061*z))%1;
      cm.globalAlpha=Math.sin(Math.PI*life)*.62;
      cm.fillRect(w*(.69+a*.25-.12*life),h*(.77-.71*life),1+z,1.5+z*2.5)
     }
    }
    cm.restore()
   }
   if(!reduce()&&weather!=='DAWN'){
    const snow=weather==='SNOW',mist=weather==='FOG'||weather==='MIST',sec=t*.001;
    if(mist){
      for(let i=0;i<6;i++){
       let x=((sec*.023+i*.32)%1.6-.3)*w,y=(.45+.22*Math.sin(sec*.17+i))*h;
       cm.save();cm.translate(x,y);cm.scale(2.2,.42);
       const grad=cm.createRadialGradient(0,0,1,0,0,w*.18);grad.addColorStop(0,'#bce4e517');grad.addColorStop(1,'#badcdc00');cm.fillStyle=grad;cm.fillRect(-w*.18,-w*.18,w*.36,w*.36);cm.restore();
      }
    }else{
     cm.fillStyle='#e5f2fb';cm.strokeStyle='#c6e3fb';cm.lineWidth=Math.max(.75,w/1800);
     for(let i=0;i<count;i++){
      let [a,b,z,hue]=parts[i],speed=(snow?.053:.88)*(.7+z*1.5);
      let x=(((a-sec*speed*.088+Math.sin(sec*.8+21*b)*(snow?.013:.001))%1+1)%1)*w;
      let y=((b+sec*speed)%1)*(h+60)-30;
      cm.globalAlpha=(snow?.52:.23)*(.28+z*.72);
      if(snow){cm.beginPath();cm.arc(x,y,.7+z*Math.max(.6,w/1100),0,6.29);cm.fill()}
      else{cm.beginPath();cm.moveTo(x,y);cm.lineTo(x-(3+z*5),y+11+z*18);cm.stroke()}
     }cm.globalAlpha=1;
    }
   }
  }
  if(g&&s&&W&&H){
   const level=sigLevel(),u=reduce()?1:t*.002,z=H*.48;
   g.clearRect(0,0,W,H);g.lineWidth=Math.max(1,W/540);
   g.strokeStyle='rgba(115,183,159,.14)';g.beginPath();
   for(let j=0;j<24;j++){let x=j*W/24;g.moveTo(x,0);g.lineTo(x,H)}
   for(let j=1;j<4;j++){g.moveTo(0,j*H/4);g.lineTo(W,j*H/4)}
   g.stroke();g.strokeStyle=level>.65?'#99f8c0':'#6bbaa7';g.beginPath();
   const playing=Sound.radioPlaying!==-1,samples=Sound.waveform();
   for(let j=0;j<=W;j+=Math.max(1,W/500)){
    let f=100*j/W;
    const n=Math.sin(f*94+u*11)*Math.cos(f*13+u*39),m=Math.sin(f*1.4-u*10)*.74+Math.sin(f*.53+u*8)*.22;
    let y=z+z*(m*level*(playing?.66:.42)+n*(1-level)*.35);
    if(samples)y=z+z*clamp((samples[Math.min(samples.length-1,Math.floor(j/W*samples.length))]-128)/65,-.96,.96)+n*z*.06;g.lineTo(j,y)
   }g.stroke()
  }
 }
 loop(performance.now());
}
window.addEventListener('resize',()=>{drawing?.();lastMove=performance.now()});
function toggleSound(){
 options.muted=!options.muted;gameOptions();if(options.muted){Sound.stop();if(panel==='srTable')Loupe.silence()}
 all('.soundBtn').forEach(b=>b.outerHTML=soundButton());
}
function changeView(v){
 if(!s||s.phase!=='play')return;
 if(panel)dismiss(true);Sound.stop();
 if(v==='log'&&view!=='log')logPage=-1;
 view=v;display();
 if(view==='radio')tuneUI();window.scrollTo(0,0)
}
function beginState(st,n){
 dismiss(true);Sound.stop();s=st;Siding.init(s);slot=n;focusCar=0;current=-1;view='radio';logPage=-1;
 if(s.phase==='play')current=nearSaved(st);
 if(s.phase==='ending')notifyEnd();
 save();display();window.scrollTo(0,0);
 if(s.phase==='play'&&s.i===8&&s.reels?.step===2&&!route(s)[3].lock){mapPick=3;prepareMix()}
}
function nearSaved(st){return plan(st).rs.findIndex((r,i)=>r.freq===st.freq&&st.heard[i])}
function next(timeout=false){
 let r=Rail.depart(s,mapPick,timeout);if(!r)return;
 if(panel)dismiss(true);Sound.stop();
 const speaker=s.ending==='clear'?lastSpeaker():-1;
 if(speaker<0)Sound.fx('horn');if(s.ending)notifyEnd();current=-1;save();display();window.scrollTo(0,0);
 if(speaker>=0&&options.auto&&!options.muted){
  if(TRACKS['voice'+(27+speaker)]){Sound.speak(27+speaker,updateListening);updateListening()}
  else if(speaker===4)Sound.pulses([false,false])
 }
}
// A fresh timetable gives both lines some work. Typed numbers, imports and
// existing slots retain their original frequency sequence and interpretation.
function randomSeed(){
 const draw=()=>1+Math.floor(Math.random()*999999);
 let n=draw();
 for(let attempt=0;attempt<20;attempt++){
  const sequence=[0,1,2,4,6].map(i=>Rail.roll(n,i*40+3)%2).join('');
  if(!/0000|1111/.test(sequence))break;
  n=draw()
 }
 return n
}

let restoreSet=null;
function entireGame(){
 return {...Vault.pack([0,1,2].map(validSave),slot,awards(),tapeMask(),ranks(),postMask()),line:Shift.backup()}
}
function saveAll(){
 const data=entireGame();
 if(!Vault.verify(data)||!Shift.checkPack(data.line)){announce('One record could not be read. Export your journeys separately.');return}
 exportData(data,'Dead-Air-3.1.1-Backup-'+new Date().toISOString().slice(0,10)+'.json')
}
function restoreList(){
 const d=restoreSet.file,chosen=restoreSet.chosen,marked=chosen.filter(Boolean).length;
 const item=(i,name,body)=>btn('selectBackup:'+i,`<span class="checkMark">${chosen[i]?I('check',17):''}</span><span><b>${name}</b><small>${body}</small></span>`,'backupItem','aria-pressed="'+!!chosen[i]+'"');
 const count=d.tapes.toString(2).replaceAll('0','').length;
 const plural=(n,thing)=>n+' '+thing+(n===1?'':'s');
 return `<p>Choose what to restore. Slots already in use on this device start unchecked. Your settings stay the same.</p>
 <div class="stack importList">${d.slots.map((journey,i)=>{
  if(!journey)return '';
  const existing=validSave(i);
  return item(i,'Slot '+num(i+1)+' · '+stops[journey.i].name,styles[journey.mode][0]+' · Timetable '+journey.seed+' · '+(existing?'<span class="warn">Replaces '+stops[existing.i].name+'</span>':'Empty here'))
 }).join('')}
 ${item(3,'Merge terminal records',plural(Object.keys(d.awards).length,'ending')+' · '+plural(count,'recording')+' · '+plural(Object.keys(d.drives).length,'drive')+(d.posts?' · '+plural(numberOfLetters(d.posts),'postcard'):''))}
 ${Shift.prompts(d.line,chosen,item)}
 </div><p class="tiny">Merging keeps your discoveries, postcards and your best score on each drive.</p>
 <div class="buttonrow">${btn('close','Cancel','bare')}${btn('useBackup','Restore selection','primary',marked?'':'disabled')}</div>`
}
function restoreData(){
 const {file,chosen}=restoreSet;
 if(s||!Vault.verify(file)||!Shift.checkPack(file.line))return;
 if(chosen[3]){
  const combined=Vault.combine(entireGame(),file);
  for(const k of ['awards','drives','tapes','posts'])write(k,combined[k])
 }
 const indices=[];
 file.slots.forEach((data,n)=>{
  if(!chosen[n]||!data)return;
  const prev=validSave(n);if(prev)write('backup'+n,prev);
  write('slot'+n,data);indices.push(n)
 });
 if(indices.length){
  const best=indices.includes(file.active)?file.active:indices[0];
  if(!validSave(slot)||indices.includes(slot))slot=best;
  write('slot',slot)
 }
 const restored=indices.length+Shift.restore(file.line,chosen);
 restoreSet=null;dismiss(true);display();
 announce((restored?restored+(restored===1?' journey restored.':' journeys restored.'):'')+(chosen[3]||chosen[7]||chosen[8]?' Records merged.':'')+(local?'':' Temporary session only.'))
}


function exportData(data,filename){
 const file=new Blob([JSON.stringify(data)],{type:'application/json'});
 const url=URL.createObjectURL(file),el=document.createElement('a');el.href=url;el.download=filename||'Dead-Air-3.1.1-'+data.seed+'-Stop-'+num(data.i+1)+'.json';el.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
function importData(){
 const f=document.createElement('input');f.type='file';f.accept='.json,application/json';
 f.onchange=async()=>{try{if(!f.files[0])return;if(f.files[0].size>1200000)throw Error();
 let obj=JSON.parse(await f.files[0].text());
 if(obj?.type===ReturnLine.type){
   if(!ReturnLine.valid(obj))throw Error();
   if(s){announce('Import a return shift from Load journey at the title.');return}
   Shift.pickTicket(obj.origin,obj);return
 }
 if(obj?.type===Vault.type){
  if(!Vault.verify(obj)||!Shift.checkPack(obj.line))throw Error();
  if(s){announce('To restore a full backup, open Load journey from the title screen.');return}
  restoreSet={file:obj,chosen:[...obj.slots.map((v,i)=>!!v&&!validSave(i)),true,...(obj.line?[...obj.line.books.map((v,i)=>!!v&&!Shift.get(i)),true,!Shift.danger(obj.line,{8:true}).length]:[])]};
  pendingImport=null;openPanel('restore');return
 }
 if(f.files[0].size>180000||!Vault.portable(obj))throw Error();
 pendingImport=obj;openPanel('importslot')}catch{pendingImport=null;announce('That file is not a valid Dead Air Express save. Your journeys are unchanged.')}};f.click()
}


let numPos=0;
function puzzleDigit(i,direct,n){
 if(s.solved)return;
 s.digits[i]=direct?n:(s.digits[i]+n+10)%10;
 const b=$('[data-digit="'+i+'"]');b.textContent=s.digits[i];b.setAttribute('aria-label','Digit '+(i+1)+', value '+s.digits[i]);save()
}
function action(code,ev){
 const [k,a,b]=code.split(':'),n=Number(a);
 if(k==='tel')return Exchange.act(a,Number(b));
 if(k==='ward')return WardKey.act(a,ev);
 if(k==='rt')return Shift.go(a,b);
 if(k==='wb')return Shift.operate(a,Number(b),a);
 if(['post','posts','postBag','takePost','postMove','postTest','postDeliver','postSeal','reply','savePost'].includes(k))return postAct(k,a,n,code);
 switch(k){
 case 'compartment':Compartment.night(n);break;
 case 'guest':case 'coach':openPanel(k,n);break;
 case 'changes':openPanel('changes');break;
 case 'exit':if(window.railway)openPanel('exit');break;
 case 'quitGame':if(panel==='exit')window.railway?.quit();break;
 case 'padHelp':openPanel('padHelp',null,panel);break;
 case 'stub':if(s?.ending)openPanel('stub');break;
 case 'keepStub':if(panel==='stub'&&s?.ending)ServiceTicket.download(s,$('#departureStub'));break;
 case 'letter':if(tapeMask()===511)openPanel('letter');break;
 case 'station':openPanel('station',n);break;
 case 'field':if(Watch.request(s))openPanel('field');break;
 case 'sendAid':{
  const j=Watch.request(s);if(!j||panel!=='field')break;
  const order=work(s,j.who,3,true);
  if(!order.lock){save();display();openPanel('field');Sound.fx('ok')}
  break
 }
 case 'returns':openPanel('returns');break;
 case 'tapes':openPanel('tapes');break;
 case 'tapeStop':openPanel('tapes',n);break;
 case 'ending':openPanel('ending',a,'collection');break;
 case 'driver':startDrive(s.i,true);break;
 case 'scenicTrip':if(!s.approach)startDrive(s.i,true,-1,true);break;
 case 'runs':openPanel('runs');break;
 case 'freerun':startDrive(n);break;
 case 'freeCross':if(panel==='crossings')startDrive(2,false,n);break;
 case 'close':dismiss();break;
 case 'relief':if(Relief.available(s))openPanel('relief');break;
 case 'supply12':
  if(panel==='relief'&&Relief.send(s)){
   save();dismiss(true);display();Sound.fx('horn');openPanel('relief')
  }break;
 case 'takeCall':
   if(Rail.takeCall(s)){Sound.fx('radio');save();display();window.scrollTo(0,0)}
   break;
 case 'allRoutes':{
   const list=$('.maproom .switches');if(view!=='map'||!list)return;
   list.focus({preventScroll:true});
   list.scrollIntoView({block:'start',behavior:reduce()?'instant':'smooth'});return
  }
  case 'seeChoices':{
   const list=$('.incident .choices');
   if(list){list.querySelector('button:not(:disabled)')?.focus({preventScroll:true});list.scrollIntoView({block:'center',behavior:reduce()?'instant':'smooth'})}
   break
  }
 case 'incident':if(s.phase==='incident')openPanel('incident',n);break;
 case 'acceptIncident':
   if(panel==='incident'&&Rail.resolve(s,mapPick)){
    dismiss(true);current=-1;view='radio';if(s.ending)notifyEnd();save();display();window.scrollTo(0,0)
   }break;
 case 'manifest':openPanel('manifest');break;
 case 'branch':glowTile=-1;targetSpur=0;openPanel('branch');break;
 case 'switch':
  Siding.rotate(s,n);glowTile=-1;save();redrawSwitches(code);break;
 case 'target':targetSpur=n;glowTile=-1;redrawSwitches(code);break;
 case 'yardhint':
  glowTile=Siding.hint(s,targetSpur)??-1;
  redrawSwitches(glowTile>=0?'switch:'+glowTile:'sideTrip');break;
 case 'sideTrip':{
  let d=Siding.take(s);if(!d)return;dismiss(true);save();display();openPanel('branch');Sound.fx('horn');break;
 }
 case 'guide':case 'credits':case 'settings':case 'collection':case 'load':case 'debrief':case 'pause':case 'trace':
   openPanel(k,undefined,['pause','srPause','srRoute'].includes(panel)?panel:'');break;
 case 'sound':toggleSound();break;
 case 'addSite':openPanel('addSite');break;
 case 'fullscreen':
  try{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>announce('Full screen is unavailable in this browser.'))}catch{announce('Full screen is unavailable in this browser.')}break;
 case 'new':pendingImport=null;parcel=-1;draftSeed=randomSeed();whichSlot=[0,1,2].find(i=>!validSave(i))??slot;openPanel('new');break;
 case 'mode':mode=a;openPanel('new');break;
 case 'roll':draftSeed=randomSeed();$('#seed').value=draftSeed;break;
 case 'slot':whichSlot=n;openPanel('new');break;
 case 'confirmNew':draftSeed=clamp(Math.floor(Number($('#seed').value)||randomSeed()),1,999999);
   if(validSave(whichSlot))openPanel('overwrite');else action('start');break;
 case 'cancelReplace':openPanel(pendingImport?'importslot':'new');break;
 case 'exportold':exportData(validSave(whichSlot));break;
 case 'export':exportData(s);break;
 case 'saveAll':saveAll();break;
 case 'selectBackup':
   if(panel==='restore'&&restoreSet){
    restoreSet.chosen[n]=!restoreSet.chosen[n];
    let offset=$('.panel').scrollTop;openPanel('restore');$('.panel').scrollTop=offset;
    $('[data-do="'+code+'"]')?.focus({preventScroll:true})
   }break;
 case 'useBackup':
   if(!s&&panel==='restore'&&restoreSet?.chosen.some(Boolean)){
    if(restoreSet.file.slots.some((v,i)=>v&&restoreSet.chosen[i]&&validSave(i))||Shift.danger(restoreSet.file.line,restoreSet.chosen).length)openPanel('confirmBackup',null,'restore');
    else restoreData()
   }break;
 case 'replaceBackup':if(!s&&panel==='confirmBackup'&&restoreSet)restoreData();break;
 case 'import':importData();break;
 case 'importto':whichSlot=n;if(validSave(n))openPanel('overwrite');else action('doimport');break;
 case 'doimport':write('backup'+whichSlot,null);beginState(pendingImport,whichSlot);pendingImport=null;break;
 case 'carryNight':if(view==='menu'&&validSave(slot)?.phase==='ending')Shift.go('carry',slot);break;
 case 'readEnding':if(view==='menu'&&Shift.get(Shift.last())?.history.length===27)Shift.go('resume',Shift.last());break;
 case 'continue':case 'loadslot':{let nn=k==='continue'?slot:n,st=validSave(nn);if(st)beginState(st,nn);break}
 case 'start':write('backup'+whichSlot,null);beginState(Rail.start(draftSeed,mode,parcel),whichSlot);break;
 case 'begin':s.phase='play';view='radio';current=-1;save();display();window.scrollTo(0,0);break;
 case 'onward':{
   if(s.phase!=='report')break;
   if(Rail.callNeeded(s)){action('takeCall');break}
   if(s.approach?.done){
    const a=Drive.metrics(s.approach),resource=driveReward();
    recordDrive(s.i,a);
    if(a.stars===3&&resource){Rail.change(s,{[resource]:1});a.bonus=resource}
    if(a.seal&&s.noise>0){Rail.change(s,{noise:-1});a.quiet=true}
   s.history.at(-1).cab=a
   }
   delete s.approach;Rail.onward(s);view='radio';current=-1;focusCar=0;save();display();window.scrollTo(0,0);break
 }
 case 'home':dismiss(true);if(s)save();Sound.stop();s=null;display();break;
 case 'view':changeView(a);break;
 case 'toggle':case 'choose':case 'reset':{
   if(k==='toggle')options[a]=!options[a];else if(k==='choose')options.graphics=a;else options={...defaults};
   gameOptions();
   let y=$('.panel').scrollTop,bk=returnPanel;
   display();openPanel('settings',null,bk);$('.panel').scrollTop=y;$('.panel [data-do="'+code+'"]')?.focus({preventScroll:true});break;
  }
 case 'clue':if(panel==='puzzle'&&s&&!s.solved){
   const reveal=$('#spokenClue'),b=$('[data-do="clue"]');
   if(reveal&&b){
    reveal.hidden=!reveal.hidden;b.setAttribute('aria-expanded',String(!reveal.hidden));
    b.querySelector('span').textContent=reveal.hidden?'Ask '+cast[ridingTip()[0]][0].split(' ')[0]+' for a hint':'Fold hint';
    if(!reveal.hidden)reveal.scrollIntoView({block:'nearest'})
   }
  }break;
 case 'puzzle':dialStart();openPanel('puzzle');break;
 case 'entryMode':keyMode=!keyMode;numPos=0;replaceDevice();refreshHint();break;
 case 'slide':{const el=$('.setGauge');el.value=Number(el.value)+n;adjustGauge(el);break}
 case 'patch':if(!patchOrder.includes(n)&&patchOrder.length<3)patchOrder.push(n);replaceDevice();break;
 case 'clearDevice':patchOrder=[];knocks=[];replaceDevice();break;
 case 'tap':if(knocks.length<14){knocks.push(n);Sound.pulses([n]);$('.tapline').textContent=knocks.map(v=>v?'━':'•').join(' ')}break;
 case 'strike':case 'room':case 'cut':case 'punch':dialControl(k,n,b);break;
 case 'trim':checkScan(hunt.freq+n,true);break;
 case 'recordTape':commitTape();break;
 case 'spool':case 'invert':case 'slip':case 'splice':case 'helpMix':turnMix(k,n);break;
 case 'switchBack':if(panel==='speak'){dismiss(true);changeView('map')}break;
 case 'air':if(panel==='speak'&&mapPick===3&&s.i===8&&mix?.step===2&&[...guests(),1,2,0].includes(n)){
  s.flags['voice'+n]=true;s.events.push('First transmission · '+cast[n][0]);next();mix=null
 }break;
 case 'wheel':puzzleDigit(n,false,Number(b));break;
 case 'test':
  if(submitTest()){save();display();openPanel('puzzle');Sound.fx('ok')}
  else{
    $('#testStatus').textContent='No match. '+(extraClue()?deskHint():s.i===5&&!keyMode?'Check the order of the sockets. Leads reset.':s.i===1&&!keyMode?'Check the two groups. Relay reset.':'Check the readings and try again.');
    $('#testStatus').classList.add('warn');if(extraClue())$('.minorTip')?.remove();numPos=0;
    if(!keyMode&&[1,5].includes(s.i)){knocks=[];patchOrder=[];replaceDevice()}Sound.fx('bad');save()
  }break;
 case 'toplan':changeView('map');break;
 case 'glide':changeView('radio');seek(2);break;
 case 'sweep':changeView('radio');tune(970);break;
 case 'findcar':focusCar=1;changeView('train');break;
 case 'seek':seek();break;
 case 'contact':seek(n);break;
 case 'fine':stopSeek();tune(s.freq+n);break;
 case 'listen':playCall();break;
 case 'knock':if(options.muted)announce('Sound is muted. Press M to listen.');else playCode();break;
 case 'replay':if(Sound.radioPlaying===n)Sound.stop();else{if(options.muted)announce('Sound is muted. Press M to listen.');else Sound.speak(n,updateListening)}updateListening();break;
 case 'refuel':focusCar=0;changeView('train');break;
 case 'car':focusCar=n;display();break;
 case 'work':{
  const result=work(s,focusCar,n,true);
  if(!result.lock){save();display();Sound.fx('ok');announce(jobs[focusCar][n][0]+' · Order complete')}break;
 }
 case 'pick':if(seen()&&!route(s)[n]?.lock)openPanel('commit',n);break;
 case 'depart':if(panel==='commit'&&mapPick>=0){
  if(s.i===8&&mapPick===3&&Watch.modern(s))prepareMix();else next()
 }break;
 case 'journal':Sound.stop();logPage=n;display();break;
 case 'review':openPanel('debrief',n);break;
 }
}
document.addEventListener('click',e=>{
 if(cabSession)return;
 if(e.target.closest('button')?.dataset.do!=='work')$('#announce').classList.remove('show');
 if(e.target.classList.contains('backdrop')){if(!['speak','mix'].includes(panel))dismiss();return}
 const b=e.target.closest('button[data-do]');if(!b||b.disabled)return;
 Sound.start(options);if(!Shift.active())Sound.change(s?s.phase:'menu');if(b.id!=='wkKey'&&!b.closest('.lw-final'))Sound.fx();action(b.dataset.do,e);
});
document.addEventListener('input',e=>{
 if(e.target.id==='scan'){checkScan(Number(e.target.value),true);return}
 if(e.target.id==='slip'){turnMix('align',Number(e.target.value));return}
 if(e.target.classList.contains('setGauge')){adjustGauge(e.target);return}
 if(e.target.classList.contains('fader')){
  let i=Number(e.target.dataset.fader),v=Number(e.target.value);s.digits[i]=v;
  const value=Number(p.rs[0].reading.match(/\d+/g)[i])+v;
  $('#out'+i).textContent=v;$('#paired'+i).textContent='= '+value;
  $('#paired'+i).classList.toggle('green',value===9);Sound.fx('tune');save();return
 }
 if(e.target.id==='seed'){draftSeed=Number(e.target.value);return}
 const key=e.target.dataset.set;if(!key)return;
 options[key]=Number(e.target.value);e.target.nextElementSibling.textContent=options[key];gameOptions();
});
document.addEventListener('keydown',e=>{
 if(cabSession)return;
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 let k=e.key.toLowerCase();
 if(WardKey.down(e,k)||Shift.keydown(e,k))return;
 if(panel&&k==='tab'){
  const a=all('.panel button:not([disabled]),.panel input,.panel summary').filter(el=>el.getClientRects().length);
  if(!a.length)return;
  const start=a[0],end=a.at(-1);
  if(e.shiftKey&&(document.activeElement===start||document.activeElement===$('.panel'))){e.preventDefault();end.focus()}
  else if(!e.shiftKey&&document.activeElement===end){e.preventDefault();start.focus()}return;
 }
 if(k==='escape'){
  if(e.repeat)return;
  if(panel)dismiss();else if(s&&s.phase!=='ending')openPanel('pause');else if(s)action('home');return
 }
 if(e.target.tagName==='INPUT'&&!(panel==='puzzle'&&/^[0-9]$/.test(k)))return;
 if(k==='m'&&!e.repeat){Sound.start(options);toggleSound();return}
 if(panel){
  if(panel==='puzzle'&&!s.solved){
   if(/^[0-9]$/.test(k)){if(!keyMode&&dialKinds[s.i]){keyMode=true;replaceDevice();refreshHint()}puzzleDigit(numPos%3,true,Number(k));numPos++;Sound.fx();e.preventDefault()}
   if(k==='enter'&&e.target.tagName!=='BUTTON'&&!e.repeat){e.preventDefault();action('test')}
  }
  return;
 }
 if(k==='?'&&!e.repeat){action('guide');return}
 if(!s||s.phase!=='play')return;
 if(k==='5'&&s.mail&&!e.repeat){e.preventDefault();action('post');return}
 if(/^[1-4]$/.test(k)&&!e.repeat){e.preventDefault();changeView(['radio','train','map','log'][Number(k)-1]);return}
 if(view!=='radio')return;
 if(k==='arrowleft'||k==='arrowright'||e.target.id==='dial'&&['arrowup','arrowdown'].includes(k)){e.preventDefault();stopSeek();tune(s.freq+(e.shiftKey?5:1)*(['arrowright','arrowup'].includes(k)?1:-1))}
 if(k===' '&&(e.target.tagName!=='BUTTON'||e.target.matches('.rocker,.fine,#knob'))){e.preventDefault();if(!e.repeat)seek()}
});
function countdownActive(){
 return !!(!cabSession&&s?.phase==='play'&&s.clock>0&&s.reels?.step!==2&&(!panel||['puzzle','commit','trace','branch','station','field','relief'].includes(panel)))
}
setInterval(()=>{
 const t=performance.now(),sec=Math.min(1,(t-clockTime)/1000);clockTime=t;
 if(document.hidden||!countdownActive())return;
 const before=Math.ceil(s.clock);s.clock=Math.max(0,s.clock-sec);
 const n=Math.ceil(s.clock);
 if(n!==before){
  if($('#clock')){$('#clock').textContent=n+'s';$('#clock').classList.toggle('warn',n<16)}
  if($('.modalClock'))$('.modalClock').textContent=n+' seconds to switch';
  if(n<=10&&n>0)Sound.fx('tune');
  if(n%5===0)save()
 }
 if(s.clock<=0)next(true)
},125);
window.addEventListener('pagehide',()=>{LastWatch.cancel();if(s)save();if(Shift.active())Shift.save();Sound.sleep()});
document.addEventListener('visibilitychange',()=>{
 clockTime=performance.now();
 if(document.hidden){LastWatch.cancel();if(s)save();if(Shift.active())Shift.save();Sound.sleep();if(!cabSession&&s?.phase==='play'&&!panel)openPanel('pause')}
 else Sound.wake()
});
/* Brass jack field. Native buttons at both ends let touch, keyboard and
   controller players make the same connections without a drag gesture. */
const Exchange=(()=>{
 'use strict';
 const T=TrunkLine;
 const phone='<svg viewBox="0 0 30 28" width="24" height="23" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" aria-hidden="true"><path d="M2 12C1 6 6 4 15 4s14 2 13 8l-6 1-1-4H9l-1 4Z"/><path d="M11 9v4L5 20v3h20v-3l-6-7V9"/><circle cx="15" cy="17" r="2.6"/></svg>';
 const pic=(k,label='')=>`<div class="tel-art" style="--strip:${k*50}%" ${label?'role="img" aria-label="'+label+'"':'aria-hidden="true"'}></div>`;
 const alt=['A woman with damp hair at the laundry pay phone','A lineman on a field telephone above Blackpine','A red telephone beside three pennies at dawn'];
 const opening=['Call from the laundry','Blackpine is ringing','One last connection'];
 function reminder(){
  if(!T.active(s)||Rail.callNeeded(s)||T.state(s).send)return '';
  return btn('tel:remind',phone+'<span>'+(T.state(s).pairs.some(v=>v>=0)?'Resume the call':'Answer the phone')+' before leaving</span>','tel-pending')
 }
 function offer(){
  if(!T.active(s)||(s.i===3&&Rail.callNeeded(s)))return '';
  const k=T.current(s),a=T.state(s,k),n=a.pairs.filter(v=>v>=0).length;
  const label=a.send?'Call logged':n?'Resume call':'Switchboard';
  return btn('tel:open',`${pic(k)}<span><small>${label} · ${a.send?'Read back':'Optional'}</small><strong>${a.send?T.titles[k]:opening[k]}</strong></span>${a.send?I('check',17):phone}`,'tel-offer'+(a.send?' filed':''))
 }
 const summary=(record,k)=>{
  const a=T.state(record,k);
  if(!a.send)return '';
  const d=T.dialog(record,k),v=d.options[a.send-1];
  return `<article class="tel-ledger">${pic(k,alt[k])}<div><div class="eyebrow">${T.labels[k]} · ${v[0]}</div><p>${v[2]}</p></div></article>`
 };
 function receipt(s,i){const k=T.stops.indexOf(i);return k===-1?'':summary(s,k)}
 function stubs(){
  if(!T.code(s))return '';
  return btn('tel:bill',phone+' Collect calls','letterLink')
 }
 function bill(){
  const n=T.choices(s).filter(Boolean).length;
  return {pre:'North Coast Telephone · Toll slips',title:n+' call'+(n===1?'':'s')+' on file',extra:' roomier',content:`<div class="tel-slips">${T.stops.map((_,k)=>summary(s,k)).join('')}</div><div class="buttonrow">${btn('close','Fold the slips','primary')}</div>`}
 }
 const bits=v=>[...v].map(c=>c==='1'?'long':'short').join(', ');
 const sym=v=>[...v].map(c=>'<i class="'+(c==='1'?'dash':'dot')+'"></i>').join('');
 let left=-1,right=-1,check=0,msg='',fault=false;
 const clear=()=>{left=right=-1;check=0;msg='';fault=false};
 const colors=['#e5a550','#87c4b5','#d76653','#9eb9e4'];
 function gear(){
  const k=T.current(s),q=T.job(s.seed,k),a=T.state(s);
  const count=a.pairs.filter(v=>v!==-1).length,all=count===q.size;
  const port=(v,i,r)=>{
   const armed=(r?right:left)===i,connected=r?a.pairs.indexOf(i):a.pairs[i],name=r?i+1:T.letters[i];
   const colour=r?connected:i,linked=connected!==-1;
   const j=r?connected:i;
   const err=fault&&linked&&a.pairs[j]!==q.right[j];
   const desc=(r?'Socket ':'Line ')+name+', '+bits(v)+(linked?', connected to '+(r?T.letters[connected]:connected+1):'')+(err?', crossed':'');
   const html=`<b>${name}</b><span class="tel-print">${sym(v)}</span><em>${linked?(r?T.letters[connected]:connected+1):''}</em>`;
   return btn('tel:'+(r?'r':'l')+':'+i,html,'tel-jack'+(armed?' armed':'')+(linked?' tel-plugged':'')+(err?' fault':''),`aria-label="${desc}" aria-pressed="${armed}" style="--line:${colors[colour]||'#d2aa65'}"`)
  };
  const paths=a.pairs.map((v,i)=>{
   if(v<0)return '';
   const y=26+i*52,z=26+v*52,d=`M0 ${y} C52 ${y+17}, 44 ${z+20},100 ${z}`;
   return `<g stroke-linecap="round" fill="none"><path d="${d}" stroke="#080d0e" stroke-width="8"/><path d="${d}" stroke="${colors[i]}" stroke-width="4.8"/><path d="${d}" stroke="#ffefd8" stroke-opacity=".5" stroke-dasharray="1.5 3" stroke-width="2"/></g>`
  }).join('');
  const focus=left>=0?'Line '+T.letters[left]+' is live. Choose a number.':right>=0?'Socket '+(right+1)+' is live. Choose a letter.':'';
  const next=focus||msg||(all?'All leads in. Ring to test the line.':'Choose a letter, then a number. Connect every pair.');
  return `<div class="tel-rule"><b>${q.rule}</b><span><i class="dot"></i> short &nbsp; <i class="dash"></i> long</span></div>
  <div class="tel-housing">
    <div class="tel-caps"><span>Incoming</span><span>${count} / ${q.size}</span><span>Return</span></div>
    <div class="tel-jacks">
     <div>${q.calls.map((v,i)=>port(v,i,false)).join('')}</div>
     <svg aria-hidden="true" viewBox="0 0 100 ${q.size*52}" preserveAspectRatio="none">${paths}</svg>
     <div>${q.sockets.map((v,i)=>port(v,i,true)).join('')}</div>
    </div>
    <div class="tel-led ${fault?'bad':''}" role="status">${next}</div>
  </div>
  <div class="tel-actions">${btn('tel:clear','Unplug all','bare',count?'':'disabled')+btn('tel:guide','Fit one lead','bare',T.solved(q,a)?'disabled':'')+btn('tel:ring',phone+' Ring','primary',all?'':'disabled')}</div>`
 }
 function sheet(){
  const k=T.current(s),a=T.state(s),g=T.dialog(s);
  const intro=`<div class="tel-call">${pic(k,alt[k])}<p>${g.intro}</p></div>`;
  let rightside=gear();
  if(a.lit){
   const opts=g.options.map(([t,v],i)=>{
    const terms=T.terms(s,k,i+1);
    return btn('tel:choose:'+(i+1),`<span><b>${t}</b><small>${terms.lock||v}</small></span>${terms.lock?I('lock',18):I('arrow',18)}`,'tel-way',terms.lock?'disabled':'')
   }).join('');
   const finish=a.send?`<div class="tel-sent"><div class="eyebrow">${I('check',15)} ${g.options[a.send-1][0]}</div><p>${g.options[a.send-1][2]}</p></div>${btn('close','Hang up'+I('arrow',18),'primary')}`:
   check?`<div class="tel-sent"><div class="eyebrow">Send this message?</div><h3>${g.options[check-1][0]}</h3><p>${g.options[check-1][1]}</p></div><div class="tel-yes">${btn('tel:back','Go back','bare')+btn('tel:send',phone+' Send','primary')}</div>`:opts;
   rightside=`<div class="tel-conversation"><div class="eyebrow">${g.who} · ${a.send?'On file':'On the line'}</div><blockquote>“${g.quote}”</blockquote>${finish}</div>`;
  }
  return {pre:'North Coast Telephone · '+T.labels[k],title:a.lit?T.titles[k]:opening[k],extra:' tel-window',content:`<div class="tel-window-grid">${intro}<div id="tel-panel">${rightside}</div></div>`}
 }
 function act(op,v){
  if(op==='remind')op='open';
  if(op==='bill'&&s?.phase==='ending'&&T.code(s))return openPanel('bill');
  if(!T.active(s))return;
  const k=T.current(s),q=T.job(s.seed,k),a=T.state(s,k);
  if(op==='open'){clear();return openPanel('telephone')}
  if(panel!=='telephone'||a.send)return;
  if(a.lit){
   if(op==='choose'&&[1,2].includes(v)&&!T.terms(s,k,v).lock)check=v;
   else if(op==='back')check=0;
   else if(op==='send'&&T.transmit(s,check)){save();display();Sound.fx('paper')}
   else return;
   openPanel('telephone');
   if(innerWidth<=760)$('#tel-panel').scrollIntoView({block:'nearest'});
   return
  }
  let changed=false;
  if((op==='l'||op==='r')&&v>=0&&v<q.size){
   if(op==='l')left=left===v?-1:v;else right=right===v?-1:v;
   const sound=(op==='l'?q.calls:q.sockets)[v];
   if(left!==-1&&right!==-1){
    const row=left;
    changed=T.patch(s,'join',left,right);clear();Sound.fx('lock');
    if(T.state(s).pairs.every(j=>j!==-1))msg='All leads in. Ring to test the line.';
    else msg='Lead '+T.letters[row]+' in. Choose the next pair.'
   }else if(!options.muted){Sound.pulses([...sound].map(c=>c==='1'))}
  }else if(op==='ring'){
   clear();
   if(T.patch(s,'ring')){
    save();openPanel('telephone');Sound.fx('ok');
    if(innerWidth<=760)$('#tel-panel').scrollIntoView({block:'nearest'});
    return
   }
   if(a.pairs.includes(-1))return;
   const bad=q.right.map((n,i)=>a.pairs[i]!==n?T.letters[i]:'').filter(Boolean);
   fault=true;msg='Crossed lines · '+bad.join(', ')+'. Choose new pairs.';Sound.fx('bad')
  }else if(op==='guide'||op==='clear'){
   clear();changed=T.patch(s,op);Sound.fx('points');
   if(op==='guide'&&!T.solved(q,T.state(s)))msg='One lead fitted. Connect the rest.'
  }else return;
  if(changed)save();
  const node=$('#tel-panel'),y=$('.panel').scrollTop;
  node.innerHTML=gear();
  const b=node.querySelector('[data-do="tel:'+op+(Number.isInteger(v)?':'+v:'')+'"]:not([disabled])');
  (b||node.querySelector('[data-do="tel:ring"]:not([disabled])')||node.querySelector('button')).focus({preventScroll:true});$('.panel').scrollTop=y
 }
 return {offer,reminder,act,sheet,receipt,stubs,bill}
})();

/* The service case. Stamped brass, five enamel grounds, details struck
   from the objects in each journey. One drawing per award. */
const RailPin=(()=>{
 'use strict';
 const pen='#211b17',shadow='#0b1520',shine='#fff4be',bronze='#795136',paper='#ffe8ae',blood='#ce482c',patina='#78dcc2',silver='#aebfbe';
 const brass='url(#pin-gilt)',white='url(#pin-nickel)',copper='url(#pin-amber)',red='url(#pin-paint)',dim='url(#pin-dark)';
 const grounds=[
  ['#277782','#123c4c','#091e2d'],['#984523','#6e2421','#30131a'],
  ['#4c7471','#23463f','#0d2627'],['#485985','#253856','#0d1832'],
  ['#8f6745','#733c2c','#3a1c21']
 ];
 const geom=(f,k,w)=>`fill="${f}" stroke="${k}" stroke-width="${w}"`;
 const p=(d,f=brass,k=pen,w=3)=>`<path d="${d}" ${geom(f,k,w)}/>`;
 const l=(d,k=brass,w=3)=>p(d,'none',k,w);
 const c=(x,y,r,f=brass,k='none',w=3)=>`<circle cx="${x}" cy="${y}" r="${r}" ${geom(f,k,w)}/>`;
 const box=(x,y,w,h,f=brass,r=2,k=pen,sw=3)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${geom(f,k,sw)}/>`;
 const gr=(what,attr='')=>`<g ${attr}>${what}</g>`;
 const rot=(what,a,x=128,y=128)=>gr(what,`transform="rotate(${a} ${x} ${y})"`);
 const at=(what,x,y,k=1,t=0)=>gr(what,`transform="translate(${x} ${y}) scale(${k}) rotate(${t})"`);
 const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const grad=(id,stops,x='92%',y='47%')=>`<linearGradient id="pin-${id}" x2="${x}" y2="${y}">${stops.map(([o,f])=>`<stop offset="${o}%" stop-color="${f}"/>`).join('')}</linearGradient>`;
 const star=(x,y,r,f=brass,n=5,k=pen,w=2)=>p('M'+Array.from({length:n*2},(_,j)=>{
  let a=(j-n*.5)*Math.PI/n,s=j%2?.435*r:r;return [+(x+s*Math.cos(a)).toFixed(2),+(y+s*Math.sin(a)).toFixed(2)].join(' ')
 }).join('L')+'Z',f,k,w);
 const beam=(x,y,d,h,f=paper)=>p(`M${x} ${y}l${d} ${-h}v${h*2}Z`,f,'none');
 const screw=(x,y,r=5)=>c(x,y,r,copper,shadow,1.5)+l(`M${x-1} ${y+r*.45}l2 ${-r*.9}`,pen,1.8);
 const tread=(x,y)=>c(x,y,15,pen)+c(x,y,12,white,shadow,2)+c(x,y,5,copper,pen,2);
 const terrain=(h=141)=>p(`M48 ${h}l38 -37 22 20 34 -57 34 54 12 -9 26 29v20H48Z`,dim,'none')+l(`M86 ${h-37}l22 20 34 -57 18 28`,silver,2);
 const rays=(b=12)=>gr(many(b,j=>rot(p('M124 31H132L128 120Z',paper,'none'),j*360/b)),'opacity=".19"');
 const starry=()=>star(88,71,8,paper,4,'none')+star(165,65,6,shine,4,'none')+star(63,109,5,shine,4,'none')+c(112,61,2,paper)+c(180,91,3,shine);
 const mast=()=>p('M93 190H163L132 102H124Z',brass)+p('M110 184L128 133 146 184Z',shadow)+l('M114 149H142M101 169H155M128 113V94',brass,7)+c(128,94,10,red,pen);
 const arcs=(k=brass)=>many(3,j=>rot(l(`M${109-14*j} ${74-10*j}q${-19-j*15} ${20+10*j} 0 ${40+20*j}M${147+14*j} ${74-10*j}q${19+j*15} ${20+j*10} 0 ${40+20*j}`,k,7.5),0));
 const arch=(x=0,y=0,f=red)=>at(box(-11,-79,22,15,copper,3)+box(-4,-83,8,13,white,2)+
 p('M-45 55V-33Q-44 -67 0 -67Q44 -67 45 -33V55Z',f)+
 p('M-47 50L-56 65H56L47 50Z',white)+l('M-42 52H42M-25 57V62M-15 57V62M-5 57V62M5 57V62M15 57V62M25 57V62',shadow,4)+
 p('M-39 -29Q-38 -56 -5 -55V-32Z M39 -29Q38 -56 5 -55V-32Z',shine,pen,3)+
 l('M-45 -13L0 15L45 -13M-45 -2L0 26L45 -2',paper,4.8)+c(0,-12,15,brass,pen,3)+c(0,-12,10,shine)+
 c(0,24,10,brass,shadow,2)+c(0,24,6,paper)+l('M-39 42H39',shadow,6)+box(-8,36,16,15,pen,2)+screw(-34,32,4)+screw(34,32,4),x,y);
 const freight=()=>at(box(-50,-38,100,76,red,4)+box(-54,-40,108,9,copper,3)+many(3,j=>box(-42+29*j,-23,25,30,shine,2,shadow,3))+p('M-50 14H50V24H-50Z',paper,'none')+tread(-28,37)+tread(28,37),128,126);
 const people=(x,y,v=1,h=brass)=>at(p('M-27 31V12Q-26 1 -8 -4H8Q25 0 27 12V31Z',h)+c(0,-19,16,h,pen,3)+l('M-13 -3L0 13L13 -3',shadow,4)+l('M-9 -21H11',shadow,2),x,y,v);
 const post=(x=128,y=128,k=1,angle=0,f=white)=>at(box(-61,-41,122,82,f,5)+p('M-57 37L0 -8L57 37Z',f,bronze,3)+p('M-61 -39L0 9L61 -39Z',paper,bronze,3)+c(0,7,13,red,bronze,1.5)+star(0,7,8,shine,4,'none'),x,y,k,angle);
 const spool=(x,y,k=1,f=white)=>at(c(0,0,53,f,pen,4)+c(0,0,46,'none',bronze,2)+many(5,n=>rot(c(0,-28,13,shadow)+l('M-10 -22q8 13 20 0',bronze,2),n*72,0,0))+c(0,0,13,brass,shadow,3)+box(-4,-4,8,8,pen,2,pen,1),x,y,k);
 const carrier=(x,y,angle)=>at(p('M-50 12Q-70 0 -52 -16Q-28 -39 0 -39Q38 -40 58 -13Q74 6 50 19L31 16L26 0Q-1 -14 -26 0L-30 16Z',white)+box(-60,10,36,14,copper,5)+box(24,10,36,14,copper,5),x,y,1,angle);
 const gear=(x,y,k=1,f=brass,n=10)=>at(many(n,j=>rot(box(-8,-54,16,24,f,2,pen,2),360*j/n,0,0))+c(0,0,44,f,pen,1)+c(0,0,29,shadow,bronze,2)+many(5,j=>rot(box(-6,-30,12,32,f,0,'none'),72*j,0,0))+c(0,0,16,f,pen,2)+c(0,0,8,shadow),x,y,k);
 const trees=(x,y,n=1)=>at(p('M0 0L-10 24H-6L-16 40H-10L-21 56H-3V65H3V56H21L10 40H16L6 24H10Z',shadow,'none'),x,y,n);
 const wing=(x,y,k=1)=>at(p('M0 0H62L53 11H10M8 16H50L41 26H15M13 31H36L29 39H18',brass,pen,2),x,y,k);
 const wings=()=>wing(144,110)+gr(wing(144,110),'transform="translate(256) scale(-1 1)"');
 const portraits={

  ON_DUTY:[0,()=>rays(16)+terrain(166)+l('M54 179H202',silver,3)+mast()+arcs()+c(128,94,6,shine)],
  NO_ROOM:[1,()=>l('M49 98L185 43M56 106L195 50',brass,4)+p('M105 87L116 69L145 86Z',brass)+freight()+l('M55 181H201',brass,4)],
  CABLE:[2,()=>starry()+c(111,126,51,shadow,brass,9)+c(111,126,37,'none',copper,7)+c(111,126,24,'none',brass,7)+
    l('M149 162L172 177Q182 184 188 169M128 128Q132 95 150 87',brass,9)+
    rot(p('M139 63L154 77L165 66L154 50Q181 48 185 69Q187 87 167 93L105 170Q104 194 83 197Q56 200 59 173L74 186L87 171L74 158Q77 151 94 153L150 82Z',white),1)],
  LIGHTHOUSE:[3,()=>starry()+beam(122,92,-78,26)+beam(135,92,78,26)+p('M53 175L90 157L141 163L178 153L205 176Q133 240 53 175',dim,'none')+
    l('M75 184Q88 174 101 184T128 184T155 184T182 184M95 196Q108 186 121 196T148 196',patina,3)+
    p('M101 171L112 104H144L155 171Z',white)+p('M108 122L146 112L150 131L105 142Z',red,pen,1)+box(102,98,52,9,copper)+box(110,76,36,23,shine,2)+p('M104 76L128 57L152 76Z',red)+c(128,56,4,brass)+box(122,149,12,22,pen,5)],
  FULL_TRAIN:[0,()=>rays(16)+star(128,68,18)+people(85,124,.92,white)+people(171,124,.92,white)+people(128,137,1.35)+
    p('M56 158Q128 184 200 158L178 185Q129 207 78 185Z',red)+l('M83 174Q128 189 173 174',shine,4)],
  FIRST_WORD:[1,()=>rays(18)+arcs(white)+box(116,143,24,35,copper)+box(92,175,72,13,brass,5)+l('M87 100V116Q87 153 128 153Q169 153 169 116V100',brass,10)+box(101,59,54,77,white,26)+
    many(4,j=>l('M105 '+(79+j*11)+'h13m20 0h13',pen,5))+screw(85,108,7)+screw(171,108,7)],
  ARCHIVE:[3,()=>rays(11)+l('M88 164Q83 193 130 175Q175 157 180 187',paper,7)+spool(112,122,1.17)+spool(167,147,.69,brass)],
  TWELVE:[2,()=>terrain(155)+starry()+l('M61 178H195M86 193L117 143M172 193L141 143',white,6)+arch(128,122,brass)+p('M81 106L128 125L175 106V117L128 136L81 117Z',red,pen,2)+c(128,138,8,paper,pen,3)],
  MAILBAG:[1,()=>rays(18)+wings()+post(128,131,1.03,-17)+star(109,65,10,shine,4,'none')],
  POSTMASTER:[0,()=>post(128,132,.98,29,brass)+post(124,133,1,-12,white)+rot(box(146,66,44,54,white,1,pen,4)+box(152,72,32,42,red,1,pen,1)+star(168,92,14,brass,5,'none')+many(5,j=>c(146,71+j*11,2.4,shadow)+c(190,71+j*11,2.4,shadow)),15,168,92)],
  ALL_NIGHTS:[3,()=>many(6,j=>rot(star(128,60,12,paper,5,'none'),j*60))+c(128,128,50,'none',bronze,3)+c(128,128,42,brass,pen,2)+p('M123 88A39 39 0 0 0 166 134A39 39 0 0 0 123 88Z',dim,'none')+star(143,109,16,shine,4,'none')],
  DRIVER:[4,()=>rays(16)+star(78,86,16)+star(128,65,22)+star(178,86,16)+
    rot(p('M65 132L99 116L164 103V165L99 151L65 141Z',brass)+box(154,100,12,68,white,4)+box(99,111,13,44,copper,3)+box(65,124,32,20,white,3)+l('M121 149V164H107V184H150V168H139V156',brass,8)+l('M174 117L195 111M177 133H199M174 149L195 155',paper,5),-18)],
  DISPATCH:[2,()=>rot(box(100,66,15,112,white,2)+box(96,69,96,26,red,5)+box(126,71,16,22,paper,0,'none')+c(108,82,8,brass,pen,2),-17,108,82)+
    box(86,67,38,71,dim,18,brass,4)+c(105,85,12,red,shadow,4)+c(105,118,12,patina,shadow,4)+
    rot(box(70,142,115,43,paper,5)+box(79,149,96,29,'none',3,bronze,2)+many(8,i=>c(87+10*i,163,3.5,shadow)),9,116,160)],
  CHIEF:[1,()=>rays(24)+wings()+gear(128,128,.96,white,11)+star(128,128,40,brass)+star(128,128,20,red)+
    star(92,66,9,paper,5,'none')+star(128,57,15)+star(164,66,9,paper,5,'none')+l('M104 192L128 201L152 192',shine,5)],
  SHUTTER:[0,()=>starry()+box(72,81,27,20,red)+p('M105 101L112 78H148L156 101Z',white)+box(60,94,136,81,white,11)+box(63,112,130,47,shadow,1,'none')+
    c(128,135,40,brass,pen,3)+c(128,135,31,dim,pen,4)+c(128,135,21,'none',patina,2)+c(117,123,8,paper)+c(139,146,4,patina)+box(164,98,24,10,shadow,3,'none')+star(174,80,20,shine,4,'none')],

  SPOOL:[4,()=>rays(16)+l('M67 114C36 175 92 178 87 127',white,6)+
    p('M88 111H168L192 166L188 177H68L64 166Z',red)+box(82,98,92,22,blood,11)+c(128,139,31,brass,pen,3)+
    many(9,j=>rot(c(128,116,5,shadow),40*j,128,139))+c(128,139,12,paper,bronze,2)+carrier(128,95,-8)],
  MERCY:[0,()=>starry()+terrain(147)+p('M55 150L90 126L109 148L142 125L200 151L183 184H73Z',dim,'none')+
    trees(77,110,.9)+trees(173,119,.85)+trees(192,102,1)+
    box(96,83,64,43,red,3)+p('M86 84L128 58L170 84Z',white)+l('M103 125L96 181M153 125L160 181M103 127L157 169M153 127L99 169',brass,6)+
    l('M90 125H166M82 183H174',white,5)+l('M118 104H138M118 93V115M138 93V115',shine,5)+many(6,j=>l('M150 '+(87+6*j)+'h6',shadow,2))],
  RIBBON:[3,()=>rot(box(85,64,101,135,white,4)+box(76,55,101,135,dim,3,brass,3)+box(65,46,101,135,paper,4)+
    l('M79 99H150M79 109H150M79 119H127M79 142H150M79 152H131',bronze,4)+box(80,69,37,15,red,1,'none'),9)+spool(155,158,.69)],
  INQUIRY:[0,()=>rays(14)+c(127,133,57,red,brass,4)+wings()+p('M102 142Q113 135 113 106A15 15 0 0 1 143 106Q143 135 154 142Z',white)+
    c(128,91,6,brass,pen,2)+box(97,138,62,9,brass,4)+c(128,153,9,brass,pen,2)+l('M98 107Q91 117 94 127M158 107Q165 117 162 127',shine,4)+
    star(128,65,12)],
  NOCUT:[1,()=>rays(18)+rot(box(76,65,104,126,paper,6)+box(86,77,84,103,'none',2,bronze,1.7)+many(5,j=>l('M98 '+(101+j*12)+'h58',bronze,4)),8)+
    l('M72 122L118 168L189 80',shadow,24)+l('M72 122L118 168L189 80',patina,14)],
  MASTER:[2,()=>rays(16)+gear(128,128,1.32)+rot(p('M120 186V85H136V186Q128 197 120 186',red)+
    p('M85 74Q113 58 143 62L163 75H175V108H150L146 97H115L104 85H85Z',white),33)+star(78,82,12,shine,4,'none')],
  CUSTODY:[1,()=>rays(25)+many(5,j=>rot(star(128,62,10,paper,5,'none'),(j-2)*23))+c(128,131,37,brass,pen,2)+c(128,131,25,paper)+
    p('M46 132L80 113L103 133L153 139L183 106L213 128V176H46Z',dim,'none')+l('M51 136L92 150L116 146L145 159L200 130',silver,3)+
    l('M56 168H199M78 179H116M127 179H180M101 190H155',patina,5)+l('M122 170H139M108 179H124M121 190H148',shine,5)],
  APPRENTICE:[4,()=>c(128,124,73,white,pen,4)+c(128,124,65,dim,pen,3)+many(11,i=>rot(l('M128 68V78',i>7?blood:shine,5),i*24-120,128,124))+
    p('M113 135L164 89L127 149Z',red)+c(128,124,12,brass,pen,3)+c(128,124,5,shadow)+box(105,147,46,14,brass,3)+many(3,j=>box(112+j*12,149,7,11,shadow,0,'none'))+screw(128,178)],
  INSPECTOR:[3,()=>starry()+gear(117,111,1,brass,9)+rot(box(104,148,27,55,copper,8)+box(101,147,33,15,brass,4),-43,117,113)+
    c(117,111,47,'none',shadow,14)+c(117,111,47,'none',white,9)+l('M91 100Q93 90 104 85',shine,5)+star(184,86,14,shine,4,'none')]
 };
 function draw(id,suffix='chart',square=false){
  const [tone,artist]=portraits[id],u=grounds[tone];
  const metallic=grad('gilt',[[0,'#8c5426'],[16,'#f5c975'],[33,'#fff1bd'],[42,'#cca05b'],[58,'#a76132'],[79,'#f7d787'],[100,'#9d6638']])+
   grad('nickel',[[0,'#a4a6a6'],[23,'#fffbe1'],[56,'#a0b6b5'],[79,'#f6eacc'],[100,'#a8b5b5']],'92%','73%')+
   grad('amber',[[0,'#a15223'],[35,'#f6af57'],[74,'#bf6227'],[100,'#713812']])+
   grad('paint',[[0,'#f8853b'],[40,'#db4f26'],[100,'#8e2b23']],'43%','77%')+
   grad('dark',[[0,'#293b47'],[69,'#0f2230'],[100,'#071522']],'46%','97%')+
   `<radialGradient id="pin-lake" cx="36%" cy="28%" r="78%"><stop stop-color="${u[0]}"/><stop offset=".52" stop-color="${u[1]}"/><stop offset="1" stop-color="${u[2]}"/></radialGradient>`;
  const shadowRing=c(128,131,122,'#020b0d');
  const collar=c(128,127,121,brass,pen,3)+c(128,127,114,dim,bronze,3)+c(128,127,110,'none',brass,2)+
   many(36,j=>rot(l('M128 19v5',j%3?bronze:paper,3),j*10,128,127))+c(128,127,96,'url(#pin-lake)',brass,7)+c(128,127,91,'none',shadow,2);
  const picture=gr(artist(),'clip-path="url(#pin-glass)"');
  const jewel=many(4,j=>rot(screw(128,21,6),90*j,128,127));
  const glass=gr(p('M39 125Q54 41 130 40Q178 41 211 95Q108 57 39 125',shine,'none'),'opacity=".068"');
  return (`<svg width="256" height="256" viewBox="0 0 256 256" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round"><defs>${metallic}<clipPath id="pin-glass"><circle cx="128" cy="127" r="90"/></clipPath></defs>`+
    (square?box(0,0,256,256,dim,0,'none'):'')+shadowRing+collar+picture+glass+jewel+'</svg>').replaceAll('pin-',id+'-'+suffix+'-')
 }
 return {draw,ids:Object.keys(portraits)}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=RailPin;

/* Only stable public identifiers travel to the optional platform bridge.
 * An offline career keeps all its stamps whether Steam is running or not. */
const Medals=(()=>{
 const table=[
 ['ON_DUTY','First watch','Register both callers at Mercy Junction.','radio'],
 ['NO_ROOM','Standing room','Bring the mill and the church down on one tram.','people'],
 ['CABLE','An extra pair of hands','Take Kit aboard.','wrench'],
 ['LIGHTHOUSE','Good morning','Bring both sisters to the coast.','light'],
 ['FULL_TRAIN','Mind the step','Carry at least fifty people aboard Nine.','train'],
 ['FIRST_WORD','Live on the air','Send a clear transmission at Last Light.','noise'],
 ['ARCHIVE','Keep talking','Collect all nine fragments across your journeys.','tape'],
 ['TWELVE','The other platform','Supply all three pickups for Twelve on one night.','fuel'],
 ['MAILBAG','A letter answered','Deliver a piece of Night Mail.','post'],
 ['POSTMASTER','Two sides of a stamp','Collect all six Night Mail replies.','post'],
 ['ALL_NIGHTS','Lights along the line','See all six outcomes of the first night.','log'],
 ['DRIVER','Whistle board','Earn three stars on one drive.','train'],
 ['DISPATCH','By the book','Earn all eight dispatcher’s seals.','ticket'],
 ['CHIEF','Chief engineer','Collect all 24 stars in the cab.','rail'],
 ['SHUTTER','The view from here','Save a photograph from the train.','compass'],
 ['SPOOL','Scratch the surface','Put the pier telephone back in service.','power'],
 ['MERCY','All the way back','Finish the eastbound relief run.','arrow'],
 ['RIBBON','A carbon copy','Finish the reconstruction of 1953.','log'],
 ['INQUIRY','The long answer','Reach the end of The Return Line.','radio'],
 ['NOCUT','Read it all back','Make 24 correct findings in one return journey.','check'],
 ['MASTER','Master of the shop','Complete 27 work orders on a single trip without delegating.','wrench'],
 ['CUSTODY','Five different mornings','Discover all five conclusions to The Return Line.','light'],
 ['APPRENTICE','From the shop floor','Clear one of each machine in the practice shop.','knob'],
 ['INSPECTOR','Night inspector','Clear all 27 work orders in a practice series.','parts']
 ];
 const book=()=>{const a=read('medals',{});return Object.fromEntries(table.flatMap(([id])=>Number.isSafeInteger(a?.[id])&&a[id]>0?[[id,a[id]]]:[]))};
 const safe=x=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.entries(x).every(([id,v])=>table.some(t=>t[0]===id)&&Number.isSafeInteger(v)&&v>0&&v<9000000000000);
 let pending=[],timer=0;
 function pop(){
  const t=pending.shift();document.querySelector('#daeMedal')?.remove();timer=0;
  if(!t)return;
  const node=document.createElement('div');node.id='daeMedal';node.setAttribute('role','status');
  node.innerHTML='<span class="dae-pin">'+RailPin.draw(t[0],'toast')+'</span>'+'<div><small>Service badge</small><strong>'+t[1]+'</strong></div>';
  document.body.appendChild(node);timer=setTimeout(pop,3150)
 }
 function award(id,v=true){
  if(!v)return;const a=book(),entry=table.find(t=>t[0]===id);
  if(!entry||a[id])return;
  a[id]=Date.now();write('medals',a);window.railway?.award(id);
  pending.push(entry);if(!timer)pop()
 }
 function journey(t){
  if(!t)return;
  if(t.i===0)award('ON_DUTY',t.heard[0]&&t.heard[1]);
  award('NO_ROOM',t.flags.tram===true);award('CABLE',t.flags.kit===true);
  award('LIGHTHOUSE',t.i===8&&t.flags.nell&&t.flags.agnes===true||false);
  award('FULL_TRAIN',t.people>=50);award('FIRST_WORD',t.ending==='clear');
  award('ARCHIVE',tapeMask()===511);award('TWELVE',Relief.safe(t.flags)===18);
  award('MAILBAG',postMask()>0);award('POSTMASTER',postMask()===63);award('ALL_NIGHTS',Object.keys(awards()).length===6)
 }
 function scores(a){
  const rows=Object.values(a);award('DRIVER',rows.some(r=>r.stars===3));
  award('DISPATCH',rows.filter(r=>r.seal).length===8);award('CHIEF',rows.filter(r=>r.stars===3).length===8)
 }
 function home(s,found){
  const n=s.history.length;
  award('SPOOL',n>0);award('MERCY',n>=9);award('RIBBON',n>=18);award('INQUIRY',n===27);
  award('NOCUT',s.history.filter(v=>v.finding===0).length>=24);
  award('MASTER',n===27&&s.history.every(v=>!v.loan));award('CUSTODY',found===31)
 }
 function panelBody(){
  const a=book();
  const dates=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric'});
  return `<p>The railway keeps one service record across all your saves. A full backup includes these badges.</p><div class="srMedals">${table.map(([id,title,desc])=>`<article class="${a[id]?'earned':''}"><span class="dae-pin">${RailPin.draw(id)}${a[id]?'':'<i>'+I('lock',12)+'</i>'}</span><div><strong>${title}</strong><small>${desc}</small><div class="pin-mark">${a[id]?'Earned · '+dates.format(new Date(a[id])):'To earn'}</div></div></article>`).join('')}</div>`
 }
 function sync(){for(const id of Object.keys(book()))window.railway?.award(id)}
 return {table,award,journey,home,scores,book,safe,panelBody,sync}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Medals;

// Instrument faces. Each control is a native button, including the brass
// rocker switches and wagon ends. Hardware has a printed text equivalent.
const Bench=(()=>{
 const W=Works,list=W.range,col=['A','B','C'],unit=v=>' '+v+' t';
 const color=['#ffc16e','#88cabb','#d8987b','#b0bfc0','#d3c7ef','#9dbbdf'];
 const dot='<i class="rb-rivet"></i>';
 const tap=(id,title,body,c='',disabled=false,selected=null)=>btn('wb:'+id,body,'rb-tap '+c,'title="'+title+'" aria-label="'+title+'"'+(selected!==null?' aria-pressed="'+selected+'"':'')+(disabled?' disabled':''));
 const meter=(label,value,lit=false)=>' <span class="rb-reading '+(lit?'is-lit':'')+'"><small>'+label+'</small><b>'+value+'</b></span>';
 const foot=t=>'<div class="rb-caption">'+t+'</div>';
 const glyph=(b,m,i)=>`<svg viewBox="0 0 60 60" aria-hidden="true">
  <g stroke="currentColor" fill="none" stroke-linecap="butt">
  <path d="${['M30 31V0','M29 30H60','M30 29V60','M31 30H0'].filter((_,j)=>b>>j&1).join(' ')}" stroke-width="5"/>
  <path d="${['M30 31V0','M29 30H60','M30 29V60','M31 30H0'].filter((_,j)=>b>>j&1).join(' ')}" stroke-width="1" stroke="#322714" opacity=".6"/>
  </g><circle cx="30" cy="30" r="9.5" fill="#171b19" stroke="#131711" stroke-width="2"/><circle cx="30" cy="30" r="6" fill="${m?'#ffe79c':'#947344'}" stroke="#d3a66a" stroke-width="1"/>
  <path d="M26 34l8-8" stroke="#302c1e" stroke-width="1.8"/><text x="5" y="12" fill="#ece1c6" opacity=".78" font-family="Consolas" font-size="10">${i}</text></svg>`;
 const display=(q,a,selected=-1,mask=0)=>{
  let b='',labels='',w=q.w,h=q.h;
  if(q.t===0){
   const reached=W.linked(q,a);
   labels=meter('Live studs',reached.size+' / '+q.nodes,reached.size===q.nodes)+meter('Output',(a[q.exit]&2)&&reached.has(q.exit)?'On':'Off',reached.has(q.exit)&&a[q.exit]&2);
   b=`<div class="rb-path" style="--cols:${w};--rows:${h}">
   ${a.map((v,i)=>`<div class="rb-socket">${i===q.entry?'<b class="rb-in">IN ▶</b>':''}${v?tap(i,'Turn '+W.row(i,w)+', leads '+['up','right','down','left'].filter((_,j)=>v>>j&1).join(' ') +(reached.has(i)?', live':''),glyph(v,reached.has(i),W.row(i,w)),'rb-screw '+(reached.has(i)?'hot':'')):dot}${i===q.exit?'<b class="rb-out">▶ OUT</b>':''}</div>`).join('')}</div>`+foot('Turn clockwise  /  All studs in series');
  }else if(q.t===1){
   labels=meter('At dock',a.filter(v=>v===3).length,!a.includes(3))+meter('Hook',selected>=0?unit(q.weights[selected]):'Ready');
   b=`<div class="rb-cargo">${q.weights.map((v,i)=>tap('load:'+i,v+' ton load'+(a[i]===3?', at dock':', in '+col[a[i]]),`<span>${v}<small> t</small></span><i>${a[i]===3?'Dock':col[a[i]]}</i>`,'rb-crate '+(a[i]!==3?'stowed':''),false,i===selected)).join('')}</div>
   <div class="rb-bays">${q.totals.map((v,i)=>{
    const items=q.weights.filter((n,j)=>a[j]===i),n=items.reduce((x,y)=>x+y,0);
    return tap('bay:'+i,'Move load to bay '+col[i]+', '+n+' of '+v+' tons',`<strong>${col[i]} <small>${n} / ${v} t</small></strong>
    <div class="rb-tally"><i style="width:${Math.min(100,n/v*100)}%"></i></div>
    <span>${items.length?items.join(' + '):'Empty'}</span>`,'rb-bay '+(n===v?'hot':n>v?'excess':''),selected<0||a[selected]===i)
   }).join('')}</div>`+foot(selected<0?'Select a load above':'Choose a bay to place the load');
  }else if(q.t===2){
   labels=meter('Elapsed',a[2]+' min')+meter('Limit',q.limit+' min',a[2]<=q.limit)+meter('Lamp',a[1]?'Far':'Near',true);
   const can=W.bits(mask)>=1&&W.bits(mask)<=2,min=Math.max(...q.time.map((v,i)=>mask>>i&1?v:0));
   b=`<div class="rb-walk">${[0,1].map(j=>`<div class="rb-shore ${j===a[1]?'torch':''}"><div class="rb-heading">${j?'Far bank':'Near bank'} ${j===a[1]?I('light'):''}</div><div>${q.time.map((v,i)=>((a[0]>>i)&1)===j?tap('walker:'+i,v+' minute walker',I('people',17)+'<b>'+v+'<small> m</small></b>','rb-person',j!==a[1],!!(mask>>i&1)):'').join('')}</div></div>`).join('')}<div class="rb-bridge">${I('bridge',54)}</div></div>
   ${tap('cross',a[1]?'Bring lamp back':'Carry lamp over',`${a[1]?'◀ Return':'Cross ▶'} ${can?' · '+min+' min':''}`,'rb-cross',!can||a[2]+min>q.limit)}
   ${foot(a[2]>=q.limit||min+a[2]>q.limit?'Out of time for that move. Undo or reset.':'One lamp  /  Two walkers at a time')}`;
  }else if(q.t===3){
   const error=a.reduce((s,n,i)=>s+Math.abs(n-q.goal[i]),0);
   labels=meter('Target','– – –')+meter('Error',String(error).padStart(2,'0'),!error);
   const pts=v=>W.signal(v).map((f,k)=>[k*6,83-4*f].join(',')).join(' ');
   b=`<div class="rb-screen"><svg viewBox="0 0 570 166" aria-label="Target dashed white. Current signal green. Error ${error}" role="img"><g stroke="#a0cabe24" stroke-width="1.4">${list(21).map(i=>`<path d="M${i*28.5} 0v166"/>`).join('')}${list(9).map(i=>`<path d="M0 ${i*20.75}h570"/>`).join('')}</g><polyline fill="none" stroke="#a2ffce" stroke-width="3.6" points="${pts(a)}"/><polyline fill="none" stroke="#ffefd0" stroke-width="2.4" stroke-dasharray="6 3" points="${pts(q.goal)}"/></svg></div>
   <div class="rb-faders">${a.map((v,i)=>`<div><label>D${i+1}</label>${tap(i*2,'Lower dial '+(i+1),'−','rb-minus',!v)}<b style="--angle:${v*33-132}deg">${v}</b>${tap(i*2+1,'Raise dial '+(i+1),'+','rb-plus',v===8)}</div>`).join('')}</div>`+foot('Solid green · Live     /     Dashed ivory · Reference');
  }else if(q.t===4){
   labels=meter('Transfer',selected>=0?'From '+col[selected]:'Ready')+meter('Gallons',q.cap[0]);
   b=`<div class="rb-vessels">${a.map((v,i)=>tap('tank:'+i,'Tank '+col[i]+' '+v+' of '+q.cap[i]+', target '+q.goal[i],`<i>${col[i]} <small> / ${q.cap[i]} gal</small></i>
   <div class="rb-tank" style="--ticks:${q.cap[i]};--height:${v*100/q.cap[i]}%;--top:${100-q.goal[i]*100/q.cap[i]}%"><div></div><s></s><span>${v}</span></div>
   <strong>Mark  ${q.goal[i]}</strong>`,'rb-vessel '+(v===q.goal[i]?'hot':''),selected<0?!v:(selected!==i&&v===q.cap[i]),selected===i)).join('')}</div>`+foot(selected<0?'Pick a tank to pour from':'Pour from '+col[selected]+' to which tank?');
  }else if(q.t===5){
   const trains=W.wagons,passed=q.rules.filter(r=>W.constraint(a,r)).length;
   labels=meter('Conditions met',passed+' / '+q.rules.length,passed===q.rules.length);
   b=`<div class="rb-tickets">${a.map((t,i)=>tap('swap:'+i,'Ticket '+(i+1)+' '+trains[t],`<small>0${i+1}</small><strong>${trains[t]}</strong>`,'rb-slip',false,selected===i)).join('')}</div>
   <div class="rb-terms">${q.rules.map(rule=>{
    const [type,i,j]=rule,good=W.constraint(a,rule);
    return `<span class="${good?'good':''}">${good?'✓':'○'} ${trains[i]} ${['before '+trains[j],'immediately before '+trains[j],'in position '+(j+1),'and '+trains[j]+' one apart'][type].replace(' one apart',' with one between')}</span>`
   }).join('')}</div>`+foot(selected<0?'Select any two tickets to exchange them':'Pick a second ticket');
  }else if(q.t===6){
   labels=meter('In position',a.filter((v,i)=>v===q.goal[i]).length+' / '+a.length);
   b=`<div class="rb-lights" style="--cols:${q.w};--rows:${q.h}">
    <div class="rb-target"><div class="rb-heading">Target</div><div>${q.goal.map(v=>`<i class="${v?'lit':''}"></i>`).join('')}</div></div>
    <div class="rb-switches">${a.map((v,i)=>tap(i,'Lamp '+W.row(i,w)+(v?' on':' off')+', target '+(q.goal[i]?'on':'off'),`<i class="${v?'lit':''}"></i><small>${W.row(i,w)}</small>`,'rb-switch')).join('')}</div></div>`+foot('Toggle center and direct neighbors');
  }else if(q.t===7){
   labels=meter('Track A',q.goal.split('').join(' '));
   b=`<div class="rb-yard">${a.map((line,i)=>tap('track:'+i,'Track '+col[i]+' '+(line.split('').join(', ')||'empty')+', '+(q.cap[i]-line.length)+' free',`<strong>${col[i]}</strong><div>${list(q.cap[i]).map(j=>line[j]?`<span class="rb-wagon" style="--paint:${color[line.charCodeAt(j)-65]}">${line[j]}</span>`:'<span class="rb-birth">·</span>').join('')}</div><small>▶</small>`,'rb-track',selected<0?!line.length:i!==selected&&line.length===q.cap[i],i===selected)).join('')}</div>`+foot(selected<0?'Select a track to lift the last wagon':'Place wagon '+a[selected].at(-1)+' on another track');
  }else{
   const counts=W.holes(q,a),marks=counts.filter((v,i)=>v===q.counts[i]).length;
   labels=meter('Columns',marks+' / '+w);
   b=`<div class="rb-bands" style="--cols:${w}"><div class="rb-counts">${q.counts.map((v,i)=>`<b class="${v===counts[i]?'hot':''}">${v}</b>`).join('')}</div>
   ${q.bands.map((band,i)=>`<div class="rb-band">${tap(i*2,'Band '+(i+1)+' left','◀')}<div><small>${i+1}</small>${band.map((c,j)=>`<i class="${band[(j-a[i]+w)%w]?'hole':''}"></i>`).join('')}</div>${tap(i*2+1,'Band '+(i+1)+' right','▶')}</div>`).join('')}
   <div class="rb-counts now">${counts.map((v,i)=>`<b class="${v===q.counts[i]?'hot':''}">${v}</b>`).join('')}</div></div>`+foot('Target above   /   Live count below');
  }
  return `<div class="rb-machine m${q.t}">${dot+dot}<div class="rb-meters">${labels}</div><div class="rb-fixture">${b}</div><div class="rb-bottom">${dot+dot}</div></div>`
 };
 return {display}
})();

/* Playback of the surviving desk wire. Index 45 is cut directly from
   index 36. A canceled line must never start its successor. */
const MonitorWire=(()=>{
 'use strict';
 const sequence=n=>n===16?[36,37,38,39]:n===17?[40,41,42,43,44]:n>=36&&n<=45?[n]:[];
 const piece=(i,l)=>i===16&&l===0?45:i===16&&l>=1&&l<=4?35+l:i===17&&l>=1&&l<=5?39+l:-1;
 const control=(n,title,small=false)=>btn('rt:playwire:'+n,
  '<b class="mw-run" aria-hidden="true"><i></i><i></i></b><span class="mw-label">'+title+'</span><span class="mw-light" aria-hidden="true"></span>',
  'mw-key'+(small?' mw-small':''),'data-wire="'+n+'" aria-pressed="false" aria-label="'+title+'"');
 const talk=(i,l)=>{
  const n=piece(i,l);
  if(n===45)return '<div class="mw-opener">'+control(45,'Exhibit B')+'<span>“The line’s clear. The line’s clear.”</span></div>';
  return n<0?'':'<div class="mw-inline">'+control(n,'Replay',true)+'<span>'+num(l)+' / '+num(sequence(i).length)+' · Desk wire</span></div>'
 };
 const playerBlock=(i,count)=>{
  if((i!==16&&i!==17)||count<sequence(i).length)return '';
  return '<div class="mw-play">'+(i===16?control(45,'Exhibit B'):'')+control(i,'Play the exchange')+'</div>'
 };
 const tableBlock=i=>i===16?
  '<div class="mw-play mw-compare">'+control(45,'Exhibit B')+control(36,'Desk wire')+'</div>':'';
 const last=()=>'<div class="mw-play">'+control(40,'Hear the last request')+'</div>';
 let previous=null,started=0;
 function current(n){
  return all('[data-wire="'+n+'"]').find(b=>b.isConnected&&!b.closest('[inert]'))
 }
 function mark(btn,playing){
  if(!btn)return;
  btn.classList.toggle('mw-active',playing);
  btn.setAttribute('aria-pressed',String(playing));
  const name=btn.querySelector('.mw-label').textContent;
  btn.setAttribute('aria-label',playing?'Stop playback · '+name:name)
 }
 function cancel(){
  if(!previous)return;
  const btn=previous;
  previous=null;
  started++;
  mark(btn,false);
  all('.mw-speaking').forEach(v=>v.classList.remove('mw-speaking'));
  if(Sound.radioPlaying>=36&&Sound.radioPlaying<=45)Sound.stop()
 }
 function play(n,autoplay=false){
  const button=current(n),same=button&&previous===button;
  cancel();
  if(!button||same&&!autoplay||document.hidden)return;
  if(options.muted||options.voice===0||options.volume===0){
   if(!autoplay)announce('Voices are off. Change sound options to play the desk wire.');
   return
  }
  const rows=sequence(n),frame=button.closest('.sr-readback');
  const lines=frame?[...frame.querySelectorAll('.sr-said')]:[];
  const token=++started;
  previous=button;mark(button,true);
  function speak(j){
   if(token!==started||button!==previous)return;
   if(!button.isConnected||button.closest('[inert]')||j>=rows.length||document.hidden){cancel();return}
   if(rows.length>1){
    const active=lines[j];
    for(const line of lines)line.classList.toggle('mw-speaking',line===active);
    if(active&&active.getBoundingClientRect().bottom>innerHeight-60)active.scrollIntoView({block:'nearest',behavior:options.motion?'auto':'smooth'})
   }
   Sound.speak(rows[j],complete=>{
    if(token!==started||button!==previous)return;
    if(!complete||j+1===rows.length)cancel();
    else speak(j+1)
   })
  }
  speak(0)
 }
 function cue(i,d){
  if(d.stage!=='talk')return;
  const n=piece(i,d.line);
  if(n>=0)play(n,true)
 }
 return {talk,playerBlock,tableBlock,last,cancel,play,cue}
})();

/* Last Light, 18 October. Five physical ways to finish a watch. The
   final commitment is already saved. The presses can all be operated
   directly, using the paired control, or from the usual shortcut. */
const LastWatch=(()=>{
 'use strict';
 const trim=v=>Math.round(v*100)/100;
 const each=(n,draw)=>Array.from({length:n},(_,j)=>draw(j)).join('');
 const box=(x,y,w,h,c,r=0,k='none',b=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${k}" stroke-width="${b}"/>`;
 const disc=(x,y,r,c,k='none',w=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${k}" stroke-width="${w}"/>`;
 const ring=(x,y,r,k,w=1)=>disc(x,y,r,'none',k,w);
 const path=(d,c='none',k='none',w=1)=>`<path d="${d}" fill="${c}" stroke="${k}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const g=(t,v,k='')=>`<g transform="${t}" class="${k}">${v}</g>`;
 const at=(x,y,v,k='')=>g('translate('+x+' '+y+')',v,k);
 const spin=(a,v,x=0,y=0)=>g('rotate('+a+' '+x+' '+y+')',v);
 const id=k=>'url(#lw-'+k+')';
 const grad=(name,stops,tone='x')=>`<linearGradient id="lw-${name}" x1="0" y1="0" x2="${tone==='y'?0:1}" y2="${tone==='x'?0:1}">${stops.split(' ').map((k,i,a)=>`<stop offset="${i/(a.length-1)}" stop-color="#${k}"/>`).join('')}</linearGradient>`;
 const brass=id('brass'),copper=id('copper'),cream='#f2dfae',casework=id('paint'),golden='#d79e57',nickel=id('nickel'),chrome=id('chrome'),ebon=id('ebon'),paper=id('paper'),shade=id('shade'),ink='#252527',stain='#261815',black='#0a1111',scarlet='#902a23';
 const txt=(x,y,str,px=15,c=cream,f='mono',weight='bold',space=1,anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${c}" font-size="${px}" font-family="var(--${f})" letter-spacing="${space}" font-weight="${weight}">${str}</text>`;
 const defs=`<defs>
  ${grad('brass','432313 ae6b2c f3c779 996630 764722 9f6933 f4cb7b 653314','d')}
  ${grad('bronze','512e13 b3763f ffd995 f5bc5d 94501d 734223 ab7730 482417')}
  ${grad('copper','522f20 af602d f7c982 a36735 814a1e c99354 452515','y')}
  ${grad('nickel','4a4840 b4ac94 f0e9d3 a09b85 827b6e 595744 9e9b8d e9e2cb 797566','d')}
  ${grad('chrome','343537 e1dbc8 969280 66675f 383832 262427 a0987a','y')}
  ${grad('ebon','111313 394044 252b29 151718 080a0b','y')}
  ${grad('paper','d7bb8c f2ddb3 eedbb6 e4cca0 b49a70','d')}
  ${grad('paint','3d5051 273538 20292e 172123 202727 0c1215','d')}
  ${grad('black','191e21 111719 34383a 141c20 05080a','d')}
  ${grad('knurl','aa9d7e 3c433c 212527 484c40 777769','x')}
  ${grad('crimson','8b3726 e27a44 902d19 6b211a 3a1415','y')}
  ${grad('edge','696253 ede1ab dfb775 885b33 483721 191e1b','y')}
  <radialGradient id="lw-globe" cx=".35" cy=".21" r=".8"><stop stop-color="#fffcda"/><stop offset=".24" stop-color="#ffdd86"/><stop offset=".74" stop-color="#ff9a28"/><stop offset="1" stop-color="#944011"/></radialGradient>
  <radialGradient id="lw-glow"><stop stop-color="#ffbb46" stop-opacity=".86"/><stop offset=".3" stop-color="#ff862b" stop-opacity=".48"/><stop offset="1" stop-color="#ffab43" stop-opacity="0"/></radialGradient>
  <radialGradient id="lw-shade"><stop stop-opacity=".73"/><stop offset=".72" stop-opacity=".47"/><stop offset="1" stop-opacity="0"/></radialGradient>
  <pattern id="lw-grain" width="128" height="124" patternUnits="userSpaceOnUse"><filter id="lw-tooth" x="0" y="0" width="100%" height="100%">
   <feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="3" stitchTiles="stitch" seed="61"/><feColorMatrix type="saturate" values="0"/>
  </filter><rect width="128" height="124" opacity=".16" filter="url(#lw-tooth)"/></pattern>
  <pattern id="lw-mesh" width="8" height="6" patternUnits="userSpaceOnUse"><rect width="8" height="6" fill="#161e1d"/>${disc(2,2,1.5,'#070909','#484539',.89)}${disc(6,5,1.5,'#070909','#484539',.89)}</pattern>
  <pattern id="lw-wire" width="9" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(20)">${box(0,0,9,10,copper)}${box(2,0,3,10,'#401e12bb')}</pattern>
  <filter id="lw-float" x="-25%" y="-30%" width="155%" height="170%"><feDropShadow dx="4.7" dy="9.4" stdDeviation="7" flood-opacity=".61"/></filter>
 </defs>`;
 const float=v=>'<g filter="url(#lw-float)">'+v+'</g>';
 const screw=(x,y,r=6)=>at(x,y,disc(.5,1.9,r+1.5,black)+disc(0,0,r,nickel)+spin((x+y)*37,path('M-'+r*.68+' 0H'+r*.68,'none','#3b372d',r*.29)));
 const fasten=(x,y,w,h,r)=>screw(x,y,r)+screw(x+w,y,r)+screw(x,y+h,r)+screw(x+w,y+h,r);
 const body=(x,y,w,h,color=casework)=>float(box(x,y+5,w,h,id('black'),18,'#191516',5)+box(x,y,w,h,color,16,'#686255',3)+box(x+1,y+2,w-2,h-2,id('grain'),15)+box(x+11,y+11,w-22,h-22,'none',10,'#675d48',1.6)+fasten(x+23,y+24,w-46,h-49,6));
 const insulator=(x,y,r)=>at(x,y,disc(2,4,r+1,black)+disc(0,0,r,brass)+disc(0,0,r*.83,ebon)+ring(0,0,r*.72,'#98825b',1.9)+disc(0,0,r*.55,id('bronze'))+disc(0,0,r*.38,black)+ring(0,0,r*.39,'#241611',4));
 const light=(x,y,k,r=12)=>at(x,y,disc(0,2,r+5,black)+disc(0,0,r+4,brass)+disc(0,0,r+1,ebon)+disc(0,0,r,'#5b3422')+'<g class="lw-glow '+k+'">'+disc(0,0,r*3.6,id('glow'))+disc(0,0,r,id('globe'))+'</g>'+disc(-r*.33,-r*.48,r*.15,'#fff1bb99'));
 const flange=(x,y,w,h,s,px=15)=>box(x,y,w,h,ebon,4,'#988359',1.5)+txt(x+w/2,y+h/2+px*.35,s,px,cream,'sans','bold',1.55);
 const instrumentPanel=(x,y,w,h)=>box(x,y,w,h,'#111714',9,'#14130e',3)+box(x+3,y+3,w-6,h-6,ebon,8,'#757057',1.8);

 const seal=(x,y,c)=>at(x,y,ring(0,0,37,c,2)+ring(0,0,32,c)+ring(0,0,18,c,1.5)+
  each(18,k=>spin(20*k,box(-1,22,2,k%3===0?6:3,c)))+
  txt(0,5,'NCR',12,c,'serif')+box(-49,-2,98,4,c));
 function erratum(){
  // The old typeset sentence and the paper correction meet at the same
  // cap line. One slightly crooked edge survives under the station stamp.
  const corners=each(16,j=>disc(117,107+22*j,4,'#3d2822','#fffbee84')+disc(685,107+22*j,4,'#3d2822','#fffbee84'));
  const first=box(100,49,602,435,'#6d4930',8)+box(97,45,604,435,paper,7)+box(97,45,604,435,id('grain'),7)+corners+
   each(2,i=>box(137+i*527,65,1.33,388,'#67412c8f'))+
   txt(400,103,'NORTH COAST RAILWAY',32,ink,'serif','normal',1.12)+
   txt(400,131,'TRAFFIC OFFICE      /      BULLETIN  47',15,ink,'mono')+
   box(162,147,475,2,ink)+box(162,153,475,.9,ink)+
   txt(182,185,'17 OCT   /   1953',17,ink,'mono','normal',0,'start')+
   txt(622,185,'23.39',17,ink,'mono','normal',0,'end')+
   box(163,199,474,1,ink)+txt(400,241,'Message from the quarry',26,ink,'serif','normal')+
   box(170,272,454,74,'#a8885833')+txt(401,316,'“THE LINE’S CLEAR.”',27,ink,'mono')+
   each(4,j=>box(178,380+j*17,227+j%2*61,1,'#5849387d'))+
   spin(-11,seal(569,406,'#a0332ccc'),569,406);
  const clip=box(300,29,200,45,chrome,8,ink,2)+box(295,35,210,18,nickel,7,ink,2)+
   box(330,63,140,13,brass,3)+box(318,30,167,8,ebon,3)+screw(315,46,6)+screw(485,46,6);
  const mend=box(-256,-55,512,110,'#8c5831',3)+box(-258,-58,512,110,id('paper'),2)+box(-258,-58,512,110,'#f8eab998',2)+
   box(-258,-58,512,110,id('grain'),2)+txt(0,-33,'CORRECTION  •  SET IN FULL',13,scarlet,'sans','bold',3)+
   txt(0,0,'“THE LINE’S CLEAR OF PEOPLE.',23,ink,'mono','bold',.25)+
   txt(0,30,'SEND NOTHING.”',23,ink,'mono','bold',.3)+
   path('M226 52L254 24V52Z','#795543')+path('M226 52L254 24H226Z','#fbeabe');
  return spin(-1.8,float(box(75,30,645,469,'#422e22',11,ink,3)+first+clip),400,255)+
    g('translate(400 421) rotate(4)',float(mend),'lw-piece lw-paper')
 }
 function phone(){
  const chassis=body(77,64,646,390)+
   txt(400,120,'LAST  LIGHT    •    EXCHANGE',24,cream,'serif','normal',2.56)+
   txt(400,149,'N.C.R.    /    SWITCHBOARD   Nº  4',13,golden)+
   each(2,j=>{const x=245+j*310;return instrumentPanel(x-124,181,248,224)+
    flange(x-103,201,206,42,j?'DESK MONITOR':'FAMILY LINE',17)+
    insulator(x,316,45)+light(x+75,270,j?'lw-desk':'lw-fixed',9)+
    txt(x,392,j?'RETURN   /   2':'BOOTH   /   1',14,'#d3c19a')})+
   each(11,j=>box(320+j*16,424,10,5,'#0d1110',2,'#676350',.5));
  const left=path('M246 331 C249 474 106 418 61 496 S-44 692 -18 1120','none','#141209',21)+path('M246 331 C249 474 106 418 61 496 S-44 692 -18 1120','none',id('wire'),12);
  const plug=(x,y)=>at(x,y,disc(0,0,23,'#171a19','#88836f',2)+box(-22,-3,44,74,ebon,17,black,2.4)+
   disc(0,2,19,brass)+disc(0,1,13,ebon)+box(-25,34,50,64,id('black'),8,black,2)+
   each(7,j=>box(-26,39+7*j,52,3,chrome,1.5))+box(-12,98,24,23,brass,3));
  const cord='<path class="lw-cord" fill="none" d="M555 425 C610 561 778 407 800 1140" stroke="#251415" stroke-width="19"/><path class="lw-cord" fill="none" d="M555 425 C610 561 778 407 800 1140" stroke="#8f3f2f" stroke-width="12"/><path class="lw-cord" fill="none" d="M555 425 C610 561 778 407 800 1140" stroke="#daa95a" stroke-width="6" stroke-dasharray="2 5"/>';
  return chassis+left+plug(245,316)+cord+g('translate(555 316)',
   '<g class="lw-tip" opacity="0">'+box(-8,-65,16,80,brass,7)+disc(0,-71,10,brass)+box(-10,-46,20,6,black)+box(-10,-31,20,6,black)+
   '</g>'+float(plug(0,0)),'lw-piece lw-plug')
 }
 const speakers=['Saltglass','Blackpine','Mercy'];
 function desk(){
  const mic=at(401,42,float(box(-64,227,128,29,ebon,6,'#93816a',3)+box(-42,217,84,15,chrome,5)+box(-12,150,24,74,nickel,3)+
    path('M-103 86V151Q-99 192 -43 192H43Q99 192 103 151V86','none',brass,13)+
    box(-87,0,174,171,brass,49,'#463529',3)+box(-79,7,158,157,id('mesh'),44,'#211811',2)+
    each(7,j=>box(-78+(j===0?8:0),23+j*16,j===0?140:156,8,chrome,3))+
    box(-9,3,18,128,brass,4)+flange(-43,128,86,31,'NCR',19)+screw(-103,86,12)+screw(103,86,12)));
  const tray=body(52,243,696,232)+
   each(3,j=>{const x=188+212*j;return at(x,0,
    light(0,292,'lw-call'+j)+
    flange(-86,326,172,36,speakers[j].toUpperCase(),16)+box(-85,384,170,54,'#0c1213',8,'#6b6a59',1.5)+
    at(0,0,box(-73,378,146,48,chrome,7,ink,2)+box(-67,377,134,32,id('paper'),6,ink,1)+txt(0,401,String.fromCharCode(65+j),22,scarlet),'lw-button lw-key'+j)
    ,'lw-station lw-station'+j)});
  return tray+mic
 }


 function recorder(){
  const rim=each(32,j=>spin(j*11.25,path('M-1 -109L-1 -113','none',j%3?'#f0ddaa7a':'#332516',1.35)));
  const wheel=(x,r,d)=>at(x,179,
   disc(4,8,123,'#0c1314')+disc(0,0,119,nickel,black,3)+disc(0,0,111,ebon)+ring(0,0,105,'#908779',1.4)+
   disc(0,0,r,chrome)+each(14,j=>ring(0,0,40+j*(r-40)/14,'#241c1486',1.15))+
   g('rotate(0)',rim+each(3,j=>spin(j*120,
    path('M-19 -27L-30 -100Q-30 -111 -24 -116Q0 -119 24 -116Q30 -111 30 -100L19 -27Z',d===0?nickel:brass,ink,1.5)+
    box(-10,-101,20,38,ebon,9,'#ede1c997')+screw(0,-51,4)))+
    disc(0,0,50,d===0?nickel:brass,'#403222',2)+
    disc(0,0,40,ebon)+ring(0,0,36,'#e7d295',1)+
    txt(1,-23,d?'B  /  1':'L  /  3',10,cream)+txt(1,29,d?'COPY':'WIRE',10,cream)+
    disc(0,0,18,brass)+disc(0,0,13,chrome)+box(-4,-12,8,24,ebon,4),'lw-reel lw-reel'+d));
  const vu=instrumentPanel(116,340,185,106)+box(134,352,149,73,paper,5)+
   path('M151 390Q208 347 268 390','none','#613428',2)+
   each(15,j=>spin(-42+j*6,path('M208 369v'+(j%3?'6':'10'),'none',j>10?scarlet:ink,j%3?1:2),208,454))+
   txt(208,409,'VU',15,ink)+g('rotate(-32 208 424)',path('M208 424L205 382','none','#a32c13',3),'lw-needle')+
   box(178,414,60,13,ebon,5)+box(138,355,144,20,'#fff8df23',4);
  const guide=(x,y)=>disc(x+1,y+1,16,black)+disc(x,y,14,nickel)+disc(x,y,9,black)+screw(x,y,6);
  const deck=body(66,19,668,476)+instrumentPanel(110,45,580,269)+
   box(123,57,553,243,'#1b232477',9)+
   path('M163 192L201 269L351 297L404 296L454 295L556 194','none','#dcd4c4',2.25)+
   wheel(249,95,0)+wheel(550,71,1)+
   box(374,240,52,66,ebon,5,'#777367',3)+box(384,248,32,48,nickel,5)+screw(400,266,7)+
   guide(347,290)+guide(453,290)+vu+
   flange(312,348,148,32,'MONITOR',16)+light(386,408,'lw-live')+
   instrumentPanel(490,342,184,107)+box(517,353,130,82,black,12)+
   g('translate(0 0)',box(524,350,116,80,chrome,8,black,2)+box(523,350,117,59,id('crimson'),7,stain,2)+
    box(531,354,101,4,'#f9d48455',3)+path('M544 371L558 380L544 389Z',cream)+txt(600,387,'PLAY',19,cream,'sans','bold',1.25),'lw-piece lw-play')+
   txt(399,469,'MAGNETIC WIRE    /    TYPE  XII',13,'#b5a88c','mono','normal',2.8);
  return deck
 }
 function bell(){
  const rib=(y,w,h,c)=>path('M'+(-w)+' '+y+'Q0 '+(y+16)+' '+w+' '+y+'v'+h+'Q0 '+(y+h+17)+' '+(-w)+' '+(y+h)+'Z',c,'#422614',1.5);
  const shell='M-203 296 C-99 259 -157 95 -48 86 Q-18 85 -8 77 H8 Q18 85 48 86 C157 95 99 259 203 296 Q216 315 202 324 Q0 381 -202 324 Q-216 315 -203 296Z';
  const top=at(400,0,each(2,j=>at(j?126:-126,0,box(-9,-664,18,706,ebon,1,'#131817',2)+box(-8,-664,3,702,'#98663688',1)))+
   box(-195,17,390,34,id('black'),5,'#6a4c27',2)+box(-190,18,380,12,copper,1)+
   each(8,j=>box(-163+j*46,19,1.5,8,'#fff3aa66'))+
   each(2,j=>at(j?126:-126,0,box(-20,10,40,50,nickel,5,ink,2)+screw(0,36,11)))+
   box(-31,24,62,53,ebon,8,'#64462e',3)+ring(0,64,32,black,22)+ring(0,64,32,brass,16)+box(-16,40,32,53,copper,13,stain,2)+screw(0,56,8));
  const pattern=each(23,j=>at(-108+j*9.8,130-((j-11)**2)/15,
   path('M-5 0L0 7L5 0','none','#532713aa',2.25)+disc(0,-2,1.65,'#faebbbab')));
  const etch=(y,w)=>path('M-'+w+' '+y+'Q0 '+(y+16)+' '+w+' '+y,'none','#311a1188',2)+
   path('M-'+w+' '+(y+2)+'Q0 '+(y+18)+' '+w+' '+(y+2),'none','#fff5a961',1.5);
  const casting=path(shell,id('bronze'),'#372412',2.7)+
    path(shell,id('grain'))+path('M-133 267Q-112 232 -104 178T-69 106Q-85 137 -90 179T-133 267Z','#fff5b340')+
    rib(109,99,9,copper)+pattern+etch(134,114)+etch(212,128)+etch(220,130)+
    rib(256,151,8,id('bronze'))+rib(272,162,5,brass)+rib(302,206,15,id('bronze'))+
    txt(0,191,'N.C.R.',43,'#fce3a895','serif','bold',3.75)+txt(-1,189,'N.C.R.',43,'#512a13cc','serif','bold',3.75)+
    path('M-200 321Q0 291 200 321Q0 372 -200 321Z','#281811','#44281a',2)+
    path('M-182 322Q0 295 182 322Q0 353 -182 322Z','#1b0d0c')+
    path('M-190 326Q0 369 190 326Q118 363 0 356Q-130 363 -190 326Z',id('bronze'));
  // A ship's bell is fixed. The rope and clapper turn inside the lip.
  const rope=path('M0 348 Q-11 368 0 397 T0 451','none','#402017',15)+
    each(21,j=>at(trim(5*Math.sin(j*.27+3.2)),349+j*5,spin(26,box(-6,-4,14,8,j%2?'#aa7650':'#dcac6b',4,'#2e1f11',.8))))+
    box(-14,417,28,37,ebon,5)+each(6,j=>box(-16,418+j*6,32,6,copper,5,stain,.85))+
    each(12,j=>spin(-28+j*5,path('M0 452v30','none',j%2?'#d1a769':'#a07037',3.8),0,452));
  const hammer=box(-9,305,18,52,brass,7)+disc(0,346,29,ebon,stain,3)+
    disc(0,344,27,id('bronze'))+disc(0,353,12,ebon,stain,1.5)+ring(0,366,13,copper,9);
  return top+at(400,1,float(casting)+g('rotate(0 0 201)',rope+hammer,'lw-piece lw-hammer'))
 }

 const labels=['Paste the correction','Unplug the monitor','Take a question','Play the desk wire','Ring the ferry bell'];
 const cues=['Slide the strip up over the short order.','Pull the desk plug down.','Choose the first caller.','Press PLAY to hear both rooms.','Give the rope a pull.'];
 const parts=['Traffic office','Private line','Station circuit','Uncut recording','Saltglass crossing'];
 const desc=['A white strip bears the words “The line’s clear of people. Send nothing.”','Two plugs. The red cord on the right feeds the desk monitor.','Three lamps and a microphone.','Two spools on a 1953 wire recorder.','A brass ship’s bell on a short rope.'];
 const conclusions=['The first of seven hundred.','The booth is private.','You’re on the air.','The end of the wire.','First crossing.'];
 const actions=[erratum,phone,desk,recorder,bell];
 const pick=s=>s?.history?.[26]?.pick;
 const painting=(s,n=pick(s))=>n===2&&s.floor?'hearing'+s.floor:'final'+n;
 function sheet(s,w,art){
  const n=pick(s),keys=n===2?speakers.map((speaker,j)=>
   btn(j?'rt:floor:'+j:'rt:after',speaker,j?'secondary':'primary','aria-label="Give '+speaker+' the floor"')).join(''):
   btn('rt:after',labels[n]+I('arrow',18),'primary');
  return `<section class="sr-after lw-final lw-act${n}" data-scene="${n}">${art}<div class="lw-shade"></div>
   <div class="lw-mat">
    <svg class="lw-drawing" role="img" aria-label="${desc[n]}" viewBox="0 0 800 520" xmlns="http://www.w3.org/2000/svg">${defs}${actions[n]()}</svg>
   </div>
   <div class="lw-copy"><div class="eyebrow sr-cap">18:56<i></i>${parts[n]}</div>
    <h2>${w.name}</h2><div class="lw-lines" aria-live="polite" aria-atomic="true"><p>${w.result}</p></div>
    <div class="lw-help">${cues[n]}</div><div class="lw-buttons">${keys}</div>
   </div></section>`
 }
 let play=null,drag=null;
 const smooth=v=>v*v*(3-2*v);
 const point=(svg,e)=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
 function pose(svg,n,p,choice=0,time=0,moving=false){
  const trans=(name,value)=>svg.querySelector(name)?.setAttribute('transform',value);
  const visible=(name,value)=>svg.querySelector(name)?.setAttribute('opacity',value);
  const turn=(name,value)=>trans(name,'rotate('+trim(value)+')');
  if(n===0)trans('.lw-paper','translate(400 '+trim(421-p*113)+') rotate('+trim(4-p*7)+')');
  if(n===1){
   visible('.lw-desk',p<.25?1:0);
   visible('.lw-tip',clamp((p-.05)*6,0,1));
   const x=555+19*p,y=316+164*p,z=-17*p;
   trans('.lw-plug','translate('+trim(x)+' '+trim(y)+') rotate('+trim(z)+')');
   const a=x-109*Math.sin(z*Math.PI/180),b=y+109*Math.cos(z*Math.PI/180);
   for(const line of svg.querySelectorAll('.lw-cord'))line.setAttribute('d','M'+trim(a)+' '+trim(b)+' C610 '+trim(561+p*135)+' 778 407 800 1140')
  }
  if(n===2)for(let j=0;j<3;j++){
   visible('.lw-call'+j,j===choice||p<.45?1:0);
   trans('.lw-key'+j,'translate(0 '+(j===choice?trim(p*12):0)+')')
  }
  if(n===3){
   visible('.lw-live',p>.4?1:0);
   trans('.lw-play','translate(0 '+trim(p*16)+')');
   if(!reduce()&&moving){
    turn('.lw-reel0',time*.152);turn('.lw-reel1',time*.211+19);
    const sample=Sound.waveform();
    let level=0;
    if(sample)for(let i=0;i<sample.length;i+=4)level+=Math.abs(sample[i]-128);
    trans('.lw-needle','rotate('+trim(-33+Math.min(68,level*.038+p*9+Math.cos(time*.021)*2))+' 208 424)')
   }else{
    turn('.lw-reel0',0);turn('.lw-reel1',19);
    trans('.lw-needle','rotate(-32 208 424)')
   }
  }
  if(n===4){
   const tilt=moving&&!reduce()?33*Math.sin(time*.0066)*Math.exp(-Math.max(0,time-210)*.00195):p*27;
   trans('.lw-hammer','rotate('+trim(tilt)+' 0 201)')
  }
 }
 function bind(s,callback){
  const svg=$('.lw-drawing');
  if(!svg)return;
  const n=pick(s);
  // Hold the possible results in the decoded image cache while the player's
  // hand is on the controls. Avoid a teal placeholder on the cut to dawn.
  const preload=(asset)=>{
   const url=getComputedStyle(document.documentElement).getPropertyValue('--'+asset).match(/media\/[a-zA-Z0-9_\-]+\.webp/);
  if(url){
   const print=new Image();print.src=url[0];
    print.decode?.().catch(()=>{});return print
   }
  };
  svg._morning=preload(painting(s,n));
  if(n===2)svg._hearing=['hearing1','hearing2'].map(preload);
  pose(svg,n,0);
  const release=()=>{
   if(!drag)return;
   if(svg.hasPointerCapture(drag.id))svg.releasePointerCapture(drag.id);
   drag=null;
   if(!play)pose(svg,n,0)
  };
  svg.addEventListener('pointerdown',e=>{
   if(e.button!==0||!e.isPrimary||panel||play||drag)return;
   const pos=point(svg,e);
   if(n===2&&(pos.y<241||pos.y>468||pos.x<72||pos.x>727))return;
   if(n===1&&pos.x<382)return;
   if(n===3&&(pos.x<472||pos.y<311))return;
   e.preventDefault();
   Sound.start(options);
   const j=clamp(Math.round((pos.x-188)/212),0,2);
   drag={id:e.pointerId,y:pos.y,svg,amount:0,j};
   svg.setPointerCapture(e.pointerId);
   if(n===2||n===3)pose(svg,n,.5,j)
  });
  svg.addEventListener('pointermove',e=>{
   if(!drag||drag.id!==e.pointerId||drag.svg!==svg||n===2||n===3||reduce())return;
   const dy=point(svg,e).y-drag.y;
   drag.amount=clamp(dy/[ -113,164,1,1,98 ][n],0,1);
   pose(svg,n,drag.amount)
  });
  svg.addEventListener('pointerup',e=>{
   if(!drag||drag.id!==e.pointerId||drag.svg!==svg)return;
   e.preventDefault();
   const {j,amount}=drag;
   release();
   if(!panel&&!document.hidden)finish(s,callback,n===2?j:0,amount)
  });
  svg.addEventListener('pointercancel',release);
  svg.addEventListener('lostpointercapture',release)
 }


 function cancel(ended=false){
  if(drag){pose(drag.svg,Number(drag.svg.closest('.lw-final').dataset.scene),0);drag=null}
  const state=play;
  if(!state)return;
  play=null;
  const {svg,n,raf,timer,box,copy,help,original,base,title}=state;
  cancelAnimationFrame(raf);
  clearTimeout(timer);
  if(n===3&&Sound.radioPlaying>=36&&Sound.radioPlaying<45)Sound.stop();
  if(!ended||n!==4)Sound.endEffect();
  Sound.quiet(false);
  if(!ended&&svg.isConnected){
   pose(svg,n,0);
   box.classList.remove('lw-busy');
   copy.innerHTML=original;help.textContent=cues[n];base.innerHTML=title;
   if(n===2){
    base.setAttribute('aria-label','Give Saltglass the floor');
    box.querySelectorAll('.secondary').forEach(b=>b.hidden=false)
   }
  }
 }
 function finish(s,callback,j=0,amount=0){
  const svg=$('.lw-drawing'),n=pick(s);
  if(!svg||panel||document.hidden)return;
  if(play){if(performance.now()-play.t>320)play.done();return}
  const box=svg.closest('.lw-final'),base=box.querySelector('[data-do="rt:after"]'),copy=box.querySelector('.lw-lines'),help=box.querySelector('.lw-help');
  const state=play={n,t:performance.now(),svg,base,box,copy,help,original:copy.innerHTML,title:base.innerHTML};
  const alive=()=>play===state&&svg.isConnected&&!panel&&!document.hidden;
  function done(){
   if(!alive())return;
   if(n===2)s.floor=j;
   cancel(true);callback()
  }
  state.done=done;
  function wait(ms,fn){
   clearTimeout(state.timer);
   state.timer=setTimeout(()=>{if(alive())fn()},ms)
  }
  function draw(t){
   if(!alive())return;
   const dt=Math.max(0,t-state.t);
   const p=reduce()?1:amount+(1-amount)*smooth(Math.min(1,dt/[645,445,163,168,257][n]));
   pose(svg,n,p,j,dt+(n===4?amount*150:0),true);
   if(!reduce()&&(dt<750||n===3||n===4))state.raf=requestAnimationFrame(draw)
  }
  const caption=(a,b)=>{copy.innerHTML='<div class="lw-voice">'+esc(a)+'</div><p>'+esc(b)+'</p>'};
  // Play the entire call without the questions or puzzle from Part III.
  // A failed or muted clip has a timed caption in place of the audio.
  function tape(){
   const first=ReturnLine.current(s,16),last=ReturnLine.current(s,17);
   const lines=[...first.lines,...last.lines];
   let segment=-1;
   function line(i){
    if(!alive()||segment===i)return;
    segment=i;
    if(i===lines.length){help.textContent=conclusions[n];wait(1100,done);return}
    const [role,words]=lines[i];
    const silent=Math.max(2200,words.split(/\s+/).length*335+450);
    caption(ReturnBook.people[role][0],words);
    help.textContent=(i<4?'Quarry cut   ·   23:39':'Night office   ·   23:58')+'     /     '+(i+1)+' of 9';
    const next=()=>{
     if(!alive()||segment!==i)return;
     segment=-2;
     if(i===3){
      help.textContent='Night office   ·   23:58';
      caption('Nineteen minutes later','Two wet footsteps on the oilcloth. June takes your hand.');
      Sound.prop(5);
      wait(3160,()=>line(4))
     }else wait(i===4?695:235,()=>line(i+1))
    };
    // Limit a stalled device without advancing a canceled scene.
    wait(12000,next);
    Sound.speak(i+36,ok=>{if(alive()&&segment===i){if(ok)next();else wait(silent,next)}})
   }
   line(0)
  }
  drag=null;
  box.classList.add('lw-busy');
  base.textContent=n===3?'Skip to the morning':'Continue';
  base.removeAttribute('aria-label');
  if(n===2){
   const focused=box.contains(document.activeElement);
   box.querySelectorAll('.secondary').forEach(b=>b.hidden=true);
   if(focused)base.focus({preventScroll:true})
  }
  help.textContent=n===2?speakers[j]+'   ·   '+conclusions[n]:n===3?'Wire running…':n===1?'Disconnecting…':conclusions[n];
  Sound.prop(n);
  draw(state.t);
  if(n===1){
   wait(560,()=>{Sound.quiet(true);help.textContent=conclusions[1];wait(2050,done)})
  }else if(n===3)wait(1120,tape);
  else wait([1700,0,1440,0,2540][n],done)
 }
 return {sheet,bind,finish,cancel,painting}
})();

/* Six places where the operator can do the investigation at the scene.
   The three observations go in the same ledger as the paper account.
   Partial board position is local. Only actual findings are scored. */
const Fieldwork=(()=>{
 'use strict';
 const places={
  2:['company',0,'Hartwell gang','Roll call','Six railway workers wait for a rope on a ledge above the water.'],
  5:['company',1,'Dining car','The check spike','A plate of toast with the crusts cut off. The next plate has extra crusts.'],
  13:['company',2,'Mill office','The gate pail','A row of time cards under a swinging bulb. The mill is flooding.'],
  15:['privateline',0,'South gallery','Water recorder','Moths circle a lamp above the dry walkway beside the flooded gallery.'],
  22:['privateline',1,'Blackpine mill','Across midnight','A trombone lies on a peeling red bench with a rose next to its bell.'],
  26:['privateline',2,'Last Light','Line test','An empty oak telephone booth with a red phone. A lighthouse beam crosses the bay.']
 };
 const has=i=>Object.hasOwn(places,i);
 const gang=[
  ['B. HALL','Ben Hall','“Here. Is that my wife on there? She’s supposed to be off at seven.”'],
  ['R. COLE','Ray Cole','“Here.” He tips his flask toward the rope.'],
  ['F. MORI','Fumio Mori','“Here. Ben got me clear.” A second voice, much farther off. “He got himself clear.”'],
  ['S. DUNN','Sid Dunn','“Here. They want me to go first. Could you take Will? He’s cold.”'],
  ['V. PORTER','Vi Porter','“I’ve got the wire. Can you get somebody to hold the far end?”'],
  ['W. BOYLE','Will Boyle','“I can climb.” The other five start talking at once.'],
  ['E. SHAW','Ed Shaw','Eli cups his hands round his mouth. When the sound comes back it’s still Eli.'],
  ['P. KENT','Pete Kent','You wait for the sound of a hat against the rail. There’s only water.']
 ];
 let memory=null;
 function open(i,d){
  if(!has(i))return null;
  if(!memory||memory.page!==d)memory={page:d,index:i,paper:false,roll:d.read===7?255:d.roll||0,last:-1,turn:0,all:false};
  if(i===2&&d.read===7)memory.roll=255;
  return memory
 }
 const room=()=>!!document.querySelector('[data-field]');
 const reset=()=>{if(memory)Sound.clearPulses();memory=null};
 function score(i,d,n){
  const v=open(i,d);
  if(!v||d.stage!=='desk'||!Number.isSafeInteger(n)||n<0||n>8)return null;
  const prev=d.read;
  let bits=0,fx='key',dots=[];
  v.all=false;
  switch(i){
   case 2:
    v.all=n===8;v.roll|=v.all?255:1<<n;d.roll=v.roll;
    if(v.roll===255)bits=7;
    if(v.all){fx='points';dots=[0,214,428,642,856,1070]}
    else if(n<6)dots=[0];
   break;
   case 5:{
    if(n>2)return null;
    const rank=[0,1,2].find(k=>!(prev>>k&1));
    if(n!==rank)return null;
    bits=1<<n;fx='paper';if(n===1)dots=[18,143];break
   }
   case 13:
    if(n>1||n===1&&!(prev&1))return null;
    bits=n===0?1:6;fx=n===0?'points':'lamp';dots=n===0?[20,95,160,203,229,310,402]:[18,138];break;
   case 15:
    if(n>2)return null;
    bits=7;fx=n===0?'hose':'valve';break;
   case 22:
    if(n!==[0,2,1].find(k=>!(prev>>k&1)))return null;
    bits=1<<n;fx='points';dots=[78];break;
   case 26:
    if(n>2)return null;
    bits=1<<n;fx=['relay','key','lamp'][n];break;
   default:return null
  }
  v.turn++;v.last=n;
  return {bits,fx,dots}
 }
 function sound(i,result,run){
  Sound.clearPulses();if(options.muted)return;
  Sound.fx(result.fx);
  if(i===26&&memory.last===0){
   const a=run.origin.knock||[0,160,565,700];
   Sound.wire(a.map(n=>n+170),1);
  }else if(result.dots.length)Sound.wire(result.dots,2)
 }
 const key=(n,text,cls='',attr='')=>btn('rt:field:'+n,text,cls,attr);
 const row=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const tally=m=>Works.bits(m&7);
 const tick=()=>I('check',16);
 const pointer=()=>I('arrow',17);
 const header=(a,b)=>'<div class="fw-eyebrow"><span>'+a+'</span>'+(b?'<i></i><span>'+b+'</span>':'')+'</div>';
 const notes=(pairs)=>'<dl class="fw-notes">'+pairs.map(([tag,t])=>'<div><dt>'+tag+'</dt><dd>'+t+'</dd></div>').join('')+'</dl>';
 const intro=(who,t)=>'<div class="fw-lead">'+header(who)+'<p>'+t+'</p></div>';
 const last=(t,small='')=>'<div class="fw-how">'+(small?'<b>'+small+'</b>':'')+'<span>'+t+'</span></div>';
 const article=(who,s,tag)=>'<div class="fw-reply">'+header(who,tag)+'<p>'+s+'</p></div>';
 const radio=(active,name)=>'aria-pressed="'+!!active+'" aria-label="'+name+'"';
 const action=(num,text,done=false)=>key(num,text+(done?I('turn',17):pointer()),'fw-act '+(done?'secondary':'primary'));
 function picture(i,d){
  const [sheet,n,site,name,alt]=places[i];
  return `<figure class="fw-picture fw-${i}" role="img" aria-label="${esc(alt)}" style="--vista:var(--${sheet});--vy:${n*50}%"><div class="fw-paint"></div><div class="fw-burn"></div></figure>`
 }
 const rail=(content,mode='')=>`<div class="fw-frame ${mode}"><i class="fw-stud"></i><i class="fw-stud"></i><i class="fw-stud"></i><i class="fw-stud"></i>${content}</div>`;
 const glyph=(name)=>'<span class="fw-emblem" aria-hidden="true">'+I(name,22)+'</span>';
 const wrap=(v,content)=>`<svg class="fw-drawing" role="presentation" aria-hidden="true" viewBox="0 0 720 ${v}" xmlns="http://www.w3.org/2000/svg"><defs>
 <linearGradient id="fw-brass" x1="0" y1="0" x2=".25" y2="1"><stop stop-color="#633c20"/><stop offset=".2" stop-color="#e3b367"/><stop offset=".36" stop-color="#fff1b7"/><stop offset=".59" stop-color="#cd9652"/><stop offset=".88" stop-color="#694122"/><stop offset="1" stop-color="#be8c53"/></linearGradient>
 <linearGradient id="fw-iron" x1="0" y1="0" x2=".3" y2="1"><stop stop-color="#78888a"/><stop offset=".18" stop-color="#ece6cd"/><stop offset=".41" stop-color="#a8afaa"/><stop offset=".66" stop-color="#37403e"/><stop offset=".83" stop-color="#7b847d"/><stop offset="1" stop-color="#30393a"/></linearGradient>
 <linearGradient id="fw-paint" x1="0" y1="0" x2=".65" y2="1"><stop stop-color="#428898"/><stop offset=".26" stop-color="#23668a"/><stop offset=".59" stop-color="#15476f"/><stop offset="1" stop-color="#0b2d4d"/></linearGradient>
 <linearGradient id="fw-page" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#aa8e63"/><stop offset=".066" stop-color="#e2cfac"/><stop offset=".48" stop-color="#fff2d2"/><stop offset=".85" stop-color="#ebd6ad"/><stop offset="1" stop-color="#a49473"/></linearGradient>
 <radialGradient id="fw-gem" cx=".3" cy=".27" r=".78"><stop stop-color="#faffdc"/><stop offset=".2" stop-color="#b5ebc4"/><stop offset=".7" stop-color="#2e9e8e"/><stop offset="1" stop-color="#115244"/></radialGradient>
 </defs>${content}</svg>`;
 const tag=(x,y,name,size,color='#f0e2bf',extra='')=>`<text x="${x}" y="${y}" style="font:700 ${size}px var(--mono);letter-spacing:1px" text-anchor="middle" fill="${color}" ${extra}>${name}</text>`;
 const pin=(x,y,r=6)=>`<g transform="translate(${x} ${y}) rotate(${(x+y)*7%180})"><circle cy="1" r="${r+1}" fill="#050909"/><circle r="${r}" fill="url(#fw-iron)"/><path d="M${-r*.78},0H${r*.78}" stroke="#342319" stroke-width="${r*.34}"/></g>`;
 function crew(v,d){
  const done=d.read===7,who=gang[v.last];
  const face=`<div class="fw-register">
   ${gang.map(([name,long],n)=>{
    const on=v.roll>>n&1;
    return key(n,`<i class="fw-bulb"></i><span><b>${name}</b><small>${n<6?'Night':'Early'} &nbsp;·&nbsp; ${on?(n<6?'Here':'Silent'):'– – –'}</small></span>`,'fw-tag '+(on?(n<6?'here':'away'):'')+(n===v.last?' picked':''),
      radio(on,long+' · '+(n<6?'night shift':'early shift')+(on?(n<6?' · answered':' · no answer'):''))+` style="--wait:${v.all?n*.19:0}s"`)
   }).join('')}</div>`;
  const count=Works.bits(v.roll);
  return [rail(face,'fw-green')+`<div class="fw-base">${header('Hartwell',count+' / 8 called')+action(8,done?'Call again':count?'Call the rest':'Call the roll',done)}</div>`,
   who?article(who[1],who[2],v.last<6?'On the ledge':'No answer'):
    done?article('Eli Saye','“Sid wants Will to go first. Will wants me to see if there’s anything I can do for Sid.”','The Narrows'):
    intro('Eli Saye','“You read the names. I’ll give you a knock for each one I can see.”'),
   done?notes([['Payroll','Six night rates. Two on mornings. The night gang wear a little moon on their hard hats.'],['Tool cage','Two dry lunches. Both shift keys are gone. Neither morning worker has drawn pay.']]):
    last('Call a name to check that person, or run the whole list. Watch for a light and an answer.','Rope signal')];
 }

 function diner(v,d){
  const stack=[['418','Soup','Hold for noon','2 bowls · send rolls'],['417','Toast','Save crusts for Ed','2 coffee · 1 milk'],['416','Apple pie','Wrap for the road','No fork']],
   count=tally(d.read),done=count===3;
  const next=stack.findIndex((t,n)=>!(d.read>>n&1));
  const tickets=stack.map(([id,item,note,order],n)=>{
   const show=d.read>>n&1;
   return `<div style="--rot:${[-2.6,1.94,-1.1][n]}deg" class="fw-slip ${show?'read':''} ${v.last===n?'new':''}"><div><small>D. Loomis</small><b>№ ${show?id:'—'}</b></div>
   ${show?`<strong>${item}</strong><em>${note}</em><span>${order}</span>`:'<span class="fw-hole"></span><em>On the spike</em>'}</div>`
  }).join('');
  const quotes=['“You can tell a Mercy bowl by the lip. They’ve got these little rests for a spoon.”','“First time I put both breakfasts on one bill. Ed cut it down the middle.”','“Apple pie at six. That’s a night man’s supper.”'];
  return [rail(`<div class="fw-slips">${tickets}</div>`,'fw-oak')+`<div class="fw-base">${header('Top first',count+' / 3 lifted')+(done?'<span class="fw-logged">'+tick()+' Spike clear</span>':action(next,count?'Lift next check':'Lift the top check'))}</div>`,
    count?article('Della Loomis',quotes[v.last>=0?v.last:count-1],'At the counter'):intro('Della Loomis','“Last call on top. Go easy, I’ve had to sharpen that thing twice this month.”'),
    notes([['06:08','Blackpine depot. One minute.'],['06:51','Quarry siding. Four minutes.'],['07:24','Mercy kitchen. A call about lunch.']])+last('Della spikes each order as the call comes in. She never changes the order on the spike.','Phone log')];
 }
 function token(n,washer,x,y,angle,from,kind){
  const spin=(n%4+1)*43;
  return `<g transform="translate(${x} ${y})"><g class="fw-disc ${kind}" style="--dx:${from[0]-x}px;--dy:${from[1]-y}px;--f:${-spin}deg;--wait:${(n%7)*.043}s"><g transform="rotate(${angle})">
   <ellipse rx="21" ry="21" cx="-2" cy="3" fill="#0007"/>
   <circle r="20" cy="2" fill="${washer?'#373f41':'#714221'}" stroke="#221d18"/>
   <circle r="20" fill="${washer?'url(#fw-iron)':'url(#fw-brass)'}" stroke="#362614"/>
   <circle r="17.2" fill="${washer?'none':'url(#fw-paint)'}" stroke="${washer?'#55594f':'#f7d79b'}" stroke-width=".65"/>
   ${washer?'<circle r="10.7" fill="#31261b" stroke="#e7e4ce" stroke-width="1.75"/><circle r="8" fill="#100e0b"/>':
   `<path d="M-12-4v8m24-8v8M-7 13l4 1M10-9l2 2" stroke="#daa952" fill="none"/>
   <circle r="2.5" cy="-11.5" fill="#241912" stroke="#e3b25b" stroke-width="1.27"/>
   ${tag(0,6,String(n+31),12,'#f7d695')}`}
  </g></g></g>`
 }
 function mill(v,d){
  const sorted=d.read===7,spilled=!!(d.read&1);
  const points=n=>[50+((n*11)%23%8)*54+Math.sin(n*5)*6,44+Math.floor((n*11)%23/8)*58+Math.cos(n*9)*7];
  const rack=wrap(206,`<rect x="9" y="10" width="702" height="186" rx="13" stroke="#c39757" stroke-opacity=".53" stroke-width="3" fill="#0f191b"/>
    <rect x="20" y="22" width="453" height="161" rx="6" stroke="#a8906c66" stroke-width="1" fill="#1a2626"/>
    ${row(25,n=>`<g transform="translate(${57+n%9*48} ${52+Math.floor(n/9)*50})"><circle cy="-1" r="21" fill="#425050"/><circle cy="1" r="21.5" fill="#0b1414"/><circle r="18" fill="#151d1e"/></g>`)}
    <g transform="translate(490 24)">
    <rect width="205" height="155" rx="4" fill="#272320" stroke="#776341" stroke-width="3"/>
    <path d="M36 2V56M90 2V56" stroke="#070d0c" stroke-width="29" transform="translate(39 18)"/>
    <path d="M36 2V36a27 27 0 0 0 54 0V2" fill="none" stroke="#b04c3b" stroke-width="22" transform="translate(39 18)"/>
    <path d="M36 2V25M90 2V25" stroke="url(#fw-iron)" stroke-width="22" transform="translate(39 18)"/>
    ${tag(101,139,'WASHERS',16,'#d5ae70')}</g>
    ${spilled?row(23,j=>{
      let from=points(j),pos=sorted?(j<21?[57+j%9*48,52+Math.floor(j/9)*50]:[565+(j-21)*54,52]):from;
      return token(j,j>20,...pos,sorted?Math.sin(8*j)*9:Math.sin(j*4)*75,sorted?from:[345,-38],v.turn?'motion':'')
    }):''}
    ${!spilled?`<g transform="translate(236 85) rotate(-4)">
     <rect x="-179" y="-28" width="358" height="78" rx="8" fill="#0009"/>
     <rect x="-176" y="-32" width="352" height="78" rx="5" fill="url(#fw-brass)" stroke="#b28d51" stroke-width="3"/>
     <rect x="-168" y="-25" width="336" height="64" rx="4" fill="none" stroke="#674223" stroke-width="1.8"/>
     ${pin(-151,6)}${pin(151,6)}${tag(0,0,'BLACKPINE MILL',20,'#382410')+tag(0,22,'25 CHECKS OUT',16,'#392811')}</g>`:''}`);
  return [rail(rack,'fw-wood')+`<div class="fw-base">${header('Gate 3',sorted?'21 blue · 2 nickel':spilled?'23 pieces':'25 issued')+action(spilled?1:0,sorted?'Sort again':spilled?'Pass the magnet':'Tip the pail',sorted)}</div>`,
   sorted?article('Arthur Bell','“Two washers. Off the bottom hinge. I was going to fix that gate after supper.”'):
   spilled?article('Arthur Bell','“Rosa’s got a magnet on her little train. Let me see if I can get it off.”'):intro('Arthur Bell','“He says twenty-three of them got out. I want you to put your hand in the pail and see what he’s counting.”'),
   notes([['Issued','Twenty-five blue brass tokens. One per person. Drop yours into the gate to get out.'],['Chalkboard','Three men at the inside walkway. A girl at the clock. Four riggers outside.']])+
    (spilled?last(sorted?'Twenty-one painted discs and two plain washers.':'The magnet will draw out the nickel washers.','Sorting tray'):'')];
 }

 function water(v,d){
  const show=d.read===7,solo=show&&v.last>0?v.last:0;
  const plots=wrap(225,`<defs><clipPath id="fwRoll"><rect x="23" y="10" width="674" height="205" rx="5"/></clipPath></defs>
   <g clip-path="url(#fwRoll)">
    <rect x="18" y="9" width="684" height="209" fill="url(#fw-page)"/>
    ${row(37,n=>`<path d="M${38+n*18} 10v205" stroke="#9f6341" opacity="${n%5?.17:.4}"/>`)}
    ${row(13,n=>`<path d="M12 ${13+n*17}h695" stroke="#9c6949" opacity="${n%3?.18:.44}"/>`)}
    ${row(2,n=>row(10,j=>`<rect x="${32+n*646}" y="${14+j*21}" width="10" height="9" rx="2" fill="#342519" stroke="#976b40" stroke-width="1"/>`))}
    ${[0,1,2,3,4].map((n)=>tag(105+n*126,199,['23:08','23:10','23:12','23:14','23:16'][n],16,'#463421')).join('')}
    <path d="M357 27v151" stroke-dasharray="5 3" stroke="#7e3023" stroke-width="2"/>
    <path d="M50 84H218L225 87L233 83L237 84H294L300 86L305 84H346L355 84L397 85L419 83L426 84H672" fill="none" stroke="#b34222" stroke-width="4" pathLength="1" opacity="${solo===2?.22:1}" class="fw-pen ${show?v.last===0?'drawing':'':'waiting'}"/>
    <path d="M50 56L63 54L72 56L140 55L164 59L174 55L275 55L288 58L320 58L328 66L345 69L352 75L361 76L381 98L398 101L412 117L434 117L440 122L447 121L463 131L485 144L493 141L514 146L546 149L564 151L620 150L632 152H672" fill="none" stroke="#135673" stroke-width="4.4" pathLength="1" opacity="${solo===1?.18:1}" class="fw-pen ${show?v.last===0?'drawing':'':'waiting'}"/>
    ${show?`<g class="${v.last===0?'fw-written':''}">${tag(558,75,'QUARRY',18,'#973f22')+tag(559,139,'GALLERY',18,'#174458')}</g>`:tag(360,147,'SOUTH  /  TWO PENS',19,'#6e4f31')}
   </g>
   <g fill="url(#fw-iron)" stroke="#03080a" stroke-width="1.6"><rect x="6" y="6" width="22" height="212" rx="5"/><rect x="692" y="6" width="22" height="212" rx="5"/></g>
   ${row(2,j=>row(2,k=>pin(17+686*j,27+k*172)))}
   <path d="M345 7h24l-12 18zM345 217h24l-12-18z" fill="#7d2822" stroke="#fecca9" stroke-width=".8"/>`);
  return [rail(plots,'fw-green')+`<div class="fw-base">${show?`<div class="fw-smallgroup">${[1,2].map(k=>key(k,['','Quarry','Gallery'][k],'fw-isolate '+(solo===k?'lit':''),radio(solo===k,k===1?'Isolate quarry pen':'Isolate gallery pen'))).join('')}</div>`:header('Key on loan','L. Venn')}${action(0,show?'Both pens':'Run the chart',show)}</div>`,
    show?article('Nell Ward','“We got out by the river door. The other passage was dry and full of little white moths.”','Nurse’s return'):
      intro('Ira Moss','“There are two colors of ink in that thing. Can you tell me what happened at twelve past?”'),
    notes([['Upper sluice','Sends water into the quarry.'],['Lower sluice','Drains the gallery to the river.']])+(show?
       last('The gallery level is falling. Water in the quarry stays level. The wheelhouse key is out to L. Venn.','23:12'):last('Compare the water on each side of the wheelhouse.','Recorder 3'))];
 }
 function clock(v,d){
  const mask=d.read,nt=tally(mask),show=mask===7,next=[0,2,1].find(k=>!(mask>>k&1));
  const marks=[[0,'17 OCT','23:41','D. LOOMIS','OUT'],[2,'17 OCT','23:59','L. VENN','DEATH'],[1,'18 OCT','00:18','RELIEF','LOAN']];
  const faces=marks.map(([k,date,hour,who,verb],j)=>{
   const yes=mask>>k&1;
   return `<div class="fw-impression ${yes?'fw-live':''} ${yes&&k===v.last?'wet':''}">
    <span>${['Clock card','Certificate','Knife chit'][j]}</span>
    <div><b>${date}</b><strong>${hour}</strong><small>${verb}</small></div><em>${who}</em></div>`
  }).join('');
  const result=nt===0?intro('Della Loomis','“The minute hand used to stick. Sometimes you’d have to thump it with your lunch. It always got the day right.”'):article('Della Loomis',
    ['','“I went straight over to the kitchen. I was peeling apples six minutes after that.”','“I asked the girl in the office where you put ‘about’ on one of these. She said there wasn’t a place.”','“I had to have that knife back. It was my father’s. You think I wouldn’t remember who I lent it to?”'][v.last>=0?[0,2,1].indexOf(v.last)+1:nt],'Blackpine');
  return [rail(`<div class="fw-timecard"><div class="fw-strap"></div><div class="fw-stubs">${faces}</div></div>`,'fw-oak')+
   `<div class="fw-base">${header('Press 06',nt+' / 3 copies')+(show?'<span class="fw-logged">'+tick()+' Next day</span>':action(next,['Print the clock card','Add the certificate','Stamp the loan'][nt]))}</div>`,
    result,nt?notes([...(mask&1?[['Mill card','Len brings towels at 22:24. Della clocks out at 23:41 and goes to the relief kitchen.']]:[]),
     ...(mask&4?[['Certificate','The railway gives Len’s time of death as 23:59.']]:[]),
     ...(mask&2?[['Loan','At 00:18 a wet-haired porter with a lamp borrows a paring knife. Only survivors reached this kitchen after midnight.']]:[]) ]):last('Compare the last shift with the following morning. Pull the three impressions in order.','17–18 October 1953')];
 }
 function tel(v,d,origin){
  const n=v.last,mask=d.read,returning=n===0;
  const data=origin.knock||[0,160,565,700],span=Math.max(680,data.at(-1)+210);
  const list=[['Stations','Waiting rooms','All the speakers in the waiting rooms. When someone there answers, only the operator can hear.'],['Rail','Signal wire','A voice on this wire can move a train. Mara has taken out the key.'],['Family','Booth next door','One red phone on the other side of the glass. Nothing comes back to your headset.']];
  const fig=wrap(105,`<rect x="7" y="5" width="705" height="95" rx="11" fill="#08100f" stroke="#c09758" stroke-width="2"/>
    <rect x="18" y="14" width="684" height="75" rx="6" fill="#0f2625" stroke="#294d45" stroke-width="2"/>
    ${row(23,j=>`<path d="M${32+29.8*j} 20v62" stroke="#7ed0a62d" stroke-dasharray="3 3"/>`)}
    ${row(4,j=>`<path d="M25 ${28+j*15}h668" stroke="#7ed0a632" stroke-dasharray="3 3"/>`)}
    <path d="M25 53H695" stroke="${n===1?'#986249':'#69c2a5'}" opacity=".7"/>
    ${returning?data.map(t=>`<path class="fw-trace" style="--wait:${(170+t)/1000}s" d="M${52+615*t/span} 53l3 -15l4 31l4 -48l4 56l4 -24" stroke="#bbffd5" stroke-width="2.8" fill="none"/>`).join(''):tag(362,44,n===2?'NO RETURN':n===1?'KEY OUT':'RECEIVE',19,n===1?'#fab689':'#99d3be')}
    ${pin(15,13,4)+pin(704,13,4)+pin(15,92,4)+pin(704,92,4)}`);
  const buttons=list.map(([name,k,t],j)=>key(j,`<i class="fw-cap"><i></i></i><span>${name}<small>${mask>>j&1?'✓ Tested':k}</small></span>`,'fw-jack jack-'+j+(n===j?' fw-live':'')+(mask>>j&1?' tried':''),radio(mask>>j&1,'Test '+name+' · '+k))).join('');
  const quote=n===0?article('Ira Moss',origin.knock?'“That’s your knock. I got it back as far as the ticket office.”':'“I heard that one twice. Once under my hand and once off the windows.”'):
    n===1?article('Mara Holt','“If that one rings I’m going home. The key’s in my tea.”'):
    n===2?article('Ira Moss','“Try it again if you like. I can see you pressing it. I can’t hear you.”'):
    intro('Ira Moss','“Try each key. Only one of these lines will keep a confidence.”');
  return [rail(fig+`<div class="fw-bank">${buttons}</div>`,'fw-green')+`<div class="fw-base">${header(origin.knock?'Your ward signal':'Test pulse',data.length+' taps')}<span class="fw-logged">${tally(mask)} / 3 lines</span></div>`,
   quote,tally(mask)?notes(list.flatMap(([l,h,t],j)=>(mask>>j&1)?[[l,t]]:[])):last('A returning knock leaves a trace. Check all three keys. The private circuit never feeds the operator’s headphones.','Operator return')];
 }

 const tasks={2:crew,5:diner,13:mill,15:water,22:clock,26:tel};
 function render(i,d,g,run,answers){
  const v=open(i,d);if(!v||v.paper)return '';
  const [instrument,dialogue,summary]=tasks[i](v,d,run.origin);
  const [,,site,name]=places[i],done=d.read===7;
  const copy=btn('rt:fieldpaper','Paper file','bare fw-file');
  return `<section class="fw-scene fw-scene-${i} ${reduce()?'still':''}" data-field="${i}">
    <div class="fw-lens">${picture(i,d)}<div class="fw-work">${instrument}</div></div>
    <div class="fw-case">
     <div class="fw-head">${header(site,'File '+String(i+1).padStart(2,'0'))}
       <div class="fw-opts">${copy}${btn('rt:transcript','Notes','bare fw-file')}</div>
     </div>
     <h2>${name}</h2>
     <div class="fw-heard" aria-live="polite" aria-atomic="true">${dialogue}${summary}</div>
     ${done?answers:`<div class="fw-pending">${glyph('log')}<h4>${g.query[0]}</h4></div>`}
    </div>
   </section>`
 }
 const usePaper=(i,d)=>{const v=open(i,d);if(v)v.paper=!v.paper};
 return {has,open,score,sound,render,reset,usePaper,room}
})();

// The return desk lives inside the main application. It shares typography,
// the sound engine and controls with the night desk, with separate save slots.
const Shift=(()=>{
 const B=ReturnBook,R=ReturnLine,W=Works;
 const romans=['II','III','IV'],letters=['A','B','C','D','E'];
 const key=i=>'return'+i,bak=i=>'previous'+i;
 const get=i=>{const a=read(key(i));if(R.valid(a))return a;const b=read(bak(i));return R.valid(b)?b:null};
 const copy=a=>JSON.parse(JSON.stringify(a));
 const crew=id=>B.people[id];
 const cap=(a,b='')=>`<div class="eyebrow sr-cap">${a}${b?'<i></i>'+b:''}</div>`;
 const face=id=>`<span class="sr-face" style="--picture:var(--${NightAlbum.sheet(id)});${id===17?'background-size:100% 100%;':''}background-position:${id%3*50}% ${Math.floor(id%9/3)*50}%" role="img" aria-label="${crew(id)[0]}"></span>`;
 const where=i=>B.where[i][0],act=i=>Math.floor(i/9),chapter=i=>B.acts[act(i)],part=i=>romans[act(i)];
 const sky=i=>`--vista:var(--${B.art[Math.floor(i/3)]});--vy:${i%3*50}%`;
 const sigil=()=>`<div class="sr-sigil">${mark}<b>${I('train',24)}</b></div>`;
 const kind=i=>act(i)===1?'film':'wire';
 const field=(sym,val,label,t='')=>`<div class="sr-field ${t}">${I(sym,18)} <b>${val}</b><small>${label}</small></div>`;
 const stripe=(a,b,c)=>`<div class="sr-id">${cap(a)}<div class="sr-heading"><strong>${b}</strong><span>${c}</span></div></div>`;
 const snd=t=>{if(!options.muted)Sound.fx(t)};
 const b=(op,t,cl='secondary',disabled=false,label='')=>btn('rt:'+op,t,cl,(disabled?'disabled ':'')+(label?'aria-label="'+esc(label)+'" title="'+esc(label)+'"':''));
 const ok=(op,t)=>b(op,t+I('arrow',18),'primary');
 const oneline=(v,small)=>`<span><strong>${v}</strong>${small?'<small>'+small+'</small>':''}</span>`;
 const showTime=t=>Math.floor(t/60)+'m '+String(Math.floor(t%60)).padStart(2,'0')+'s';
 const available=i=>{let t=get(i);return t&&(t.history.length<27||t.after)?t:null};
 const countMask=()=>{let v=read('finals',0);return Number.isInteger(v)&&v>=0&&v<=31?v:0};
 const last=()=>{let n=read('returnPick',0);return Number.isInteger(n)&&n>=0&&n<=2?n:0};
 const pending=()=>read('currentPart',0)===1&&available(last());
 const endArt=i=>`<div class="sr-art epilogue end-pic-${i}" aria-label="${B.titles[i]}" role="img" style="--vista:var(--${LastWatch.painting(run,i)})"></div>`;
 const visual=(i,k='')=>`<div class="sr-art ${k}" aria-label="${where(i)}" role="img" style="${sky(i)}"></div>`;
 const preview=s=>s.history.length===27?B.titles[s.history.at(-1).pick]:part(s.history.length)+' · '+where(s.history.length);
 const sid=i=>`${part(i)}&nbsp; / &nbsp;${num(i%9+1)}`;
 let run=null,practice=null,flash='',tip='',check=-1,selected=-1,mask=0,started=0;
 let pendingOrigin=null,pendingFile=null,choiceSlot=0,protectedSlot=-1;
 function clear(){check=-1;selected=-1;mask=0;tip='';flash=''}
 function time(){
  let t=performance.now();
  if(started&&run&&!document.hidden&&!panel&&!cabSession&&run.history.length<27)run.time+=Math.max(0,Math.min(5,(t-started)/1000));
  started=t
 }
 setInterval(time,1200);
 function save(){
  if(!run)return;
  time();run.saved=Date.now();const j=run.index;
  write(key(j),run);write('returnPick',j);write('currentPart',1);
  if(!local&&!$('#saveNotice'))announce('Temporary session. Export your shift from the pause menu.')
 }
 function seat(data,direct=false){
  if(!R.valid(data))return;
  if(panel)dismiss(true);
  if(s)saveNight();
  s=null;p=null;practice=null;run=copy(data);view='return';clear();
  Sound.stop();stopSeek();clearTimeout(tuneTimer);cancelAnimationFrame(anim);drawing=null;
  document.body.classList.add('onReturn');started=performance.now();save();render();
  if(direct||run.history.length%9===0&&run.history.length<27&&!run.after&&run.now.stage==='talk'&&!run.now.line)openPanel('srAct')
 }
 function saveNight(){if(s){s.saved=Date.now();write('slot'+slot,s)}}
 function leave(){
  Fieldwork.reset();LastWatch.cancel();
  if(panel)dismiss(true);
  if(run)save();
  run=null;practice=null;clear();document.body.classList.remove('onReturn');
  s=null;showMenu();window.scrollTo(0,0)
 }
 function nextAct(){
  delete run.cab;run.after=false;clear();save();render();
  if(run.history.length&&run.history.length<27&&run.history.length%9===0)openPanel('srAct');
  else if(run.history.length===16)MonitorWire.cue(16,run.now)
 }
 const scene=()=>run?R.active(run):0;
 function handover(i){
  const h=run.history[i],before=R.context(run,i,true).coin,way=R.current(run,i).ways[h.pick];
  const closing=before-way.cost+R.reward(i,h.finding===0,h.ride),carry=Math.min(1,closing),next=R.context(run,i+1,true).coin;
  return {closing,note:closing+' '+kind(i)+' left · '+(carry?'1 carried over':'none carried over')+' + '+(next-carry)+' issued → '+next+' '+kind(i+1)}
 }
 function header(i,x){
  const pr=practice,done=run?.history.length===27;
  return `<header class="sr-top">
   <div class="sr-track">${b('pause',pr?I('back',22):mark,'sr-brands',false,pr?'Back to the shop':'Pause journey')}
   ${pr?stripe('North Coast Railway','Practice shop',num(pr.t+1)+' / 09'):stripe('Part '+part(i)+' · '+chapter(i)[0],where(i),B.where[i][1])}</div>
   <div class="sr-stats">${pr?field('check',clears(),'cleared'):
    field('people',x.pax,'carried')+field('log',x.proof+Number(!run.after&&!done&&run.now.finding===0),'findings')+(done?'':field(act(i)===1?'tape':'parts',run.after&&(i===8||i===17)?handover(i).closing:x.coin,kind(i),'stock'))}</div>
   <div class="sr-tools">${!pr?b('journal',I('log')+'<span>Night book</span>','sr-tour',false,'Open night book (J)'):''}
   ${soundButton()}${(applePhone?'':webTool())}${b('pause',I('pause',20),'iconbutton',false,'Pause and options (Esc)')}</div>
  </header>`
 }
 function lip(i,phase){
  const n=['talk','reply'].includes(phase)?0:['desk','verdict'].includes(phase)?1:phase==='machine'?2:3;
  return `<div class="sr-lip">
    <span>${sid(i)} <i class="pipe"></i> ${chapter(i)[1]}</span>
    <div>${['Listen','Inspect','Operate','Decide'].map((v,j)=>`<span class="${j<n?'sent':n===j?'now':''}">${j<n?I('check',14):'<i></i>'}${v}</span>`).join('')}</div>
    <span class="sr-save">${local?I('save',15)+' Saved':'Temporary'}</span></div>`
 }
 function speak(id,t,tools='',i=0,n=0){
  return `<div class="sr-voice" aria-live="polite" aria-atomic="true">${Studio.pin(id,i,n)}<div>${cap(crew(id)[0],crew(id)[1])}<p>“${t}”</p>${tools}</div></div>`
 }
 function dialogue(i,g,d){
  let answer=d.stage==='reply',asking=!answer&&d.line===g.lines.length+1;
  const row=answer?g.ask[d.asked].slice(1):g.lines[d.line];
  const talk=asking?`<div class="sr-prompts">${cap(i===26?'One last question':act(i)===1?'Choose which account to follow':'You have time for one question')}<div>
   ${g.ask.map(([v,id],j)=>b('ask:'+j,face(id)+oneline(v,crew(id)[0])+I('arrow',17),'sr-ask')).join('')}</div></div>`:
   (d.line===0&&!answer?`<div class="sr-opener">${cap('Stop '+num(i%9+1),where(i))}<h2>${g.title}</h2><p>${g.lead}</p>${MonitorWire.talk(i,0)}</div>`:speak(...(answer?row:g.lines[d.line-1]),answer?'':MonitorWire.talk(i,d.line),i,answer?12+d.asked:d.line-1));
  const status=asking?'':`<div class="sr-talk-controls"><div class="sr-dots">${[...g.lines,0].map((v,j)=>`<i class="${j<=d.line?'lit':''}"></i>`).join('')}</div>
   ${!answer&&d.line<=g.lines.length?b('readall','Full exchange','bare'):''}${ok('next',answer?'Inspect evidence':d.line===0?(i===16?'Play desk wire':i===17?'Listen in':'Open the book'):d.line===g.lines.length?'Respond':'Continue')}</div>`;
  return `<section class="sr-talk ${asking?'sr-asking':''}">${visual(i)}<div class="sr-overlay"></div>
   <div class="sr-scenic">${d.line||answer?`<div>${cap(where(i),chapter(i)[1])}<h3>${g.title}</h3></div>`:'<i></i>'}
   ${b('view',I('compass',17)+'<span>View scene</span>','sr-photo',false,'View the whole scene')}</div>
   <div class="sr-cue">${talk}${status}</div></section>`
 }
 function pageIntro(i,g,sub){
  return `<div class="sr-case-title">${cap(sub,'File '+num(i+1))}<h2>${g.title}</h2></div>`
 }
 const recordLabel=(i,j)=>letters[i===16?[1,0,2][j]:j];
 const documentArt=(g,j,shown,i=scene())=>`<article class="sr-paper sr-paper-${j} ex-page-${(i*7+j*5)%9} ${shown?'sr-unfolded':''}">
  <div class="sr-ink">${mark}<small>${B.where[i][1]} &nbsp; / &nbsp; ${recordLabel(i,j)}–${num(i+1)}</small></div><h4>${g.items[j][0]}</h4><p>${g.items[j][1]}</p>${Examination.at(i,j)?b('look:'+i,I('compass',16)+'Examine','ex-open'):''}<div class="sr-frank">${I('check',22)}</div>
  </article>`;
 function sameLamp(i,d){
  if(W.order[i]!==2||practice||!run)return false;
  const past=R.planFrom(run,i,d);if(past<0)return false;
  const q=R.order(run,i),prev=R.order(run,past);
  return q.limit===prev.limit&&q.time.join('/')===prev.time.join('/')
 }
 function nextJob(i,d){
  const j=R.planFrom(run,i,d),name=W.names[W.order[i]].toLowerCase().replace(/^the /,'');
  const lead=ok('next','To the '+name);
  if(j<0)return lead;
  if(sameLamp(i,d))return '<div class="sr-copy">'+ok('useplan','Same crossing · Use signed plan')+b('next','Solve it again','secondary')+'</div>';
  return '<div class="sr-copy">'+lead+b('useplan',I('log',18)+'Use plan from '+where(j),'test')+'</div>'
 }
 function planEntry(d){
  return d?.plan===undefined?'':'<p class="sr-trace">'+I('log',16)+' Signed from your '+where(d.plan)+' plan · '+part(d.plan)+' / '+num(d.plan%9+1)+'</p>'
 }
 function files(i,g,d){
  const n=W.bits(d.read),review=d.stage==='verdict';
  const lesson=review?`<div class="sr-finding ${d.finding?'wrong':'right'}">${cap(d.finding?'Clerk’s correction':'Finding filed',d.finding?null:'+1 finding')}
  <strong>${g.query[1]}</strong><p>${g.query[4]}</p>${nextJob(i,d)}</div>`:
  n===3?`<div class="sr-finding"><h4>${g.query[0]}</h4><div class="sr-picks">${R.rank(run).map((k,j)=>b('find:'+k,`<b>${letters[j]}</b><span>${g.query[1+k]}</span>`,'sr-answer')).join('')}</div></div>`:
  `<div class="sr-finding leading"><span class="sr-lens">${I('log',28)}</span><div><h4>${g.query[0]}</h4><p>Examine the three records. The clerk will file your first answer.</p></div></div>`;
  const hands=Fieldwork.render(i,d,g,run,lesson);if(hands)return hands;
  return `<section class="sr-desk">${visual(i,'behind')}<div class="sr-desk-set">
  <div class="sr-filehead">${pageIntro(i,g,'Evidence')}<div class="sr-progress">${cap(n+' / 3 inspected')}${Fieldwork.has(i)?b('fieldpaper','Back to the scene','bare'):''}${b('transcript','Review exchange','bare')}</div></div>
  <div class="sr-files">${(i===16?[1,0,2]:[0,1,2]).map(j=>d.read>>j&1?documentArt(g,j,true):b('item:'+j,`<div class="sr-flap"></div><small>Exhibit &nbsp; ${recordLabel(i,j)}</small><h4>${g.items[j][0]}</h4><span>${Examination.at(i,j)?I('compass',17)+' Examine':I('log',17)+' Open record'}</span>`,'sr-fold'+(Examination.at(i,j)?' ex-fold':''))).join('')}</div>
  ${lesson}</div></section>`
 }
 function board(kind=practice){
  const d=kind||run?.now,q=kind?kind.device:R.order(run),a=W.state(q,d.moves);
  return {d,q,a,win:W.done(q,a)}
 }
 function shopWindow(i,g){
  const {d,a,q,win}=board(),t=practice?q.t:i;
  const style=practice?'Practice · '+['First shift','Late shift','Overtime'][practice.level]:'Work order '+num(i+1);
  const mode=practice?`Practice series ${series()} • ${num(practice.t+1)} of 09`:g.job;
  
  const readyPlan=!practice&&!win&&!d.moves.length&&R.planFrom(run,i,d)>=0;
  const solution=win?`<div class="sr-solved">${I('check',23)}<span>${practice?'Machine cleared':'Work complete'}</span>${ok(practice?'finishShop':'next',practice?'Collect stamp':'Consider orders')}</div>`:
  `<div class="sr-controls">
   ${b('undo',I('back',17)+' Undo','secondary',!d.moves.length)}
   ${b('reset',I('turn',15)+' Reset','secondary',!d.moves.length)}
   ${b('hint',I('help',16)+' Hint','test')}
   ${practice?b('quitShop','Leave','bare'):b('lend','Ask the crew','bare')}
   </div>`;
  const ready=flash&&flash!=='switch'?flash:'';
  return `<section class="sr-bench">${visual(i,'behind')}<div class="sr-work">
   <div class="sr-manual">${cap(style,'Level '+(q.level+1))}<h2>${q.name}</h2>
   <div class="sr-illustration">${visual(i)}</div><p class="sr-brief">${mode}</p>
   <p class="sr-lesson">${q.lesson}</p>
   <div class="sr-attempt">${I('wrench',16)} ${d.moves.length} move${d.moves.length===1?'':'s'} <i></i> ${d.assisted?'Hint used':'Independent'}</div>
   ${readyPlan?b('useplan',I('log',16)+(sameLamp(i,d)?'Same crossing · Use signed plan':'Use plan from '+where(R.planFrom(run,i,d))),'test sr-applied'):''}
   ${tip&&!win?`<div class="sr-hint">${I('light',20)}<p>${tip}</p></div>`:''}
   </div>
   <div class="sr-equipment ${win?'signed':''}">${Bench.display(q,a,selected,mask)}${ready&&!win?`<p role="status" class="sr-alarm">${ready}</p>`:''}${solution}</div></div></section>`
 }
 const storyTally=(v,i)=>[v.people?'+'+v.people+' carried':'',v.cost!==0?(v.cost>0?'−':'+')+Math.abs(v.cost)+' '+kind(i):''].filter(Boolean).join('  ·  ');
 function credit(i,d,balance){
  const count=R.reward(i,d.finding===0,d.ride);
  if(!count)return '';
  const how=[d.ride?.seal?'driving seal':'',d.finding===0&&i%3===2?'field note':''].filter(Boolean).join(' + ');
  return '<div class="sr-credit">After sending · +'+count+' '+kind(i)+' for '+how+(balance===undefined?'':' → '+(balance+count)+' '+kind(i))+'</div>'
 }
 function decision(i,g,d,x){
  const enabled=g.ways.map(v=>!v.lock&&x.coin>=v.cost);
  return `<section class="sr-orders"><div class="sr-order-photo">${visual(i)}<div>
   ${cap(chapter(i)[0],B.where[i][1])}<h2>${g.title}</h2><p>${g.decision}</p>${planEntry(d)}${i===25?WardKey.late(run):''}</div></div>
   <div class="sr-bill">
   ${cap(i===26?'Final transmission':'Give an order',i===26?'One choice':'Confirm before sending')}
   ${credit(i,d)}<div class="sr-choices">${g.ways.map((v,j)=>b('choice:'+j,`<em>${enabled[j]?letters[j]:I('lock',16)}</em><div><strong>${v.name}</strong><p>${v.task}</p>
    ${v.lock?'<small>Requires · '+v.lock.replace(/^Requires /,'')+'</small>':v.cost>x.coin?'<small>Needs '+v.cost+' '+kind(i)+'</small>':storyTally(v,i)?'<small class="cost">'+storyTally(v,i)+'</small>':''}</div>${enabled[j]?I('arrow',18):''}`,'sr-order',!enabled[j])).join('')}</div>
   
   ${b('transcript',I('log',17)+'Review this stop','bare')}
   </div></section>`
 }
 function report(i){
  const h=run.history[i],g=R.current(run,i),w=g.ways[h.pick],t=storyTally(w,i),bonus=R.reward(i,h.finding===0,h.ride);
  if(i===26)return LastWatch.sheet(run,w,visual(i));
  const cab=R.routes[i],ride=h.ride;
  const travel=cab===undefined?'':b('drive',I('train',20)+oneline(run.cab?run.cab.done?'Drive report':'Resume approach':ride?'Drive again · '+'★'.repeat(ride.stars)+'☆'.repeat(3-ride.stars):'Drive to '+where(i+1),ride?.seal?'Seal earned':'3D drive · Earn 1 wire with a seal')+I('arrow',19),'sr-drivebtn');
  let next=i%9===8?'Begin part '+part(i+1):'Next · '+where(i+1);
  return `<section class="sr-talk sr-after">${visual(i)}<div class="sr-overlay"></div>
    <div class="sr-cue"><div class="sr-opener">${cap('Order filed',where(i))}<h2>${w.name}</h2><p>${w.result}</p></div>
    <div class="sr-talk-controls"><div class="sr-awake">${t?'<span>'+t+'</span>':''}${bonus?'<span>+'+bonus+' '+kind(i)+' · '+[h.ride?.seal?'driving seal':'',h.finding===0&&i%3===2?'field note':''].filter(Boolean).join(' + ')+'</span>':''}${i===8||i===17?'<span class="sr-handover">'+handover(i).note+'</span>':''}</div>
    ${cab!==undefined?b('seats',Compartment.title(run,ReturnRail.passengers(i,R.context(run,i+1,true))),'p-link'):''}${travel}${ok('after',next)}</div></div></section>`
 }
 function denouement(x){
  const end=B.finish(x);
  return `<section class="sr-end"><div class="sr-end-art">${endArt(x.picks[26])}<div>${cap('Return '+num(x.picks[26]+1),'Conclusion')}<h2>${end.title}</h2></div></div>
   <div class="sr-end-slip"><div class="sr-result">${end.lines.map(v=>'<p>'+v+'</p>').join('')}${x.picks[26]===3?MonitorWire.last():''}</div>
   <div class="sr-ruler"></div>
   <div class="sr-stamps">${field('people',x.pax,'carried')+field('log',x.proof+'/27','findings')+field('wrench',x.craft,'orders')+field('rail',x.seals,'seals')}</div>
   <div class="buttonrow">${ok('afterwords','Letters from the line')+(Pocket.all(run).length?b('seats',I('tape')+'Room tone'):'')+b('keepsake','Journey ticket')+b('lastOrder','Revisit final choice')+b('epilogue',I('compass',17)+'Art','bare')+b('home','Title','bare')}</div></div></section>`
 }
 function render(hold=false){
  if(!run&&!practice)return;
  MonitorWire.cancel();LastWatch.cancel();
  const old=window.scrollY,focus=document.activeElement?.dataset.do;
  const i=practice?practice.t+9*practice.level:run.after?run.history.length-1:scene();
  const x=practice?null:R.context(run,run.history.length,true),g=practice?null:R.current(run,i),d=practice||run.now;
  const k=practice?'machine':run.after?'report':d.stage;
  if(k!=='desk'&&k!=='verdict')Fieldwork.reset();
  const body=()=>k==='machine'?shopWindow(i,g):k==='talk'||k==='reply'?dialogue(i,g,d):k==='desk'||k==='verdict'?files(i,g,d):k==='order'?decision(i,g,d,x):k==='report'?report(i):denouement(x);
  const newStage='phase-'+k,stay=hold?old:0;
  app.innerHTML=`<main class="sr-main ${newStage} part-${act(i)} ${hold?'sr-skip':''}">${header(i,x)}${body()}${practice||k==='done'?'':lip(i,k)}</main>`;
  if(i===26&&k==='report')LastWatch.bind(run,nextAct);
  if(k==='verdict')all('[data-field] .fw-work button').forEach(el=>el.disabled=true);
  if(k==='machine'&&board().win)all('.rb-machine button').forEach(el=>el.disabled=true);
  if(!hold)Sound.change(k==='done'?'coda':act(i)===1?'case53':act(i)===0?'return':'returnwest',k==='machine'?.71:k==='desk'?.82:1);
  if(hold&&focus)all('main [data-do]').find(el=>el.dataset.do===focus&&!el.disabled)?.focus({preventScroll:true});
  window.scrollTo(0,stay);
 }
 const series=()=>{const x=read('shopSeed',1983);return Number.isInteger(x)&&x>=1&&x<=999999?x:1983};
 const badges=()=>{let a=read('shopScores',{});return a&&typeof a==='object'?a:{}};
 const clears=()=>W.range(27).filter(i=>badges()[i]).length;
 function openShop(j){
  const seed=series(),level=Math.floor(j/9),t=j%9;
  if(!Number.isSafeInteger(j)||j<0||j>26||run||s)return;
  dismiss(true);cancelAnimationFrame(anim);drawing=null;clear();practice={t,level,device:R.machine(t,seed+j*5431,level),moves:[],assisted:false};
  document.body.classList.add('onReturn');render()
 }
 function exitShop(score=false){
  if(!practice)return;
  const {t,level,moves}=practice;
  if(score&&board().win){
   const records=badges(),id=t+9*level;
   const prior=records[id];if(!prior||moves.length<prior)records[id]=moves.length;
   write('shopScores',records);
   Medals.award('APPRENTICE',W.range(9).every(i=>[0,9,18].some(n=>records[n+i])));
   Medals.award('INSPECTOR',clears()===27)
  }
  leave();openPanel('srShop',level)
 }
 function setMove(action,v){
  if(practice){
   const {q,d,win,a}=board();
   if(action==='step'&&!win&&W.move(q,a,v)&&d.moves.length<600)d.moves.push(v);
   else if(action==='undo')d.moves.pop();
   else if(action==='reset')d.moves=[];
   else if(action==='hint')d.assisted=true;
   else return false
  }else if(!run||!R.tick(run,action,v))return false;
  if(run)save();
  return true
 }
 function operate(k,n,raw){
  if(!practice&&(!run||run.now.stage!=='machine'||run.after)||panel)return;
  let {d,q,a,win}=board();if(win)return;
  const first=selected;let code=Number(raw);
  flash='';
  if(['load','swap','tank','track'].includes(k)&&(k==='load'||first<0||first===n)){
   selected=first===n?-1:n;snd('tune');render(true);return
  }
  if(k==='walker'){
   let test=mask^1<<n;
   if(W.bits(test)<=2){mask=test;snd('lamp')}else flash='The walkway holds two at a time. Select a walker again to remove them.';
   render(true);return
  }
  if(k==='cross')code=mask;
  else if(['swap','tank','track','bay'].includes(k))code=W.fromTo(first,n);
  if(!setMove('step',code)){flash=d.moves.length>=600?'Move limit reached. Reset or ask the crew.':'That move is unavailable. Select a new starting point.';render(true);return}
  Sound.fx(['lock','points','relay','tune','hose','tune','lamp','points','key'][q.t]);
  clear();if(board().win)snd('ok');render(true)
 }

 let shopLevel=0;
  /* The station photographer. Lives inside Shift to share its panel stack,
    never an extra mandatory screen. */
 const Studio=(()=>{
  const A=NightAlbum,files=()=>A.files(run,R.current);
  const location=j=>where(j)+' · '+B.where[j][1];
  const tag=()=>`<span class="orr-spacer"></span>`;
  function label(row,person){
   const picked=person?.kept?.key===row.key,who=crew(row.id)[0];
   return {picked,short:picked?'Kept':person?.kept?'Replace':'Keep line',title:picked?'Remove this line from '+who+'’s portrait':(person?.kept?'Replace the line kept for ':'Keep this line with ')+who+' in the Night book'}
  }
  function ribbon(row,person,main=false){
   const {picked,short,title}=label(row,person);
   return btn('rt:memory:'+row.key,(main?face(row.id):'')+`<span class="orr-label">${I(picked?'check':'star',14)}<span>${short}</span></span>`,main?'orr-pin':'orr-choose',`data-person="${row.id}" data-phrase="${row.key}" aria-pressed="${picked}" title="${esc(title)}" aria-label="${esc(title)}"`)
  }
  function pin(id,i,n){
   const key=A.number(i,n),person=run.prints?.length?files().profiles.get(id):null;
   return ribbon({id,key},person,true)
  }
  function change(key){
   const notice=A.mark(run,key,R.current);if(!notice)return;
   save();snd(notice.on?'paper':'tune');
   const data=files(),person=data.profiles.get(notice.id);
   const line=person.clips.find(r=>r.key===key);
   for(const button of all('[data-person="'+notice.id+'"][data-phrase]')){
    const other=person.clips.find(r=>r.key===Number(button.dataset.phrase));
    if(!other)continue;
    const info=label(other,person);
    const direct=button.nextElementSibling;
    if(direct?.classList.contains('orr-return'))direct.hidden=!info.picked;
    button.title=info.title;
    button.setAttribute('aria-label',info.title);
    button.setAttribute('aria-pressed',info.picked?'true':'false');
    button.querySelector('.orr-label').innerHTML=I(info.picked?'check':'star',14)+'<span>'+info.short+'</span>'
   }
   const name=crew(line.id)[0];
   const say=notice.on?(notice.replaced?'Replaced the line for ':'Kept a line for ')+name+' in Night book · Faces.':'Line removed from the portrait of '+name+'.';
   if(panel==='srPerson'){
    const local=$('#orrNotification');
    if(local)local.textContent=say;
    const go=$('#orrView');
    if(go){go.disabled=!notice.on;go.dataset.do='rt:printline:'+(notice.on?key:'');go.innerHTML=I('compass',17)+(notice.on?'View print':'Select a line')}
   }else{
    const track=$('.sr-save');
    if(track){
     if(!track.dataset.normal)track.dataset.normal=track.innerHTML;
     window.clearTimeout(restoreSave);track.innerHTML=I('log',15)+(notice.on?'Kept in Night book':'Line removed');restoreSave=setTimeout(()=>{if(track.isConnected)track.innerHTML=track.dataset.normal},3000)
    }
   }
   announce(say)
  }
  let restoreSave=0;
  function doorway(){
   const data=files(),n=data.profiles.size,m=data.prints.length;
   if(!n)return '<p class="orr-note">People appear in this book as they speak. Touch a portrait during a conversation to keep that line with the photograph.</p>';
   const rows=Array.from(data.profiles.keys());
   return `<div class="orr-door">${b('people','<span class="orr-small">'+rows.slice(-3).map(face).join('')+'</span>'+oneline('Faces on the line',n+' portrait'+(n===1?'':'s')+' · '+m+' line'+(m===1?'':'s')+' kept')+I('arrow',18),'orr-index')}
    ${m?b('printline:'+data.prints[0].key,I('compass',17)+'Your prints','secondary'):''}</div>`
  }
  function index(data){
   const n=data.prints.length;
   return {title:'Faces on the line',pre:'Night book · Orr & Son',extra:' sr-wide orr-indexpanel',content:
    `<p class="orr-intro">The photographer’s envelopes have notes on the back. Choose a portrait to read its note and the lines you’ve heard. You can keep one line per photograph, or change it at any time.</p>
     <div class="orr-nav">${b('journal',I('back',15)+'Night book','bare')}${n?ok('printline:'+data.prints[0].key,'Your prints · '+n):''}</div>
     <div class="orr-box">${Array.from(data.profiles.values()).map(({id,kept,clips})=>b('person:'+id,`<div class="orr-photo">${face(id)}<em>${A.from(id)}</em>${kept?'<i>'+I('check',19)+'</i>':''}</div><div class="orr-who"><strong>${crew(id)[0]}</strong><span>${crew(id)[1]}</span></div>`,'orr-card',false,crew(id).join(' · ')+' · '+A.from(id)+(kept?' · Line kept':''))).join('')}</div>
     <div class="buttonrow">${btn('close','Back to your journey','secondary')}</div>`}
  }
  function profile(data,id){
   const record=data.profiles.get(id);if(!record)return index(data);
   const {kept,clips}=record;
   const visits=new Map();
   for(const row of clips){if(!visits.has(row.j))visits.set(row.j,[]);visits.get(row.j).push(row)}
   return {title:crew(id)[0],pre:crew(id)[1]+' · '+A.from(id),extra:' sr-wide orr-profile',content:
    `<div class="orr-spread">
     <div class="orr-left"><div class="orr-print">
      ${face(id)}
      <div class="orr-mount"><small>Orr & Son &nbsp; / &nbsp; Mercy</small>
      <p>${A.photographer[id]}</p></div>
     </div><div class="orr-nav">${b('people',I('back',15)+'Faces','bare')}${btn('rt:printline:'+(kept?.key??''),I('compass',17)+(kept?'View print':'Select a line'),'primary','id="orrView" '+(kept?'':'disabled'))}</div>
     <div id="orrNotification" class="orr-note">One line per portrait. Choose another to replace it.</div>
     </div>
     <div class="orr-voices">${Array.from(visits,([j,rows])=>`<section class="orr-stop">
      <header>${cap(location(j))}${b('entry:'+j,I('log',15)+'Entry','bare')}</header>
      ${rows.map(row=>`<div class="orr-clip"><p>“${row.text}”</p><div class="orr-buttons">${ribbon(row,record)}${btn('rt:printline:'+row.key,'View print'+I('arrow',15),'bare orr-return',kept?.key===row.key?'':'hidden')}</div></div>`).join('')}
     </section>`).join('')}
     <div class="buttonrow">${b('people',I('back',15)+'All portraits','bare')+btn('close','Back to journey','secondary')}</div></div></div>`}
  }
  function show(data,key){
   const {prints}=data,ix=prints.findIndex(v=>v.key===key);if(ix<0)return index(data);
   const t=prints[ix],id=t.id,n=prints.length;
   const step=d=>prints[(ix+d+n)%n].key;
   const description=crew(id)[0]+' · '+A.from(id)+' · '+location(t.j)+'. “'+t.text+'” '+A.photographer[id];
   return {title:crew(id)[0],pre:'Your prints · '+num(ix+1)+' / '+num(n),extra:' sr-wide orr-slides',content:
    `<div class="orr-nav orr-toolbar">${b('person:'+id,I('people',16)+'Lines','bare')+b('people','All faces','bare')+tag()+btn('rt:saveprint',I('export',17)+'Save PNG','primary','id="orrDownload" disabled')}</div>
     <canvas id="orrCanvas" width="2000" height="1200" data-print="${key}" role="img" aria-label="${esc(description)}"></canvas>
     <div class="orr-nav orr-folio">${n>1?b('printline:'+step(-1),I('back',17)+'Previous','secondary')+b('printline:'+step(1),'Next print'+I('arrow',17),'secondary'):''}
      ${btn('close','Back to journey','bare')}</div>
     <div class="orr-details"><p>“${t.text}”</p><small>${location(t.j)} · ${crew(id)[1]}</small><p>${A.photographer[id]}</p></div>`}
  }
  const panelFor=(k,value)=>{
   const data=files();
   if(k==='srPerson')return profile(data,value);
   if(k==='srPrint')return show(data,value);
   return index(data)
  };
  function download(){
   const el=$('#orrCanvas');if(!el||el.dataset.ready!=='yes')return;
   const t=A.byKey(run,+el.dataset.print,R.current);if(!t)return;
   const name='Dead-Air-Print-'+String(run.origin.seed).padStart(6,0)+'-'+A.from(t.id)+'-'+crew(t.id)[0].replaceAll(' ','-')+'.png';
   el.toBlob(blob=>{
    if(!blob)return;
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
   },'image/png')
  }
  const dye=async asset=>{
   const im=new Image(),v=getComputedStyle(document.documentElement).getPropertyValue('--'+asset).trim();
   im.src=v.slice(4,-1).replace(/^["']|["']$/g,'');await im.decode();return im
  };
  async function develop(){
   const el=$('#orrCanvas'),button=$('#orrDownload');if(!el||!button)return;
   const key=+el.dataset.print,t=A.byKey(run,key,R.current);if(!t)return;
   const {id,j}=t,o=run.origin,year=A.from(id);
   try{
    const [shot,mug]=await Promise.all([dye(B.art[Math.floor(j/3)]),dye(A.sheet(id))]);if(!el.isConnected)return;
    printByHand(el,t,o,shot,mug,year);
    button.disabled=false;el.dataset.ready='yes'
   }catch(e){if(el.isConnected){el.hidden=true;$('.orr-details')?.classList.add('orr-error');button.textContent='Print unavailable'}}
  }

  function printByHand(canvas,t,o,shot,mug,year){
   const {id,j,text}=t,g=canvas.getContext('2d',{alpha:false}),W=2000,H=1200;
   const ink='#163238',teal='#123035',gold='#ffca82',light='#f9e9c4',oxide='#a33b25';
   const ser='Georgia, Cambria, serif',type='Consolas, "Courier New", monospace';
   const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
   const edge=(x,y,w,h,c,a=2)=>{g.lineWidth=a;g.strokeStyle=c;g.strokeRect(x,y,w,h)};
   const label=(v,x,y,font,c=ink,max=810,a='left')=>{g.fillStyle=c;g.font=font;g.textAlign=a;g.fillText(v,x,y,max)};
   const mono=(v,x,y,size=28,c=ink,w=700,a='left')=>label(v,x,y,'bold '+size+'px '+type,c,w,a);
   const dot=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill()};
   const paper=(x,y,w,h,color)=>{
    g.save();g.shadowColor='#080b0db8';g.shadowOffsetX=5;g.shadowOffsetY=16;g.shadowBlur=37;fill(x,y,w,h,color);g.restore()
   };
   const set=(body,w,h,big,extra='')=>{
    let lines=[],size=big,line=0,font;
    for(;size>=26;size--){
     line=Math.ceil(size*1.24);font=extra+size+'px '+ser;g.font=font;let acc='';lines=[];
     for(const v of body.split(' ')){
      const check=acc?acc+' '+v:v;
      if(acc&&g.measureText(check).width>w){lines.push(acc);acc=v}else acc=check
     }
     if(acc)lines.push(acc);
     if(lines.length*line<=h)break
    }
    return {lines,line,font,height:lines.length*line}
   };
   const paragraph=(f,x,y,c)=>f.lines.forEach((l,i)=>label(l,x,y+f.line*(i+.76),f.font,c,780));
   fill(0,0,W,H,'#0c1c20');edge(28,28,W-56,H-56,'#978361');edge(36,36,W-72,H-72,'#534d3d',1);
   const bh=shot.height/3,sw=Math.min(shot.width,bh*.904),sx=(shot.width-sw)*[.33,.5,.74][j%3];
   g.drawImage(shot,sx,bh*(j%3)+2,sw,bh-4,58,58,987,1084);
   const haze=g.createLinearGradient(0,56,0,1144);
   for(const [k,c] of [[0,'#05181e91'],[.24,'#05181e22'],[.62,'#071f2288'],[.8,'#071f22f0'],[1,'#071a1d']])haze.addColorStop(k,c);
   fill(58,58,987,1084,haze);edge(60,60,981,1079,'#d4c0967d',2);
   g.save();g.translate(512,514);g.rotate((id%2?1:-1)*.061);
   paper(-303,-330,606,672,'#efdab5');edge(-298,-325,596,662,'#cab587',2);
   const a=id===17?1:3,cw=mug.width/a,ch=mug.height/a,sy=id===17?0:Math.floor(id%9/3);
   g.drawImage(mug,cw*(id%a)+3,ch*sy+3,cw-6,ch-6,-281,-307,562,562);edge(-281,-307,562,562,teal,3);
   label('Orr & Son',-269,311,'italic 39px '+ser,ink,325);mono('MERCY   /   '+year,268,308,22,'#665540',313,'right');
   g.save();g.translate(32,-324);g.rotate(-.142);
   fill(-134,-36,268,72,'#f6e1949e');fill(-128,-32,256,65,'#d0b26430');
   for(let k=-33;k<31;k+=5)fill(-134,k,268,1,'#ffffee5b');g.restore();
   g.restore();
   mono('Nº '+num(j+1)+'–'+num(t.n+1)+'    /    '+crew(id)[1].toUpperCase(),123,945,31,gold,816);
   label(crew(id)[0],117,1062,'99px '+ser,light,800);
   const stock=g.createLinearGradient(976,0,1950,1057);
   stock.addColorStop(0,'#e7cfa4');stock.addColorStop(.29,'#fff1cd');stock.addColorStop(.74,'#f6e3bf');stock.addColorStop(1,'#e3c9a1');
   paper(994,58,948,1084,stock);edge(1022,87,892,1027,'#98774e',1.6);
   for(let i=0;i<27;i++)dot(1007,92+i*39,5,'#1b2928');
   const x=1081;
   mono('N O R T H   C O A S T',x,155,24,oxide,409);
   mono('TICKET   /   '+String(o.seed).padStart(6,'0'),1856,155,25,ink,360,'right');
   fill(x,185,774,5,ink);fill(x,195,774,2,ink);
   label(where(j),x,270,'49px '+ser,ink,538);
   mono(B.where[j][1],1855,270,39,oxide,220,'right');
   mono((year===1953?'17':'18')+' OCT '+year+'      /      '+(year===1953?'NIGHT OFFICE':'RELIEF LINE'),x,322,26,'#635447',768);
   const quote=set('“'+text+'”',775,411,62);
   paragraph(quote,x,344+(410-quote.height)/2,teal);
   fill(x,773,774,2,'#8f7252');
   mono('ON THE BACK',x,824,24,oxide);
   const note=set(A.photographer[id],775,175,36,'italic ');
   paragraph(note,x,848,ink);
   canvas.dataset.maxheight=String(Math.max(quote.height-411,note.height-175));
   fill(x,1044,774,1,'#96754c');
   mono('DEAD AIR EXPRESS',x,1085,22,oxide);
   mono('STATION ARCADE  ·  MERCY',1854,1085,22,ink,470,'right');
   // Grain on the stock and a faint crease in the folding case.
   let v=37+(o.seed+j+id)*17;
   for(let k=0;k<48000;k++){
    v=(Math.imul(1664525,v)+1013904223)>>>0;
    const px=Math.floor(v/4294967296*W);
    v=(Math.imul(1664525,v)+1013904223)>>>0;
    const py=Math.floor(v/4294967296*H);
    fill(px,py,k%3+1,1.7,k%2?'#280d0013':'#fffef01c')
   }
   fill(974,60,22,1080,'#24150740')
  }
  return {pin,doorway,panelFor,download,develop,change}
 })();

 function routeSheet(){
  const old=[0,1,2].map(validSave),books=[0,1,2].map(get);
  return `<div class="sr-mapcard">${[0,1,2,3].map(v=>`<div>${visual([0,1,9,25][v])}<small>PART ${['I',...romans][v]}</small><b>${['Night line','The relief','Counterfoil','An open road'][v]}</b></div>`).join('')}</div>
   <p>Begin aboard Nine. When the night ends, take its ticket onto the relief train. Your work carries through three more shifts. A return shift has its own save.</p>
   <div class="buttonrow sr-startrow">${mainButton('new','Part I · New journey')+btn('load','Load or import','secondary')}</div>
   <h4>Return journeys</h4><div class="stack">
   ${books.map((st,j)=>st?b('resume:'+j,I(st.history.length===27?'ticket':'train',21)+oneline(preview(st),`Save ${j+1} · ${st.history.length}/27 orders · ${showTime(st.time)}`)+I('arrow',18),'mode'):'').join('')}
   ${old.map((v,j)=>v?.phase==='ending'?b('carry:'+j,I('post')+oneline('Carry on from '+Rail.endings[v.ending][0],`Bring Nine’s ticket · Slot ${j+1} · Timetable ${v.seed}`)+I('arrow',18),'mode'):'').join('')}
   ${b('preset',I('map')+oneline('Start at part II','Three prepared tickets · Skip the night shift')+I('arrow',18),'mode')}
   </div>
   <div class="buttonrow sr-startrow">${b('shop','Practice shop','bare')+b('honors','Service badges','bare')+btn('collection','Terminal records','bare')}</div>`
 }
 function shopList(){
  const record=badges(),nav=[0,1,2].map(j=>b('tier:'+j,['First shift','Late shift','Overtime'][j],j===shopLevel?'active':'')).join('');
  return `<p>Twenty-seven hands-on jobs with no countdown. Try to cut your move count, or practice the controls before a trip. Only the best result for each job is kept.</p>
   <div class="sr-tier">${nav}</div>
   <div class="sr-lessons">${W.names.map((v,i)=>{let idx=i+9*shopLevel;
    return b('play:'+idx,I(['power','box','light','noise','water','time','knob','train','ticket'][i],25)+oneline(v,record[idx]?'✓  '+record[idx]+' moves':'Work order '+num(i+1)),'sr-lesson-link '+(record[idx]?'won':''))}).join('')}</div>
   <div class="buttonrow">${cap('Series '+series(),clears()+' / 27')+b('fresh','New series','bare')+btn('close','Back','secondary')}</div>`
 }
 function ledger(n){
  const i=Math.min(run.history.length,n),j=Math.min(i,26),g=R.current(run,j),h=run.history[j],d=run.now,a=h?h.ask:d.asked,z=h?h.finding:d.finding;
  const shown=h||d.line>g.lines.length||d.stage!=='talk'?g.lines.length:d.line;
  const item=(id,text)=>`<div class="sr-said">${face(id)}<div><strong>${crew(id)[0]}</strong><p>${text}</p></div></div>`;
  return `<div class="sr-readback"><div class="sr-filehead">${cap(where(j),B.where[j][1])}${b('journal','All entries','bare')}</div>
   <p>${g.lead}</p>
   ${MonitorWire.playerBlock(j,shown)}${j===25&&(h||d.stage==='order')?WardKey.late(run):''}
   ${g.lines.slice(0,shown).map(([id,t])=>item(id,t)).join('')}
   ${a>=0?'<h4>'+g.ask[a][0]+'</h4>'+item(g.ask[a][1],g.ask[a][2]):''}
   ${g.items.map(([t,v],k)=>h||d.read>>k&1?'<p><b>'+t+'</b> · '+v+'</p>':'').join('')}
   ${Examination.info(j)&&(h||d.read>>Examination.info(j)[0]&1)?b('look:'+j,I('compass',16)+'Return to the examining table','secondary'):''}
   ${z>=0?`<h4>${g.query[0]}</h4><p>${g.query[1]} · ${g.query[4]}</p>`:''}
   ${planEntry(h||(j===run.history.length?d:null))}${h?`<h4>Order · ${g.ways[h.pick].name}</h4><p>${g.ways[h.pick].result}</p>`:''}
   <div class="buttonrow">${j>0?b('entry:'+(j-1),'Previous','bare'):''}${j<Math.min(26,run.history.length)?b('entry:'+(j+1),'Next','bare'):''}${btn('close','Back to journey','primary')}</div></div>`
 }
 function bookList(){
  const x=R.context(run,run.history.length,true),o=run.origin;
  return `<div class="sr-cover-receipt">${cap('Original ticket · '+String(o.seed).padStart(6,0),'Train Nine')}<h3>${Rail.endings[o.end][0]}</h3><p>${o.people} aboard &nbsp; · &nbsp; ${o.archive} fragments &nbsp; · &nbsp; ${o.transfers} transfers</p></div>
   <div class="sr-stamps">${field('log',x.proof,'correct')+field('wrench',x.craft,'jobs')+field('rail',x.seals,'seals')+field('time',showTime(run.time),'at desk')}</div>
   ${Studio.doorway()}
   <p>All your papers and decisions, in journey order. Select any stop to read the full exchange.</p>
   <div class="sr-book">${[0,1,2].map(a=>`<section><h4>${romans[a]} · ${B.acts[a][0]}</h4>${W.range(9).map(v=>{
    let i=a*9+v,h=run.history[i],live=i===run.history.length;
    return b('entry:'+i,`<em>${num(v+1)}</em>`+oneline(where(i),h?R.current(run,i).ways[h.pick].name:live?'Current stop':'')+(h&&h.finding===0?I('check',15):''),'sr-strip '+(live?'current':''),i>run.history.length)
   }).join('')}</section>`).join('')}</div>`
 }
 function showDialog(id,data){
  let title='',pre='The Return Line',content='',extra=' roomier';
  if(id==='srRoute'){title='The four shifts';content=routeSheet()}
  if(id==='srShop'){if(Number.isInteger(data))shopLevel=data;title='Practice shop';pre='Works department';content=shopList()}
  if(id==='srFresh'){
   title='Issue new work orders?';pre='Practice shop';content=`<p>The 27 practice records will be cleared and a new set of machines issued. Your badges and all journey saves stay here.</p><div class="buttonrow">${b('shop','Keep this series')+ok('newset','Start a new series')}</div>`
  }
  if(id==='srHonors'){
   pre='Service record · '+Object.keys(Medals.book()).length+' / '+Medals.table.length;title='Service badges';extra=' sr-wide sr-inventory';content=Medals.panelBody()
  }
  if(id==='srPreset'){
   title='Choose your past';pre='Begin part II';content=`<p>These tickets stand in for the first night. To carry your own decisions, finish a night journey or import its save and use The four shifts.</p><div class="stack">
   ${[0,1,2].map(j=>{let o=R.preset(j);return b('copy:'+j,visual([0,26,2][j])+oneline(Rail.endings[o.end][0],['Both sisters. The ferry crew. A clean disc. The most help available.','The sisters saw the light together. The relay went dark.','A short train, the keeper left behind, no fuel transfers. Harder instruments.'][j])+I('arrow'),'mode sr-preset')}).join('')}</div>`
  }
  if(id==='srPick'){
   title='Choose a return slot';pre=protectedSlot>=0?'New copy · Final transmission':pendingFile?'Load a return journey':'Ticket from Nine';
   content=`<p>${Rail.endings[pendingOrigin.end][0]} · ${pendingOrigin.people} aboard. ${protectedSlot>=0?'Your completed journey stays in slot '+num(protectedSlot+1)+'. Pick another slot for the copy. All your previous orders stay as you filed them.':'Night journeys keep their own slots.'}</p><div class="stack">${[0,1,2].map(j=>{
    const st=get(j);if(j===protectedSlot)return b('slot:'+j,I('lock',19)+oneline('Original · '+num(j+1),'Kept safe'),'mode',true);return b('slot:'+j,`<strong>${num(j+1)}</strong>`+oneline(st?preview(st):'Empty slot',st?st.history.length+' of 27 complete · Review before replacing':'Ready for a new shift')+I('arrow'),'mode')
   }).join('')}</div>`
  }
  if(id==='srReplace'){
   const was=get(choiceSlot);
   title='Replace this return journey?';pre='Return slot '+num(choiceSlot+1);content=`<p>${preview(was)} · ${was.history.length} work orders filed. You can export the previous journey now.</p>
   <div class="buttonrow">${b('backslot','Cancel','bare')+b('exportprev','Export first')+b('replace','Replace return save','primary')}</div>`
  }
  if(id==='srAct'){
   const i=scene(),j=act(i),a=chapter(i);
   pre='Part '+romans[j]+' · '+a[1];title=a[0];content=`<div class="sr-plate">${visual(i)}</div>
   <p>${a[3]}</p><p class="tiny">${j===1?'You can change what survives in the file. The people in it have lived this night already. Spend film to make copies.':'Use wire to reach more people.'} At every third stop, a correct finding earns a spare. At the next shift change you can carry one over. Your Night book keeps every decision.${j===0?' Select a portrait as someone speaks to keep that line.':''} There’s no countdown.</p><div class="buttonrow">${btn('close',a[2]+I('arrow'),'primary')}</div>`
  }
  if(id==='srRead'){
   const g=R.current(run);pre='Exchange · '+where(scene());title=g.title;
   content=`<div class="sr-readback"><p>${g.lead}</p>${MonitorWire.playerBlock(scene(),g.lines.length)}${g.lines.map(([id,v])=>`<div class="sr-said">${face(id)}<div><strong>${crew(id)[0]}</strong><p>${v}</p></div></div>`).join('')}</div>
    <div class="buttonrow">${btn('close','Go back','bare')+ok('tospeak','Respond')}</div>`
  }
  if(id==='srPlan'){
   const i=scene(),j=R.planFrom(run,i,run.now);if(j<0)return {title:'No plan',content:''};
   const notes=['The lead still bears your chalk mark. The repairman knows which end to test first.','A pencilled axle weight is still legible through the grease.','The two slow men go together. You remember what it cost to send them separately.','A thumbprint in the wax lies just where your dial came to rest.','The order in which you shut the valves is scratched on the lid.','Someone has folded the timetable precisely at the minute you need.','A note in your hand says to start at the outside lamps.','The yard foreman lines up the cars according to your sketch.','A second row of holes under your first makes a clean tear.'];
   title=W.names[W.order[i]];pre='Signed plan · '+where(j)+' · '+part(j);extra='';
   content=`<p>${notes[W.order[i]]}</p><p>You ran this machine without help and got today’s finding right. Use the signed plan once to finish this job now. It counts as your own work.</p><div class="buttonrow">${btn('close','Keep the plan','bare')+ok('fileplan','Sign the order')}</div>`
  }
  if(id==='srLend'){
   title='Hand over the controls?';pre='Crew assistance';extra='';
   content=`<p>The crew will finish this work order. All choices and story outcomes remain available. This job won’t count toward your independent work record.</p><div class="buttonrow">${btn('close','Try again','secondary')+ok('crew','Hand over')}</div>`
  }
  if(id==='srConfirm'){
   const a=R.current(run),i=scene(),v=a.ways[check],x=R.context(run,i,true);
   title=v.name;pre=where(i)+' · '+(i===26?'Final decision':'Confirm order');
   content=`<p>${v.task}</p><div class="sr-band">${storyTally(v,i)||'Keep current supplies'} &nbsp; · &nbsp; ${x.coin-v.cost} ${kind(i)} remaining${credit(i,run.now,x.coin-v.cost)}</div>
    <p class="tiny">This goes in the night book. ${i===26?'After the ending you can revisit this choice in a new slot.':'After finishing the story you can replay from the first stop of this shift.'}</p>
    <div class="buttonrow">${btn('close','Go back','bare')+ok('commit',i===26?'Sign off':'Send order')}</div>`
  }
  if(id==='srPause'){
   extra='';title='Off the wire';pre=local?'Saved · Return slot '+num(run.index+1):'Temporary session';
   content='<div class="stack">'+mainButton('close','Resume journey')+b('journal','Night book'+I('log'),'minor')+b('honors','Service badges'+I('ticket'),'minor')+btn('settings','Settings'+I('settings'),'minor')+b('help','How to play'+I('help'),'minor')+b('export','Export return save'+I('export'),'minor')+b('home','Return to title'+I('arrow'),'minor')+'</div>'
  }
  if(id==='srHelp'){
   title='Working the return line';
   content=`<div class="guide"><h4>The shift</h4><p>Read the exchange and ask one question. Examine the evidence and file a finding. At six stops you can work at the scene or choose Paper file to read the records. At the third, sixth and ninth stops a correct finding earns one extra supply. Every case moves forward.</p>
   <h4>The workshop</h4><p>Each instrument has a mechanical job. Some are solved by moving pieces, others by completing a circuit. Undo steps freely. Hint gives one move. The crew can complete a machine without closing off a story outcome. Complete it without hints or crew help and you keep a signed plan. The next time you see that machine, a correct finding lets you use the plan once in place of doing the job again.</p>
   <h4>Send an order</h4><p>Check the cost and commit to one order. Wire and film represent supplies available for a special action. You earn an extra wire for a driving seal on the return line. Rewards arrive once an order is signed. Take one spare supply to the next shift.</p>
   <h4>Keys</h4><p>Enter advances a conversation. Use Tab to select an action and Enter to activate it. J opens the night book, M mutes sound and Escape pauses. All your documents and the questions you chose are in the book.</p></div><div class="buttonrow">${btn('close','Return','primary')}</div>`
  }
  if(['srPeople','srPerson','srPrint'].includes(id))return Studio.panelFor(id,data);
  if(id==='srJournal'){pre='Ticket '+String(run.origin.seed).padStart(6,'0');title='Night book';content=bookList();extra=' sr-wide'}
  if(id==='srTable')return Loupe.sheet(data.i,R.current(run,data.i),data.fromBook,!!data.fresh);
  if(id==='srEntry'){pre=where(data)+' · '+B.where[data][1];title=R.current(run,data).title;content=ledger(data)}
  if(id==='srView'){pre=chapter(scene())[1];title=where(scene());extra=' sr-wide sr-lightbox';content=`<div>${visual(scene())}</div><div class="buttonrow">${btn('close','Back to the line','secondary')}</div>`}
  if(id==='srAfter'){
   const ending=B.finish(R.context(run,27,true));title='Letters from the line';pre='Winter · 1983';
   content=`<div class="letter">${ending.codas.map(v=>`<p>${v}</p>`).join('')}${WardKey.coda(run)}${run.origin.toll?'<p>'+TrunkLine.winter(run.origin.toll)+'</p>':''}</div>
   ${Pocket.all(run).length?'<h4>Loose leaves</h4><div class="letter">'+Pocket.all(run).map(({id})=>'<p>'+Pocket.echo(run,id)+'</p>').join('')+'</div>':''}
   ${Studio.doorway()}
   <div class="buttonrow">${b('journal','Open night book','bare')+b('replay','Replay a shift')+btn('close','Return','primary')}</div>`
  }
  if(id==='srReplay'){
   pre='Replay · Select a new slot to keep this one';title='Take another shift';
   content=`<p>Begin from an earlier part of this return journey in a slot you select. You keep all earlier entries. Export the current book before replacing a filled slot.</p><div class="stack">
   ${b('lastOrder',I('radio',20)+oneline('Final transmission','Choose again from the endings you earned')+I('arrow'),'mode')}${B.acts.map((v,j)=>b('replayPart:'+j,romans[j]+oneline(v[0],v[2])+I('arrow'),'mode')).join('')}</div>`
  }
  if(id==='srEpilogue'){const f=run.history[26].pick;pre='Conclusion '+num(f+1);title=B.titles[f];extra=' sr-wide sr-lightbox';content=`<div class="sr-exhibit">${endArt(f)}</div><div class="buttonrow">${btn('close','Back to the line','secondary')}</div>`}
  if(id==='srTicket'){pre='Return ticket · Personal copy';title=B.titles[run.history[26].pick];content=`<canvas id="srStub" width="1980" height="1100" aria-label="Ticket summarizing the return journey"></canvas><div class="buttonrow">${btn('close','Back','bare')+b('print',I('export')+'Save PNG','primary')}</div>`}
  return {title,pre,content,extra}
 }


 const active=()=>!!(run||practice);
 function pickTicket(origin,file=null,source=-1){
  if(!R.ticketOK(origin)||file&&!R.valid(file))return;
  protectedSlot=source;pendingOrigin=origin;pendingFile=file;openPanel('srPick')
 }
 function place(){
  const n=choiceSlot;
  if(!pendingOrigin||choiceSlot===protectedSlot)return;
  const old=get(n),data=pendingFile?copy(pendingFile):R.start(pendingOrigin,n);
  data.index=n;
  if(!R.valid(data))return;
  if(old)write(bak(n),old);
  if(data.history.length===27)write('finals',countMask()|1<<data.history[26].pick);
  protectedSlot=-1;pendingOrigin=pendingFile=null;
  seat(data);Medals.home(run,countMask())
 }
 function portable(data){
  if(!data||!R.valid(data))return;
  exportData(data,'Dead-Air-3.1.1-Return-'+String(data.origin.seed).padStart(6,'0')+'-'+num(data.history.length)+'.json')
 }
 function backup(){
  return {version:1,books:[0,1,2].map(get),active:last(),visible:pending()?1:0,found:countMask(),medals:Medals.book(),series:series(),scores:badges()}
 }
 function checkPack(x){
  return x===undefined||x?.version===1&&Array.isArray(x.books)&&x.books.length===3&&x.books.every((v,j)=>v===null||R.valid(v)&&v.index===j)
   &&[0,1,2].includes(x.active)&&[0,1].includes(x.visible)&&Number.isInteger(x.found)&&x.found>=0&&x.found<=31&&Medals.safe(x.medals)
   &&Number.isInteger(x.series)&&x.series>0&&x.series<=999999&&!!x.scores&&typeof x.scores==='object'&&!Array.isArray(x.scores)
   &&Object.entries(x.scores).every(([j,a])=>/^(?:[0-9]|1[0-9]|2[0-6])$/.test(j)&&Number.isInteger(a)&&a>0&&a<=600)
 }
 function prompts(data,chosen,item){
  if(!data)return '';
  return data.books.map((st,j)=>{
   if(!st)return '';
   const prev=get(j);
   return item(4+j,'Return '+num(j+1)+' · '+preview(st),st.history.length+' orders · '+(prev?'<span class="warn">Replaces '+preview(prev)+'</span>':'Empty here'))
  }).join('')+item(7,'Add return endings and service badges',Object.keys(data.medals).length+' badges · '+W.bits(data.found)+' conclusions')+
   item(8,(series()===data.series?'Merge':'Use')+' practice series '+data.series,Object.keys(data.scores).length+' jobs'+(series()!==data.series&&clears()?' · <span class="warn">Replaces scores for your current series</span>':''))
 }
 function danger(data,chosen){
  if(!data)return [];
  return [...data.books.map((st,j)=>st&&chosen[4+j]&&get(j)?'return '+num(j+1):''),chosen[8]&&series()!==data.series&&clears()?'practice series '+series():''].filter(Boolean)
 }
 function restore(data,chosen){
  if(!data)return 0;
  if(chosen[7]){
   const a=Medals.book();
   for(const [k,n] of Object.entries(data.medals))a[k]=Math.min(a[k]||n,n);
   write('medals',a);write('finals',countMask()|data.found);Medals.sync()
  }
  if(chosen[8]){
   const a=series()===data.series?badges():{};
   for(const [k,n] of Object.entries(data.scores))a[k]=Math.min(a[k]||n,n);
   write('shopSeed',data.series);write('shopScores',a)
  }
  const restored=[],current=pending();
  data.books.forEach((st,j)=>{
   if(!st||!chosen[4+j])return;
   const prev=get(j);if(prev)write(bak(j),prev);
   write(key(j),st);restored.push(j)
  });
  if(restored.length&&(!current||restored.includes(current.index))){
   write('returnPick',restored.includes(data.active)?data.active:restored[0]);
   write('currentPart',data.visible||!validSave(slot)?1:0)
  }
  return restored.length
 }
 function loadList(){
  let contents=[0,1,2].map(j=>{
   let t=get(j);
   return t?b('resume:'+j,I('ticket')+oneline(preview(t),'Return slot '+num(j+1)+' · '+t.history.length+'/27 orders')+I('arrow'),'mode'):''
  }).join('');
  return contents?'<h4>Return journeys · Parts II–IV</h4><div class="stack">'+contents+'</div>':''
 }
 function seats(){
  if(!run||cabSession)return;
  const j=run.history.length-1,recap=!run.after&&j===26;
  if(!recap&&(!run.after||!Object.hasOwn(R.routes,j)))return;
  const x=R.context(run,j+1,true),extra={name:where(Math.min(26,j+1)),time:B.where[Math.min(26,j+1)][1],west:j>17,number:j};
  Compartment.open(run,{cars:[],people:x.pax+3,guests:ReturnRail.passengers(j,x),flags:{},crossing:0,shift:extra},
    R.routes[j],j,save,()=>{save();render()},-1,recap)
 }
 function drive(){
  if(!run||!run.after||cabSession)return;
  const j=run.history.length-1,i=R.routes[j];if(i===undefined)return;
  const x=R.context(run,j+1,true),o=run.origin;
  const close=()=>{cabSession.close();cabSession=null;save();render()};
  const accept=m=>{
   if(m){
    R.tick(run,'ride',{stars:m.stars,seal:!!m.seal,offset:clamp(Math.round(m.offset),-99,99)});
    delete run.cab
   }
   close()
  };
  const extra={name:where(j+1),time:B.where[j+1][1],west:j>17,number:j};
  cabSession=Cab.open({app,options,i,campaign:true,shift:extra,exit:close,score:recordDrive,accept,icon:I,
   restore:run.cab,formation:{cars:[],people:x.pax+3,guests:ReturnRail.passengers(j,x),flags:{},crossing:0,shift:extra},
   code:(o.seed+j*23)%256,story:o.mode==='story',echo:0,
   mute:()=>{options.muted=!options.muted;gameOptions()},expand:()=>action('fullscreen'),
   bonus:'Seal earned · One extra wire for the next stop.',save:d=>{
    run.cab=d;
    if(d.done){const m=Drive.metrics(d);R.tick(run,'ride',{stars:m.stars,seal:!!m.seal,offset:clamp(Math.round(m.offset),-99,99)})}
    save()
   }
  })
 }
 function go(op,v){
  const n=Number(v),back=panel==='srPause'||panel==='srRoute'?panel:'';
  switch(op){
   case 'route':return openPanel('srRoute');
   case 'honors':return openPanel('srHonors',null,back);
   case 'help':return openPanel('srHelp',null,back);
   case 'shop':return openPanel('srShop',null,back);
   case 'fresh':return openPanel('srFresh',null,'srShop');
   case 'newset':if(panel==='srFresh'){let next=randomSeed();if(next===series())next=next%999999+1;write('shopSeed',next);write('shopScores',{});openPanel('srShop',0)}return;
   case 'tier':if([0,1,2].includes(n))openPanel('srShop',n);return;
   case 'play':return openShop(n);
   case 'quitShop':return exitShop(false);
   case 'finishShop':return exitShop(true);
   case 'preset':return openPanel('srPreset',null,'srRoute');
   case 'fromnight':if(s?.phase==='ending')pickTicket(R.ticket(s));return;
   case 'copy':return pickTicket(R.preset(n,randomSeed()));
   case 'carry':return pickTicket(R.ticket(validSave(n)));
   case 'slot':if(!pendingOrigin||protectedSlot===n||![0,1,2].includes(n))return;choiceSlot=n;return get(n)?openPanel('srReplace',null,'srPick'):place();
   case 'resume':return seat(get(n));
   case 'replace':if(panel==='srReplace')place();return;
   case 'backslot':return openPanel('srPick');
   case 'exportprev':return portable(get(choiceSlot));
   case 'pause':if(practice)return exitShop();if(run){save();openPanel('srPause')}return;
   case 'home':return leave();
   case 'hint':case 'reset':case 'undo':
    if((practice||run&&!run.after)&&setMove(op)){
     clear();if(op==='hint'){const {q,a}=board();tip=W.advice(q,a);snd('lamp')}
     else snd(op==='undo'?'lock':'points');
     render(true);
     if(op==='hint'&&$('.sr-hint'))$('.sr-hint').scrollIntoView({block:'nearest'})
    }return
  }
  if(!run)return;
  switch(op){
   case 'export':save();return portable(run);
   case 'dock':{
    if(!run?.origin.knock||run.history.length<25)return;
    const ready=run.history.length===25&&run.now.stage==='order'&&!run.after;
    if(!ready&&run.history.length===25)return;
    const book=panel==='srEntry';
    return openPanel('ward',{room:2,mark:run.origin.knock,reply:run.answerKey,back:book?()=>openPanel('srEntry',25):null,commit:ready&&((n)=>{
     if(!R.tick(run,'answerKey',n))return false;
     save();render(true);return true
    })})
   }
   case 'fieldpaper':{
    const i=scene(),d=run.now;
    if(panel||run.after||!Fieldwork.has(i)||!['desk','verdict'].includes(d.stage))return;
    Sound.clearPulses();Fieldwork.usePaper(i,d);render();snd('paper');return
   }
   case 'field':{
    if(panel||run.after||!Fieldwork.room())return;
    const i=scene(),d=run.now,prev=d.read,result=Fieldwork.score(i,d,n);if(!result)return;
    for(let j=0;j<3;j++)if((result.bits>>j&1)&&!(d.read>>j&1))R.tick(run,'item',j);
    if(prev!==d.read||i===2)save();
    const was=document.activeElement?.classList.contains('fw-act');
    render(true);Fieldwork.sound(i,result,run);
    if(was&&d.read!==7)$('.fw-act')?.focus({preventScroll:true});
    if(d.read!==7&&innerWidth<=853){
     const block=$('.fw-heard p');if(block&&block.getBoundingClientRect().bottom>innerHeight)block.scrollIntoView({block:'nearest'});
    }
    if(d.read===7&&prev!==7){
     const answer=$('.fw-case .sr-finding');
     if(answer&&innerWidth<=853)answer.closest('.fw-case').scrollIntoView({block:'start'});
     else if(answer&&answer.getBoundingClientRect().bottom>innerHeight)answer.scrollIntoView({block:'nearest'});
    }
    return
   }
   case 'journal':Sound.clearPulses();return openPanel('srJournal',null,back);
   case 'memory':return Studio.change(n);
   case 'people':return openPanel('srPeople');
   case 'person':return openPanel('srPerson',n);
   case 'printline':return openPanel('srPrint',n);
   case 'saveprint':return Studio.download();
   case 'look':{
    if(!run||n>scene()||!Examination.info(n)||!run.history[n]&&!(run.now.read>>Examination.info(n)[0]&1))return;
    return openPanel('srTable',{i:n,fromBook:panel==='srEntry'})
   }
   case 'playwire':return MonitorWire.play(n);
   case 'entry':return openPanel('srEntry',n);
   case 'transcript':Sound.clearPulses();return openPanel('srEntry',scene());
   case 'readall':return openPanel('srRead');
   case 'view':return openPanel('srView');
   case 'useplan':if(!panel&&!run.after&&(run.now.stage==='verdict'||run.now.stage==='machine'&&!run.now.moves.length)&&R.planFrom(run,scene(),run.now)>=0)return openPanel('srPlan');return;
   case 'fileplan':if(panel==='srPlan'&&R.tick(run,'fileplan')){dismiss(true);clear();save();snd('paper');render()}return;
   case 'lend':return openPanel('srLend');
   case 'seats':return seats();
   case 'drive':return drive();
   case 'choice':if(run.now.stage==='order'&&R.current(run).ways[n]){check=n;openPanel('srConfirm')}return;
   case 'commit':{
    if(panel!=='srConfirm')return;
    const old=copy(run);time();if(!R.tick(run,'choose',check))return;
    delete run.cab;run.after=true;write(bak(old.index),old);dismiss(true);
    if(run.history.length===27)write('finals',countMask()|1<<run.history[26].pick);
    Medals.home(run,countMask());clear();save();snd('horn');render();return
   }
   case 'floor':if(!panel&&run?.after&&run.history[26]?.pick===2&&[0,1,2].includes(n))LastWatch.finish(run,nextAct,n);return;
   case 'after':if(!panel&&run?.after){if(run.history.length===27)LastWatch.finish(run,nextAct);else nextAct()}return;
   case 'afterwords':return openPanel('srAfter');
   case 'replay':return openPanel('srReplay',null,'srAfter');
   case 'lastOrder':{
    if(!run||panel&&panel!=='srReplay')return;
    const copyBook=R.lastOrder(run);
    if(!copyBook){announce('Could not make a copy. Your journey has not changed.');return}
    pickTicket(run.origin,copyBook,run.index);return
   }
   case 'replayPart':{
    if(![0,1,2].includes(n)||run.history.length!==27)return;
    const draft=R.start(run.origin);draft.history=copy(run.history.slice(0,n*9));
    NightAlbum.replay(run,draft,n*9);
    draft.pocket=copy((run.pocket||[]).filter(v=>v.stop<n*9));
    pickTicket(run.origin,draft);return
   }
   case 'keepsake':return openPanel('srTicket');
   case 'epilogue':return openPanel('srEpilogue');
   case 'print':return printTicket();
   case 'next':case 'ask':case 'tospeak':case 'item':case 'find':case 'crew':{
    if(op==='item'&&!panel&&!run.after&&run.now.stage==='desk'&&Examination.at(scene(),n)&&!(run.now.read>>n&1)){
     snd('paper');return openPanel('srTable',{i:scene(),fresh:true})
    }
    const what=op==='tospeak'?'readall':op==='crew'?'lend':op;
    if(run.after||!R.tick(run,what,n))return;
    if(panel)dismiss(true);
    if(op==='find'){Sound.clearPulses();snd(n===0?'ok':'bad')}else if(op==='item')snd('lock');
    clear();save();render(op==='item'||op==='find');
    if(op==='next'&&!panel)MonitorWire.cue(scene(),run.now);
    if(op==='item'&&Examination.at(scene(),n)){openPanel('srTable',{i:scene()});return}
    if(op==='find'||op==='item'&&run.now.read===7)$('.sr-finding')?.scrollIntoView({block:'nearest'});
    return
   }
  }
 }
 function keydown(e,k){
  if(panel||!active()||k==='m'||k==='tab'||e.target.tagName==='INPUT')return false;
  if(k==='escape'){if(!e.repeat)go('pause');e.preventDefault();return true}
  if(k==='j'&&run){if(!e.repeat)go('journal');return true}
  if(run?.after&&run.history[26]?.pick===2&&!e.repeat&&['1','2','3','a','b','c'].includes(k)){
   e.preventDefault();Sound.start(options);go('floor','123abc'.indexOf(k)%3);return true
  }
  if(e.target.tagName==='BUTTON')return false;
  if(['enter',' '].includes(k)&&run&&!e.repeat){
   let d=run.now,advance=run.after||d.stage==='reply'||d.stage==='talk'&&d.line<=R.current(run).lines.length||d.stage==='verdict'||d.stage==='machine'&&board().win;
   if(advance){e.preventDefault();Sound.start(options);go(run.after?'after':'next');return true}
  }
  if(k==='z'&&!e.repeat&&(practice||run?.now.stage==='machine')){e.preventDefault();go('undo');return true}
  return false
 }


 function paint(){
  if(panel==='srPrint')return Studio.develop();
  if(panel==='srTable')return Loupe.setup(run,i=>{
   if(!run||run.after||panel!=='srTable'||scene()!==i||run.now.stage!=='desk')return;
   const j=Examination.info(i)[0];
   if(!(run.now.read>>j&1)){
    if(!R.tick(run,'item',j))return;
    clear();save();render(true);snd('lock')
   }
   return R.current(run,i).items[j][1]
  });
  const canvas=$('#srStub');if(!run||!canvas||run.history.length!==27)return;
  const x=R.context(run,27,true),p=x.picks[26],t=B.finish(x),o=run.origin;
  const pic=new Image();
  const button=$('[data-do="rt:print"]');button.disabled=true;
  function ink(ok){
   const g=canvas.getContext('2d'),W=canvas.width,H=canvas.height,green='#10282c',paper='#f5ded0',red='#b04d2f';
   const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
   const say=(s,x,y,col,font,max=1600,align='left')=>{g.textAlign=align;g.font=font;g.fillStyle=col;g.fillText(s,x,y,max)};
   const zone=(x,y,s,w=880,c=green)=>say(s,x,y,c,'bold 28px Consolas,monospace',w);
   const display='106px Impact,sans-serif';
   const dot=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
   rect(0,0,W,H,'#092126');rect(25,25,W-50,H-50,'#eedcb6');
   rect(51,51,1470,988,green);
   if(ok){
    const w=pic.width,h=Math.floor(w/2);
    g.drawImage(pic,0,0,w,h,51,51,1470,735)
   }
   const grd=g.createLinearGradient(0,55,0,820);grd.addColorStop(0,'#07171ab0');grd.addColorStop(.33,'#07171a00');grd.addColorStop(.5,'#08161a05');grd.addColorStop(.96,green);rect(51,51,1470,760,grd);
   zone(95,126,'N O R T H   C O A S T   /   N O   1 2',1060,'#f6ddb4');
   zone(1235,126,'18 OCT 1983',245,paper);
   const title=t.title;
   say(title,94,756,'#fff3d6','108px Georgia,serif',1375);
   rect(98,801,1376,2,'#997855');
   [[x.pax,'CARRIED'],[x.proof+'/27','FINDINGS'],[x.craft,'JOBS'],[x.seals,'SEALS'],[Math.round(run.time/60),'MINUTES']].forEach(([n,l],i)=>{
    const off=96+i*282;say(String(n),off,929,'#f7c77d','72px Georgia,serif',255);zone(off,990,l,260,paper)
   });
   rect(1570,51,2,988,'#846852');
   for(let y=51;y<=1050;y+=28){g.fillStyle=green;dot(1570,y,6)}
   g.fillStyle='#092126';[25,1075].forEach(y=>dot(1570,y,31));
   zone(1614,106,'WESTBOUND',280,red);
   say('DEAD AIR',1610,227,green,display,286);
   say('EXPRESS',1610,335,green,display,286);
   rect(1614,365,281,11,red);rect(1614,385,281,4,red);
   zone(1614,452,'LAST LIGHT',280);
   zone(1614,498,'RETURN  '+num(p+1),280);
   g.strokeStyle=red;g.lineWidth=5;g.beginPath();g.arc(1756,680,119,0,Math.PI*2);g.stroke();
   say('12',1756,724,red,'118px Impact,sans-serif',206,'center');
   zone(1614,880,'№  '+String(o.seed).padStart(6,'0'),280);
   let y=930;for(let j=0;j<27;j++){
    rect(1615+j*10,y+(x.answers[j]===0?0:30),5+x.asks[j]*2,63-8*x.picks[j],green)
   }
   button.disabled=false
  }
  pic.onload=()=>ink(true);pic.onerror=()=>ink(false);
  pic.src=getComputedStyle(document.documentElement).getPropertyValue('--'+LastWatch.painting(run,p)).trim().replace(/^url\(["']?|["']?\)$/g,'')
 }
 function printTicket(){
  const c=$('#srStub');if(!c)return;
  const name='Dead-Air-Return-'+run.origin.seed+'-'+num(run.history[26].pick+1)+'.png';
  c.toBlob(blob=>{if(!blob)return;
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  },'image/png')
 }
 return {save,render,last,seat,pending,get,active,preview,go,operate,keydown,showDialog,paint,loadList,pickTicket,backup,checkPack,prompts,restore,danger,countMask}
})();

/* Separate, quiet interludes. The same samples drive the waveform, playback,
   and exported master. None of these choices spend an order or start a clock. */
const Compartment=(()=>{
 'use strict';
 const P=Pocket,rate=24000,whole=151200,duration=72000;
 const who=k=>k<6?cast[P.ids[k]]:ReturnBook.people[P.ids[k]-13];
 const photo=k=>{
  const j=P.ids[k]-(k<6?0:13);
  return `--negative:var(--${k<6?'faces':'cast3'});--px:${j%3*50}%;--py:${Math.floor(j/3)*50}%`
 };
 const riders=group=>group.map(v=>P.ids.indexOf(v)).filter(v=>v>=0);
 const button=(key,t,cl='',attr='')=>`<button type="button" data-reel="${key}" class="${cl}" ${attr}>${t}</button>`;
 const stamp=n=>n.toFixed(1);
 const title=(a,group)=>{
  let n=riders(group).filter(k=>!P.get(a,k)).length;
  return I('tape',18)+(n?'Visit the coach · '+n:'Room tone')
 };
 const file=new Map(),pending=new Map();
 const samples=k=>file.get(k);
 function warm(k){
  if(file.has(k))return Promise.resolve(file.get(k));
  if(pending.has(k))return pending.get(k);
  const controller=new AbortController(),limit=setTimeout(()=>controller.abort(),35000);
  const job=fetch(TRACKS['room'+k],{signal:controller.signal}).then(r=>{
   if(!r.ok)throw Error('Tape missing');return r.arrayBuffer()
  }).then(raw=>{
   const head=new DataView(raw);
   if(raw.byteLength!==44+whole*2||head.getUint32(36,false)!==0x64617461||head.getUint32(24,true)!==rate)throw Error('Room source');
   const pcm=new Int16Array(raw,44);file.set(k,pcm);return pcm
  }).finally(()=>{clearTimeout(limit);pending.delete(k)});
  pending.set(k,job);return job
 }
 function waitTape(request,go){
  if(document.getElementById('railSpool'))return;
  const curtain=document.createElement('dialog');curtain.id='railSpool';
  curtain.setAttribute('aria-labelledby','spoolText');
  curtain.innerHTML='<span class="eyebrow">North Coast Railway</span><p id="spoolText" role="status">Threading the tape…</p><div><button class="primary" type="button" hidden>Try again</button><button class="bare" type="button">Cancel</button></div>';
  document.body.appendChild(curtain);
  const [retry,cancel]=curtain.querySelectorAll('button'),message=curtain.querySelector('p');
  function dismissTape(){curtain.close();curtain.remove()}
  curtain.addEventListener('cancel',()=>curtain.remove());
  cancel.onclick=dismissTape;curtain.showModal();cancel.focus();
  const run=()=>{
   retry.hidden=true;message.textContent='Threading the tape…';
   Promise.all(request.map(warm)).then(()=>{
    if(!curtain.isConnected)return;
    dismissTape();go()
   },()=>{
    if(!curtain.isConnected)return;
    message.textContent='The recording couldn’t load. Check your connection and try again.';
    retry.hidden=false;retry.focus()
   })
  };
  retry.onclick=run;run()
 }

  // A cut plays from its PCM samples, so it doesn't rely on a browser reading a blob: media URL.
 // A browser without Web Audio can still follow the same edit from the original WAVs.
 function makeTape(seq){
  const ctx=Sound.context(),span=seq.reduce((n,s)=>n+(s.cut?3:6.3)+.3,-.3);
  const clip=new EventTarget();
  let node=null,gain=null,element=null,token=0,level=1,t0=0,pos=0,tick=0,waiting=0,active=false;
  function cleanup(){
   clearInterval(tick);clearTimeout(waiting);
   if(node){node.onended=null;try{node.stop()}catch{}node.disconnect();node=null}
   if(gain){gain.disconnect();gain=null}
   if(element){element.onerror=element.onended=element.onloadedmetadata=null;element.pause();element.removeAttribute('src');element.load();element=null}
  }
  function pause(){token++;active=false;cleanup()}
  function finish(bad=false){
   if(!active)return;
   pause();const type=bad?'error':'ended',event=new Event(type);
   clip['on'+type]?.(event);clip.dispatchEvent(event)
  }
  function stream(j,gen){
   if(!active||token!==gen)return;
   if(j>=seq.length){finish();return}
   const part=seq[j],from=part.cut?(part.cut-1)/10:0,seconds=part.cut?3:6.3;
   const player=element=new Audio();let done=false;
   const next=()=>{
    if(done||!active||token!==gen||element!==player)return;
    done=true;cleanup();
    if(j+1<seq.length)waiting=setTimeout(()=>stream(j+1,gen),300);
    else finish()
   };
   const failed=()=>{if(token===gen&&active&&element===player)finish(true)};
   player.onended=next;player.onerror=failed;
   player.onloadedmetadata=()=>{if(from&&active&&token===gen)player.currentTime=from};
   player.src=TRACKS['room'+part.id];Sound.levelOf(player,level);
   player.play().catch(failed);
   tick=setInterval(()=>{
    if(active&&token===gen&&element===player){
     const dt=Math.max(0,player.currentTime-from);
     pos=j*3.3+Math.min(seconds,dt);if(dt>=seconds-.009)next()
    }
   },18);
  }
  function play(){
   pause();const gen=token;pos=0;active=true;
   if(!ctx){stream(0,gen);return Promise.resolve()}
   try{
    if(ctx.state!=='running')ctx.resume().catch(()=>{if(token===gen)finish(true)});
    const pcm=master(seq,true),buffer=ctx.createBuffer(1,pcm.length,rate),dst=buffer.getChannelData(0);
    for(let i=0;i<pcm.length;i++)dst[i]=pcm[i]/32768;
    node=ctx.createBufferSource();gain=ctx.createGain();gain.gain.value=level;
    node.buffer=buffer;node.connect(gain);gain.connect(ctx.destination);t0=ctx.currentTime;
    node.onended=()=>{if(token===gen)finish()};node.start();
    return Promise.resolve()
   }catch{cleanup();stream(0,gen);return Promise.resolve()}
  }
  return Object.assign(Object.defineProperties(clip,{
   currentTime:{get:()=>active&&node?Math.min(span,Math.max(0,ctx.currentTime-t0)):pos,set:v=>{pos=v}},
   paused:{get:()=>!active},
   volume:{get:()=>level,set:v=>{level=v;if(gain)gain.gain.value=v;if(element)Sound.levelOf(element,v)}}
  }),{play,pause,removeAttribute:()=>{},load:()=>{},isReel:true})
 }

 function master(slices,forPlay=false){
  const gap=.3*rate,n=slices.reduce((n,j)=>n+(j.cut?duration:whole)+gap,-gap);
  if(!slices.length)return null;
  const raw=new ArrayBuffer(44+2*n),data=new DataView(raw),out=new Int16Array(raw,44);
  let pos=0;
  const tag=(p,x)=>[...x].forEach((c,i)=>data.setUint8(p+i,c.charCodeAt(0)));
  const u=(p,x)=>data.setUint32(p,x,true),w=(p,x)=>data.setUint16(p,x,true);
  tag(0,'RIFF');u(4,n*2+36);tag(8,'WAVEfmt ');u(16,16);w(20,1);w(22,1);
  u(24,rate);u(28,rate*2);w(32,2);w(34,16);tag(36,'data');u(40,n*2);
  for(const {id,cut} of slices){
   const a=samples(id),start=cut?(cut-1)*(rate/10):0,size=cut?duration:whole;
   for(let j=0;j<size;j++)out[pos+j]=Math.round(a[start+j]*Math.min(1,(size-j-1)/432,j/432));
   pos+=size+gap
  }
  return forPlay?out:new Blob([raw],{type:'audio/wav'})
 }
 function open(record,formation,i,at,commit,leave,first=-1,recap=false){
  const entries=()=>P.all(record),kept=()=>entries().filter(j=>j.cut);
  const objects=['Enamel basin','Steam pipe','Lamp chimney','Cedar shaving','Rosa’s drawing','The painted key','Boat shop reel','Lifting block','The exchange','Stamp box','Coffee cups'];
  const list=recap?entries().map(v=>v.id):riders(formation.guests);
  if(cabSession||!list.length)return;
  const request=[...new Set([...list,...kept().map(s=>s.id)])];
  if(!request.every(k=>file.has(k))){
   waitTape(request,()=>open(record,formation,i,at,commit,leave,first,recap));
   return;
  }
  if(panel)dismiss(true);
  clearTimeout(tuneTimer);stopSeek();cancelAnimationFrame(anim);drawing=null;
  window.scrollTo(0,0);
  const journey=!!record.origin,shift=formation.shift,sound=journey?'return':'report';
  let serial=null,blob='',song='',serialId=0,sweep=0,gl=null,loop=0,seat=-1,stampAt=-1,obs=null,now=0,bail=false;
  let zoomed=false,force=null,inside=false,noCoach=recap,painting=0;
  const albumArt=n=>{
   const ref=getComputedStyle(document.documentElement).getPropertyValue('--study'+Math.floor(n/2)).trim();
   return ref.slice(4,-1).replace(/^["']|["']$/g,'')
  };
  function painted(n){
   const id=++painting,frame=$('#pDrawing'),still=new Image();
   frame.classList.remove('ready');
   const captions=['Nell holds a spoon above a basin. A star is traced on the window.','Kit pulls his shirt over his mouth to hide a grin.','Agnes turns the glass chimney to show the nick in the rim.','Vern examines a paper-thin curl of cedar against a lamp.','Rosa leans over the street plan with her pencil.','Julian waits for the recorder key to spring back.','June holds a length of brown tape up to the light.','Eli shows you the old pulley.','Ira leans over the telephone.','Hal studies his ink stamps.','Della polishes the good china.'];
   frame.setAttribute('aria-label',captions[n]);
   frame.style.setProperty('--leaf',n%2?'100%':'0%');
   frame.style.setProperty('--study','var(--study'+Math.floor(n/2)+')');
   still.onload=()=>{if(!bail&&id===painting)frame.classList.add('ready')};
   still.onerror=()=>{if(!bail&&id===painting)frame.querySelector('i').style.removeProperty('background-image')};
   still.src=albumArt(n)
  }
  let idx=list.includes(first)?first:list.find(v=>!P.get(record,v))??list[0],offset=0;
  const cancel=new AbortController(),bind=(o,e,fn)=>o.addEventListener(e,fn,{signal:cancel.signal});
  const last=()=>P.get(record,idx);
  const level=()=>options.muted?0:options.volume/100*options.effects/100;
  function stop(){
   serialId++;song='';cancelAnimationFrame(sweep);
   if(serial){serial.onended=serial.onerror=null;serial.pause();serial.removeAttribute('src');serial.load();serial=null}
   if(blob){URL.revokeObjectURL(blob);blob=''}
   const line=$('#pocketPlay');if(line)line.hidden=true;
   const castName=$('#pocketCaption');if(castName)castName.textContent=P.sheets[idx].sound;
   all('[data-reel][aria-pressed].p-listen').forEach(v=>v.setAttribute('aria-pressed','false'));
   $('.pocket-room')?.classList.remove('p-running');
   if(!bail)Sound.change(sound,.24)
  }
  function play(mode){
   const same=song===mode;
   stop();if(same)return;
   if(!level())return announce(options.muted?'Sound is muted. Use the speaker to listen.':'Turn up Effects and Master in Sound to listen.');
   const seq=mode==='all'?kept():[{id:idx,cut:mode==='sample'?0:offset+1}];
   if(!seq.length||mode!=='all'&&last()?.cut===0)return;
   song=mode;const gen=serialId;
   Sound.start(options);Sound.change(sound,.025);
   serial=makeTape(seq);Sound.levelOf(serial,level());
   const failed=()=>{if(gen===serialId){stop();announce('Could not play the tape. Your cuts are still saved.')}};
   serial.onerror=failed;serial.onended=()=>{if(gen===serialId)stop()};
   $('.pocket-room').classList.add('p-running');
   $('[data-reel="'+mode+'"]')?.setAttribute('aria-pressed','true');
   const line=$('#pocketPlay'),caption=$('#pocketCaption');let known=-1;
   function follow(){
    if(gen!==serialId||!serial)return;
    const t=serial.currentTime,index=Math.min(Math.floor(t/3.3),seq.length-1),part=seq[index];
    if(line){
     line.hidden=part.id!==idx;
     line.style.left=100*Math.min(6.3,(part.cut?(part.cut-1)*.1:0)+Math.min(part.cut?3:6.3,t-3.3*index))/6.3+'%'
    }
    if(caption&&known!==index){
     known=index;caption.textContent=(mode==='all'?who(part.id)[0]+'  ·  ':'')+P.sheets[part.id].sound
    }
    sweep=requestAnimationFrame(follow)
   }
   serial.play().then(follow,failed)
  }
  function download(){
   const reel=master(kept());if(!reel)return;
   const a=document.createElement('a');a.href=URL.createObjectURL(reel);
   a.download='Dead Air Express - Room tone - timetable '+(record.origin||record).seed+'.wav';
   document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }
  /* Print a folded insert and an index of only the sounds the passenger
   agreed to keep. Register each title and waveform at its actual cut. */
function jacket(){
 const cuts=kept();if(!cuts.length||$('#pJacket'))return;
 stop();
 const dialog=document.createElement('dialog');
 dialog.id='pJacket';dialog.setAttribute('aria-labelledby','pJacketTitle');
 dialog.innerHTML=`<div class="jacket-cap"><div><span class="eyebrow">Room tone · ${cuts.length} ${cuts.length===1?'recording':'recordings'}</span><h2 id="pJacketTitle">Mara’s tape sleeve</h2></div>
  <button class="bare" type="button" aria-label="Close sleeve" id="pFold">${I('x',24)}</button></div>
  <canvas width="2048" height="1272" role="img" aria-label="Tape sleeve. Kept in order. ${cuts.map(t=>P.sheets[t.id].title).join(', ')}"></canvas>
  <div class="jacket-bar"><p role="status" id="pJacketState">Setting the type…</p><button type="button" id="pPrintJacket" class="primary" disabled>${I('export',17)} Save sleeve</button></div>`;
 $('.pocket-room').appendChild(dialog);
 const cv=dialog.querySelector('canvas'),fold=$('#pFold'),print=$('#pPrintJacket'),state=$('#pJacketState');
 const cx=cv.getContext('2d'),card=new Image();
 const id=String((record.origin||record).seed).padStart(6,'0'),glass='#10282a',cream='#f0e3c5',rust='#993b24',sun='#ffb374',mono='Consolas, monospace',serif='Georgia, serif',sans='Arial, sans-serif';
 const box=(x,y,w,h,c)=>{cx.fillStyle=c;cx.fillRect(x,y,w,h)};
 const say=(txt,x,y,size,color=glass,font=sans,weight='bold',align='left',width=2000)=>{
  cx.font=weight+' '+size+'px '+font;cx.fillStyle=color;cx.textAlign=align;cx.fillText(txt,x,y,width)
 };
 const width=2048,height=1272;
 const drawing=ok=>{
  if(bail||!dialog.isConnected)return;
  box(0,0,width,height,cream);box(926,0,1122,height,glass);
  if(ok)cx.drawImage(card,card.naturalWidth/2+3,0,card.naturalWidth/2-4,card.naturalHeight,1030,0,1018,height);
  else{
   for(let i=0;i<80;i++){
    const t=i*.42,alt=260*Math.cos(t*.74)*Math.sin(t*.5)+96;
    box(1070+12*i,515-Math.abs(alt),7,2*Math.abs(alt),sun)
   }
  }
  const tint=cx.createLinearGradient(0,0,0,height);
  tint.addColorStop(0,'rgba(3,17,20,.61)');tint.addColorStop(.18,'rgba(3,17,20,0)');tint.addColorStop(.52,'rgba(3,17,20,0)');tint.addColorStop(1,'rgba(3,17,20,1)');
  box(1030,0,1018,height,tint);
  const length=(cuts.length*3.3-.3).toFixed(1);
  say('17  OCT   /   1983',1091,84,28,cream,mono);
  say('N C R    ◇    '+id,1984,84,26,cream,mono,'bold','right');
  say('Dead Air Express',1092,963,48,sun,serif,'italic');
  say('Room tone',1082,1120,162,cream,serif,'normal','left',897);
  box(1091,1159,892,2,'#fff3d480');
  say('W E S T B O U N D    /    FIELD RECORDINGS',1094,1218,25,cream,mono,'bold','left',665);
  say('MONO',1982,1218,27,sun,mono,'bold','right');
  cx.save();cx.translate(926,height);cx.rotate(-Math.PI/2);box(0,0,height,104,'#ba472b');
  box(0,9,height,3,cream);box(0,93,height,3,cream);
  say('DEAD AIR EXPRESS',52,67,34,'#fff1d3',sans,'bold');
  say('Room tone',630,69,44,cream,serif,'italic','center');
  say('NCR   /   '+id,1220,66,30,cream,mono,'bold','right');
  cx.restore();
  box(0,0,926,18,rust);
  say('N O R T H   C O A S T   R A I L W A Y',60,85,23,rust,mono);
  say('COPY    '+id,862,85,24,rust,mono,'bold','right');
  say('The sound of a quiet car',56,188,69,glass,serif,'normal','left',805);
  box(60,222,802,4,glass);
  say('IN RECORDING ORDER',60,271,22,glass,mono);
  say(length+' SEC',862,271,22,glass,mono,'bold','right');
  const h=Math.min(103,821/cuts.length);
  cuts.forEach((item,j)=>{
   const y=335+j*h;
   say(num(j+1),60,y,26,rust,mono);
   say(P.sheets[item.id].title,126,y,33,glass,serif,'bold','left',378);
   say(who(item.id)[0],527,y,23,glass,sans,'normal','left',204);
   say((j*3.3).toFixed(1)+'s',861,y,23,glass,mono,'normal','right');
   box(60,y+25,802,1.7,'#1b3d3d44')
  });
  // Show the true cut envelopes in order. The gaps match the WAV leader.
  const bins=264,src=cuts.map(x=>samples(x.id)),energy=[];
  for(let j=0;j<bins;j++){
   const t=j*Number(length)/bins,k=Math.min(cuts.length-1,Math.floor(t/3.3)),f=t-3.3*k;
   let peak=0;
   if(f<3){
    const at=Math.floor(((cuts[k].cut-1)/10+f)*rate);
    for(let n=at;n<Math.min(src[k].length,at+Math.ceil(Number(length)/bins*rate));n+=6)peak=Math.max(peak,Math.abs(src[k][n]))
   }
   energy.push(Math.sqrt(peak))
  }
  const mx=Math.max(1,...energy);
  energy.forEach((v,k)=>{const a=1+33*v/mx;box(60+k*802/bins,1162-a,2.25,2*a,rust)});
  say('TRAIN SOUND LOG',60,1230,23,glass,mono);
  say('24 kHz   /   16 BIT   /   MONO',862,1230,21,glass,mono,'bold','right');
  state.textContent='Only the recordings you kept appear on this sleeve.';
  print.disabled=false;cv.dataset.ready='1';
 };
 card.onload=()=>drawing(true);card.onerror=()=>drawing(false);
 dialog.addEventListener('close',()=>{dialog.remove();if(!bail)$('[data-reel="sleeve"]')?.focus({preventScroll:true})},{once:true});
 fold.onclick=()=>dialog.close();
 print.onclick=()=>{
  print.disabled=true;
  cv.toBlob(b=>{
   print.disabled=false;if(!b||bail||!dialog.isConnected){state.textContent='Try saving the sleeve again.';return}
   const a=document.createElement('a');a.download='Dead Air Express - Room tone - '+id+'.png';a.href=URL.createObjectURL(b);
   dialog.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  },'image/png')
 };
 dialog.showModal();card.src=albumArt(11);
}

  function redraw(){
   const node=$('#pocketInterval');if(!node)return;
   node.textContent=stamp(offset/10)+' – '+stamp((offset+30)/10)+' s';
   $('#pocketMark').style.left=100*offset/63+'%';
   $('#pocketIn')?.setAttribute('aria-valuetext','From '+stamp(offset/10)+' to '+stamp((offset+30)/10)+' seconds')
  }
  function waveform(){
   const c=$('#pocketWave');if(!c)return;
   const g=c.getContext('2d'),a=samples(idx),m=280,step=whole/m;
   const bands=[];
   let top=0;
   for(let j=0;j<m;j++){
    let peak=0,rms=0,start=Math.floor(j*step),end=Math.floor((j+1)*step);
    for(let k=start;k<end;k++){peak=Math.max(peak,Math.abs(a[k]));rms+=a[k]**2}
    let height=(peak*.31+Math.sqrt(rms/(end-start)))**.53;
    top=Math.max(top,height);bands.push(height)
   }
   for(let j=0;j<m;j++){
    let h=1.25+39*bands[j]/(top||1);
    g.fillStyle=j%4?'#a2cab6':'#cbead2';g.fillRect(j*4,42-h,3,2*h)
   }
   redraw()
  }

 function deck(q,current){
   const any=kept().length,finished=!!current,faces=finished&&current.cut===0;
   const playButton=(id,text)=>button(id,I('play',15)+text,'p-listen','aria-pressed="false"');
   return `<section class="p-deck ${faces?'p-private':''}" aria-label="Tape recorder">
    <div class="p-lid"><div class="p-reels" aria-hidden="true"><i></i><small>${idx>5?'B':'A'}</small><i></i></div><div><b>${finished?faces?'Off the record':'Saved on tape':'Keep three seconds'}</b><span id="pocketInterval">${faces?'Motor off':''}</span></div>${button('mute',I(options.muted?'mute':'sound',18),'p-mute','aria-label="'+(options.muted?'Unmute':'Mute')+'"')}</div>
    ${faces?'':`<div class="p-track"><canvas width="1120" height="84" id="pocketWave" aria-hidden="true"></canvas><i id="pocketMark"></i><i id="pocketPlay" hidden></i>
    ${finished?'':`<input id="pocketIn" aria-label="Move the three-second selection" type="range" min="0" max="33" step="1" value="${offset}">`}</div>`}
    <p id="pocketCaption" aria-live="polite">${q.sound}</p>
    <div class="p-keys">${!finished?playButton('sample','Hear all'):''}${faces?'':playButton('cut',finished?'Your cut':'Preview cut')}
    ${any?playButton('all','Tape · '+num(any))+button('download',I('export',17)+'WAV','p-wav','title="Export your tape" aria-label="Save the entire tape as a WAV file"'):''}</div></section>`
  }
  function study(look){
   zoomed=look;
   const img=$('#pObject');img.style.backgroundImage='var(--object'+idx+')';img.setAttribute('aria-label',objects[idx]);img.setAttribute('aria-hidden',!look);
   const room=$('.p-view'),drawing=$('#pDrawing');
   room.classList.toggle('p-close',look);
   room.classList.toggle('p-room3d',inside&&!look);
   drawing.setAttribute('aria-hidden',!!(look||inside));
   $('#pSitter').setAttribute('aria-hidden','true');
   $('#pWindow').hidden=!inside||look;
   $('#pWatch').innerHTML=(noCoach?'':button('car',inside&&!look?'Portrait':'3D coach','p-return','aria-label="'+(inside&&!look?'Show the portrait':'Visit the 3D coach')+'" aria-pressed="'+(inside&&!look)+'"'))+button('inspect',I(look?'people':'compass',18)+(look?who(idx)[0].split(' ')[0]:objects[idx]),'p-return','aria-pressed="'+look+'" title="Change view"');
   stampAt=-1
  }
  function show(next){
   stop();idx=next;stampAt=-1;force=null;
   const q=P.sheets[idx],person=who(idx),entry=last(),rest=list.filter(v=>v!==idx&&!P.get(record,v));
   offset=entry?Math.max(0,entry.cut-1):q.start;
   painted(idx);study(false);
   const choices=entry?(rest.length?button('next','Visit '+who(rest[0])[0].split(' ')[0]+I('arrow',17),'primary'):'')+button('back',recap?'Close the notebook':'Back to work',rest.length?'secondary':'primary'):
    button('take',`<span><small>${I('tape',16)} Record</small>${q.take}</span>`,'p-take')+button('leave',`<span><small>${I('lock',16)} Keep private</small>${q.leave}</span>`,'p-leave');
   $('#pSteward').innerHTML=`<div class="p-decals"><span class="eyebrow">${person[1]}</span><h2>${person[0]}</h2></div>
    <nav class="p-chairs" aria-label="${recap?'Entries':'Passengers'}">${list.map(j=>{
     const done=P.get(record,j);
     return button('seat:'+j,`<span style="${photo(j)}"></span>${done?'<i>'+I(done.cut?'tape':'lock',13)+'</i>':''}`,'p-pass','title="'+who(j)[0]+'" aria-label="'+who(j)[0]+(done?done.cut?', recorded':', private':', new')+'" aria-pressed="'+(j===idx)+'"')
    }).join('')}</nav>`;
   $('#pSitter').style.cssText=photo(idx);
   $('#pSitter').setAttribute('aria-label',person[0]);
   seat=[...NightCoach.roster(formation,()=>0)].find(([,v])=>v===P.ids[idx])?.[0]??0;
   $('#pShelf').innerHTML=`<article><div class="eyebrow p-chapter">${recap?'Room tone · Notebook':'Room tone'} <em></em> ${num(list.indexOf(idx)+1)} / ${num(list.length)}</div>
    <h2 id="pHead" tabindex="-1">${q.title}</h2>
    <div class="p-story"><p>${q.action}</p><blockquote>“${q.voice.replaceAll('“','‘').replaceAll('”','’')}”</blockquote><p>${q.beat}</p>
    ${entry?`<p class="p-post">${P.message(idx,entry.cut)}</p>`:''}
    ${recap&&journey?`<p class="p-coming">${P.echo(record,idx)}</p>`:''}</div>
    ${deck(q,entry)}
    <div class="p-buttons">${choices}</div>
    ${kept().length?'<div class="p-case">'+button('sleeve',I('log',17)+'See your tape sleeve','p-case-link')+'</div>':''}
    ${entry||entries().length?'':`<p class="p-brief">Mara asked for the sound of a quiet car. Move the gold window to choose a cut, or put the recorder away. Your choice stays in the notebook.</p>`}
    </article>`;
   window.scrollTo(0,0);$('#pHead').focus({preventScroll:true});waveform()
  }
  function exit(){
   if(bail)return;bail=true;stop();cancel.abort();cancelAnimationFrame(loop);obs?.disconnect();
   gl?.dispose();gl=null;cabSession=null;window.scrollTo(0,0);clockTime=performance.now();leave()
  }
  const click=e=>{
   const bt=e.target.closest('button[data-reel]');if(!bt||bail)return;
   const [cmd,value]=bt.dataset.reel.split(':');
   const on=last();Sound.start(options);
   switch(cmd){
    case 'mute':stop();toggleSound();bt.innerHTML=I(options.muted?'mute':'sound',18);bt.setAttribute('aria-label',options.muted?'Unmute':'Mute');return;
    case 'car':
     if(noCoach)return;
     inside=zoomed||!inside;force=false;study(false);
     if(inside){if(!gl)openCoach();else {gl.resize();stampAt=-1}}
     $('[data-reel="car"]')?.focus({preventScroll:true});return;
    case 'inspect':force=!zoomed;study(force);if(inside&&!zoomed&&gl)gl.resize();$('[data-reel="inspect"]').focus({preventScroll:true});return;
    case 'all':case 'cut':case 'sample':if(force===null&&cmd!=='all'&&level())study(true);return play(cmd);
    case 'download':return download();
    case 'sleeve':return jacket();
    case 'next':return show(list.find(v=>!P.get(record,v))??idx);
    case 'take':case 'leave':
     if(on||recap||!P.decision(record,idx,cmd==='leave'?0:offset+1,at))return;
     commit();Sound.fx('tune');show(idx);
     if(cmd==='take'&&level())play('cut');
     if(innerWidth<870||innerHeight<720)$('.p-post')?.scrollIntoView({block:'center'});
     return;
    case 'back':e.stopPropagation();return exit();
    case 'seat':return show(Number(value))
   }
  };
  function keyboard(e){
   if($('#pJacket')?.open)return;
   if(e.metaKey||e.ctrlKey||e.altKey)return;
   const k=e.key.toLowerCase();
   if(k==='escape'){e.preventDefault();if(!e.repeat)exit();return}
   if(k==='m'&&!e.repeat){$('#pShelf .p-mute').click();return}
   if(k===' '&&!e.target.closest?.('button')){e.preventDefault();if(!e.repeat)play(last()?last().cut?'cut':'all':'sample');return}
   if((k==='arrowleft'||k==='arrowright')&&e.target.id!=='pocketIn'&&!e.repeat){
    e.preventDefault();show(list[(list.indexOf(idx)+(k==='arrowright'?1:-1)+list.length)%list.length])
   }
  }
  cabSession={close:exit};
  app.innerHTML=`<main class="pocket-room ${recap?'p-recap':''}">
   <div class="p-view"><div id="pSitter" role="img"></div><div id="pDrawing" role="img"><i></i></div><canvas id="pWindow" aria-hidden="true" hidden></canvas><div id="pObject" role="img"></div>
    <div id="pSteward"></div>
    <header>${button('back',I('back',18)+'<span>'+(recap?'Back':'Leave coach')+'</span>','p-return','aria-label="'+(recap?'Back to the notebook':'Leave coach')+'"')}<div id="pWatch"></div></header>
   </div><div id="pShelf"></div></main>`;
  bind(document,'click',click);bind(document,'keydown',keyboard);
  bind(document,'input',e=>{if(e.target.id==='pocketIn'){if(serial)stop();offset=Number(e.target.value);redraw()}});
  bind(document,'visibilitychange',()=>{if(document.hidden)stop()});
  bind(window,'pagehide',stop);
  show(idx);
  function openCoach(){
  if(noCoach||gl||bail)return;
  const canvas=$('#pWindow'),d=Drive.make(i,153,false);
  d.pos=[310,281,267,218,341,144,241,421][i];d.v=0;
  const fallback=()=>{
   if(noCoach||bail)return;
   noCoach=true;inside=false;obs?.disconnect();obs=null;cancelAnimationFrame(loop);
   canvas.hidden=true;gl?.dispose();gl=null;study(false);
   announce('The 3D coach is unavailable here. You can still visit all passengers and use the recorder.')
  };
  bind(canvas,'webglcontextlost',fallback);
  try{gl=CabScene.init(canvas,shift?ReturnRail.course(Drive.runs[i],shift):Drive.runs[i],options,{...formation,visit:true})}
  catch{fallback()}
  if(!gl){fallback();return}
  const redrawView=()=>{gl?.resize();stampAt=-1};
  obs=new ResizeObserver(redrawView);obs.observe(canvas);
  const tick=t=>{
   if(bail||!gl)return;
   if(!document.hidden&&inside&&!zoomed&&(stampAt<0||t-stampAt>(options.motion?710:56))){
    if(!options.motion||now===0)now=t;
    try{gl.draw(d,now*.001,{angle:3,zoom:1,pan:0,pitch:0,clear:true,seat})}
    catch(e){fallback();return}
    stampAt=t
   }
   loop=requestAnimationFrame(tick)
  };
  loop=requestAnimationFrame(tick)
  }
 }
 function night(k=-1){
  if(!s||!['play','report','ending'].includes(s.phase))return;
  open(s,{cars:[...s.cars],people:s.people,guests:guests(),flags:{...s.flags},crossing:s.history[2]?.pick??0},Math.min(7,s.i),s.i,save,()=>display(),P.ids.indexOf(k),s.phase==='ending')
 }
 return {open,night,title,warm,makeTape,snippet(j){const clip=master([j]);return clip}}
})();

/* The document viewer has no persistence of its own. The actual exhibit is
   recorded when it comes out of the file. Re-reading a page is always free. */
const Loupe=(()=>{
 const E=Examination;
 let frame=0,player=null,loopUrl='',teardown=null,silence=()=>{};
 function sheet(i,g,fromBook=false,fresh=false){
  const [j,label,help,slug,action]=E.info(i);
  const clues=g.items[j],work=E.state(i,0);
  return {title:clues[0],pre:slug,extra:' sr-wide ex-panel',content:
  `<div id="exDesk" data-exhibit="${i}" data-fresh="${fresh}">
   <div class="ex-grid">
    <div class="ex-left">
     <div id="exMount" aria-hidden="true">${E.display(i,0)}</div>
     <div class="ex-balance"><div><span>${label}</span><output id="exLevel" for="exMove">0%</output></div>
      <input type="range" min="0" max="100" step="2" id="exMove" aria-label="${label}" value="0" aria-valuetext="${work}">
     </div>
    </div>
    <div class="ex-right">
     <div class="eyebrow">${I('log',16)} Field notes</div><p>${help}</p>
     <div class="ex-measure" id="exReading" aria-live="polite">${work}</div>
     ${MonitorWire.tableBlock(i)}<div class="ex-commands">${btn('rt:measure',I('turn',17)+'<span>'+action+'</span>','ex-turn')+btn(fromBook?'rt:entry:'+i:'close',fromBook?'Back to book':'Back to evidence'+I('arrow',17),'primary ex-file',fresh?'disabled':'')}</div>
    </div></div>
   <div class="ex-record" aria-live="polite"><div class="eyebrow">Record ${i===16?'A':String.fromCharCode(65+j)}</div><p id="exResult">${fresh?'Work the instrument or choose “'+action+'” above. The clerk will file your observation here.':clues[1]}</p>
    ${fresh?'<button class="ex-skip" type="button">Ask the clerk for a reading</button>':''}</div></div>`}
 }
 function halt(){
  cancelAnimationFrame(frame);frame=0;
  if(player){player.pause();player.removeAttribute('src');player.load();player=null}
  if(loopUrl){URL.revokeObjectURL(loopUrl);loopUrl=''}
  if(teardown){teardown.abort();teardown=null}silence=()=>{};
 }
 function setup(record,discover){
  halt();
  const root=$('#exDesk');if(!root)return;
  const i=Number(root.dataset.exhibit),rail=$('#exMove'),slide=$('#exMount'),readout=$('#exReading'),cap=$('#exLevel');
  const max=100,control=$('.ex-turn span');
  let last=0,held=false,target=0,waiting=root.dataset.fresh==='true';
  const instruction=$('.ex-skip'),file=$('.ex-file');
  const level=E.threshold(i);
  function found(){
   if(!waiting)return;
   const note=discover(i);if(!note)return;
   waiting=false;root.dataset.fresh='false';
   $('#exResult').textContent=note;
   file.disabled=false;
   if(instruction){
    if(document.activeElement===instruction)file.focus({preventScroll:true});
    instruction.remove()
   }
  }
  teardown=new AbortController();
  const on=(el,kind,cb)=>el.addEventListener(kind,cb,{signal:teardown.signal});
  function draw(v){
   if(!root.isConnected)return;
   const n=Math.max(0,Math.min(max,Math.round(v/2)*2));if(n===last)return;
   const t=n/max,previous=last;
   last=n;rail.value=n;
   const desc=E.state(i,t);
   cap.textContent=n+'%';
   slide.innerHTML=E.display(i,t);
   if(readout.textContent!==desc)readout.textContent=desc;
   rail.setAttribute('aria-valuetext',desc);if(waiting&&n>=level)found();
   if(i===9&&(n>34)!==(previous>34))Sound.fx('lamp');
   else if(i===14?Math.round(11*t)!==Math.round(11*previous/100):n===0||n===100||Math.floor(n/14)!==Math.floor(previous/14))Sound.fx(i===6||i===17||i===8?'paper':'tune');
   control.textContent=n>=100?(i===9?'Release key':'Return to start'):E.info(i)[4]
  }
  function to(x){
   cancelAnimationFrame(frame);frame=0;target=x;
   if(reduce()||i===9)return draw(x);
   const start=performance.now(),from=last,speed=x===0?465:i===14?5400:i===8||i===17?2100:i===16?1750:i===3?2400:990;
   function move(t){
    if(!root.isConnected||document.hidden){frame=0;return}
    let f=clamp((t-start)/speed,0,1);
    if(i!==14&&i!==3)f=f*f*(3-2*f);
    draw(from+(x-from)*f);
    if(f<1)frame=requestAnimationFrame(move);else frame=0
   }
   frame=requestAnimationFrame(move)
  }
  const turn=()=>{if(frame){cancelAnimationFrame(frame);frame=0;draw(target)}else to(last>=100?0:100)};
  const set=e=>{
   const box=slide.getBoundingClientRect();
   cancelAnimationFrame(frame);frame=0;
   draw((e.clientX-box.left)/box.width*100)
  };
  if(instruction)on(instruction,'click',()=>{cancelAnimationFrame(frame);frame=0;draw(100);found()});
  on($('.ex-turn'),'click',e=>{Sound.start(options);turn()});
  on(rail,'input',()=>{cancelAnimationFrame(frame);frame=0;draw(Number(rail.value))});
  on(slide,'pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return;
   Sound.start(options);held=true;slide.setPointerCapture(e.pointerId);if(i===9)turn();else set(e)
  });
  on(slide,'pointermove',e=>{if(held&&e.isPrimary&&i!==9)set(e)});
  on(slide,'lostpointercapture',()=>{held=false});
  on(document,'visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;player?.pause()}});
  on(window,'pagehide',halt);
  if(i===23){
   const tape=Pocket.all(record).filter(t=>t.cut&&t.stop<23).at(-1);
   const msg=document.createElement('div');msg.className='ex-loop';
   const who=tape?(tape.id<6?cast[Pocket.ids[tape.id]][0]:ReturnBook.people[Pocket.ids[tape.id]-13][0]):'';
   msg.innerHTML=tape?`<p>The rear wheel goes round once. You know what comes next, right down to where you took your finger off the key.</p>${btn('rt:heard',I('play',16)+'Hear the return','secondary')}<p class="ex-hidden" hidden>${who} &nbsp; · &nbsp; ${Pocket.sheets[tape.id].sound}</p>`:
     `<p>The rear wheel goes round once. On a length of leader someone has written your timetable number in your handwriting. &nbsp; ${num(record.origin.seed)}</p>`;
   root.append(msg);
   if(tape){
    const b=msg.querySelector('button'),z=msg.querySelector('.ex-hidden');
    const playLabel=b.innerHTML;
    let tapeOK=false;
    const loadTape=()=>{
     b.disabled=true;b.textContent='Threading tape…';
     Compartment.warm(tape.id).then(()=>{tapeOK=true;b.disabled=false;b.innerHTML=playLabel},()=>{b.disabled=false;b.textContent='Reload the recording'})
    };
    loadTape();
    const stop=()=>{if(player){player.pause();player.currentTime=0;b.innerHTML=I('play',16)+'Hear the return'}};
    silence=stop;
    on(b,'click',()=>{
     if(!tapeOK){loadTape();return}
     z.hidden=false;
     if(options.muted||options.volume*options.effects===0){announce('The tape is muted.');return}
     if(player&&!player.paused){stop();return}
     if(!player){
      player=Compartment.makeTape([tape]);
      on(player,'ended',stop);on(document,'visibilitychange',()=>{if(document.hidden)stop()});on(document,'keydown',e=>{if(e.key.toLowerCase()==='m')stop()})
     }
     player.currentTime=0;Sound.levelOf(player,level());b.innerHTML=I('pause',16)+'Stop tape';
     player.play().catch(stop)
    });
    const level=()=>options.volume*options.effects/10000
   }
  }
 }
 return {sheet,setup,halt,silence(){silence()}}
})();

/* A conversation with a ward bell. No recording permission or name required. */
const WardKey=(()=>{
 'use strict';
 const recite=a=>a?.length? a.map((t,i)=>i?(t-a[i-1]<320?'close':t-a[i-1]<620?'spaced':'after a pause'):'first').join(', '):'';
 const time=n=>(n/1000).toFixed(2)+' s';
 let job=null,frame=0;
 const tooth=(x,y,r=7)=>`<g transform="translate(${x} ${y}) rotate(${x%57-20})"><circle r="${r+1}" fill="#100e0e"/><circle r="${r}" cy="-1" fill="url(#wkPin)" stroke="#231f18"/><path d="M-${r*.69} -1h${r*1.38}" fill="none" stroke="#372413" stroke-width="${r*.32}"/></g>`;
 function instrument(){
  const wire=(x,y)=>`<path d="M${x} ${y} c-12 -40 31 -57 -25 -79 C${x-68} 12 50 15 -20 19" stroke="#171d20" stroke-width="10" fill="none"/><path d="M${x} ${y-3} c-12 -40 31 -57 -25 -79 C${x-68} 9 50 12 -20 16" stroke="#605044" stroke-width="3" fill="none"/>`;
  const spindle=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-13" y="-5" width="26" height="44" rx="2" fill="url(#wkGold)" stroke="#20140d" stroke-width="2"/><rect x="-16" y="5" width="32" height="9" rx="3" fill="url(#wkPin)" stroke="#312019"/><rect x="-19" y="-9" width="38" height="12" rx="3" fill="url(#wkRill)" stroke="#3d281b"/><ellipse cy="-8" rx="18" ry="4" fill="#d59858" stroke="#ffdd91"/></g>`;
  return `<svg viewBox="0 0 650 208" aria-hidden="true" fill="none">
   <defs>
    <linearGradient id="wkPin" x2=".25" y2="1"><stop stop-color="#fff1c0"/><stop offset=".32" stop-color="#d6a35d"/><stop offset=".62" stop-color="#65391c"/><stop offset=".85" stop-color="#543625"/><stop offset="1" stop-color="#9b6632"/></linearGradient>
    <linearGradient id="wkGold"><stop stop-color="#522913"/><stop offset=".09" stop-color="#e0a665"/><stop offset=".2" stop-color="#fff1ba"/><stop offset=".36" stop-color="#e3a962"/><stop offset=".63" stop-color="#af6834"/><stop offset=".91" stop-color="#533221"/><stop offset="1" stop-color="#c57937"/></linearGradient>
    <linearGradient id="wkGrip" x2=".1" y2="1"><stop stop-color="#8c8574"/><stop offset=".24" stop-color="#302e2a"/><stop offset=".6" stop-color="#1a1512"/><stop offset=".85" stop-color="#101517"/><stop offset="1" stop-color="#413225"/></linearGradient>
    <linearGradient id="wkTimber" x2="0" y2="1"><stop stop-color="#ab6c3f"/><stop offset=".1" stop-color="#66321c"/><stop offset=".67" stop-color="#472014"/><stop offset="1" stop-color="#230e0b"/></linearGradient>
    <radialGradient id="wkGlow"><stop stop-color="#fff8bc"/><stop offset=".3" stop-color="#ffca66" stop-opacity=".67"/><stop offset="1" stop-color="#ff9811" stop-opacity="0"/></radialGradient>
    <pattern id="wkRill" width="3" height="12" patternUnits="userSpaceOnUse"><rect width="3" height="12" fill="url(#wkGold)"/></pattern>
   </defs>
   <ellipse cx="316" cy="179" rx="297" ry="20" fill="#0a0808" opacity=".7"/>
   ${wire(121,129)}${wire(69,120)}
   <path d="M36 148L52 119q3-5 10-5h504l27 35v29l-9 6H46l-10-6Z" fill="url(#wkTimber)" stroke="#24120e" stroke-width="4"/>
   <path d="M36 148L52 119q3-5 10-5h504l27 30-2 4Z" fill="#8d4c2e"/>
   <path d="M47 143H586M38 150H591M40 177H587" stroke="#e6a161" stroke-width="2" opacity=".48"/>
   <path d="M52 166H357m-349 4H316m205 0h60m-58-12h46M64 151h38" stroke="#3d1e12" stroke-width="2"/>
   <path d="M50 132l27-16H470l11 16v9H50Z" fill="url(#wkGrip)" stroke="#130e0b" stroke-width="2"/>
   <path d="M50 132h431" stroke="#9b8063" stroke-width="2"/>
   ${spindle(81,89)}${spindle(127,89)}
   <path d="M172 132V84h25v48m179 0V105h36v27" fill="url(#wkGold)" stroke="#2c1c14" stroke-width="2"/>
   <rect x="371" y="103" width="46" height="8" rx="1" fill="url(#wkPin)"/>
   <path d="M398 104V93h-9v11" fill="url(#wkGold)"/>
   <path d="M321 121l25-5-25-3 25-5-25-4 25-5-25-4 25-4-25-4 25-4-25-4" stroke="#e1b578" stroke-width="4"/>
   <g class="wk-arm">
    <rect x="179" y="40" width="11" height="47" rx="2" fill="url(#wkGold)"/>
    <rect x="166" y="42" width="37" height="12" fill="url(#wkRill)" stroke="#3a281d" rx="2"/>
    <ellipse cx="184" cy="42" rx="18" ry="4" fill="#ffd694"/>
    <path d="M173 75l3-12h337l6 12-9 7H182Z" fill="url(#wkPin)" stroke="#231710" stroke-width="2"/>
    <path d="M179 66h333" stroke="#ffe7a7" stroke-width="2"/>
    <rect x="386" y="81" width="14" height="6" rx="1" fill="url(#wkGold)"/>
    <rect x="316" y="58" width="36" height="13" rx="2" fill="url(#wkRill)"/>
    <rect x="328" y="32" width="11" height="30" fill="url(#wkGold)"/>
    <rect x="314" y="27" width="39" height="13" rx="3" fill="url(#wkRill)" stroke="#51341a"/>
    <ellipse cx="334" cy="28" rx="19" ry="4" fill="#e6ac65" stroke="#ffdfa2"/>
    <path d="M490 67h40v27h-40z" fill="url(#wkGold)"/>
    <path d="M446 32q10-10 74-10t77 10q-5 16-24 21c-26 4-23 17-9 24q11 7 39 9l3 13q-34 12-84 10t-91-9V88q58-8 45-25-4-7-19-10-12-3-11-21z" fill="url(#wkGrip)" stroke="#161110" stroke-width="3"/>
    <ellipse cx="521" cy="32" rx="74" ry="13" fill="#2a2c2a" stroke="#675541" stroke-width="2"/>
    <path d="M458 29q42-11 100-5m-118 65q8 5 40 6m-28-54 27 5" stroke="#efd299" stroke-linecap="round" stroke-width="3" opacity=".62"/>
    ${tooth(224,73,5)}${tooth(365,73,5)}
   </g>
   <path d="M219 132v-13h10l16-63q5-12 19-12t20 12l15 63h9v13Z" fill="url(#wkPin)" stroke="#361c11" stroke-width="3"/>
   <circle cx="264" cy="72" r="22" fill="url(#wkGold)" stroke="#ffdfa0"/>
   ${tooth(264,72,15)}
   <rect x="401" y="152" width="113" height="23" rx="3" fill="url(#wkPin)" stroke="#2d140c"/>
   <text x="458" y="168" style="font:bold 13px monospace;letter-spacing:2px" text-anchor="middle" fill="#362318">N.C.R. 09</text>
   ${tooth(412,163,4)}${tooth(504,163,4)}${tooth(61,163,6)}${tooth(564,163,6)}
   <g transform="translate(100 49)">
    <circle r="23" fill="#1d2022" stroke="url(#wkGold)" stroke-width="4"/>
    <circle class="wk-light" r="16" fill="#885128"/><circle cx="-5" cy="-7" r="4" fill="#ffe1a4" opacity=".63"/>
    <circle class="wk-bloom" r="62" fill="url(#wkGlow)"/>
   </g>
  </svg>`
 }


 function ribbon(a){
  const total=Math.max(2300,(a.at(-1)||0)+220);
  return `<div class="wk-tape" role="img" aria-label="${a.length?'Tap spacing, '+recite(a):'Ready for a signal'}"><i></i>${a.map((t,n)=>`<b style="left:${3+94*t/total}%" data-punch="${n}"></b>`).join('')}</div>`
 }
 function badge(code,a,label){
  return btn(code,`<span class="wk-wire">${I(a?'play':'radio',17)}<strong>${label}</strong></span>${a?ribbon(a):'<small>Optional</small>'}`,'wk-badge')
 }
 function brief(){
  if(s.i===0)return badge('ward:open',s.knock,s.knock?'Your reply':'Answer the girl');
  if(s.i===6&&s.knock)return badge('ward:tunnel',s.knock,'The tunnel bell');return ''
 }
 function journal(i){
  return !s.knock?'':i===0?badge('ward:open',s.knock,'To the girl at Mercy'):i===6?badge('ward:tunnel',s.knock,'The tunnel bell'):''
 }
 function late(run){
  return run.origin.knock?badge('rt:dock',run.origin.knock,run.answerKey?'Under the wharf':'A knock under the wharf'):''
 }
 const detail=[
  'A small voice, very businesslike. “I have to let go of the phone to put my sweater on. Would you do something so I can tell you’re there?”',
  'A bell inside the tunnel taps against its housing. Boone puts the headlight on it. The little arm that ought to strike the bell is missing.',
  'A pebble strikes the planks just under your shoes. June bends down with her ear to the wood. “We used to lie awake all night waiting for that. How did you know it?”'
 ];
 const close=[
  'For a little while two children argue about which one gets to be you. Then the girl does it perfectly. “All right,” she says. “Now you can put your sweater on.”',
  'You get to the last tap a fraction of a second before the bell does. You did that once on a brass key, all the way back at Mercy.',
  'You lay the key on the pier. A drop of water gathers under the black button.'
 ];
 const responses=['','You give her the signal again. June is looking straight at you when the little voice under the pier says, “I know. I can see you.”',
  'You slide the key across to June. She gets it right on the first try. Then she adds one more tap. From under the boards comes exactly one more.'];
 function coda(run){
  return run.answerKey?`<p class="wk-letter">${run.answerKey===1?'A parcel comes to the radio car with no return address. It’s a blue sweater, two sizes too big for you. The tag says nine years.':'June has put a doorbell on the boat shed. If you come in the dark you have to ring it her way. Don’t forget the one at the end.'}</p>`:''
 }
 function sheet(config){
  const {room=0,mark,reply=0,commit,back}=config;
  job={room,mark:[...(mark||[])],commit,reply,back,sent:!!mark,prior:0,live:false};
  const choice=room===2&&commit&&!reply,edit=!job.sent;
  return {pre:['Mercy Junction   /   Ward line','The Narrows   /   03:21','Saltglass Bay   /   18:14'][room],
   title:['Still there?','The tunnel bell','Under the wharf'][room],extra:' wk-panel',
   content:`<section class="wk-desk">
    <p class="wk-lead">${detail[room]}</p>
    <div id="wkBlock" data-room="${room}">
     <button type="button" id="wkKey" aria-label="${edit?'Tap the brass key':'Replay the signal'}" data-do="ward:tap">
     ${instrument()}<span id="wkLabel"></span></button>
     <div class="wk-gauge"><div id="wkMarks"></div><output aria-live="polite" id="wkCount"></output></div>
    </div>
    <p id="wkReply" aria-live="polite"></p>
    <div class="wk-order">
     ${edit?btn('ward:send','Send signal'+I('arrow',16),'primary','disabled')+btn('ward:hear',I('play',16)+'Listen','secondary','disabled')+btn('ward:undo','Start over','bare','disabled')+btn('ward:auto','Use Mara’s signal','bare'):''}
     ${choice?btn('ward:me','Tap it back','secondary')+btn('ward:june','Give June the key','secondary'):''}
     ${btn('ward:done',back?'Back to book':'Back to the line',choice||edit?'bare':'primary')}
    </div>
    </section>`}
 }
 function pulse(i){
  const el=$('#wkBlock');if(!el)return;
  el.classList.remove('wk-hit');void el.offsetWidth;el.classList.add('wk-hit');
  const pins=all('#wkMarks b');pins.forEach((node,j)=>node.classList.toggle('stamped',j<=i));
 }
 function stop(){
  cancelAnimationFrame(frame);frame=0;if(job)job.live=false;
  Sound.clearPulses()
 }
 function halt(){stop();job=null}
 function repeat(desk,extra=false){
  if(!job?.mark.length)return;
  stop();
  const j=job,a=j.mark.slice(),room=desk?0:j.room;
  if((extra||j.reply===2)&&j.room===2)a.push(a.at(-1)+715);
  const t0=performance.now()+8;
  $('#wkMarks').innerHTML=ribbon(a);
  let next=0;j.live=true;
  const play=t=>{
   if(!job||!$('#wkKey')||document.hidden){stop();return}
   while(next<a.length&&t-t0>=a[next])pulse(next++);
   if(next===a.length){frame=0;job.live=false;return}
   frame=requestAnimationFrame(play)
  };
  Sound.wire(a,room);frame=requestAnimationFrame(play)
 }
 function render(){
  const j=job;if(!j||!$('#wkBlock'))return;
  const a=j.reply===2?[...j.mark,j.mark.at(-1)+715]:j.mark,count=a.length,max=count===9,edit=!j.sent,choice=j.room===2&&j.commit&&!j.reply;
  const tap=$('#wkKey');
  tap.setAttribute('aria-label',edit?'Tap the brass key':'Replay the signal');
  $('#wkLabel').textContent=edit?max?'Nine taps · ready':'Tap the key':'Play the signal';
  $('#wkMarks').innerHTML=ribbon(a);
  $('#wkCount').textContent=`${count}${edit?' / 9':''} ${count===1?'tap':'taps'} · ${time(a.at(-1)||0)}`;
  $('#wkReply').textContent=edit?max?'Nine taps. Listen back or send your signal.':'Tap the key or press Space two to nine times. She’ll hear the pauses too, up to a second and a quarter.':responses[j.reply]||close[j.room];
  for(const act of ['send','hear','undo','auto','me','june']){
   const el=$('.wk-order [data-do="ward:'+act+'"]');if(!el)continue;
   el.hidden=!(act==='me'||act==='june'?choice:edit);
   el.disabled=el.hidden||act==='send'&&count<2||(act==='hear'||act==='undo')&&!count
  }
  const bt=$('.wk-order [data-do="ward:done"]');
  if(!edit&&!choice)bt.className='primary';
  $('#wkBlock').classList.toggle('wk-locked',!edit)
 }
 function tap(){
  const j=job;if(!j)return;
  if(j.sent)return repeat(false);
  const a=j.mark,t=performance.now();
  if(a.length===9){repeat(true);return}
  stop();
  if(a.length&&t-j.prior<85)return;
  a.push(!a.length?0:a.at(-1)+Math.min(1250,Math.max(85,Math.round(t-j.prior))));
  j.prior=t;render();pulse(a.length-1);Sound.wire([0])
 }
 function setup(){
  render();
  $('#wkKey').addEventListener('pointerdown',e=>{
   if(e.button!==0||!e.isPrimary||!job||job.sent)return;
   if(e.pointerType==='mouse')$('#wkKey').focus({preventScroll:true});
   Sound.start(options);tap();job.tapTime=e.timeStamp
  });
  if(job.sent)repeat(false)
 }
 function down(e,k){
  if(panel!=='ward'||k!==' '||e.target.tagName==='INPUT')return false;
  if(e.target.closest?.('.wk-order, .cross'))return false;
  e.preventDefault();
  if(!e.repeat){Sound.start(options);tap()}return true
 }
 function act(k,ev){
  if(k==='open'||k==='tunnel'){
   if(!s||!(s.knock||s.phase==='brief'&&s.i===0&&k==='open'))return;
   const back=panel==='debrief'?()=>openPanel('debrief',logPage):null;
   openPanel('ward',{room:k==='tunnel'?1:0,mark:s.knock,back,commit:a=>{
    if(!s||s.knock||s.phase!=='brief'||s.i!==0||!Rail.knockOK(a))return false;
    s.knock=a.slice();save();showBrief();paintWeather();return true
   }});return
  }
  const j=job;if(!j)return;
  if(k==='tap'){
   if(!ev?.detail||!j.tapTime||ev.timeStamp-j.tapTime>30000)tap();
   j.tapTime=0;return
  }
  if(k==='done'){
   dismiss();if(j.back)j.back();else if(j.room===0&&s?.phase==='brief')$('[data-do="begin"]')?.focus({preventScroll:true});return
  }
  if(k==='hear')return repeat(true);
  if(!j.sent){
   if(k==='undo'){stop();j.mark=[];render();$('#wkKey').focus({preventScroll:true});return}
   if(k==='auto'){j.mark=[0,334,527,1286,1659];j.prior=performance.now();render();repeat(true);return}
   if(k==='send'&&j.mark.length>=2&&j.commit(j.mark)){
    j.sent=true;render();repeat(true);$('.wk-order .primary:not([hidden])')?.focus({preventScroll:true})
   }
  }else if(j.room===2&&j.commit&&!j.reply&&(k==='me'||k==='june')){
   const n=k==='me'?1:2;
   if(j.commit(n)){j.reply=n;render();repeat(true,n===2);$('.wk-order .primary:not([hidden])')?.focus({preventScroll:true})}
  }
 }
 function ring(room=0){
  const node=$('.wk-badge'),pins=all('.wk-badge .wk-tape b'),a=room===1?s?.knock:null;
  if(!node||!a?.length||panel||document.hidden)return;
  const start=performance.now()+570;
  let next=0;
  const loop=t=>{
   if(!node.isConnected||document.hidden||panel)return;
   if(t>=start&&!next)Sound.wire(a,room);
   while(next<a.length&&t-start>=a[next])pins[next++]?.classList.add('stamped');
   if(next<a.length)requestAnimationFrame(loop)
  };
  requestAnimationFrame(loop)
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&job)stop()});
 return {sheet,brief,journal,late,coda,setup,halt,act,ring,down}
})();

/* Standard Gamepad mapping. The pad uses the same visible controls as
 * keyboard and touch. No capture, system policy, or privileged APIs. */
const Controls=(()=>{
 const actions='button:not(:disabled),input:not(:disabled),summary,[role="slider"]';
 let pad=null,padId='',prev=[],active=false,axis=[0,0],repeat=0,wasLive=false,disconnected=false;
 const box=el=>el.getBoundingClientRect();
 const down=(g,i)=>!!(g.buttons[i]?.pressed||g.buttons[i]?.value>.57);
 const axisSign=(value,old)=>Math.abs(value||0)>=(old?.32:.58)?Math.sign(value):0;
 const root=()=>$('.panel')||((!$('#briefing')?.hidden&&$('.driverCard'))||app);
 const shown=()=>[...root().querySelectorAll(actions)].filter(el=>{
  if(!el.isConnected||!el.getClientRects().length||el.closest('[inert],[hidden],[aria-hidden="true"]'))return false;
  const s=getComputedStyle(el);return s.visibility!=='hidden'&&s.display!=='none'&&s.pointerEvents!=='none'
 });
 const mid=el=>{const r=box(el);return [r.x+r.width/2,r.y+r.height/2,r.width,r.height]};
 const fired=(kind,key)=>document.dispatchEvent(new KeyboardEvent(kind,{key,code:key===' '?'Space':key.length===1?'Key'+key.toUpperCase():key,bubbles:true,cancelable:true}));
 function press(key){fired('keydown',key);fired('keyup',key)}
 function focus(el){
  if(!el)return;
  el.focus({preventScroll:true});el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})
 }
 function initial(list){
  return list.find(el=>el.matches('.primary')&&el.dataset.do!=='start'&&el.dataset.do!=='replaceBackup'&&!el.dataset.do?.includes('replace'))||
   list.find(el=>el.closest('.rb-machine'))||list.find(el=>el.closest('.sr-choices,.sr-picks,.sr-files,.sr-prompts'))||
   list.find(el=>!el.matches('.cross,.iconbutton'))||list[0]
 }
 function tab(d){
  const list=shown();if(!list.length)return;
  const k=list.indexOf(document.activeElement);
  focus(k===-1?initial(list):list[(k+list.length+d)%list.length])
 }
 function direct(dx,dy){
  const list=shown(),here=document.activeElement;
  if(!list.length)return;
  if(!list.includes(here)){focus(initial(list));return}
  if(dx&&here.matches('input[type=range]')){
   if(dx<0)here.stepDown();else here.stepUp();
   here.dispatchEvent(new Event('input',{bubbles:true}));here.dispatchEvent(new Event('change',{bubbles:true}));return
  }
  if(dx&&here.matches('[role=slider]')){
   here.dispatchEvent(new KeyboardEvent('keydown',{key:dx<0?'ArrowLeft':'ArrowRight',bubbles:true,cancelable:true}));return
  }
  let [x,y,w,h]=mid(here),best=null,grade=Infinity;
  const vertical=dy!==0;
  for(const el of list){
   if(el===here)continue;
   const [u,v,b,c]=mid(el);
   const ahead=dx*(u-x)+dy*(v-y);if(ahead<3)continue;
   const side=Math.abs(vertical?u-x:v-y),overlap=(vertical?w+b:h+c)*.5;
   const margin=Math.max(0,ahead-(vertical?h+c:w+b)*.5);
   const offs=Math.max(0,side-overlap);
   const useful=side<=overlap-2;
   const val=margin+ahead*.15+side*.28+offs*2.3+(useful?0:35)+(side>ahead*2&&!useful?400:0);
   if(val<grade){grade=val;best=el}
  }
  if(best)focus(best);else tab(dy||dx)
 }
 function click(){
  const list=shown(),el=document.activeElement;
  if(!list.includes(el)){focus(initial(list));return}
  if(el.matches('input[type=range]'))return tab(1);
  el.click()
 }
 function key(n){
  if(panel)return press('Escape');
  if(Shift.active())return Shift.go('pause');
  if(!s){if(n===9)openPanel('settings');else focus(initial(shown()));return}
  if(s.phase==='ending'){if(n===9)openPanel('debrief');else focus(initial(shown()));return}
  if(n===1&&s.phase==='play'&&view!=='radio')return action('view:radio');
  openPanel('pause')
 }
 function movePage(sign){
  const el=panel?$('.panel'):$('.driverCard')||document.scrollingElement;
  if(el.scrollHeight-el.clientHeight>4)el.scrollTop+=Math.round(sign*16)
 }
 function set(a){
  active=a;document.body.classList.toggle('pad',a);
  
 }
 const help=()=>`<div class="guide">
 <h4>Windows and standard controllers</h4>
 <p>Connect a standard gamepad and press any button. In a browser, click once to start sound. The gold outline shows the active control.</p>
 <div class="padGuide">
 <span>Move focus</span><b>D-pad or left stick</b>
 <span>Confirm / use</span><b>A</b>
 <span>Back / pause</span><b>B or Menu</b>
 <span>Previous / next control</span><b>LB / RB</b>
 <span>Adjust a slider</span><b>Left / right</b>
 <span>Scroll a page</span><b>Right stick</b>
 <span>Seek a call / undo a move</span><b>X</b>
 <span>Journal</span><b>Y</b>
 <span>Mute</span><b>View</b>
 </div>
 <h4>In the driver’s seat</h4>
 <div class="padGuide">
 <span>More power / more brake</span><b>Up / down</b>
 <span>Full service brake</span><b>LT or X</b>
 <span>Power up one notch</span><b>RT</b>
 <span>Coast</span><b>B</b>
 <span>Horn</span><b>A</b>
 <span>Radio keys</span><b>LB / RB</b>
 <span>Photograph</span><b>Y</b>
 <span>View / change seat</span><b>Right / left</b>
 <span>Scenic trip</span><b>A view · B flip · X speed</b>
 <span>Pause</span><b>Menu</b></div>
 <h4>Keyboard, mouse and touch</h4>
 <p>Use Tab to move and Enter to choose. Escape pauses. M toggles sound. Space seeks a new caller. During the three return shifts, J opens the book and Z undoes a move on the bench. The cab has its own control card. Tap or click any visible control. File dialogs and custom timetable numbers use your device’s keyboard or pointer.</p></div>`;


 function frame(now){
  const pads=navigator.getGamepads?.();if(!pads)return;
  let g=pad===null?null:pads[pad];
  if(!g||!g.connected||g.mapping!=='standard')g=Array.from(pads).find(o=>o&&o.connected&&o.mapping==='standard');
  if(!g){
   if(pad!==null&&active){
    if($('.cab')?.dataset.mode==='live')press('Escape');
    else if(!panel&&!cabSession&&(s||Shift.active()&&!$('.sr-main .sr-id')?.textContent.includes('Practice')))key(9);
    announce('Controller disconnected. Mouse, touch and keyboard are available.');set(false)
   }
   pad=null;prev=[];return
  }
  if(pad!==g.index||padId!==g.id){prev=[];axis=[0,0];pad=g.index;padId=g.id}
  const bits=Array.from({length:16},(_,i)=>down(g,i)),edge=bits.map((v,j)=>v&&!prev[j]);
  prev=bits;
  const x=bits[14]?-1:bits[15]?1:axisSign(g.axes[0],axis[0]),y=bits[12]?-1:bits[13]?1:axisSign(g.axes[1],axis[1]);
  const priority=y&&(!x||Math.abs(g.axes[1])>=Math.abs(g.axes[0]));
  const dx=priority?0:x,dy=priority?y:0;
  const held=(dx||dy)&&axis[0]===dx&&axis[1]===dy;
  const direction=(dx||dy)&&(!held||now>=repeat);
  axis=[dx,dy];if(direction)repeat=now+(held?167:405);
  const live=$('.cab')?.dataset.mode==='live';
  if(document.hidden){wasLive=live;return}
  const scroll=axisSign(g.axes[3],0);
  if(!active&&!edge.some(Boolean)&&!direction&&!scroll)return;
  if(!active){set(true);if(!live){focus(initial(shown()));if(edge[0])return}}
  if(edge.some(Boolean))Sound.start(options);
  if(edge[8]){if(cabSession)press('m');else if($('#pShelf .p-mute'))$('#pShelf .p-mute').click();else toggleSound();return}
  if(live){
   wasLive=true;
   if(edge[9]){press('Escape');return}
   if(edge[3]){press('v');return}
   if(direction&&dx){press(dx===1?'t':'f');return}
   if($('.cab.scenic')){
    if(edge[0])press('t');else if(edge[1])press('f');else if(edge[2])press('r');
    return
   }
   if(edge[0])press('h');
   if(edge[4])press('q');if(edge[5])press('e');
   if(edge[2]||edge[6])press('b');
   else if(edge[1])press('c');
   else if(edge[7]||direction&&dy===-1)press('w');
   else if(direction&&dy===1)press('s');
   return
  }
  if(wasLive){wasLive=false}
  if(cabSession&&$('.cab')?.dataset.mode==='arrival')return;
  if(!document.activeElement?.matches(actions)||document.activeElement.closest('[inert]')||!document.activeElement.getClientRects().length){
   const el=initial(shown());if(el)focus(el)
  }
  if(scroll)movePage(scroll);
  if(edge[1]||edge[9]){
   if(cabSession)press('Escape');else key(edge[9]?9:1);
  }else if(edge[0])click();
  else if(edge[4]||edge[5])tab(edge[5]?1:-1);
  else if(direction)direct(dx,dy);
  else if(edge[2]&&!panel&&!cabSession){
   if($('.sr-equipment .rb-machine'))Shift.go('undo');
   else if(view==='radio')press(' ')
  }else if(edge[3]&&!panel){
   if(cabSession)press('v');
   else if($('.sr-tour'))Shift.go('journal');
   else if(s?.phase==='play')changeView(view==='log'?'radio':'log')
  }
 }
 function loop(t){
  try{frame(t)}catch(e){
   if(!disconnected){disconnected=true;set(false);console.warn('Controller input is unavailable.',String(e).slice(0,130))}
  }
  requestAnimationFrame(loop)
 }
 if(typeof navigator.getGamepads==='function'){
  addEventListener('pointerdown',()=>{if(active)set(false)},true);
  addEventListener('keydown',ev=>{if(ev.isTrusted&&active)set(false)},true);
  requestAnimationFrame(loop)
 }
 return {help}
})();

window.addEventListener('dae-photo',()=>Medals.award('SHUTTER'));
gameOptions();display();Medals.sync();
if(window.railway?.warning)announce(window.railway.warning==='recovered'?'Recovered progress from the last readable copy.':'Could not read the last save. Keep a backup of your journeys.');
})();

