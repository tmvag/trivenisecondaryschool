import { useEffect, useMemo, useState } from "react";
import { GoogleAuthProvider, onAuthStateChanged, signInWithEmailAndPassword, signInWithPopup, signOut } from "firebase/auth";
import { addDoc, collection, deleteDoc, doc, getDocs, onSnapshot, query, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { getDownloadURL, ref, uploadBytesResumable, deleteObject } from "firebase/storage";
import { auth, db, storage, firebaseReady, firebaseMissingKeys } from "../firebase.js";
import "./AdminPanel.css";
import { school, slides, galleryAlbums, notices, navigation } from "../data.js";
import { teachers } from "../teachers.js";
import { faculties } from "../facultyData.js";

const sections = [
  { id:"overview", label:"Dashboard", icon:"▦" },
  { id:"siteSettings", label:"School information", icon:"⚙", collection:"siteSettings", description:"School identity, contact details, location and visual branding." },
  { id:"aboutPage", label:"About page", icon:"▣", collection:"siteSettings", description:"Edit the school's introduction, history, campus image and about-page content." },
  { id:"principalPage", label:"Principal page", icon:"♙", collection:"siteSettings", description:"Manage the principal's name, portrait, message and profile details." },
  { id:"contactPage", label:"Contact page", icon:"✉", collection:"siteSettings", description:"Manage office contact details, address, map and public enquiry information." },
  { id:"navigation", label:"Website navigation", icon:"☷", collection:"navigation", description:"Edit the public website menu labels and page destinations." },
  { id:"slides", label:"Homepage slides", icon:"▣", collection:"slides", description:"Hero banners, images, headings and call-to-action links." },
  { id:"programs", label:"Programs & faculties", icon:"▤", collection:"programs", description:"Academic programs, faculties, descriptions and learning levels." },
  { id:"teachers", label:"Teachers & staff", icon:"♙", collection:"teachers", description:"Faculty profiles, designations, contact information and portraits." },
  { id:"notices", label:"Notice board", icon:"▧", collection:"notices", description:"Publish, edit and remove announcements and downloadable notices." },
  { id:"galleryAlbums", label:"Gallery albums", icon:"▧", collection:"galleryAlbums", description:"Create event albums and manage their photographs." },
  { id:"documents", label:"Documents", icon:"▤", collection:"documents", description:"Upload circulars, prospectuses, forms, PDFs and school files." },
  { id:"media", label:"Media library", icon:"▧", collection:"media", description:"Upload and organize images and files stored in Firebase Storage." },
  { id:"admissions", label:"Admissions", icon:"✎", collection:"admissions", description:"Admission information, application links and downloadable forms." },
  { id:"messages", label:"Enquiries", icon:"✉", collection:"messages", description:"Review messages and enquiries submitted by visitors." },
  { id:"admins", label:"Administrators", icon:"♙", collection:"admins", description:"Administrator directory. User accounts are managed in Firebase Authentication." }
];

const emptyRecord = { title:"", label:"", name:"", order:"", primaryColor:"", darkColor:"", accentColor:"", to:"", description:"", category:"", date:"", isoDate:"", imageUrl:"", photo:"", link:"", slug:"", level:"", designation:"", location:"", phone:"", email:"", profileId:"", formUrl:"", fileUrl:"", fileName:"", address:"", shortAddress:"", schoolCode:"", phoneLink:"", mapUrl:"", principal:"", principalTitle:"", principalMessage:"", nepaliName:"", logoUrl:"", aboutImage:"", principalPhoto:"", admissionsImage:"", innerPageHeroImage:"", status:"published", content:"" };
const dateLabel = (value) => value?.toDate ? value.toDate().toLocaleDateString() : value ? new Date(value).toLocaleDateString() : "—";

function Login() {
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  async function signInWithGoogle() {
    setBusy(true); setError("");
    try { const provider = new GoogleAuthProvider(); provider.setCustomParameters({ prompt: "select_account" }); await signInWithPopup(auth, provider); }
    catch (err) { setError(err.code === "auth/popup-closed-by-user" ? "Google sign-in was cancelled." : err.code === "auth/unauthorized-domain" ? "Add this website domain to Firebase Authentication → Settings → Authorized domains." : err.message); }
    finally { setBusy(false); }
  }
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError("");
    try { await signInWithEmailAndPassword(auth,email.trim(),password); }
    catch (err) { setError(err.code === "auth/invalid-credential" ? "Email or password is incorrect." : err.message); }
    finally { setBusy(false); }
  }
  return <div className="admin-login"><div className="admin-login__visual"><div className="admin-login__brand"><span>TS</span><div><b>TRIVENI</b><small>SECONDARY SCHOOL</small></div></div><div className="admin-login__message"><span>THE SCHOOL MANAGEMENT HUB</span><h1>Everything your school needs, in one place.</h1><p>Manage website content, announcements, media and school information from a secure workspace.</p><div className="admin-login__orb admin-login__orb--one"/><div className="admin-login__orb admin-login__orb--two"/></div><small className="admin-login__copyright">TRIVENI SECONDARY SCHOOL · ADMINISTRATION</small></div><form className="admin-login__form" onSubmit={submit}><div className="admin-login__form-inner"><span className="admin-kicker">WELCOME BACK</span><h2>Admin sign in</h2><p>Continue securely with your school Google account.</p><button type="button" className="admin-primary-button" disabled={busy} onClick={signInWithGoogle}>{busy?"Connecting…":"Continue with Google"} <span>↗</span></button><div className="admin-login-divider"><span>OR USE EMAIL AND PASSWORD</span></div><label>Email address<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="admin@school.edu.np"/></label><label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password"/></label>{error&&<div className="admin-error">{error}</div>}<button className="admin-primary-button" disabled={busy}>{busy?"Signing in…":"Sign in to dashboard"} <span>→</span></button><small>Your session is protected by Firebase Authentication.</small></div></form></div>;
}

