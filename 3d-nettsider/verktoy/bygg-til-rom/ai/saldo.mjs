// Viser hvor mange credits som er igjen: node saldo.mjs
import './nokkel.mjs';
const r=await fetch('https://lumenon.ai/api/v2/veo/credits',{headers:{Authorization:'Bearer '+process.env.LUMENON_API_KEY}});
if(!r.ok)throw Error('Svar '+r.status);
for(const x of (await r.json()).filter(x=>Date.parse(x.expires_at)>Date.now()))console.log((x.quota-x.used)/100,'credits, utløper',x.expires_at);
