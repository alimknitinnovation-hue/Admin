// Shared Firebase Core Initialization (v3.0.0 Modular Architecture)
import {initializeApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {initializeAppCheck,ReCaptchaV3Provider,ReCaptchaEnterpriseProvider} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app-check.js";
import {initializeAuth,browserSessionPersistence} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getFirestore} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {getFunctions} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-functions.js";

export const APP_VERSION="3.0.0";
export const SCHEMA_VERSION="3.0.0";
export const ADMINS=["fund.sarder@gmail.com","alimknitinnovation@gmail.com"];

export const cfg={
  apiKey:"AIzaSyBmTUyAU6G3OADmoBkFLwDg7wXJHIW-SNs",
  authDomain:"alim-knit-bd-ltd.firebaseapp.com",
  projectId:"alim-knit-bd-ltd",
  storageBucket:"alim-knit-bd-ltd.firebasestorage.app",
  messagingSenderId:"697316766719",
  appId:"1:697316766719:web:d2fb434b6cab388e89edca"
};

export const APP_CHECK_CFG={
  enabled:false,
  provider:"v3",
  siteKey:""
};

if(location.hostname==="localhost"||location.hostname==="127.0.0.1"){
  self.FIREBASE_APPCHECK_DEBUG_TOKEN=true;
}

export const app=initializeApp(cfg);
export let appCheck=null;
if(APP_CHECK_CFG.enabled&&APP_CHECK_CFG.siteKey){
  appCheck=initializeAppCheck(app,{
    provider:APP_CHECK_CFG.provider==="enterprise"
      ?new ReCaptchaEnterpriseProvider(APP_CHECK_CFG.siteKey)
      :new ReCaptchaV3Provider(APP_CHECK_CFG.siteKey),
    isTokenAutoRefreshEnabled:true
  });
}

export const auth=initializeAuth(app,{persistence:browserSessionPersistence});
export const db=getFirestore(app);
export const auth2=initializeAuth(initializeApp(cfg,"sec"),{persistence:browserSessionPersistence});
export const functions=getFunctions(app);
