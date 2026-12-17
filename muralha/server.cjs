const http=require('node:http'),fs=require('node:fs'),{randomInt}=require('node:crypto')
const server=http.createServer((req,res)=>{
 const path=req.url.split('?')[0]
 const file=path==='/'?'index.html':path.slice(1)
 if(!/^(index\.html|app\.js|style\.css|art\/[a-z]+\.jpg)$/.test(file))return res.writeHead(404).end()
 fs.readFile(__dirname+'/public/'+file,(err,data)=>{
 if(err)return res.writeHead(404).end()
 res.setHeader('Content-Type',({html:'text/html',js:'text/javascript',css:'text/css',jpg:'image/jpeg'})[file.split('.')[1]])
 res.end(data)})
})
const io=new (require('socket.io').Server)(server,{path:'/api/socket',addTrailingSlash:false,transports:['websocket']}),rooms=new Map()
const roles=['Duque','Capitão','Assassino','Condessa','Embaixador']
function draw(r){return r.deck.splice(randomInt(r.deck.length),1)[0]}
function log(r,msg){r.log=[msg,...r.log].slice(0,15)}
function send(r){
 r.players.forEach((p,me)=>{
 if(p.id)io.to(p.id).emit('state',{code:r.code,me,host:r.players.findIndex(x=>x.id),
 players:r.players.map(x=>({name:x.name,bot:!x.id,coins:x.coins,dead:x.dead,count:x.hand?.length,hand:p===x?x.hand:null})),
 turn:r.turn,bank:r.bank,winner:r.winner,log:r.log,phase:r.phase,actor:r.actor,role:r.role,
 target:r.target,action:r.action,waiting:r.waiting,until:r.until,seq:r.seq})
 })
}
const live=(r,i)=>r.players[i]?.hand?.length>0
function update(r){
 clearTimeout(r.timer)
 r.seq=(r.seq||0)+1
 const active=r.turn!=null&&r.winner==null
 const pending=active?r.waiting:[]
 const bot=pending.find(i=>!r.players[i].id)
 const delay=r.phase==='react'||r.phase==='counter'?12000:40000
 r.until=Date.now()+delay
 send(r)
 if(!active)return
 r.timer=setTimeout(()=>{
 if(bot!=null)return auto(r,bot)
 if(r.phase==='react'||r.phase==='counter')return accept(r)
 auto(r,pending[0])
 },bot!=null?1100:delay)
}
function next(r){
 r.phase='turn';r.target=r.role=r.action=null
 do{r.turn=(r.turn+1)%r.players.length}while(!live(r,r.turn))
 r.actor=r.turn;r.waiting=[r.turn];update(r)
}
function lose(r,i,after){
 if(!live(r,i))return after()
 r.phase='lose';r.waiting=[i];r.after=after;update(r)
}
function reveal(r,i,k){
 const p=r.players[i],card=p.hand.splice(k,1)[0]
 p.dead.push(card);log(r,p.name+' perdeu '+roles[card]+'.')
 if(!p.hand.length){r.bank+=p.coins;p.coins=0}
 const left=r.players.map((_,j)=>j).filter(j=>live(r,j))
 const after=r.after;r.after=null
 if(left.length===1){r.winner=left[0];r.waiting=[];r.phase='end';return update(r)}
 after()
}
function effect(r){
 const p=r.players[r.turn],t=r.players[r.target]
 if(r.action===0){const n=Math.min(4,r.bank);p.coins+=n;r.bank-=n}
 if(r.action===1&&live(r,r.target)){const n=Math.min(2,t.coins);p.coins+=n;t.coins-=n}
 if(r.action===2)return lose(r,r.target,()=>next(r))
 if(r.action===4){p.hand.push(draw(r));r.phase='swap';r.waiting=[r.turn];return update(r)}
 next(r)
}
function defense(r){
 if([1,2].includes(r.action)&&live(r,r.target)){
 r.phase='guard';r.waiting=[r.target];return update(r)
 }
 effect(r)
}
function accept(r){if(r.phase==='counter')next(r);else defense(r)}
function react(r,i,role,phase){
 r.actor=i;r.role=role;r.phase=phase
 r.waiting=r.players.map((_,j)=>j).filter(j=>j!==i&&live(r,j));update(r)
}
function challenge(r,i){
 const a=r.actor,p=r.players[a],k=p.hand.indexOf(r.role),counter=r.phase==='counter'
 log(r,r.players[i].name+' contestou '+p.name+(k<0?' e descobriu o blefe.':' e errou.'))
 if(k<0)return lose(r,a,()=>counter?effect(r):next(r))
 const old=p.hand[k];p.hand[k]=draw(r);r.deck.push(old)
 lose(r,i,()=>counter?next(r):defense(r))
}
function act(r,i,k,t){
 if(!r.waiting?.includes(i)||!Number.isInteger(k)||r.winner!=null)return
 const p=r.players[i]
 if(r.phase==='turn'){
 if(![0,1,2,4,5,6].includes(k))return
 const targeted=[1,2,6].includes(k)
 if(targeted&&(!Number.isInteger(t)||t===i||!live(r,t)))return
 if(k===0&&!r.bank||k===1&&!r.players[t].coins)return
 const cost=k===2?4:k===6?8:0
 if(p.coins<cost)return
 p.coins-=cost;r.bank+=cost;r.action=k;r.target=targeted?t:null
 if(k===5){p.coins+=2;r.bank++;log(r,p.name+' trabalhou e ganhou 2 moedas.');return next(r)}
 log(r,p.name+(k===6?' decretou o exílio':' declarou '+roles[k])+(targeted?' contra '+r.players[t].name:'')+'.')
 if(k===6)return lose(r,t,()=>next(r))
 return react(r,i,k,'react')
 }
 if(r.phase==='lose'||r.phase==='swap'){
 if(!p.hand[k]&&p.hand[k]!==0)return
 if(r.phase==='lose')return reveal(r,i,k)
 r.deck.push(p.hand.splice(k,1)[0]);p.coins++;return next(r)
 }
 if(r.phase==='guard'){
 if(k===-1)return effect(r)
 if(!(r.action===2?[3]:[1,4]).includes(k))return
 log(r,p.name+' bloqueou com '+roles[k]+'.')
 return react(r,i,k,'counter')
 }
 if(k===-2)return challenge(r,i)
 if(k===-1){r.waiting=r.waiting.filter(j=>j!==i);if(!r.waiting.length)return accept(r);update(r)}
}
function auto(r,i){
 const p=r.players[i]
 if(r.phase==='turn'){
 const t=r.players.map((_,j)=>j).filter(j=>j!==i&&live(r,j)).sort((a,b)=>r.players[b].coins-r.players[a].coins)[0]
 const has=k=>p.hand.includes(k)||!randomInt(6)
 return act(r,i,p.coins>=8?6:p.coins>=4&&has(2)?2:r.bank>=3&&has(0)?0:r.players[t].coins>=2&&has(1)?1:5,t)
 }
 if(r.phase==='guard')return act(r,i,(r.action===2?[3]:[1,4]).find(k=>p.hand.includes(k)||!randomInt(7))??-1)
 if(['lose','swap'].includes(r.phase))return act(r,i,0)
 act(r,i,!randomInt(6)?-2:-1)
}
io.on('connection',s=>{
 let r,p
 function leave(){
 if(!r)return
 if(r.turn==null)r.players.splice(r.players.indexOf(p),1)
 else p.id=null
 if(!r.players.some(x=>x.id)){clearTimeout(r.timer);rooms.delete(r.code)}

 else update(r)
 r=p=null
 }
 s.on('disconnect',leave)
 s.on('leave',()=>{leave();s.emit('state',null)})
 s.on('enter',(d)=>{
 if(r||typeof d?.name!=='string')return
 const name=d.name.trim().slice(0,16)||'Viajante'
 let code=d.code
 if(!code){
 do{code=randomInt(100000,1000000).toString()}while(rooms.has(code))
 rooms.set(code,{code,players:[],log:[]})
 }
 const room=rooms.get(code)
 if(!room||room.turn!=null||room.players.length>=6)return s.emit('notice','Sala indisponível ou cheia.')
 r=room;p={id:s.id,name};r.players.push(p);send(r)
 })
 s.on('start',n=>{
 if(!r||r.players.find(x=>x.id)!==p||r.turn!=null&&r.winner==null||!Number.isInteger(n)||n<0||n>6)return
 while(r.players.length<Math.min(n,6))r.players.push({name:'Bot '+r.players.length})
 if(r.players.length<2)return s.emit('notice','Convide alguém ou adicione bots.')
 r.deck=Array.from({length:15},(_,i)=>i%5);r.bank=6
 for(const x of r.players){x.coins=2;x.dead=[];x.hand=[draw(r),draw(r)]}
 r.turn=-1;r.winner=null;r.log=[];next(r)
 })
 s.on('move',(seq,k,t)=>{if(r&&seq===r.seq)act(r,r.players.indexOf(p),k,t)})
})
module.exports=server
if(require.main===module)server.listen(process.env.PORT||3000,'0.0.0.0',()=>console.log('Muralha em http://localhost:'+server.address().port))




