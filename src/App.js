import { useState, useMemo } from "react";

// ── BAŞLANGIÇ VERİSİ ──────────────────────────────────────────────────────────
const INIT_USERS = [
  { id: 1, username: "admin", password: "admin123", role: "admin", name: "Sistem Yöneticisi" },
  { id: 2, username: "operator1", password: "op1234", role: "operator", name: "Ali Yılmaz" },
  { id: 3, username: "operator2", password: "op5678", role: "operator", name: "Fatma Kaya" },
];

const INIT_POINTS = [
  { id: 1, name: "Merkez / Belediye",   priceAdult: 850, priceStudent: 550 },
  { id: 2, name: "Atatürk Mahallesi",   priceAdult: 820, priceStudent: 530 },
  { id: 3, name: "Cumhuriyet Meydanı",  priceAdult: 850, priceStudent: 550 },
  { id: 4, name: "Yeni Mahalle",        priceAdult: 800, priceStudent: 510 },
  { id: 5, name: "Bağlar Durağı",       priceAdult: 780, priceStudent: 500 },
];

const INIT_TOURS = [
  { id: 1, name: "Kapadokya Turu",  date: "2026-05-10", capacity: 40, guide: "Mehmet Bey",  stops: ["Göreme","Uçhisar","Avanos"] },
  { id: 2, name: "Pamukkale Turu", date: "2026-05-18", capacity: 35, guide: "Ayşe Hanım", stops: ["Hierapolis","Travertenler"] },
];

const INIT_PASSENGERS = [
  { id: 1, name: "Zeynep Arslan", phone: "0532 111 2233", tourId: 1, pointId: 1, seat: "3A", type: "yetişkin", gender: "bayan", paid: true,  amount: 850, note: "", addedBy: 2, addedAt: "2026-04-20 10:15" },
  { id: 2, name: "Hasan Çelik",   phone: "0541 222 3344", tourId: 1, pointId: 3, seat: "3B", type: "öğrenci",  gender: "bay",   paid: false, amount: 550, note: "", addedBy: 2, addedAt: "2026-04-20 10:22" },
  { id: 3, name: "Nurcan Güler",  phone: "0555 333 4455", tourId: 2, pointId: 2, seat: "1A", type: "yetişkin", gender: "bayan", paid: true,  amount: 820, note: "", addedBy: 3, addedAt: "2026-04-21 09:05" },
  { id: 4, name: "Emre Şahin",    phone: "0533 444 5566", tourId: 1, pointId: 5, seat: "2A", type: "öğrenci",  gender: "bay",   paid: true,  amount: 500, note: "", addedBy: 3, addedAt: "2026-04-21 09:18" },
];

// ── YARDIMCI BİLEŞENLER ───────────────────────────────────────────────────────
const inp = (extra={}) => ({ background:"#162030", border:"1px solid #2a3a4a", borderRadius:8, padding:"9px 12px", color:"#d8e8f8", fontSize:14, outline:"none", width:"100%", boxSizing:"border-box", ...extra });
const lbl = { fontSize:12, color:"#4a6a8a", fontWeight:600, display:"block", marginBottom:5 };
const btn = (bg,col,bord,extra={}) => ({ background:bg, color:col, border:`1px solid ${bord}`, borderRadius:8, padding:"9px 18px", cursor:"pointer", fontWeight:700, fontSize:13, ...extra });

function Badge({ children, color }) {
  const C = { green:["#0d3320","#4ade80","#166534"], red:["#3b0a0a","#f87171","#7f1d1d"], yellow:["#2d2500","#fbbf24","#713f12"], blue:["#0a1929","#60a5fa","#1e3a5f"], purple:["#1a0a2a","#e879f9","#6a1a7a"], orange:["#2a1500","#fb923c","#7c2d12"], gray:["#1a2030","#8aabcc","#2a3a4a"] };
  const [bg,tx,bd] = C[color]||C.blue;
  return <span style={{ background:bg, color:tx, border:`1px solid ${bd}`, borderRadius:6, padding:"2px 9px", fontSize:11, fontWeight:700, letterSpacing:.3, whiteSpace:"nowrap" }}>{children}</span>;
}

function Card({ children, style={} }) {
  return <div style={{ background:"#0f1923", border:"1px solid #1e2d3d", borderRadius:14, ...style }}>{children}</div>;
}

function StatCard({ label, value, sub, accent="#1a3a5c" }) {
  return (
    <div style={{ background:"#0f1923", border:"1px solid #1e2d3d", borderRadius:14, padding:"18px 20px", flex:1, minWidth:130, position:"relative", overflow:"hidden" }}>
      <div style={{ position:"absolute", top:0, right:0, width:60, height:60, background:accent, borderRadius:"0 14px 0 60px", opacity:.4 }} />
      <div style={{ fontSize:24, fontWeight:800, color:"#f0f4f8", fontFamily:"'Syne',sans-serif" }}>{value}</div>
      <div style={{ fontSize:12, color:"#6b8cad", marginTop:3 }}>{label}</div>
      {sub && <div style={{ fontSize:11, color:"#4ade80", marginTop:4, fontWeight:600 }}>{sub}</div>}
    </div>
  );
}

function SectionHeader({ title, sub, action }) {
  return (
    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:22 }}>
      <div>
        <h2 style={{ fontSize:21, fontWeight:800, color:"#e2eaf4", fontFamily:"'Syne',sans-serif", margin:0 }}>{title}</h2>
        {sub && <p style={{ color:"#4a6a8a", fontSize:13, margin:"4px 0 0" }}>{sub}</p>}
      </div>
      {action}
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.7)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:999, padding:16 }}>
      <Card style={{ width:"100%", maxWidth:520, maxHeight:"90vh", overflow:"auto" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"16px 20px", borderBottom:"1px solid #1e2d3d" }}>
          <div style={{ fontWeight:800, fontSize:15, color:"#e2eaf4", fontFamily:"'Syne',sans-serif" }}>{title}</div>
          <button onClick={onClose} style={{ ...btn("#1a0a0a","#f87171","#3a1a1a",{padding:"4px 10px",fontSize:13}) }}>✕</button>
        </div>
        <div style={{ padding:20 }}>{children}</div>
      </Card>
    </div>
  );
}

