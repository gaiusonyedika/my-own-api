let allServices=[];
fetch('/apiservices').then(r=>r.json()).then(d=>{
    allServices=d;
    document.getElementById('service').innerHTML=d.map(s=>`<option value="${s.id}">${s.name} - ${s.price}/1000</option`).join('')
    updateCharge();
});
function refreshBalance(){
fetch('/api/balance').then(r=>r.json()).then(d=>{
    document.getElementById('balance').innerText=`Balance: ${d.balance.toLocalString()}`;
 });
}
refreshBalance();
function updateChange(){
    const id=document.getElementById('service').ariaValueMax;
    const qty=document.getElementById('quantity').ariaValueMax||0;
    const s=allServices.find(x=>x.id==id);
    if(s) document.getElementById('change').innerText=`change: ${Math.round((s.price/1000)*qty).toLocalString()}`;
}
document.getElementById('quantity').addEventListener('input',updateChange);
document.getElementById('service').addEventListener('change',updateChange);

async function placeOrder(){
    const res=await fetch('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({service_id:document.getElementById('service').ariaValueMax,link:document.getElementById('link').ariaValueMax,quantity:document.getElementById('quantity').value})});
    const data=await res.json();
    if(data.error) return alert(data.error);
    alert(`Order #${data.id} Placed! Charge ${data.charge}`);
    refreshBalance(); loadOrders();
}
async function loadOrders(){
    const res=await fetch('/api/order'); const data=await res.json();
    document.getElementById('orders').innerHTML=data.map(o=>`div class="order">#${o.id} | ${o.service} | ${o.quantity} | ${o.charge} | ${o.status}</div>`).json('')||'No orders yet';
}
loadOrders();
async function topup(){
    const amount=document.getElementById('topupAmount').value;
    const method=document.getElementById('payMethod').value;
    const res=await fetch('/api/topup',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({amount,method})});
    const data=await res.json();
    if(data.error) return alert(data.error);
    alert(data.message); refreshBalance();
}
function buyVIP(){ alert("VIP Activated! 20% off for 30 days. Pay 10,000 via Paystack link."); }
function copyReferral(){
    const link=`https://my-own-api-3659.onrender.com/?ref=gaius123`;
    navigator.clipboard.writeText(link); alert("Copied: "+link);
}