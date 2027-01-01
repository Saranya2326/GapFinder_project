import { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard, FileUp, ScanSearch, GraduationCap, Route,
  Bot, LogOut, Menu, X, Sun, Moon, BookOpen, ChartNoAxesCombined,
  Search, ExternalLink, CheckCircle2, Circle, Sparkles, ChevronDown,
  FileText, Target, Clock3, ArrowRight, ShieldCheck
} from "lucide-react";

const API = "http://127.0.0.1:8000";
const ROLE_FALLBACK = [
 "AI Engineer","Data Analyst","Data Scientist","Full-Stack Developer",
 "Frontend Developer","Backend Developer","Python Developer","Java Developer",
 "Software Engineer","Cloud Engineer","DevOps Engineer","Cybersecurity Analyst"
];

async function api(path, options = {}) {
  const token = localStorage.getItem("GapFinder_token");
  const headers = { ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (options.body && !(options.body instanceof FormData) && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }
  const response = await fetch(`${API}${path}`, { ...options, headers });
  let data = {};
  try { data = await response.json(); } catch {}
  if (!response.ok) throw new Error(data.detail || "Request failed");
  return data;
}

function AuthScreen({ onAuth }) {
  const [mode,setMode]=useState("login");
  const [name,setName]=useState("");
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [confirm,setConfirm]=useState("");
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);

  async function submit(e) {
    e.preventDefault(); setError("");
    if (mode==="signup" && password!==confirm) return setError("Passwords do not match.");
    setBusy(true);
    try {
      const data=await api(`/api/auth/${mode}`,{
        method:"POST",
        body:JSON.stringify(mode==="signup"?{name,email,password}:{email,password})
      });
      localStorage.setItem("GapFinder_token",data.access_token);
      onAuth(data.user);
    } catch(err) { setError(err.message); }
    finally { setBusy(false); }
  }

  return <div className="auth-shell">
    <div className="auth-art">
      <div className="brand-mark large">S<span>A</span></div>
      <div className="auth-art-copy">
        <span className="eyebrow">YOUR CAREER COMPANION</span>
        <h1>Find your gap.<br/><em>Build your future.</em></h1>
        <p>Understand your skills, discover what to learn next, and move closer to your dream career.</p>
        <div className="auth-points"><span><ShieldCheck size={17}/> Personal learning space</span><span><Sparkles size={17}/> AI career assistant</span></div>
      </div>
      <div className="orb orb-one"/><div className="orb orb-two"/>
    </div>
    <div className="auth-panel">
      <div className="auth-box">
        <div className="brand-mark">GapFinder<span> AI</span></div>
        <p className="muted">Discover. Learn. Grow.</p>
        <div className="auth-switch">
          <button className={mode==="login"?"selected":""} onClick={()=>{setMode("login");setError("")}}>Login</button>
          <button className={mode==="signup"?"selected":""} onClick={()=>{setMode("signup");setError("")}}>Create account</button>
        </div>
        <h2>{mode==="signup"?"Create your account":"Welcome back"}</h2>
        <p className="muted small">{mode==="signup"?"Start your career growth journey.":"Sign in to continue your learning journey."}</p>
        <form onSubmit={submit} className="auth-form">
          {mode==="signup"&&<label>Full name<input value={name} onChange={e=>setName(e.target.value)} placeholder="Your name" required minLength="2"/></label>}
          <label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" required/></label>
          <label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters" required minLength="8"/></label>
          {mode==="signup"&&<label>Confirm password<input type="password" value={confirm} onChange={e=>setConfirm(e.target.value)} placeholder="Re-enter password" required minLength="8"/></label>}
          {error&&<div className="alert error">{error}</div>}
          <button className="primary full" disabled={busy}>{busy?"Please wait…":mode==="signup"?"Create account":"Login"} <ArrowRight size={17}/></button>
        </form>
        <p className="auth-foot">By continuing, you agree to use GapFinder AI responsibly.</p>
      </div>
    </div>
  </div>;
}