// ── GİRİŞ EKRANI ──────────────────────────────────────────────────────────────
function LoginScreen({ users, onLogin }) {
  const [un, setUn] = useState(""); const [pw, setPw] = useState(""); const [err, setErr] = useState(false);
  const login = () => {
    const u = users.find(u => u.username === un.trim() && u.password === pw);
    if (u) { setErr(false); onLogin(u); } else setErr(true);
  };
  return (
    <div style={{ minHeight:"100vh", background:"#080f18", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'DM Sans',sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
      <Card style={{ width:340, padding:"38px 32px", textAlign:"center" }}>
        <div style={{ width:56, height:56, background:"linear-gradient(135deg,#1a4a8a,#0d6a4a)", borderRadius:14, display:"flex", alignItems:"center", justifyContent:"center", fontSize:26, margin:"0 auto 16px" }}>🚌</div>
        <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:22, color:"#e2eaf4", marginBottom:4 }}>TurYönet</div>
        <div style={{ fontSize:13, color:"#4a6a8a", marginBottom:26 }}>Kullanıcı girişi</div>
        <div style={{ textAlign:"left", marginBottom:12 }}>
          <label style={lbl}>Kullanıcı Adı</label>
          <input value={un} onChange={e=>{setUn(e.target.value);setErr(false);}} onKeyDown={e=>e.key==="Enter"&&login()} style={inp()} placeholder="admin / operator1 / operator2" />
        </div>
        <div style={{ textAlign:"left", marginBottom:16 }}>
          <label style={lbl}>Şifre</label>
          <input type="password" value={pw} onChange={e=>{setPw(e.target.value);setErr(false);}} onKeyDown={e=>e.key==="Enter"&&login()} style={inp()} placeholder="••••••" />
        </div>
        {err && <div style={{ color:"#f87171", fontSize:12, marginBottom:10 }}>Hatalı kullanıcı adı veya şifre</div>}
        <button onClick={login} style={{ ...btn("linear-gradient(135deg,#1a4a8a,#0d5a7a)","#a8d4ff","transparent",{width:"100%",padding:"12px 0",fontSize:15,borderRadius:10}) }}>Giriş Yap →</button>
        <div style={{ color:"#2a3a4a", fontSize:11, marginTop:14 }}>Demo: admin/admin123 · operator1/op1234</div>
      </Card>
    </div>
  );
}

