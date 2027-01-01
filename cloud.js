// PELIS🎥 · sincronización con Firebase (inicio de sesión con Google + Firestore)
const V="13.5.1",B=`https://www.gstatic.com/firebasejs/${V}/`;
const cfg=window.FIREBASE_CONFIG;
const whenReady=()=>window.PELIS&&window.PELIS.ready?Promise.resolve():new Promise(r=>window.addEventListener("pelis-ready",r,{once:true}));
if(cfg){
  const [{initializeApp},A,F]=await Promise.all([import(B+"firebase-app.js"),import(B+"firebase-auth.js"),import(B+"firebase-firestore.js")]);
  const app=initializeApp(cfg);
  const auth=A.getAuth(app);
  let db;try{db=F.initializeFirestore(app,{localCache:F.persistentLocalCache(),ignoreUndefinedProperties:true})}catch(_){db=F.getFirestore(app)}
  let DEV=localStorage.getItem("pelis.device");if(!DEV){DEV=Math.random().toString(36).slice(2);localStorage.setItem("pelis.device",DEV)}
  let ref=null,unsub=null,t=null,email=null;
  await whenReady();
  const P=window.PELIS;
  const clean=o=>JSON.parse(JSON.stringify(o)); // quita undefined
  async function pushNow(){
    if(!ref)return;const s=P.state();
    try{await F.setDoc(ref,{items:clean(s.items),rec:s.rec||"",tmdb:s.tmdb||"",dev:DEV,ts:F.serverTimestamp()});P.status({msg:"Sincronizado"})}
    catch(e){P.status({msg:navigator.onLine?"Error al sincronizar":"Sin conexión: se sincronizará"})}
  }
  window.cloud={
    push(){if(!ref)return;clearTimeout(t);P.status({msg:"Sincronizando…"});t=setTimeout(pushNow,800)},
    async login(){try{await A.signInWithPopup(auth,new A.GoogleAuthProvider())}catch(e){
      P.toast(e&&e.code==="auth/unauthorized-domain"?"Falta autorizar este dominio en Firebase (Authentication → Settings)":e&&e.code==="auth/popup-blocked"?"El navegador ha bloqueado la ventana de inicio de sesión":"No se pudo iniciar sesión")}},
    async logout(){await A.signOut(auth);P.toast("Sesión cerrada. La lista sigue guardada en este dispositivo")},
  };
  P.status({on:true,user:null});
  A.onAuthStateChanged(auth,async u=>{
    if(unsub){unsub();unsub=null}ref=null;
    if(!u){email=null;P.status({user:null});return}
    email=u.email||"tu cuenta";P.status({user:email,msg:"Conectando…"});
    const r=F.doc(db,"users",u.uid);
    try{
      const snap=await F.getDoc(r);
      ref=r;
      if(!snap.exists()){await pushNow();P.toast("Tu lista se ha guardado en tu cuenta")}
      else{P.apply(snap.data());P.status({msg:"Sincronizado"});P.toast("Lista cargada desde tu cuenta")}
    }catch(e){P.status({msg:"Error al conectar con la nube"});return}
    unsub=F.onSnapshot(r,s=>{
      if(s.metadata.hasPendingWrites||!s.exists())return;
      const d=s.data();if(d.dev===DEV)return;
      P.apply(d);P.status({msg:"Sincronizado"});
    });
  });
}