function Chatbot({ role }) {
  const [open,setOpen]=useState(false);
  const [messages,setMessages]=useState([{role:"assistant",content:"Hi! I'm GapFinder AI Career Assistant. Ask me about career roles, skill gaps, courses, projects or learning plans."}]);
  const [input,setInput]=useState("");
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState("");

  async function send(text=input) {
    const value=text.trim(); if(!value||busy)return;
    const next=[...messages,{role:"user",content:value}];
    setMessages(next);setInput("");setBusy(true);setNotice("");
    try {
      const data=await api("/api/chat",{method:"POST",body:JSON.stringify({
        message:value,role,history:next.slice(-10)
      })});
      setMessages(prev=>[...prev,{role:"assistant",content:data.answer}]);
      if(data.notice)setNotice(data.notice);
    } catch(err) {
      setMessages(prev=>[...prev,{role:"assistant",content:`I couldn't connect right now: ${err.message}`}]);
    } finally {setBusy(false);}
  }

  return <>
    {open&&<section className="chat-window">
      <header className="chat-head"><div className="chat-avatar"><Bot size={20}/></div><div><b>GapFinder AI Assistant</b><small>Career & learning support</small></div><button className="icon-btn light-icon" onClick={()=>setOpen(false)}><X size={18}/></button></header>
      <div className="chat-suggestions">
        {["Create a learning plan","Which skills should I learn?","Suggest a project"].map(q=><button key={q} onClick={()=>send(q)}>{q}</button>)}
      </div>
      <div className="chat-messages">
        {messages.map((m,i)=><div key={i} className={`chat-message ${m.role}`}>{m.content}</div>)}
        {busy&&<div className="chat-message assistant typing">Thinking…</div>}
      </div>
      {notice&&<div className="chat-notice">{notice}</div>}
      <form className="chat-input" onSubmit={e=>{e.preventDefault();send();}}><input value={input} onChange={e=>setInput(e.target.value)} placeholder="Ask your career question…"/><button className="primary" disabled={busy||!input.trim()}><ArrowRight size={17}/></button></form>
    </section>}
    <button className="chat-fab" onClick={()=>setOpen(v=>!v)} aria-label="Open AI assistant">{open?<X/>:<Bot/>}</button>
  </>;
}