// ── YÖNETİCİ: KULLANICI YÖNETİMİ ─────────────────────────────────────────────
function UserManager({ users, setUsers }) {
  const [modal, setModal] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [form, setForm] = useState({ name:"", username:"", password:"", role:"operator" });

  const openAdd = () => { setEditUser(null); setForm({ name:"", username:"", password:"", role:"operator" }); setModal(true); };
  const openEdit = u => { setEditUser(u); setForm({ name:u.name, username:u.username, password:u.password, role:u.role }); setModal(true); };
  const save = () => {
    if (!form.name || !form.username || !form.password) return;
    if (editUser) {
      setUsers(users.map(u => u.id===editUser.id ? { ...u, ...form } : u));
    } else {
      setUsers([...users, { id:Date.now(), ...form }]);
    }
    setModal(false);
  };
  const remove = id => { if (users.find(u=>u.id===id)?.role==="admin" && users.filter(u=>u.role==="admin").length<=1) return; setUsers(users.filter(u=>u.id!==id)); };

  return (
    <div>
      <SectionHeader title="Kullanıcılar" sub={`${users.length} kullanıcı · ${users.filter(u=>u.role==="operator").length} operatör`}
        action={<button onClick={openAdd} style={btn("#1a4a8a","#a8d4ff","#2a5a9a",{display:"flex",alignItems:"center",gap:5})}>＋ Yeni Kullanıcı</button>} />
      <div style={{ display:"grid", gap:10 }}>
        {users.map(u => (
          <Card key={u.id} style={{ padding:"14px 18px", display:"flex", alignItems:"center", gap:14 }}>
            <div style={{ width:40, height:40, background: u.role==="admin"?"#1a0a2a":"#0a1929", borderRadius:10, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, flexShrink:0 }}>
              {u.role==="admin"?"🔐":"👤"}
            </div>
            <div style={{ flex:1 }}>
              <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                <span style={{ color:"#e2eaf4", fontWeight:700, fontSize:15 }}>{u.name}</span>
                <Badge color={u.role==="admin"?"purple":"blue"}>{u.role==="admin"?"Yönetici":"Operatör"}</Badge>
              </div>
              <div style={{ color:"#4a6a8a", fontSize:12, marginTop:3 }}>@{u.username}</div>
            </div>
            <div style={{ display:"flex", gap:6 }}>
              <button onClick={()=>openEdit(u)} style={btn("#162030","#8aabcc","#2a3a4a",{padding:"5px 12px",fontSize:12})}>Düzenle</button>
              {!(u.role==="admin" && users.filter(x=>x.role==="admin").length<=1) && (
                <button onClick={()=>remove(u.id)} style={btn("#1a0a0a","#f87171","#3a1a1a",{padding:"5px 10px",fontSize:12})}>✕</button>
              )}
            </div>
          </Card>
        ))}
      </div>
      {modal && (
        <Modal title={editUser?"Kullanıcı Düzenle":"Yeni Kullanıcı"} onClose={()=>setModal(false)}>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
            {[["name","Ad Soyad"],["username","Kullanıcı Adı"],["password","Şifre"]].map(([k,l])=>(
              <div key={k}>
                <label style={lbl}>{l}</label>
                <input value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})} style={inp()} />
              </div>
            ))}
            <div>
              <label style={lbl}>Rol</label>
              <select value={form.role} onChange={e=>setForm({...form,role:e.target.value})} style={inp()}>
                <option value="operator">Operatör</option>
                <option value="admin">Yönetici</option>
              </select>
            </div>
          </div>
          <div style={{ display:"flex", gap:8, marginTop:16 }}>
            <button onClick={save} style={btn("#1a4a8a","#a8d4ff","transparent")}>Kaydet</button>
            <button onClick={()=>setModal(false)} style={btn("#1a2a3a","#6a8aaa","#2a3a4a")}>İptal</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── YÖNETİCİ: BİNİŞ NOKTALARI ────────────────────────────────────────────────
function PointManager({ points, setPoints }) {
  const [modal, setModal] = useState(false);
  const [editPt, setEditPt] = useState(null);
  const [form, setForm] = useState({ name:"", priceAdult:"", priceStudent:"" });

  const openAdd = () => { setEditPt(null); setForm({ name:"", priceAdult:"", priceStudent:"" }); setModal(true); };
  const openEdit = p => { setEditPt(p); setForm({ name:p.name, priceAdult:p.priceAdult, priceStudent:p.priceStudent }); setModal(true); };
  const save = () => {
    if (!form.name) return;
    if (editPt) setPoints(points.map(p=>p.id===editPt.id?{...p,...form,priceAdult:+form.priceAdult||0,priceStudent:+form.priceStudent||0}:p));
    else setPoints([...points,{id:Date.now(),name:form.name,priceAdult:+form.priceAdult||0,priceStudent:+form.priceStudent||0}]);
    setModal(false);
  };
  const remove = id => setPoints(points.filter(p=>p.id!==id));

  return (
    <div>
      <SectionHeader title="Biniş Noktaları" sub={`${points.length} aktif nokta`}
        action={<button onClick={openAdd} style={btn("#1a4a8a","#a8d4ff","#2a5a9a",{display:"flex",alignItems:"center",gap:5})}>＋ Nokta Ekle</button>} />
      <div style={{ display:"grid", gap:8 }}>
        {points.map((p,i)=>(
          <Card key={p.id} style={{ padding:"12px 16px", display:"flex", alignItems:"center", gap:12 }}>
            <div style={{ width:30, height:30, background:"#162030", borderRadius:7, display:"flex", alignItems:"center", justifyContent:"center", color:"#4a6a8a", fontWeight:800, fontSize:12, flexShrink:0 }}>{i+1}</div>
            <div style={{ flex:1 }}>
              <span style={{ color:"#d8e8f8", fontWeight:600, fontSize:14 }}>📍 {p.name}</span>
            </div>
            <div style={{ display:"flex", gap:10, alignItems:"center" }}>
              <span style={{ color:"#fbbf24", fontSize:13, fontWeight:700 }}>👤 ₺{p.priceAdult}</span>
              <span style={{ color:"#60a5fa", fontSize:13, fontWeight:700 }}>🎓 ₺{p.priceStudent}</span>
            </div>
            <div style={{ display:"flex", gap:6 }}>
              <button onClick={()=>openEdit(p)} style={btn("#162030","#8aabcc","#2a3a4a",{padding:"5px 12px",fontSize:12})}>Düzenle</button>
              <button onClick={()=>remove(p.id)} style={btn("#1a0a0a","#f87171","#3a1a1a",{padding:"5px 10px",fontSize:12})}>✕</button>
            </div>
          </Card>
        ))}
        {points.length===0 && <div style={{ textAlign:"center", color:"#4a6a8a", padding:32 }}>Henüz nokta eklenmedi</div>}
      </div>
      {modal && (
        <Modal title={editPt?"Noktayı Düzenle":"Yeni Biniş Noktası"} onClose={()=>setModal(false)}>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
            <div style={{ gridColumn:"1/-1" }}>
              <label style={lbl}>Nokta Adı</label>
              <input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} style={inp()} placeholder="Mahalle, durak adı..." />
            </div>
            <div>
              <label style={lbl}>Yetişkin Fiyatı (₺)</label>
              <input type="number" value={form.priceAdult} onChange={e=>setForm({...form,priceAdult:e.target.value})} style={inp({color:"#fbbf24",fontWeight:700})} />
            </div>
            <div>
              <label style={lbl}>Öğrenci Fiyatı (₺)</label>
              <input type="number" value={form.priceStudent} onChange={e=>setForm({...form,priceStudent:e.target.value})} style={inp({color:"#60a5fa",fontWeight:700})} />
            </div>
          </div>
          <div style={{ display:"flex", gap:8, marginTop:16 }}>
            <button onClick={save} style={btn("#1a4a8a","#a8d4ff","transparent")}>Kaydet</button>
            <button onClick={()=>setModal(false)} style={btn("#1a2a3a","#6a8aaa","#2a3a4a")}>İptal</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── TURLAR ────────────────────────────────────────────────────────────────────
function Tours({ tours, setTours, passengers, isAdmin }) {
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ name:"", date:"", capacity:"", guide:"", stops:"" });
  const save = () => {
    if (!form.name||!form.date) return;
    setTours([...tours,{id:Date.now(),name:form.name,date:form.date,capacity:+form.capacity||20,guide:form.guide,stops:form.stops.split(",").map(s=>s.trim()).filter(Boolean)}]);
    setModal(false); setForm({name:"",date:"",capacity:"",guide:"",stops:""});
  };
  return (
    <div>
      <SectionHeader title="Turlar" sub={`${tours.length} aktif tur`}
        action={isAdmin&&<button onClick={()=>setModal(true)} style={btn("#1a4a8a","#a8d4ff","#2a5a9a",{display:"flex",alignItems:"center",gap:5})}>＋ Yeni Tur</button>} />
      <div style={{ display:"grid", gap:10 }}>
        {tours.map(t=>{
          const ps=passengers.filter(p=>p.tourId===t.id); const pct=Math.round((ps.length/t.capacity)*100);
          return (
            <Card key={t.id} style={{ padding:18, display:"flex", gap:14 }}>
              <div style={{ width:44,height:44,background:"#162030",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,flexShrink:0 }}>🗺</div>
              <div style={{ flex:1 }}>
                <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start" }}>
                  <div>
                    <div style={{ color:"#e2eaf4",fontWeight:800,fontSize:15,fontFamily:"'Syne',sans-serif" }}>{t.name}</div>
                    <div style={{ color:"#4a6a8a",fontSize:12,marginTop:2 }}>📅 {t.date} &nbsp;·&nbsp; 🚌 {t.guide}</div>
                  </div>
                  <Badge color={pct>=100?"red":pct>70?"yellow":"green"}>{pct>=100?"Dolu":`%${pct}`}</Badge>
                </div>
                <div style={{ marginTop:8,display:"flex",gap:5,flexWrap:"wrap" }}>
                  {t.stops.map((s,i)=><span key={i} style={{ background:"#162030",color:"#6a9ac0",border:"1px solid #1e3050",borderRadius:5,padding:"2px 8px",fontSize:11 }}>📍 {s}</span>)}
                </div>
                <div style={{ marginTop:8,height:3,background:"#1a2a3a",borderRadius:4 }}>
                  <div style={{ width:`${Math.min(pct,100)}%`,height:"100%",background:pct>=100?"#ef4444":pct>70?"#fbbf24":"#4ade80",borderRadius:4 }} />
                </div>
                <div style={{ color:"#4a6a8a",fontSize:11,marginTop:4 }}>{ps.length}/{t.capacity} koltuk</div>
              </div>
            </Card>
          );
        })}
      </div>
      {modal&&isAdmin&&(
        <Modal title="Yeni Tur Ekle" onClose={()=>setModal(false)}>
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
            {[["name","Tur Adı","text"],["date","Tarih","date"],["capacity","Kapasite","number"],["guide","Rehber/Şoför","text"],["stops","Duraklar (virgülle)","text"]].map(([k,l,t])=>(
              <div key={k} style={k==="stops"?{gridColumn:"1/-1"}:{}}>
                <label style={lbl}>{l}</label>
                <input type={t} value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})} style={inp()} />
              </div>
            ))}
          </div>
          <div style={{ display:"flex",gap:8,marginTop:16 }}>
            <button onClick={save} style={btn("#1a4a8a","#a8d4ff","transparent")}>Kaydet</button>
            <button onClick={()=>setModal(false)} style={btn("#1a2a3a","#6a8aaa","#2a3a4a")}>İptal</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── YOLCULAR ──────────────────────────────────────────────────────────────────
function Passengers({ passengers, setPassengers, tours, points, currentUser }) {
  const [search, setSearch] = useState("");
  const [fTour, setFTour] = useState("all");
  const [fPoint, setFPoint] = useState("all");
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ name:"", phone:"", tourId:"", pointId:"", seat:"", type:"yetişkin", gender:"bay", amount:"", note:"" });

  const calcAmt = (pointId, type) => { const pt=points.find(p=>p.id===+pointId); return pt ? (type==="öğrenci"?pt.priceStudent:pt.priceAdult) : ""; };

  const filtered = useMemo(()=>passengers.filter(p=>{
    const ms=p.name.toLowerCase().includes(search.toLowerCase())||p.phone.includes(search);
    const mt=fTour==="all"||p.tourId===+fTour;
    const mp=fPoint==="all"||p.pointId===+fPoint;
    return ms&&mt&&mp;
  }),[passengers,search,fTour,fPoint]);

  const save = () => {
    if (!form.name||!form.tourId||!form.pointId) return;
    setPassengers([...passengers,{ id:Date.now(), name:form.name, phone:form.phone, tourId:+form.tourId, pointId:+form.pointId, seat:form.seat, type:form.type, gender:form.gender, paid:false, amount:+form.amount||0, note:form.note, addedBy:currentUser.id, addedAt:new Date().toLocaleString("tr-TR") }]);
    setModal(false); setForm({name:"",phone:"",tourId:"",pointId:"",seat:"",type:"yetişkin",gender:"bay",amount:"",note:""});
  };

  const togglePaid = id => setPassengers(passengers.map(p=>p.id===id?{...p,paid:!p.paid}:p));
  const remove = id => setPassengers(passengers.filter(p=>p.id!==id));

  const printList = () => {
    const tn=fTour==="all"?"Tüm Turlar":tours.find(t=>t.id===+fTour)?.name||"";
    const rows=filtered.map((p,i)=>{ const tour=tours.find(t=>t.id===p.tourId); const pt=points.find(x=>x.id===p.pointId); return `<tr style="background:${i%2===0?"#f9fafb":"#fff"}"><td>${i+1}</td><td><b>${p.name}</b></td><td>${p.gender==="bay"?"♂ Bay":"♀ Bayan"}</td><td>${p.type}</td><td>${pt?.name||"—"}</td><td>${tour?.name||"—"}</td><td>${p.seat||"—"}</td><td>${p.phone}</td><td style="color:${p.paid?"#16a34a":"#dc2626"};font-weight:700">₺${p.amount.toLocaleString()}</td><td style="color:${p.paid?"#16a34a":"#dc2626"};font-weight:700">${p.paid?"✓ Ödedi":"✕ Bekliyor"}</td><td>${p.note||""}</td></tr>`; }).join("");
    const tp=filtered.filter(p=>p.paid).reduce((s,p)=>s+p.amount,0);
    const tu=filtered.filter(p=>!p.paid).reduce((s,p)=>s+p.amount,0);
    const html=`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Yolcu Listesi</title><style>body{font-family:Arial,sans-serif;padding:24px}table{width:100%;border-collapse:collapse;font-size:12px}th{background:#1e3a5f;color:#fff;padding:8px 9px;text-align:left}td{padding:7px 9px;border-bottom:1px solid #e5e7eb}.sum{margin-top:16px;display:flex;gap:16px;font-size:12px}.sb{padding:8px 14px;border-radius:6px}@media print{button{display:none}}</style></head><body><h2 style="margin:0 0 4px">🚌 TurYönet — Yolcu Listesi</h2><p style="color:#666;font-size:12px;margin:0 0 16px">${tn} · ${new Date().toLocaleDateString("tr-TR")} · ${filtered.length} yolcu</p><table><thead><tr><th>#</th><th>Ad Soyad</th><th>Cinsiyet</th><th>Tip</th><th>Biniş Noktası</th><th>Tur</th><th>Koltuk</th><th>Telefon</th><th>Ücret</th><th>Ödeme</th><th>Not</th></tr></thead><tbody>${rows}</tbody></table><div class="sum"><div class="sb" style="background:#f0fdf4;border:1px solid #86efac">✓ ₺${tp.toLocaleString()}</div><div class="sb" style="background:#fef2f2;border:1px solid #fca5a5">✕ ₺${tu.toLocaleString()}</div><div class="sb" style="background:#eff6ff;border:1px solid #93c5fd">Toplam: ₺${(tp+tu).toLocaleString()}</div></div><script>window.onload=()=>window.print();</script></body></html>`;
    const w=window.open("","_blank"); w.document.write(html); w.document.close();
  };

  return (
    <div>
      <SectionHeader title="Yolcular" sub={`${passengers.length} kayıtlı yolcu`}
        action={
          <div style={{ display:"flex",gap:8 }}>
            <button onClick={printList} style={btn("#1a2a1a","#4ade80","#2a4a2a")}>🖨️ Yazdır</button>
            <button onClick={()=>setModal(true)} style={btn("#1a4a8a","#a8d4ff","#2a5a9a",{display:"flex",alignItems:"center",gap:5})}>＋ Yolcu Ekle</button>
          </div>
        } />

      {/* Filtreler */}
      <div style={{ display:"flex",gap:8,marginBottom:14,flexWrap:"wrap" }}>
        <div style={{ flex:1,minWidth:150,position:"relative" }}>
          <span style={{ position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",color:"#4a6a8a" }}>⌕</span>
          <input placeholder="İsim veya telefon ara..." value={search} onChange={e=>setSearch(e.target.value)} style={{...inp({background:"#0f1923",border:"1px solid #1e2d3d"}),paddingLeft:30}} />
        </div>
        <select value={fTour} onChange={e=>setFTour(e.target.value)} style={inp({width:"auto",background:"#0f1923",border:"1px solid #1e2d3d"})}>
          <option value="all">Tüm Turlar</option>
          {tours.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        <select value={fPoint} onChange={e=>setFPoint(e.target.value)} style={inp({width:"auto",background:"#0f1923",border:"1px solid #1e2d3d"})}>
          <option value="all">Tüm Noktalar</option>
          {points.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>

      <div style={{ display:"grid",gap:8 }}>
        {filtered.map(p=>{
          const tour=tours.find(t=>t.id===p.tourId); const pt=points.find(x=>x.id===p.pointId);
          return (
            <Card key={p.id} style={{ padding:"12px 16px",display:"flex",alignItems:"center",gap:12,border:`1px solid ${p.paid?"#1a3a2a":"#3a1a1a"}` }}>
              <div style={{ width:36,height:36,background:p.paid?"#0d2a1a":"#2a0d0d",borderRadius:9,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,flexShrink:0 }}>👤</div>
              <div style={{ flex:1,minWidth:0 }}>
                <div style={{ display:"flex",alignItems:"center",gap:6,flexWrap:"wrap" }}>
                  <span style={{ color:"#e2eaf4",fontWeight:700,fontSize:14 }}>{p.name}</span>
                  <Badge color={p.gender==="bay"?"blue":"purple"}>{p.gender==="bay"?"♂ Bay":"♀ Bayan"}</Badge>
                  <Badge color={p.type==="öğrenci"?"yellow":"green"}>{p.type==="öğrenci"?"🎓 Öğr.":"👤 Yet."}</Badge>
                </div>
                <div style={{ color:"#4a6a8a",fontSize:11,marginTop:3 }}>
                  📞 {p.phone} · 📍 {pt?.name||"—"} · 🗺 {tour?.name||"—"} · 💺 {p.seat||"—"}
                </div>
                {p.note&&<div style={{ color:"#6a8aaa",fontSize:11,marginTop:2,fontStyle:"italic" }}>📝 {p.note}</div>}
              </div>
              <div style={{ textAlign:"right",flexShrink:0 }}>
                <div style={{ color:"#fbbf24",fontWeight:800,fontSize:15 }}>₺{p.amount.toLocaleString()}</div>
                <div style={{ margin:"4px 0" }}><Badge color={p.paid?"green":"red"}>{p.paid?"✓ Ödedi":"✕ Bekliyor"}</Badge></div>
                <div style={{ display:"flex",gap:4 }}>
                  <button onClick={()=>togglePaid(p.id)} style={btn(p.paid?"#2a1a1a":"#0d2a1a",p.paid?"#f87171":"#4ade80",p.paid?"#5a1a1a":"#1a5a2a",{padding:"3px 8px",fontSize:11})}>{p.paid?"Geri Al":"Tahsil Et"}</button>
                  <button onClick={()=>remove(p.id)} style={btn("#1a0a0a","#6a3a3a","#3a1a1a",{padding:"3px 7px",fontSize:11})}>✕</button>
                </div>
              </div>
            </Card>
          );
        })}
        {filtered.length===0&&<div style={{ textAlign:"center",color:"#4a6a8a",padding:32 }}>Yolcu bulunamadı</div>}
      </div>

      {modal&&(
        <Modal title="Yeni Yolcu Kaydı" onClose={()=>setModal(false)}>
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
            {[["name","Ad Soyad","text"],["phone","Telefon","text"],["seat","Koltuk No","text"],["note","Not","text"]].map(([k,l,t])=>(
              <div key={k}><label style={lbl}>{l}</label><input type={t} value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})} style={inp()} /></div>
            ))}
            <div>
              <label style={lbl}>Tur</label>
              <select value={form.tourId} onChange={e=>setForm({...form,tourId:e.target.value,amount:calcAmt(form.pointId,form.type)})} style={inp()}>
                <option value="">Seçin...</option>
                {tours.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div>
              <label style={lbl}>Biniş Noktası</label>
              <select value={form.pointId} onChange={e=>{const amt=calcAmt(e.target.value,form.type);setForm({...form,pointId:e.target.value,amount:amt});}} style={inp()}>
                <option value="">Seçin...</option>
                {points.map(p=><option key={p.id} value={p.id}>{p.name} — 👤₺{p.priceAdult}/🎓₺{p.priceStudent}</option>)}
              </select>
            </div>
            <div>
              <label style={lbl}>Cinsiyet</label>
              <div style={{ display:"flex",gap:8 }}>
                {["bay","bayan"].map(g=><button key={g} onClick={()=>setForm({...form,gender:g})} style={{ flex:1,padding:"9px 0",borderRadius:8,cursor:"pointer",fontWeight:700,fontSize:13,background:form.gender===g?(g==="bay"?"#0a1a3a":"#2a0a2a"):"#162030",color:form.gender===g?(g==="bay"?"#60a5fa":"#e879f9"):"#6a8aaa",border:`1px solid ${form.gender===g?(g==="bay"?"#2a4a8a":"#6a2a7a"):"#2a3a4a"}` }}>{g==="bay"?"♂ Bay":"♀ Bayan"}</button>)}
              </div>
            </div>
            <div>
              <label style={lbl}>Yolcu Tipi</label>
              <div style={{ display:"flex",gap:8 }}>
                {["yetişkin","öğrenci"].map(tp=><button key={tp} onClick={()=>{const amt=calcAmt(form.pointId,tp);setForm({...form,type:tp,amount:amt});}} style={{ flex:1,padding:"9px 0",borderRadius:8,cursor:"pointer",fontWeight:700,fontSize:13,background:form.type===tp?(tp==="öğrenci"?"#0a1a3a":"#1a2a0a"):"#162030",color:form.type===tp?(tp==="öğrenci"?"#60a5fa":"#4ade80"):"#6a8aaa",border:`1px solid ${form.type===tp?(tp==="öğrenci"?"#2a4a8a":"#2a5a2a"):"#2a3a4a"}` }}>{tp==="yetişkin"?"👤 Yetişkin":"🎓 Öğrenci"}</button>)}
              </div>
            </div>
            <div>
              <label style={lbl}>Ücret (₺) {form.pointId&&<span style={{ color:"#60a5fa" }}>— otomatik</span>}</label>
              <input type="number" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})} style={inp({color:"#fbbf24",fontWeight:700})} />
            </div>
          </div>
          <div style={{ display:"flex",gap:8,marginTop:16 }}>
            <button onClick={save} style={btn("#1a4a8a","#a8d4ff","transparent")}>Kaydet</button>
            <button onClick={()=>setModal(false)} style={btn("#1a2a3a","#6a8aaa","#2a3a4a")}>İptal</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── RAPORLAR ──────────────────────────────────────────────────────────────────
function Reports({ passengers, tours, points, users }) {
  const [tab, setTab] = useState("tur");

  // Tur bazlı
  const tourStats = tours.map(t=>{
    const ps=passengers.filter(p=>p.tourId===t.id);
    const paid=ps.filter(p=>p.paid).reduce((s,p)=>s+p.amount,0);
    const unpaid=ps.filter(p=>!p.paid).reduce((s,p)=>s+p.amount,0);
    return {...t, total:ps.length, adults:ps.filter(p=>p.type!=="öğrenci").length, students:ps.filter(p=>p.type==="öğrenci").length, bays:ps.filter(p=>p.gender==="bay").length, bayans:ps.filter(p=>p.gender==="bayan").length, paid, unpaid };
  });

  // Operatör bazlı — kim kaç yolcu ekledi + tahsilat
  const opStats = users.filter(u=>u.role==="operator").map(u=>{
    const ps=passengers.filter(p=>p.addedBy===u.id);
    const paid=ps.filter(p=>p.paid).reduce((s,p)=>s+p.amount,0);
    const unpaid=ps.filter(p=>!p.paid).reduce((s,p)=>s+p.amount,0);
    return {...u, total:ps.length, paid, unpaid};
  });

  // Nokta bazlı
  const pointStats = points.map(pt=>{
    const ps=passengers.filter(p=>p.pointId===pt.id);
    const paid=ps.filter(p=>p.paid).reduce((s,p)=>s+p.amount,0);
    return {...pt, total:ps.length, paid, unpaid:ps.filter(p=>!p.paid).reduce((s,p)=>s+p.amount,0)};
  }).filter(p=>p.total>0);

  const grandPaid=passengers.filter(p=>p.paid).reduce((s,p)=>s+p.amount,0);
  const grandUnpaid=passengers.filter(p=>!p.paid).reduce((s,p)=>s+p.amount,0);

  const printOpReport = () => {
    const rows = opStats.map((u,i)=>`<tr style="background:${i%2===0?"#f9fafb":"#fff"}"><td>${i+1}</td><td><b>${u.name}</b></td><td>@${u.username}</td><td style="font-weight:700">${u.total}</td><td style="color:#16a34a;font-weight:700">₺${u.paid.toLocaleString()}</td><td style="color:#dc2626;font-weight:700">₺${u.unpaid.toLocaleString()}</td><td style="color:#1d4ed8;font-weight:700">₺${(u.paid+u.unpaid).toLocaleString()}</td></tr>`).join("");
    const html=`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Operatör Raporu</title><style>body{font-family:Arial,sans-serif;padding:24px}table{width:100%;border-collapse:collapse;font-size:13px}th{background:#1e3a5f;color:#fff;padding:9px;text-align:left}td{padding:8px 9px;border-bottom:1px solid #e5e7eb}</style></head><body><h2>🚌 TurYönet — Operatör Raporu</h2><p style="color:#666;font-size:12px">${new Date().toLocaleDateString("tr-TR")}</p><table><thead><tr><th>#</th><th>Operatör</th><th>Kullanıcı Adı</th><th>Kayıt Sayısı</th><th>Tahsilat</th><th>Bekleyen</th><th>Toplam</th></tr></thead><tbody>${rows}</tbody></table><script>window.onload=()=>window.print();</script></body></html>`;
    const w=window.open("","_blank"); w.document.write(html); w.document.close();
  };

  const subTabs = [["tur","Tur Bazlı"],["operator","Operatör Bazlı"],["nokta","Nokta Bazlı"]];

  return (
    <div>
      <SectionHeader title="Raporlar" />
      <div style={{ display:"flex",gap:12,marginBottom:22,flexWrap:"wrap" }}>
        <StatCard label="Toplam Tahsilat" value={`₺${grandPaid.toLocaleString()}`} sub="Nakit" accent="#0d2a1a" />
        <StatCard label="Bekleyen" value={`₺${grandUnpaid.toLocaleString()}`} accent="#2a0d0d" />
        <StatCard label="Toplam Potansiyel" value={`₺${(grandPaid+grandUnpaid).toLocaleString()}`} accent="#1a2a3a" />
        <StatCard label="Toplam Yolcu" value={passengers.length} accent="#1a1a3a" />
      </div>

      <div style={{ display:"flex",gap:6,marginBottom:16 }}>
        {subTabs.map(([k,l])=>(
          <button key={k} onClick={()=>setTab(k)} style={{ ...btn(tab===k?"#1a4a8a":"#0f1923",tab===k?"#a8d4ff":"#4a6a8a",tab===k?"#2a5a9a":"#1e2d3d"), borderRadius:9 }}>{l}</button>
        ))}
      </div>

      {/* Tur bazlı tablo */}
      {tab==="tur"&&(
        <Card style={{ overflow:"hidden" }}>
          <div style={{ padding:"13px 16px",borderBottom:"1px solid #1e2d3d",fontWeight:700,color:"#c8d8e8",fontSize:14 }}>Tur Bazlı Rapor</div>
          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%",borderCollapse:"collapse",fontSize:12 }}>
              <thead><tr style={{ background:"#0a1218" }}>
                {["Tur","Yet.","Öğr.","Bay","Bayan","Dol.","Tahsilat","Bekleyen","Toplam"].map(h=>(
                  <th key={h} style={{ padding:"9px 12px",color:"#4a6a8a",fontSize:11,fontWeight:700,textAlign:"left" }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {tourStats.map((t,i)=>{
                  const pct=Math.round((t.total/t.capacity)*100);
                  return (
                    <tr key={t.id} style={{ background:i%2===0?"transparent":"#0a1218",borderBottom:"1px solid #1a2a3a" }}>
                      <td style={{ padding:"10px 12px",color:"#d8e8f8",fontWeight:600 }}>{t.name}</td>
                      <td style={{ padding:"10px 12px",color:"#4ade80" }}>{t.adults}</td>
                      <td style={{ padding:"10px 12px",color:"#60a5fa" }}>{t.students}</td>
                      <td style={{ padding:"10px 12px",color:"#60a5fa" }}>{t.bays}</td>
                      <td style={{ padding:"10px 12px",color:"#e879f9" }}>{t.bayans}</td>
                      <td style={{ padding:"10px 12px" }}>
                        <div style={{ display:"flex",alignItems:"center",gap:5 }}>
                          <div style={{ width:40,height:3,background:"#1a2a3a",borderRadius:4 }}><div style={{ width:`${Math.min(pct,100)}%`,height:"100%",background:pct>=100?"#ef4444":pct>70?"#fbbf24":"#4ade80",borderRadius:4 }}/></div>
                          <span style={{ color:"#8aabcc",fontSize:10 }}>%{pct}</span>
                        </div>
                      </td>
                      <td style={{ padding:"10px 12px",color:"#4ade80",fontWeight:700 }}>₺{t.paid.toLocaleString()}</td>
                      <td style={{ padding:"10px 12px",color:"#f87171",fontWeight:700 }}>₺{t.unpaid.toLocaleString()}</td>
                      <td style={{ padding:"10px 12px",color:"#fbbf24",fontWeight:700 }}>₺{(t.paid+t.unpaid).toLocaleString()}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Operatör bazlı */}
      {tab==="operator"&&(
        <Card style={{ overflow:"hidden" }}>
          <div style={{ padding:"13px 16px",borderBottom:"1px solid #1e2d3d",display:"flex",justifyContent:"space-between",alignItems:"center" }}>
            <span style={{ fontWeight:700,color:"#c8d8e8",fontSize:14 }}>Operatör Bazlı Rapor</span>
            <button onClick={printOpReport} style={btn("#1a2a1a","#4ade80","#2a4a2a",{padding:"6px 14px",fontSize:12})}>🖨️ Yazdır</button>
          </div>
          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%",borderCollapse:"collapse",fontSize:13 }}>
              <thead><tr style={{ background:"#0a1218" }}>
                {["Operatör","Toplam Kayıt","Tahsil Edilen","Bekleyen","Toplam Potansiyel"].map(h=>(
                  <th key={h} style={{ padding:"10px 14px",color:"#4a6a8a",fontSize:11,fontWeight:700,textAlign:"left" }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {opStats.map((u,i)=>(
                  <tr key={u.id} style={{ background:i%2===0?"transparent":"#0a1218",borderBottom:"1px solid #1a2a3a" }}>
                    <td style={{ padding:"12px 14px" }}>
                      <div style={{ color:"#d8e8f8",fontWeight:700 }}>{u.name}</div>
                      <div style={{ color:"#4a6a8a",fontSize:11 }}>@{u.username}</div>
                    </td>
                    <td style={{ padding:"12px 14px",color:"#e2eaf4",fontWeight:700,fontSize:16 }}>{u.total}</td>
                    <td style={{ padding:"12px 14px",color:"#4ade80",fontWeight:700 }}>₺{u.paid.toLocaleString()}</td>
                    <td style={{ padding:"12px 14px",color:"#f87171",fontWeight:700 }}>₺{u.unpaid.toLocaleString()}</td>
                    <td style={{ padding:"12px 14px",color:"#fbbf24",fontWeight:700 }}>₺{(u.paid+u.unpaid).toLocaleString()}</td>
                  </tr>
                ))}
                {opStats.length===0&&<tr><td colSpan={5} style={{ padding:24,textAlign:"center",color:"#4a6a8a" }}>Henüz operatör kaydı yok</td></tr>}
              </tbody>
              {opStats.length>0&&(
                <tfoot><tr style={{ background:"#0a1218",borderTop:"2px solid #2a3a4a" }}>
                  <td style={{ padding:"10px 14px",color:"#6a8aaa",fontWeight:700 }}>TOPLAM</td>
                  <td style={{ padding:"10px 14px",color:"#e2eaf4",fontWeight:800 }}>{opStats.reduce((s,u)=>s+u.total,0)}</td>
                  <td style={{ padding:"10px 14px",color:"#4ade80",fontWeight:800 }}>₺{opStats.reduce((s,u)=>s+u.paid,0).toLocaleString()}</td>
                  <td style={{ padding:"10px 14px",color:"#f87171",fontWeight:800 }}>₺{opStats.reduce((s,u)=>s+u.unpaid,0).toLocaleString()}</td>
                  <td style={{ padding:"10px 14px",color:"#fbbf24",fontWeight:800 }}>₺{opStats.reduce((s,u)=>s+u.paid+u.unpaid,0).toLocaleString()}</td>
                </tr></tfoot>
              )}
            </table>
          </div>

          {/* Operatör detay: kim ne zaman ne girdi */}
          <div style={{ padding:"16px 16px 0",borderTop:"1px solid #1e2d3d",marginTop:2 }}>
            <div style={{ fontWeight:700,color:"#c8d8e8",fontSize:13,marginBottom:12 }}>Operatör Kayıt Detayı</div>
            {users.filter(u=>u.role==="operator").map(u=>{
              const ps=passengers.filter(p=>p.addedBy===u.id);
              if(ps.length===0) return null;
              return (
                <div key={u.id} style={{ marginBottom:16 }}>
                  <div style={{ display:"flex",alignItems:"center",gap:8,marginBottom:8 }}>
                    <Badge color="blue">@{u.username}</Badge>
                    <span style={{ color:"#c8d8e8",fontWeight:700 }}>{u.name}</span>
                    <span style={{ color:"#4a6a8a",fontSize:12 }}>— {ps.length} kayıt</span>
                  </div>
                  {ps.map((p,i)=>{
                    const tour=tours.find(t=>t.id===p.tourId); const pt=points.find(x=>x.id===p.pointId);
                    return (
                      <div key={p.id} style={{ display:"flex",justifyContent:"space-between",alignItems:"center",background:"#0a1218",borderRadius:8,padding:"8px 12px",marginBottom:4,fontSize:12 }}>
                        <div>
                          <span style={{ color:"#d8e8f8",fontWeight:600 }}>{p.name}</span>
                          <span style={{ color:"#4a6a8a",marginLeft:8 }}>· {pt?.name||"—"} · {tour?.name||"—"}</span>
                        </div>
                        <div style={{ display:"flex",alignItems:"center",gap:8 }}>
                          <span style={{ color:"#fbbf24",fontWeight:700 }}>₺{p.amount.toLocaleString()}</span>
                          <Badge color={p.paid?"green":"red"}>{p.paid?"✓":"✕"}</Badge>
                          <span style={{ color:"#4a6a8a" }}>{p.addedAt}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Nokta bazlı */}
      {tab==="nokta"&&(
        <Card style={{ overflow:"hidden" }}>
          <div style={{ padding:"13px 16px",borderBottom:"1px solid #1e2d3d",fontWeight:700,color:"#c8d8e8",fontSize:14 }}>Biniş Noktası Bazlı Rapor</div>
          <table style={{ width:"100%",borderCollapse:"collapse",fontSize:13 }}>
            <thead><tr style={{ background:"#0a1218" }}>
              {["Nokta","Yolcu","Tahsilat","Bekleyen","Toplam"].map(h=>(
                <th key={h} style={{ padding:"9px 14px",color:"#4a6a8a",fontSize:11,fontWeight:700,textAlign:"left" }}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {pointStats.map((p,i)=>(
                <tr key={p.id} style={{ background:i%2===0?"transparent":"#0a1218",borderBottom:"1px solid #1a2a3a" }}>
                  <td style={{ padding:"10px 14px",color:"#d8e8f8",fontWeight:600 }}>📍 {p.name}</td>
                  <td style={{ padding:"10px 14px",color:"#8aabcc" }}>{p.total}</td>
                  <td style={{ padding:"10px 14px",color:"#4ade80",fontWeight:700 }}>₺{p.paid.toLocaleString()}</td>
                  <td style={{ padding:"10px 14px",color:"#f87171",fontWeight:700 }}>₺{p.unpaid.toLocaleString()}</td>
                  <td style={{ padding:"10px 14px",color:"#fbbf24",fontWeight:700 }}>₺{(p.paid+p.unpaid).toLocaleString()}</td>
                </tr>
              ))}
              {pointStats.length===0&&<tr><td colSpan={5} style={{ padding:24,textAlign:"center",color:"#4a6a8a" }}>Henüz veri yok</td></tr>}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}

// ── DASHBOARD ─────────────────────────────────────────────────────────────────
function Dashboard({ tours, passengers, points, users }) {
  const paid=passengers.filter(p=>p.paid).reduce((s,p)=>s+p.amount,0);
  const unpaid=passengers.filter(p=>!p.paid).length;
  return (
    <div>
      <SectionHeader title="Genel Bakış" sub="Anlık özet" />
      <div style={{ display:"flex",gap:12,flexWrap:"wrap",marginBottom:22 }}>
        <StatCard label="Aktif Tur" value={tours.length} accent="#1a3a5c" />
        <StatCard label="Toplam Yolcu" value={passengers.length} accent="#1a3a2c" />
        <StatCard label="Tahsilat" value={`₺${paid.toLocaleString()}`} sub="Nakit" accent="#2a1a3c" />
        <StatCard label="Bekleyen" value={unpaid} sub={`${unpaid} yolcu`} accent="#3a1a1a" />
        <StatCard label="Biniş Noktası" value={points.length} accent="#1a2a3a" />
        <StatCard label="Operatör" value={users.filter(u=>u.role==="operator").length} accent="#1a1a3a" />
      </div>
      <Card style={{ padding:20 }}>
        <div style={{ fontWeight:700,color:"#c8d8e8",fontSize:14,marginBottom:14 }}>Turlar</div>
        {tours.map(t=>{ const ps=passengers.filter(p=>p.tourId===t.id); const pct=Math.round((ps.length/t.capacity)*100);
          return (
            <div key={t.id} style={{ display:"flex",alignItems:"center",gap:14,padding:"11px 0",borderBottom:"1px solid #1a2a3a" }}>
              <div style={{ width:38,height:38,background:"#162030",borderRadius:9,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18 }}>🗺</div>
              <div style={{ flex:1 }}>
                <div style={{ color:"#d8e8f8",fontWeight:700,fontSize:13 }}>{t.name}</div>
                <div style={{ color:"#4a6a8a",fontSize:11,marginTop:2 }}>{t.date} · {t.guide} · {ps.length} kayıtlı</div>
                <div style={{ marginTop:5,height:3,background:"#1a2a3a",borderRadius:4 }}><div style={{ width:`${Math.min(pct,100)}%`,height:"100%",background:pct>=100?"#ef4444":pct>70?"#fbbf24":"#4ade80",borderRadius:4 }}/></div>
              </div>
              <div style={{ textAlign:"right" }}><div style={{ color:"#e2eaf4",fontWeight:700 }}>{ps.length}/{t.capacity}</div><div style={{ color:"#4a6a8a",fontSize:11 }}>%{pct}</div></div>
            </div>
          );
        })}
      </Card>
    </div>
  );
}

// ── ANA UYGULAMA ──────────────────────────────────────────────────────────────
export default function App() {
  const [users, setUsers]           = useState(INIT_USERS);
  const [tours, setTours]           = useState(INIT_TOURS);
  const [passengers, setPassengers] = useState(INIT_PASSENGERS);
  const [points, setPoints]         = useState(INIT_POINTS);
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab]   = useState(0);

  if (!currentUser) return <LoginScreen users={users} onLogin={u=>{ setCurrentUser(u); setActiveTab(0); }} />;

  const isAdmin = currentUser.role==="admin";
  const adminTabs = [["◈","Dashboard"],["🗺","Turlar"],["👤","Yolcular"],["📍","Noktalar"],["👥","Kullanıcılar"],["📊","Raporlar"]];
  const opTabs    = [["🗺","Turlar"],["👤","Yolcu Kaydı"]];
  const tabs = isAdmin ? adminTabs : opTabs;

  return (
    <div style={{ minHeight:"100vh",background:"#080f18",fontFamily:"'DM Sans','Segoe UI',sans-serif",color:"#c8d8e8" }}>
      <link href="https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
      {/* Header */}
      <div style={{ background:"#0a1520",borderBottom:"1px solid #1a2a3a",padding:"0 16px",display:"flex",alignItems:"center",gap:12,height:56,position:"sticky",top:0,zIndex:100 }}>
        <div style={{ display:"flex",alignItems:"center",gap:8 }}>
          <div style={{ width:30,height:30,background:"linear-gradient(135deg,#1a4a8a,#0d6a4a)",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",fontSize:15 }}>🚌</div>
          <div style={{ fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:14,color:"#e2eaf4" }}>TurYönet</div>
        </div>
        <div style={{ flex:1 }} />
        <div style={{ display:"flex",gap:2 }}>
          {tabs.map(([icon,label],i)=>(
            <button key={i} onClick={()=>setActiveTab(i)} style={{ background:activeTab===i?"#162030":"transparent",color:activeTab===i?"#a8d4ff":"#4a6a8a",border:activeTab===i?"1px solid #2a3a4a":"1px solid transparent",borderRadius:7,padding:"6px 11px",cursor:"pointer",fontSize:12,fontWeight:activeTab===i?700:500,display:"flex",alignItems:"center",gap:4 }}>
              <span>{icon}</span><span>{label}</span>
            </button>
          ))}
        </div>
        <div style={{ display:"flex",alignItems:"center",gap:8,borderLeft:"1px solid #1a2a3a",paddingLeft:12 }}>
          <div style={{ textAlign:"right" }}>
            <div style={{ color:"#d8e8f8",fontSize:12,fontWeight:700 }}>{currentUser.name}</div>
            <div style={{ display:"flex",justifyContent:"flex-end",marginTop:2 }}><Badge color={isAdmin?"purple":"blue"}>{isAdmin?"Yönetici":"Operatör"}</Badge></div>
          </div>
          <button onClick={()=>{ setCurrentUser(null); setActiveTab(0); }} style={btn("#1a0a0a","#f87171","#3a1a1a",{padding:"5px 10px",fontSize:11})}>Çıkış</button>
        </div>
      </div>

      <div style={{ maxWidth:940,margin:"0 auto",padding:"24px 14px" }}>
        {isAdmin && activeTab===0 && <Dashboard tours={tours} passengers={passengers} points={points} users={users} />}
        {isAdmin && activeTab===1 && <Tours tours={tours} setTours={setTours} passengers={passengers} isAdmin={true} />}
        {isAdmin && activeTab===2 && <Passengers passengers={passengers} setPassengers={setPassengers} tours={tours} points={points} currentUser={currentUser} />}
        {isAdmin && activeTab===3 && <PointManager points={points} setPoints={setPoints} />}
        {isAdmin && activeTab===4 && <UserManager users={users} setUsers={setUsers} />}
        {isAdmin && activeTab===5 && <Reports passengers={passengers} tours={tours} points={points} users={users} />}
        {!isAdmin && activeTab===0 && <Tours tours={tours} setTours={setTours} passengers={passengers} isAdmin={false} />}
        {!isAdmin && activeTab===1 && <Passengers passengers={passengers} setPassengers={setPassengers} tours={tours} points={points} currentUser={currentUser} />}
      </div>
    </div>
  );
}
