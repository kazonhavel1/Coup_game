const {io}=require('socket.io-client'),assert=require('node:assert/strict')
const proc=require('./api/socket.js').default.listen(31987)
const clients=[0,1].map(()=>io('http://localhost:31987',{path:'/api/socket',addTrailingSlash:false,transports:['websocket']}))
const timeout=setTimeout(()=>{proc.close();process.exit(1)},20000)
let joined=false,blocked=false,challenged=false
clients[0].on('connect',()=>clients[0].emit('enter',{name:'A'}))
clients.forEach((s,i)=>s.on('state',r=>{
 if(r.turn==null){
 if(!joined){joined=true;clients[1].emit('enter',{name:'B',code:r.code})}
 else if(!i)s.emit('start',2)
 return
 }
 const p=r.players[i],other=r.players[1-i]
 assert.equal(other.hand,null)
 assert.equal(p.hand.length+p.dead.length,2)
 if(r.winner!=null){
 if(i)return
 assert(blocked&&challenged)
 assert.equal(r.players[1-r.winner].count,0)
 clearTimeout(timeout);clients.forEach(c=>c.close());proc.close();console.log('OK');return
 }
 if(!r.waiting.includes(i))return
 let k=-1
 if(r.phase==='turn')k=!blocked?1:p.coins>=8?6:5
 if(r.phase==='guard'){blocked=true;k=4}
 if(r.phase==='counter'){challenged=true;k=-2}
 if(r.phase==='lose')k=0
 s.emit('move',r.seq,k,1-i)
}))