function App() {
  const [user,setUser]=useState(null);
  const [checking,setChecking]=useState(true);
  const [page,setPage]=useState("dashboard");
  const [role,setRole]=useState("AI Engineer");
  const [roles,setRoles]=useState(ROLE_FALLBACK);
  const [analysis,setAnalysis]=useState(null);
  const [analysisId,setAnalysisId]=useState("");
  const [filename,setFilename]=useState("");
  const [uploadId,setUploadId]=useState("");
  const [file,setFile]=useState(null);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [theme,setTheme]=useState(localStorage.getItem("GapFinder_theme")||"light");
  const [mobileNav,setMobileNav]=useState(false);
  const [courses,setCourses]=useState([]);
  const [courseSearch,setCourseSearch]=useState("");
  const [courseFilter,setCourseFilter]=useState("All");
  const [roadmap,setRoadmap]=useState([]);
  const [weeks,setWeeks]=useState(8);
  const [hours,setHours]=useState(6);
  const [analyses,setAnalyses]=useState([]);

  useEffect(()=>{
    const token=localStorage.getItem("GapFinder_token");
    if(!token){setChecking(false);return;}
    api("/api/auth/me").then(d=>setUser(d.user)).catch(()=>localStorage.removeItem("GapFinder_token")).finally(()=>setChecking(false));
  },[]);

  useEffect(()=>{document.documentElement.dataset.theme=theme;localStorage.setItem("GapFinder_theme",theme);},[theme]);

  useEffect(()=>{
    if(!user)return;
    api("/api/roles").then(d=>setRoles(d.roles)).catch(()=>{});
    loadCourses(role);
    loadAnalyses();
  },[user]);

  async function loadCourses(selected=role){
    try{const d=await api(`/api/learning/courses?role=${encodeURIComponent(selected)}`);setCourses(d.courses);}catch(e){setMessage(e.message);}
  }
  async function loadAnalyses(){
    try{const d=await api("/api/analyses");setAnalyses(d.analyses);}catch{}
  }
  function changeRole(value){setRole(value);loadCourses(value);setAnalysis(null);setMessage("");}
  function logout(){localStorage.removeItem("GapFinder_token");setUser(null);setAnalysis(null);setCourses([]);}

  async function uploadAndAnalyze(){
    if(!file){setMessage("Choose your syllabus PDF first.");return;}
    setBusy(true);setMessage("");
    try{
      const form=new FormData();form.append("file",file);
      const uploaded=await api("/api/upload/syllabus",{method:"POST",body:form});
      setUploadId(uploaded.upload_id);setFilename(uploaded.filename);
      const body=new FormData();body.append("upload_id",uploaded.upload_id);body.append("role",role);
      const result=await api("/api/analyze",{method:"POST",body});
      setAnalysis(result.result);setAnalysisId(result.analysis_id);setPage("gap");loadAnalyses();
    }catch(e){setMessage(e.message);}
    finally{setBusy(false);}
  }

  async function makeRoadmap(){
    setBusy(true);setMessage("");
    try{
      const form=new FormData();form.append("role",role);form.append("duration_weeks",weeks);form.append("weekly_hours",hours);
      const d=await api("/api/roadmap/generate",{method:"POST",body:form});setRoadmap(d.roadmap);
    }catch(e){setMessage(e.message);}
    finally{setBusy(false);}
  }

  async function toggleCourse(course){
    try{
      const d=await api("/api/learning/progress",{method:"POST",body:JSON.stringify({course_id:course.id,completed:!course.completed})});
      setCourses(prev=>prev.map(c=>c.id===course.id?{...c,completed:d.completed}:c));
    }catch(e){setMessage(e.message);}
  }

  const filteredCourses=useMemo(()=>courses.filter(c=>{
    const searchOk=`${c.title} ${c.skills} ${c.provider}`.toLowerCase().includes(courseSearch.toLowerCase());
    const filterOk=courseFilter==="All"||(courseFilter==="Completed"&&c.completed)||(courseFilter==="Not completed"&&!c.completed);
    return searchOk&&filterOk;
  }),[courses,courseSearch,courseFilter]);

  if(checking)return <div className="loading-screen"><div className="loader"/>Loading GapFinder AI…</div>;
  if(!user)return <AuthScreen onAuth={setUser}/>;

  const nav=[
    {id:"dashboard",label:"Overview",icon:LayoutDashboard,group:"WORKSPACE"},
    {id:"upload",label:"Upload syllabus",icon:FileUp,group:"WORKSPACE"},
    {id:"gap",label:"Skill gap analysis",icon:ScanSearch,group:"WORKSPACE"},
    {id:"learning",label:"Learning Hub",icon:GraduationCap,group:"LEARN"},
    {id:"roadmap",label:"My roadmap",icon:Route,group:"LEARN"},
    {id:"assistant",label:"AI assistant",icon:Bot,group:"LEARN"}
  ];
  const completedCount=courses.filter(c=>c.completed).length;
  const coverage=analysis?.coverage??0;

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav?"show":""}`}>
      <div className="side-brand"><div className="brand-symbol">S</div><div><b>GapFinder AI</b><small>CAREER & LEARNING</small></div><button className="icon-btn mobile-close" onClick={()=>setMobileNav(false)}><X/></button></div>
      <div className="side-user"><div className="user-avatar">{user.name.slice(0,1).toUpperCase()}</div><div><b>{user.name}</b><small>Student account</small></div></div>
      {["WORKSPACE","LEARN"].map(group=><div className="nav-group" key={group}><small className="nav-caption">{group}</small>{nav.filter(n=>n.group===group).map(item=><button key={item.id} className={`nav-item ${page===item.id?"active":""}`} onClick={()=>{setPage(item.id);setMobileNav(false);setMessage("");}}><item.icon size={18}/><span>{item.label}</span>{item.id==="assistant"&&<span className="nav-new">AI</span>}</button>)}</div>)}
      <div className="sidebar-bottom"><div className="side-tip"><Sparkles size={17}/><b>Small steps, big growth.</b><p>Keep learning consistently to move closer to your career goal.</p></div><button className="nav-item logout" onClick={logout}><LogOut size={18}/>Log out</button></div>
    </aside>

    <main className="main-area">
      <header className="topbar"><button className="icon-btn mobile-menu" onClick={()=>setMobileNav(true)}><Menu/></button><div className="crumb">GapFinder AI <span>/</span> {nav.find(n=>n.id===page)?.label||"Workspace"}</div><div className="top-actions"><button className="icon-btn" onClick={()=>setTheme(theme==="light"?"dark":"light")} title="Toggle theme">{theme==="light"?<Moon size={18}/>:<Sun size={18}/>}</button><div className="top-user"><div className="user-avatar tiny">{user.name.slice(0,1).toUpperCase()}</div><span>{user.name}</span></div></div></header>

      <div className="page-content">
        {message&&<div className="alert info"><span>{message}</span><button onClick={()=>setMessage("")}><X size={15}/></button></div>}

        {page==="dashboard"&&<div className="view">
          <div className="welcome-row"><div><span className="eyebrow">YOUR PERSONAL CAREER SPACE</span><h1>Welcome back, {user.name.split(" ")[0]} <span className="wave">✦</span></h1><p>Understand where you are. Discover what comes next.</p></div><button className="primary" onClick={()=>setPage("upload")}><FileUp size={17}/> Analyse my syllabus</button></div>
          <div className="hero-banner"><div><span className="hero-kicker"><Sparkles size={14}/> YOUR CAREER JOURNEY STARTS HERE</span><h2>Turn your syllabus into<br/>a <em>career-ready skill plan.</em></h2><p>Find skill gaps, explore relevant courses and learn with your AI career assistant.</p><button className="hero-button" onClick={()=>setPage("upload")}>Start skill analysis <ArrowRight size={16}/></button></div><div className="hero-art"><div className="hero-ring ring-a"/><div className="hero-ring ring-b"/><div className="hero-center"><GraduationCap size={45}/></div><span className="float-tag tag-one">SKILLS</span><span className="float-tag tag-two">FUTURE</span></div></div>
          <div className="section-title"><div><h2>Your learning snapshot</h2><p>A quick view of your progress in GapFinder AI.</p></div></div>
          <div className="stat-grid">
            <div className="stat-card"><div className="stat-icon purple"><ScanSearch/></div><span>Saved analyses</span><b>{analyses.length}</b><small>Career assessments</small></div>
            <div className="stat-card"><div className="stat-icon blue"><BookOpen/></div><span>Available courses</span><b>{courses.length}</b><small>For {role}</small></div>
            <div className="stat-card"><div className="stat-icon green"><CheckCircle2/></div><span>Courses completed</span><b>{completedCount}</b><small>Your learning progress</small></div>
            <div className="stat-card"><div className="stat-icon orange"><Target/></div><span>Latest skill coverage</span><b>{analyses[0]?.coverage??"—"}{analyses.length?"%":""}</b><small>Based on latest analysis</small></div>
          </div>
          <div className="two-col"><div className="content-card"><div className="card-heading"><div><h3>Continue your journey</h3><p>Pick up where you want to grow.</p></div><Sparkles size={19}/></div><button className="action-row" onClick={()=>setPage("gap")}><span className="action-icon"><ScanSearch/></span><span><b>Review skill gaps</b><small>See skills to focus on next</small></span><ArrowRight/></button><button className="action-row" onClick={()=>setPage("learning")}><span className="action-icon"><GraduationCap/></span><span><b>Explore learning courses</b><small>Find resources for your target role</small></span><ArrowRight/></button><button className="action-row" onClick={()=>setPage("assistant")}><span className="action-icon"><Bot/></span><span><b>Ask your AI assistant</b><small>Get help with your learning plan</small></span><ArrowRight/></button></div>
          <div className="content-card"><div className="card-heading"><div><h3>Recent analyses</h3><p>Your previous syllabus assessments.</p></div><FileText size={19}/></div>{analyses.length?analyses.slice(0,4).map(a=><button className="history-row" key={a.analysis_id} onClick={async()=>{try{const d=await api(`/api/analysis/${a.analysis_id}`);setAnalysis(d.result);setAnalysisId(a.analysis_id);setRole(a.role);setPage("gap");}catch(e){setMessage(e.message);}}}><span><b>{a.role}</b><small>{a.filename}</small></span><strong>{a.coverage}%</strong></button>):<div className="empty-state"><FileText size={25}/><p>No analysis yet. Upload your syllabus to begin.</p></div>}</div></div>
        </div>}

        {page==="upload"&&<div className="view narrow-view"><div className="page-heading"><span className="eyebrow">GAPFINDER MODULE</span><h1>Analyse your syllabus</h1><p>Upload your college syllabus and choose the career role you want to explore.</p></div><div className="content-card upload-card"><div className="upload-illustration"><FileUp size={30}/></div><h2>Upload syllabus PDF</h2><p>Choose a text-based PDF file, up to 12 MB.</p><label className="file-drop"><input type="file" accept=".pdf,application/pdf" onChange={e=>setFile(e.target.files?.[0]||null)}/><FileUp size={22}/><b>{file?file.name:"Click to browse your PDF"}</b><small>{file?"Selected and ready to upload":"PDF format only · Max 12 MB"}</small></label><label className="field-label">Target career role<select value={role} onChange={e=>changeRole(e.target.value)}>{roles.map(r=><option key={r}>{r}</option>)}</select></label><button className="primary full" disabled={busy||!file} onClick={uploadAndAnalyze}>{busy?"Analysing syllabus…":"Upload & analyse syllabus"} <ArrowRight size={17}/></button><div className="privacy-note"><ShieldCheck size={16}/> Your analysis is stored in your account.</div></div></div>}

        {page==="gap"&&<div className="view"><div className="page-heading"><span className="eyebrow">GAPFINDER MODULE</span><h1>Skill gap analysis</h1><p>Compare syllabus topics with a starter skill profile for your selected role.</p></div>{analysis?<><div className="analysis-banner"><div><span className="hero-kicker">CAREER ROLE</span><h2>{analysis.role}</h2><p>{filename||"Your uploaded syllabus"}</p></div><div className="coverage-score"><b>{coverage}%</b><span>Skill coverage</span></div></div><div className="stat-grid three"><div className="stat-card"><span>Covered</span><b className="text-green">{analysis.covered_count}</b></div><div className="stat-card"><span>Partial</span><b className="text-orange">{analysis.partial_count}</b></div><div className="stat-card"><span>Missing</span><b className="text-red">{analysis.missing_count}</b></div></div><div className="content-card"><div className="card-heading"><div><h3>Skill-by-skill results</h3><p>Use missing and partial topics to plan your learning.</p></div><ChartNoAxesCombined/></div><div className="skill-list">{analysis.skill_results.map(s=><div className="skill-row" key={s.skill}><span>{s.skill}</span><span className={`status-pill ${s.status.toLowerCase()}`}>{s.status}</span></div>)}</div><p className="disclaimer">{analysis.note}</p><div className="button-row"><button className="secondary" onClick={()=>setPage("learning")}>Explore role courses <GraduationCap size={16}/></button><button className="primary" onClick={()=>setPage("roadmap")}>Build learning roadmap <ArrowRight size={16}/></button><button className="secondary" onClick={()=>window.print()}>Print report <FileText size={16}/></button></div></div></>:<div className="empty-panel"><ScanSearch size={38}/><h2>No skill analysis yet</h2><p>Upload your syllabus to see covered, partial and missing skills.</p><button className="primary" onClick={()=>setPage("upload")}>Upload syllabus <ArrowRight size={16}/></button></div>}</div>}

        {page==="learning"&&<div className="view"><div className="page-heading"><span className="eyebrow">LEARNING HUB</span><h1>Learn skills that move you forward.</h1><p>Explore learning resources curated around your target career role.</p></div><div className="learning-controls"><label className="field-label">Career role<select value={role} onChange={e=>changeRole(e.target.value)}>{roles.map(r=><option key={r}>{r}</option>)}</select></label><div className="search-field"><Search size={17}/><input value={courseSearch} onChange={e=>setCourseSearch(e.target.value)} placeholder="Search courses or skills"/></div><select className="filter-select" value={courseFilter} onChange={e=>setCourseFilter(e.target.value)}><option>All</option><option>Completed</option><option>Not completed</option></select></div><div className="course-grid">{filteredCourses.map(c=><article className="course-card" key={c.id}><div className="course-card-top"><div className="course-icon"><BookOpen/></div><span className="level-tag">{c.level}</span></div><h3>{c.title}</h3><p className="provider">{c.provider}</p><div className="course-skills"><small>SKILLS COVERED</small><p>{c.skills}</p></div><div className="course-foot"><span>{c.price}</span><span className={c.completed?"done-label":""}>{c.completed?"Completed":"Not completed"}</span></div><div className="course-buttons"><a href={c.url} target="_blank" rel="noreferrer">Explore course <ExternalLink size={14}/></a><button className={c.completed?"done-button":""} onClick={()=>toggleCourse(c)}>{c.completed?<CheckCircle2 size={15}/>:<Circle size={15}/>} {c.completed?"Completed":"Mark complete"}</button></div></article>)}</div>{!filteredCourses.length&&<div className="empty-panel"><BookOpen/><p>No courses match your search.</p></div>}<p className="disclaimer">Course suggestions link to external providers. Check current course details, pricing and certificate eligibility on the provider website.</p></div>}

        {page==="roadmap"&&<div className="view"><div className="page-heading"><span className="eyebrow">YOUR LEARNING PLAN</span><h1>Build your career roadmap</h1><p>Create a starter week-by-week plan for your chosen role.</p></div><div className="content-card roadmap-config"><label className="field-label">Target role<select value={role} onChange={e=>changeRole(e.target.value)}>{roles.map(r=><option key={r}>{r}</option>)}</select></label><div className="roadmap-fields"><label className="field-label">Duration<select value={weeks} onChange={e=>setWeeks(Number(e.target.value))}>{[4,6,8,10,12,16].map(n=><option key={n} value={n}>{n} weeks</option>)}</select></label><label className="field-label">Hours per week<select value={hours} onChange={e=>setHours(Number(e.target.value))}>{[3,4,6,8,10,12,15].map(n=><option key={n} value={n}>{n} hours</option>)}</select></label></div><button className="primary" onClick={makeRoadmap} disabled={busy}>{busy?"Creating…":"Generate roadmap"} <ArrowRight size={16}/></button></div>{roadmap.length>0&&<div className="roadmap-list">{roadmap.map(item=><article className="roadmap-item" key={item.week}><div className="week-marker">{String(item.week).padStart(2,"0")}</div><div><span className="eyebrow">WEEK {item.week} · {item.hours} HOURS</span><h3>{item.title}</h3><p>{item.task}</p><div className="topic-tags">{item.topics.map(t=><span key={t}>{t}</span>)}</div></div></article>)}</div>}</div>}

        {page==="assistant"&&<div className="view"><div className="page-heading"><span className="eyebrow">GapFinder AI CAREER ASSISTANT</span><h1>Your learning companion.</h1><p>Ask about careers, skills, courses, projects and study plans. Use the chat button in the bottom-right corner.</p></div><div className="assistant-feature"><div className="assistant-big-icon"><Bot size={34}/></div><div><h2>How can I help you today?</h2><p>Try asking one of these questions. The assistant uses your selected career role as context.</p></div></div><div className="prompt-grid">{["Create a beginner roadmap for my role","What skills are important for this career?","Suggest 3 portfolio projects","How should I prepare for interviews?"].map(q=><button key={q} onClick={()=>setPage("assistant") }><Sparkles size={17}/>{q}<ArrowRight size={16}/></button>)}</div><p className="disclaimer">Chat responses are guidance, not a guarantee of employment or certification. For generative responses, configure an OpenAI API key in the backend environment.</p></div>}
      </div>
    </main>
    <Chatbot role={role}/>
  </div>;
}

export default App;