const editorGroups = {
  siteSettings: [
    { title:"School identity", fields:[["name","School name"],["nepaliName","Nepali school name"],["description","School description","textarea"],["logoUrl","School logo URL"],["schoolCode","School code"]] },
    { title:"Contact & location", fields:[["phone","Office phone"],["phoneLink","Phone link"],["email","School email"],["address","Full address","textarea"],["shortAddress","Short address"],["mapUrl","Google Maps URL"]] },
    { title:"Homepage & page imagery", fields:[["principal","Principal name"],["principalTitle","Principal title"],["principalMessage","Principal message","textarea"],["principalPhoto","Principal portrait URL"],["aboutImage","About school image URL"],["admissionsImage","Admissions image URL"],["innerPageHeroImage","Inner-page banner URL"]] },
    { title:"Brand appearance", fields:[["primaryColor","Primary green"],["darkColor","Dark green"],["accentColor","Accent color"]] }
  ],
  aboutPage: [{title:"About our school",fields:[["name","School name"],["description","About introduction","textarea"],["aboutImage","About page / campus image URL"],["address","School address","textarea"],["schoolCode","School code"]]}],
  principalPage: [{title:"Principal's profile",fields:[["principal","Principal name"],["principalTitle","Principal designation"],["principalPhoto","Principal portrait URL"],["principalMessage","Principal message","textarea"]]}],
  contactPage: [{title:"Contact information",fields:[["phone","Office phone"],["phoneLink","Phone link"],["email","School email"],["address","Full address","textarea"],["shortAddress","Short address"],["mapUrl","Google Maps URL"]]}],
  navigation: [{title:"Menu item",fields:[["label","Navigation label"],["to","Page path"],["order","Display order"]]}],
  slides: [{title:"Homepage banner",fields:[["eyebrow","Eyebrow text"],["title","Main heading"],["highlight","Highlighted heading"],["description","Description","textarea"],["image","Banner image URL"],["imageUrl","Alternative image URL"],["buttonLabel","Button label"],["buttonLink","Button link"],["order","Display order"]]}],
  programs: [{title:"Academic program",fields:[["title","Program name"],["category","Program category"],["classes","Grades / classes"],["level","Level"],["description","Program description","textarea"],["icon","Icon / number"],["imageUrl","Program image URL"],["order","Display order"]]}],
  teachers: [{title:"Teacher profile",fields:[["name","Teacher name"],["designation","Designation"],["level","Teaching level / subject"],["email","Email"],["phone","Phone"],["photo","Portrait URL"],["imageUrl","Alternative portrait URL"],["description","Profile biography","textarea"],["order","Display order"]]}],
  notices: [{title:"School announcement",fields:[["title","Notice title"],["slug","URL slug"],["category","Notice category"],["date","Display date"],["isoDate","Date (YYYY-MM-DD)"],["description","Short summary","textarea"],["content","Full notice content","textarea"],["fileUrl","Attachment / PDF URL"],["fileName","Attachment name"]]}],
  galleryAlbums: [{title:"Photo album",fields:[["title","Album title"],["category","Album category"],["description","Album description","textarea"],["coverImage","Cover image URL"],["photos","Photos (use Advanced JSON for photo arrays)","textarea"],["order","Display order"]]}],
  documents: [{title:"Public document",fields:[["title","Document title"],["category","Document category"],["description","Description","textarea"],["fileName","File name"],["fileUrl","Download URL"],["url","Alternative file URL"],["date","Publication date"]]}],
  admissions: [{title:"Admissions information",fields:[["title","Section title"],["description","Introduction","textarea"],["content","Admission details","textarea"],["formUrl","Application form URL"],["fileUrl","Prospectus / PDF URL"],["imageUrl","Image URL"],["status","Publication status"]]}],
  media: [{title:"Media file details",fields:[["title","File title"],["description","Caption","textarea"],["category","Media category"],["url","File URL"],["storagePath","Storage path"]]}],
  messages: [{title:"Enquiry details",fields:[["name","Sender name"],["email","Sender email"],["phone","Phone"],["message","Message","textarea"]]}],
  admins: [{title:"Administrator access",fields:[["email","Google account email"],["role","Role"],["active","Active (true / false)"]]}]
};

