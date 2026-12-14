const $ = (id) => document.getElementById(id);
const cropEmoji = {"Wheat":"🌾","Rice":"🍚","Soybean":"🫘","Maize":"🌽","Gram (Chickpea)":"🫘","Mustard":"🌼","Cotton":"☁️","Pigeon Pea (Tur)":"🌱"};
let cropData = [];
let map, mapMarkers = [];
let feedback = [
 {name:"Ramesh",crop:"Soybean",location:"Sehore, Madhya Pradesh",text:"Timely sowing after the first good monsoon shower worked well for our field. Drainage was important during heavy rain.",date:"Sample entry"},
 {name:"Sita",crop:"Wheat",location:"Vidisha, Madhya Pradesh",text:"A soil test helped us understand nutrient needs. We followed the local agriculture officer's advice for fertilizer.",date:"Sample entry"},
 {name:"A farmer",crop:"Gram (Chickpea)",location:"Betul, Madhya Pradesh",text:"The crop performed better in a well-drained field. We kept checking for pest symptoms and sought local guidance.",date:"Sample entry"},
 {name:"Mohan",crop:"Mustard",location:"Raisen, Madhya Pradesh",text:"Planning irrigation carefully helped us avoid unnecessary water use.",date:"Sample entry"}
];
function showPage(page){
 document.querySelectorAll(".page").forEach(p=>p.classList.remove("active"));
 $("page-"+page).classList.add("active");
 document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
 const names={overview:"Overview",library:"Crop Library",planner:"Crop Planner",calculator:"Profit & Budget",map:"Crop Map",feedback:"Farmer Feedback",chat:"Krishi AI"};
 $("currentSection").textContent=names[page]; $("sidebar").classList.remove("open");
 if(page==="map" && !map) setTimeout(initMap,100);
}
document.querySelectorAll("[data-page]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.page)));
document.querySelectorAll("[data-goto]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.goto)));
$("menuToggle").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
$("todayDate").textContent=new Date().toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});
$("fillOtp").addEventListener("click",()=>$("otp").value="123456");
$("loginForm").addEventListener("submit",e=>{
 e.preventDefault();
 const id=$("identity").value.trim(), otp=$("otp").value.trim();
 if(!/^\d{4,12}$/.test(id)){alert("Enter 4 to 12 demo digits.");return;}
 if(otp!=="123456"){alert("For this demo, use OTP 123456.");return;}
 const display="Farmer";
 $("profileName").textContent=display;$("welcomeName").textContent=display;
 $("loginScreen").classList.add("hidden");$("appShell").classList.remove("hidden");
});
$("logout").addEventListener("click",()=>{ $("appShell").classList.add("hidden");$("loginScreen").classList.remove("hidden");$("identity").value="";$("otp").value="";});
async function loadCrops(){
 try{const r=await fetch("/api/crops");cropData=await r.json();}catch(e){cropData=[];}
 renderCrops(cropData);
}
function renderCrops(items){
 $("cropGrid").innerHTML=items.length?items.map(c=>`<article class="crop-card"><div class="crop-emoji">${cropEmoji[c.name]||"🌱"}</div><h3>${c.name}</h3><span class="season-pill">${c.season} season</span><p>${c.notes}</p><div class="crop-facts"><div><span>Soil</span><b>${c.soil}</b></div><div><span>Water</span><b>${c.water}</b></div><div><span>Duration</span><b>${c.duration}</b></div><div><span>Temperature</span><b>${c.temperature}</b></div></div></article>`).join(""):"<p>No crops found. Try another search.</p>";
}
$("cropSearch").addEventListener("input",e=>renderCrops(cropData.filter(c=>c.name.toLowerCase().includes(e.target.value.toLowerCase()))));
$("plannerForm").addEventListener("submit",async e=>{
 e.preventDefault();const payload={area:$("area").value,location:$("location").value,soil:$("soil").value,water:$("water").value,season:$("season").value,previousCrop:$("previousCrop").value,ph:$("ph").value,goal:$("goal").value};
 const btn=e.submitter;btn.disabled=true;btn.textContent="Generating...";
 try{
  const r=await fetch("/api/plan",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
  const data=await r.json();if(!r.ok)throw new Error(data.error);
  $("planPlaceholder").classList.add("hidden");$("planResults").classList.remove("hidden");
  $("planResults").innerHTML=`<span class="eyebrow">PRELIMINARY MATCHES</span><h3 style="margin:8px 0">Suggested crops for ${data.area} acre(s)</h3><p class="muted">Based on ${payload.soil}, ${payload.water.toLowerCase()} water and ${payload.season} season.</p>${data.recommendations.map((c,i)=>`<div class="recommendation"><div class="recommendation-head"><h4>${i+1}. ${c.name} ${cropEmoji[c.name]||"🌱"}</h4><span class="match">Match score ${c.score}</span></div><p><b>Soil:</b> ${c.soil}<br><b>Water:</b> ${c.water} · <b>Duration:</b> ${c.duration}<br>${c.notes}</p></div>`).join("")}<div class="advice-box">ℹ ${data.advice}</div>`;
 }catch(err){alert(err.message||"Could not generate suggestions.");}
 finally{btn.disabled=false;btn.textContent="✧ Generate crop suggestions";}
});
function money(n){return "₹ "+Math.round(n).toLocaleString("en-IN")}
function calculateProfit(){
 const area=+$("profitArea").value,yieldA=+$("yield").value,price=+$("price").value;
 const costs=(+$("seedCost").value)+(+ $("fertCost").value)+(+ $("labourCost").value)+(+ $("otherCost").value);
 const revenue=area*yieldA*price,expenses=area*costs,profit=revenue-expenses;
 $("netProfit").textContent=money(profit);$("netProfit").style.color=profit>=0?"#1e754c":"#b44d43";
 $("revenue").textContent=money(revenue);$("expenses").textContent=money(expenses);$("production").textContent=(area*yieldA).toFixed(1)+" quintals";
}
$("profitForm").addEventListener("submit",e=>{e.preventDefault();calculateProfit()});
$("profitForm").querySelectorAll("input").forEach(i=>i.addEventListener("input",calculateProfit));calculateProfit();
function renderFeedback(){
 $("feedbackList").innerHTML=feedback.map(f=>`<article class="feedback-card"><div class="feedback-top"><b>${escapeHtml(f.name)}</b><span>${escapeHtml(f.crop)}</span></div><p>${escapeHtml(f.text)}</p><small>⌖ ${escapeHtml(f.location)} · ${f.date}</small></article>`).join("");
 $("feedbackCount").textContent=String(feedback.length).padStart(2,"0");
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
$("feedbackForm").addEventListener("submit",e=>{
 e.preventDefault();feedback.unshift({name:$("farmerName").value,crop:$("feedbackCrop").value,location:$("feedbackLocation").value,text:$("feedbackText").value,date:"Just now"});
 renderFeedback();e.target.reset();alert("Thank you! Your demo feedback has been added to this session.");
});renderFeedback();
const mapPoints=[
 {name:"Sehore, Madhya Pradesh",crop:"Wheat",lat:23.20,lng:77.08,detail:"Illustrative Rabi crop marker."},
 {name:"Vidisha, Madhya Pradesh",crop:"Soybean",lat:23.52,lng:77.81,detail:"Illustrative Kharif crop marker."},
 {name:"Ludhiana, Punjab",crop:"Wheat",lat:30.90,lng:75.85,detail:"Illustrative wheat-growing region marker."},
 {name:"Thanjavur, Tamil Nadu",crop:"Rice",lat:10.79,lng:79.14,detail:"Illustrative rice-growing region marker."},
 {name:"Amravati, Maharashtra",crop:"Cotton",lat:20.93,lng:77.75,detail:"Illustrative cotton crop marker."},
 {name:"Dewas, Madhya Pradesh",crop:"Soybean",lat:22.97,lng:76.05,detail:"Illustrative soybean crop marker."},
 {name:"Davangere, Karnataka",crop:"Maize",lat:14.46,lng:75.92,detail:"Illustrative maize crop marker."}
];
function initMap(){
 if(map || !window.L)return;
 map=L.map("cropMap").setView([22.8,79.0],5);
 L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
 mapPoints.forEach(p=>{
  const marker=L.marker([p.lat,p.lng]).addTo(map);
  marker.bindPopup(`<b>${p.name}</b><br>${p.crop}<br><small>${p.detail}</small>`);
  marker.on("click",()=>{$("mapInfo").innerHTML=`<b>${p.name}</b><br>Crop: ${p.crop}<br>${p.detail}`;});
  mapMarkers.push({marker,crop:p.crop});
 });
}
$("mapFilter").addEventListener("change",e=>{
 if(!map)return;mapMarkers.forEach(m=>{if(e.target.value==="All"||m.crop===e.target.value){if(!map.hasLayer(m.marker))m.marker.addTo(map);}else map.removeLayer(m.marker);});
});
function addMessage(text,isUser=false){
 const wrap=document.createElement("div");wrap.className="message"+(isUser?" user":"");
 const avatar=document.createElement("div");avatar.className="message-avatar";avatar.textContent=isUser?"F":"✧";
 const bubble=document.createElement("div");bubble.className="bubble";
 const p=document.createElement("p");p.textContent=text;bubble.appendChild(p);wrap.append(avatar,bubble);$("chatMessages").appendChild(wrap);$("chatMessages").scrollTop=$("chatMessages").scrollHeight;return wrap;
}
async function sendChat(message){
 addMessage(message,true);const waiting=addMessage("Thinking…");
 $("chatInput").disabled=true;
 try{
  const r=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message})});
  const data=await r.json();if(!r.ok)throw new Error(data.error||"Request failed");
  waiting.querySelector(".bubble p").textContent=data.reply;
 }catch(err){waiting.querySelector(".bubble p").textContent="Sorry, I couldn't answer right now. "+err.message;}
 finally{$("chatInput").disabled=false;$("chatInput").focus();}
}
$("chatForm").addEventListener("submit",e=>{e.preventDefault();const msg=$("chatInput").value.trim();if(!msg)return;$("chatInput").value="";sendChat(msg);});
document.querySelectorAll(".suggestions button").forEach(b=>b.addEventListener("click",()=>sendChat(b.textContent)));
loadCrops();