function Editor({ initial, onSave, onClose, saving, sectionId, onUploadFiles }) {
  const [record,setRecord] = useState({...emptyRecord,...initial});
  const [jsonMode,setJsonMode] = useState(false);
  const [jsonText,setJsonText] = useState(JSON.stringify({...emptyRecord,...initial},null,2));
  const [error,setError] = useState("");
  const [fileBusy,setFileBusy] = useState(false);
  const [fileProgress,setFileProgress] = useState(0);
  const groups = editorGroups[sectionId] || [{title:"Content details",fields:[["title","Title"],["description","Description","textarea"],["content","Full content","textarea"]]}];
  const complexKeys = ["photos","article","items","links","images"];
  const update = (key,value) => setRecord(current=>({...current,[key]:value}));
  async function attachLocalFiles(fileList) {
    const files=Array.from(fileList||[]); if(!files.length)return;
    setFileBusy(true);setFileProgress(0);setError("");
    try {
      const category=sectionId==="galleryAlbums"?"images":sectionId==="notices"?"notice-attachments":"images";
      const uploaded=await onUploadFiles(files,category,(progress)=>setFileProgress(progress));
      if(sectionId==="galleryAlbums") {
        const additions=uploaded.filter(item=>item.mimeType?.startsWith("image/")).map(item=>({src:item.url,alt:item.name,title:item.name}));
        if(additions.length!==uploaded.length)throw new Error("Photo albums accept image files only.");
        setRecord(current=>({...current,photos:[...(Array.isArray(current.photos)?current.photos:[]),...additions],coverImage:current.coverImage||additions[0]?.src}));
      } else if(sectionId==="notices") {
        const image=uploaded.find(item=>item.mimeType?.startsWith("image/"));
        const document=uploaded.find(item=>item.mimeType==="application/pdf"||!item.mimeType?.startsWith("image/"));
        setRecord(current=>({...current,...(image?{imageUrl:image.url}:{}),...(document?{fileUrl:document.url,fileName:document.name}:{})}));
      } else if(sectionId==="documents") {
        const file=uploaded[0]; if(file)setRecord(current=>({...current,fileUrl:file.url,url:file.url,fileName:file.name,title:current.title||file.name}));
      } else {
        const file=uploaded[0]; if(file)setRecord(current=>({...current,imageUrl:file.url,url:file.url}));
      }
    } catch(err){setError("Upload failed: "+err.message);}
    finally{setFileBusy(false);setFileProgress(0);}
  }
  return <div className="admin-modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}}>
    <form className="admin-editor admin-editor--section" onSubmit={e=>{e.preventDefault();try{const value=jsonMode?JSON.parse(jsonText):{...record};if(!jsonMode){for(const key of ["photos","article","items","links","images"]){if(typeof value[key]==="string"&&value[key].trim()){try{value[key]=JSON.parse(value[key]);}catch{throw new Error("The "+key+" field must contain valid JSON.");}}}}onSave(value);}catch(err){setError("Please check your JSON: "+err.message);}}}>
      <div className="admin-editor__head"><div><span className="admin-kicker">{sectionId.replace(/([A-Z])/g," $1").toUpperCase()} MANAGEMENT</span><h2>{initial?.id?"Edit":"Create"} {sectionId==="teachers"?"teacher profile":sectionId==="notices"?"notice":sectionId==="galleryAlbums"?"gallery album":sectionId==="slides"?"homepage slide":"item"}</h2><p>Changes are saved to Firebase and synchronized to connected website pages.</p></div><button type="button" onClick={onClose} aria-label="Close">×</button></div>
      <div className="admin-editor__mode"><button type="button" className={!jsonMode?"active":""} onClick={()=>setJsonMode(false)}>Guided editor</button><button type="button" className={jsonMode?"active":""} onClick={()=>{setJsonText(JSON.stringify(record,null,2));setJsonMode(true);}}>Advanced JSON</button></div>
      {jsonMode?<textarea className="admin-json-editor" value={jsonText} onChange={e=>setJsonText(e.target.value)} spellCheck="false"/>:
        <div className="admin-editor-groups">{groups.map((group,index)=><section className="admin-editor-group" key={group.title}><div className="admin-editor-group__title"><span>{String(index+1).padStart(2,"0")}</span><h3>{group.title}</h3></div><div className="admin-editor__fields">{group.fields.map(([key,label,type])=><label key={key} className={type==="textarea"||complexKeys.includes(key)?"wide":""}>{label}{type==="textarea"||complexKeys.includes(key)?<textarea rows={key==="content"||key==="photos"?5:3} value={typeof record[key]==="string"?record[key]:record[key]?JSON.stringify(record[key],null,2):""} onChange={e=>update(key,e.target.value)}/>:<input type={key==="email"?"email":"text"} value={record[key]===undefined?"":String(record[key])} onChange={e=>update(key,key==="order"?Number(e.target.value):key==="active"?e.target.value==="true":e.target.value)} placeholder={label}/>}</label>)}</div></section>)}
          <section className="admin-editor-group"><div className="admin-editor-group__title"><span>✓</span><h3>Publishing</h3></div><div className="admin-editor__fields"><label>Status<select value={record.status||"published"} onChange={e=>update("status",e.target.value)}><option value="published">Published — visible on website</option><option value="draft">Draft — hidden from public</option><option value="archived">Archived</option></select></label></div></section>
        </div>}
      {(sectionId==="galleryAlbums"||sectionId==="notices"||sectionId==="documents"||sectionId==="slides"||sectionId==="teachers"||sectionId==="siteSettings"||sectionId==="aboutPage"||sectionId==="principalPage")&&<section className="admin-editor-group admin-local-upload"><div className="admin-editor-group__title"><span>⇧</span><h3>{sectionId==="galleryAlbums"?"Add multiple album photos":sectionId==="notices"?"Attach notice image or PDF": "Upload from your device"}</h3></div><p>{sectionId==="galleryAlbums"?"Select multiple images together. They are uploaded to Firebase Storage and appended to this album.":sectionId==="notices"?"Choose an image and/or PDF directly from your computer. The image and downloadable attachment will be linked to this notice.":"Choose a local file to upload to Firebase Storage and use its URL in this record."}</p><label className="admin-local-upload__picker">＋ Choose {sectionId==="galleryAlbums"?"photos":sectionId==="notices"?"image / PDF":"file(s)"}<input type="file" multiple={sectionId==="galleryAlbums"||sectionId==="notices"} accept={sectionId==="galleryAlbums"?"image/*":sectionId==="notices"?"image/*,application/pdf":sectionId==="documents"?"*/*":"image/*"} disabled={fileBusy||saving} onChange={e=>{attachLocalFiles(e.target.files);e.target.value="";}}/></label>{fileBusy&&<div className="admin-progress"><span style={{width:fileProgress+"%"}}/>{fileProgress}% · Uploading to Firebase</div>}{sectionId==="galleryAlbums"&&<small>{Array.isArray(record.photos)?record.photos.length:0} photos currently in this album</small>}</section>}{error&&<p className="admin-error">{error}</p>}<div className="admin-editor__actions"><button type="button" className="admin-quiet-button" onClick={onClose}>Cancel</button><button className="admin-primary-button" disabled={saving||fileBusy}>{saving?"Saving to Firebase…":fileBusy?"Uploading files…":"Save & sync changes"}</button></div>
    </form>
  </div>;
}

export default function AdminPanel() {
  const [user,setUser] = useState(null);
  const [authReady,setAuthReady] = useState(false);
  const [authorized,setAuthorized] = useState(false);
  const [accessError,setAccessError] = useState("");
  const [active,setActive] = useState("overview");
  const [records,setRecords] = useState([]);
  const [allCounts,setAllCounts] = useState({});
  const [loading,setLoading] = useState(false);
  const [editor,setEditor] = useState(null);
  const [saving,setSaving] = useState(false);
  const [search,setSearch] = useState("");
  const [notice,setNotice] = useState("");
  const [uploadProgress,setUploadProgress] = useState(0);
  const [uploading,setUploading] = useState(false);
  const [mobileNav,setMobileNav] = useState(false);
  const [uploadCategory,setUploadCategory] = useState("images");
  const [uploadDescription,setUploadDescription] = useState("");
  const [seedBusy,setSeedBusy] = useState(false);
  const section = sections.find(item=>item.id===active)||sections[0];

  useEffect(()=>{
    if(!firebaseReady)return undefined;
    return onAuthStateChanged(auth,async current=>{
    setUser(current); setAuthReady(true); setAuthorized(false); setAccessError("");
    if(!current)return;
    try {
      const { getDoc } = await import("firebase/firestore");
      const adminRef = doc(db,"admins",current.uid);
      let adminDoc = await getDoc(adminRef);
      // The designated school owner can bootstrap their own first admin record after verified Google sign-in.
      if (!adminDoc.exists() && current.email?.toLowerCase() === "tmvag.edu.np@gmail.com" && current.emailVerified) {
        await setDoc(adminRef,{active:true,email:current.email,role:"admin",createdAt:serverTimestamp()});
        adminDoc = await getDoc(adminRef);
      }
      if(adminDoc.exists() && adminDoc.data().active === true) setAuthorized(true);
      else { setAccessError("This Google account is not registered as an active school administrator. Ask the school project owner to authorize "+(current.email||"this account")+"."); }
    } catch(err) { setAccessError(err.message); }
    });
  },[]);

  useEffect(()=>{
    if(!authorized)return;
    const unsubs = sections.filter(s=>s.collection).map(s=>onSnapshot(collection(db,s.collection),snap=>setAllCounts(prev=>({...prev,[s.id]:snap.size})),()=>{}));
    return ()=>unsubs.forEach(unsub=>unsub());
  },[authorized]);

  useEffect(()=>{
    if(!authorized||!section.collection)return;
    setLoading(true); setSearch("");
    const q = query(collection(db,section.collection));
    return onSnapshot(q,snap=>{setRecords(snap.docs.map(d=>({id:d.id,...d.data()})));setLoading(false);},err=>{setNotice(err.message);setLoading(false);});
  },[authorized,active]);

  const filtered = useMemo(()=>records.filter(item=>JSON.stringify(item).toLowerCase().includes(search.toLowerCase())),[records,search]);
  const totalItems = Object.values(allCounts).reduce((sum,n)=>sum+n,0);
  async function syncCodeContent(showResult = true) {
    if(!user)return;
    setSeedBusy(true);
    try {
      // Import every code-defined item that is not already represented in Firebase.
      // Existing Firebase records are never overwritten, so admin edits remain safe.
      const starter = { slides, programs:faculties, teachers, notices, galleryAlbums, navigation };
      let added = 0;
      for (const [name,items] of Object.entries(starter)) {
        const existing = await getDocs(collection(db,name));
        const current = existing.docs.map(item=>({id:item.id,...item.data()}));
        const identity = (item) => {
          if(item.slug)return "slug:"+String(item.slug).trim().toLowerCase();
          if(item.profileId!==undefined && item.profileId!==null)return "profile:"+String(item.profileId);
          const label=item.title||item.name||item.label||item.to||"";
          return "label:"+String(label).trim().toLowerCase().replace(/\\s+/g," ");
        };
        const known = new Set(current.map(identity));
        for (const [index,item] of items.entries()) {
          const key=identity(item);
          if(!key || known.has(key))continue;
          await addDoc(collection(db,name),{...item,...(name==="navigation"?{order:index}:{}),status:"published",createdAt:serverTimestamp(),createdBy:user.uid,source:"website-code"});
          known.add(key);
          added++;
        }
      }
      const settings = await getDocs(collection(db,"siteSettings"));
      if(settings.empty) {
        await setDoc(doc(db,"siteSettings","main"),{...school,status:"published",createdAt:serverTimestamp(),createdBy:user.uid,source:"website-code"});
        added++;
      }
      if(showResult)setNotice(added ? added+" existing website information item(s) synchronized to the admin panel. Previously saved Firebase content was kept." : "All code-based website information is already available in the admin panel. Nothing needed to be re-entered.");
    } catch(err) { if(showResult)setNotice("Content sync failed: "+err.message); }
    finally { setSeedBusy(false); }
  }

  async function importStarterContent() {
    if(!window.confirm("Sync all existing website code data into the admin panel? Existing Firebase records and admin edits will be preserved."))return;
    await syncCodeContent(true);
  }

  useEffect(()=>{
    if(!authorized || !user)return;
    // Automatically make the current website's pre-existing code content editable
    // the first time an administrator opens the panel, and fill any later missing items.
    syncCodeContent(false);
  },[authorized,user?.uid]);

  async function saveRecord(value) {
    setSaving(true);
    try {
      const payload={...value,updatedAt:serverTimestamp(),updatedBy:user.uid};
      delete payload.id;
      if(section.collection==="siteSettings" && !editor.id) await setDoc(doc(db,"siteSettings","main"),{...payload,createdAt:serverTimestamp(),createdBy:user.uid});
      else if(editor.id) await updateDoc(doc(db,section.collection,editor.id),payload);
      else await addDoc(collection(db,section.collection),{...payload,createdAt:serverTimestamp(),createdBy:user.uid});
      setEditor(null);setNotice("Changes saved successfully.");
    } catch(err){setNotice("Could not save: "+err.message);}
    finally{setSaving(false);}
  }
  async function removeRecord(item) {
    if(!window.confirm("Permanently delete “"+(item.title||item.name||item.id)+"”?"))return;
    try{await deleteDoc(doc(db,section.collection,item.id));setNotice("Item deleted.");}
    catch(err){setNotice("Delete failed: "+err.message);}
  }
  async function uploadFiles(files, categoryOverride, onProgress) {
    if(!files?.length)return [];
    const category=categoryOverride||uploadCategory;
    setUploading(true);setUploadProgress(0);
    try {
      const uploaded=[];
      for(let i=0;i<files.length;i++){
        const file=files[i];const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,"-");
        const path="school-media/"+category+"/"+Date.now()+"-"+i+"-"+safeName;
        let url;
        try {
          const task=uploadBytesResumable(ref(storage,path),file,{contentType:file.type||"application/octet-stream"});
          url=await new Promise((resolve,reject)=>task.on("state_changed",s=>{const progress=Math.round(((i+s.bytesTransferred/s.totalBytes)/files.length)*100);setUploadProgress(progress);onProgress?.(progress);},reject,async()=>{try{resolve(await getDownloadURL(task.snapshot.ref));}catch(error){reject(error);}}));
        } catch(error) {
          const code=error?.code||"storage/unknown";
          const hints={
            "storage/unauthorized":"Firebase Storage rejected this upload. Publish firebase/storage.rules and confirm admins/"+user.uid+" exists in Firestore with active (Boolean) true.",
            "storage/bucket-not-found":"The configured Firebase Storage bucket does not exist yet. Initialize Storage in Firebase Console → Storage, and confirm the bucket name matches src/firebase.js.",
            "storage/project-not-found":"The Firebase project or Storage bucket configuration is incorrect.",
            "storage/quota-exceeded":"The Firebase Storage quota has been exceeded.",
            "storage/canceled":"The upload was cancelled.",
            "storage/retry-limit-exceeded":"The upload failed after repeated network retries. Check your internet connection and try again.",
            "storage/invalid-checksum":"The uploaded file failed its integrity check. Try uploading it again."
          };
          throw new Error((hints[code]||("Firebase Storage error ("+code+"). "+(error?.message||"Check the Storage bucket, deployed Storage rules and network connection.")))+(error?.serverResponse?" Server response: "+error.serverResponse:""));
        }
        uploaded.push({name:file.name,url,storagePath:path,mimeType:file.type,size:file.size});
        try {
          await addDoc(collection(db,"media"),{title:file.name,description:uploadDescription,category,url,storagePath:path,mimeType:file.type,size:file.size,status:"published",createdAt:serverTimestamp(),createdBy:user.uid});
          if(category==="documents" || category==="forms") await addDoc(collection(db,"documents"),{title:file.name,fileName:file.name,fileUrl:url,url,description:uploadDescription,category,mimeType:file.type,size:file.size,status:"published",createdAt:serverTimestamp(),createdBy:user.uid});
        } catch(error) {
          throw new Error("The file reached Firebase Storage, but its Media Library record could not be saved to Firestore. Check firebase/firestore.rules. "+(error?.code||"")+" "+(error?.message||""));
        }
      }
      setNotice("Upload complete. Files are saved in Firebase Storage and listed in Media Library.");
      return uploaded;
    }catch(err){setNotice("Upload failed: "+err.message);throw err;}
    finally{setUploading(false);setUploadProgress(0);}
  }
  async function deleteMedia(item) {
    if(!window.confirm("Delete this file from Firebase Storage and the media library?"))return;
    try{if(item.storagePath)await deleteObject(ref(storage,item.storagePath));await deleteDoc(doc(db,"media",item.id));setNotice("Media deleted.");}
    catch(err){setNotice("Could not delete media: "+err.message);}
  }

  if(!firebaseReady)return <div className="admin-setup"><div className="admin-setup__card"><span className="admin-setup__icon">⚡</span><span className="admin-kicker">FIREBASE CONNECTION REQUIRED</span><h1>Connect your Firebase project</h1><p>The admin interface is ready, but it needs your Firebase web app configuration before sign-in, database and uploads can work.</p><ol>{firebaseMissingKeys.map(key=><li key={key}><code>{key}</code></li>)}</ol><p>Add these values as environment variables in your hosting provider and local <code>.env</code> file. Never commit private service-account keys.</p><a href="https://console.firebase.google.com/" target="_blank" rel="noreferrer">Open Firebase Console ↗</a></div></div>;
  if(!authReady)return <div className="admin-loading">Loading secure administration…</div>;
  if(!user)return <Login/>;
  if(!authorized)return <div className="admin-loading"><div><strong>Administrator access required</strong><p>{accessError||"Checking administrator access…"}</p><button className="admin-primary-button" onClick={()=>signOut(auth)}>Sign out</button></div></div>;

  return <div className="admin-shell">
    <aside className={"admin-sidebar"+(mobileNav?" is-open":"")}><div className="admin-sidebar__brand"><span className="admin-logo">TS</span><div><b>TRIVENI</b><small>ADMIN PORTAL</small></div><button className="admin-mobile-close" onClick={()=>setMobileNav(false)}>×</button></div><div className="admin-sidebar__label">WORKSPACE</div><nav>{sections.map(item=><button key={item.id} className={active===item.id?"is-active":""} onClick={()=>{setActive(item.id);setMobileNav(false);}}><span className="admin-nav-icon">{item.icon}</span><span>{item.label}</span>{item.collection&&<small>{allCounts[item.id]||0}</small>}</button>)}</nav><div className="admin-sidebar__bottom"><div className="admin-user"><span>{(user.email||"A").slice(0,1).toUpperCase()}</span><div><b>{user.email}</b><small>School administrator</small></div></div><button className="admin-logout" onClick={()=>signOut(auth)}>↪ Sign out</button></div></aside>
    <main className="admin-main"><header className="admin-topbar"><button className="admin-menu-toggle" onClick={()=>setMobileNav(true)}>☰</button><div><span>TRIVENI SECONDARY SCHOOL</span><b>{section.label}</b></div><div className="admin-topbar__right"><a href="/" target="_blank" rel="noreferrer">View website ↗</a><span className="admin-online"><i/> Firebase connected · Live sync</span></div></header>
      <div className="admin-content">{notice&&<div className="admin-toast"><span>{notice}</span><button onClick={()=>setNotice("")}>×</button></div>}
      {active==="overview"?<><div className="admin-welcome"><div><span className="admin-kicker">SCHOOL CONTROL CENTRE</span><h1>Good day, Administrator <span>✦</span></h1><p>Manage your school website, content and digital resources from one place.</p></div><div className="admin-welcome__actions"><button className="admin-secondary-button" onClick={importStarterContent} disabled={seedBusy}>{seedBusy?"Importing…":"↥ Import current website content"}</button><div className="admin-welcome__date">{new Date().toLocaleDateString(undefined,{weekday:"long",day:"numeric",month:"long",year:"numeric"})}</div></div></div><div className="admin-stats"><article className="stat-card stat-card--violet"><span>▤</span><div><small>CONTENT ITEMS</small><strong>{totalItems}</strong><em>Across your website</em></div></article><article className="stat-card stat-card--blue"><span>▧</span><div><small>MEDIA FILES</small><strong>{allCounts.media||0}</strong><em>Stored in Firebase</em></div></article><article className="stat-card stat-card--orange"><span>▣</span><div><small>PUBLISHED NOTICES</small><strong>{allCounts.notices||0}</strong><em>School announcements</em></div></article><article className="stat-card stat-card--green"><span>♙</span><div><small>TEACHERS & STAFF</small><strong>{allCounts.teachers||0}</strong><em>Faculty directory</em></div></article></div><div className="admin-home-grid"><section className="admin-panel-card"><div className="admin-panel-card__heading"><div><span className="admin-kicker">QUICK ACCESS</span><h2>Manage your website</h2></div></div><div className="admin-quick-grid">{sections.filter(s=>s.collection&&s.id!=="admins").slice(0,9).map(item=><button key={item.id} onClick={()=>setActive(item.id)}><span>{item.icon}</span><b>{item.label}</b><small>{allCounts[item.id]||0} items</small><i>↗</i></button>)}</div></section><section className="admin-panel-card admin-tips"><span className="admin-tips__icon">✦</span><span className="admin-kicker">YOUR DIGITAL CAMPUS</span><h2>One place for every update.</h2><p>Upload photos, publish notices and maintain school information. Your team can manage the content from any device.</p><button onClick={()=>setActive("media")}>Open media library ↗</button></section></div></>:<><div className="admin-page-heading"><div><span className="admin-kicker">CONTENT & WEBSITE MANAGEMENT</span><h1>{section.label}</h1><p>{section.description}</p></div>{section.id!=="media"&&section.id!=="admins"&&section.id!=="messages"&&<button className="admin-primary-button" onClick={()=>setEditor(section.collection==="siteSettings"?{...(records[0]||school)}: {})}>{section.collection==="siteSettings"?"✎ Edit page content":"＋ Add new"}</button>}</div>
      {active==="media"&&<section className="admin-upload-card"><div><span className="admin-upload-icon">⇧</span><div><h2>Upload files to Firebase Storage</h2><p>Images, PDF, Word documents and other school resources. Multiple files are supported.</p></div></div><div className="admin-upload-controls"><label>File category<select value={uploadCategory} onChange={e=>setUploadCategory(e.target.value)}><option value="images">Images & photographs</option><option value="documents">Documents & PDFs</option><option value="forms">Forms</option><option value="videos">Videos</option><option value="other">Other files</option></select></label><label>Caption / description<input value={uploadDescription} onChange={e=>setUploadDescription(e.target.value)} placeholder="Optional description"/></label><label className="admin-file-picker">＋ Choose files<input type="file" multiple onChange={e=>uploadFiles(e.target.files)} disabled={uploading}/></label></div>{uploading&&<div className="admin-progress"><span style={{width:uploadProgress+"%"}}/>{uploadProgress}%</div>}</section>}
      <section className="admin-panel-card admin-records"><div className="admin-records__toolbar"><div><h2>{section.id==="media"?"Uploaded files":section.id==="admins"?"Administrator accounts":"All "+section.label.toLowerCase()}</h2><span>{filtered.length} records</span></div><input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search records…"/></div>{loading?<div className="admin-empty">Loading records…</div>:filtered.length?<div className="admin-record-list">{filtered.map(item=><article className="admin-record" key={item.id}>{item.url&&<img src={item.url} alt="" />}{!item.url&&<span className="admin-record__icon">{section.icon}</span>}<div className="admin-record__details"><b>{item.title||item.name||item.email||item.id}</b><p>{item.description||item.category||item.role||item.url||"No description provided"}</p><small>{item.status||"Record"} · Updated {dateLabel(item.updatedAt||item.createdAt)}</small></div><div className="admin-record__actions">{item.url&&<><a href={item.url} target="_blank" rel="noreferrer">Open ↗</a><button onClick={()=>{navigator.clipboard?.writeText(item.url);setNotice("File URL copied. Paste it into the content editor.");}}>Copy URL</button></>}{active==="media"?<button onClick={()=>deleteMedia(item)}>Delete</button>:active==="admins"?<span>Manage in Firebase Auth</span>:<><button onClick={()=>setEditor(item)}>Edit</button><button className="danger" onClick={()=>removeRecord(item)}>Delete</button></>}</div></article>)}</div>:<div className="admin-empty"><span>{section.icon}</span><h3>No records yet</h3><p>Add your first item here. Content can be edited at any time.</p>{active!=="media"&&active!=="admins"&&<button className="admin-primary-button" onClick={()=>setEditor({})}>＋ Create first item</button>}</div>}</section></>}
      </div>
    </main>
    {editor&&<Editor initial={editor} sectionId={section.id} saving={saving} onClose={()=>setEditor(null)} onSave={saveRecord} onUploadFiles={uploadFiles}/>}
  </div>;
}
