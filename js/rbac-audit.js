// Enterprise RBAC, Immutable Audit Logging & System Metadata (v3.0.0)
import {collection,doc,addDoc,getDoc,getDocs,setDoc,query,orderBy,limit} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {db,auth,APP_VERSION,SCHEMA_VERSION} from "./firebase-core.js";

export const DEFAULT_ROLES={
  super_admin:{
    id:"super_admin",
    name:"Super Administrator",
    description:"Full control over databases, users, roles, security, backups and audit logs",
    permissions:{
      canReadCatalog:true,canCreateRecord:true,canEditRecord:true,canDeleteRecord:true,
      canManageUsers:true,canManageDatabases:true,canManageSettings:true,canToggleMaintenance:true,
      canBackupRestore:true,canViewAuditLogs:true
    }
  },
  editor_admin:{
    id:"editor_admin",
    name:"R&D Editor",
    description:"Create/edit fabric and custom database records without destructive user/system actions",
    permissions:{
      canReadCatalog:true,canCreateRecord:true,canEditRecord:true,canDeleteRecord:false,
      canManageUsers:false,canManageDatabases:false,canManageSettings:false,canToggleMaintenance:false,
      canBackupRestore:true,canViewAuditLogs:false
    }
  },
  staff_viewer:{
    id:"staff_viewer",
    name:"Internal Staff Viewer",
    description:"Read access to authorized databases and export capabilities",
    permissions:{
      canReadCatalog:true,canCreateRecord:false,canEditRecord:false,canDeleteRecord:false,
      canManageUsers:false,canManageDatabases:false,canManageSettings:false,canToggleMaintenance:false,
      canBackupRestore:false,canViewAuditLogs:false
    }
  },
  buyer_viewer:{
    id:"buyer_viewer",
    name:"Buyer Viewer",
    description:"Scoped read access to Public and buyer-authorized developments",
    permissions:{
      canReadCatalog:true,canCreateRecord:false,canEditRecord:false,canDeleteRecord:false,
      canManageUsers:false,canManageDatabases:false,canManageSettings:false,canToggleMaintenance:false,
      canBackupRestore:false,canViewAuditLogs:false
    }
  }
};

export async function logAdminAudit(action,target="",details="",result="success"){
  const u=auth.currentUser;
  if(!u)return;
  try{
    await addDoc(collection(db,"admin_audit_logs"),{
      adminUid:u.uid,
      adminEmail:u.email||"",
      action:String(action||"UNKNOWN"),
      target:String(target||""),
      details:String(details||"").slice(0,500),
      result:String(result||"success"),
      appVersion:APP_VERSION,
      timestamp:Date.now()
    });
  }catch(err){
    console.warn("Audit log write skipped:",err?.message||err);
  }
}

export async function ensureEnterpriseSchema({force=false}={}){
  try{
    const metaRef=doc(db,"system_metadata","schema");
    const metaSnap=await getDoc(metaRef).catch(()=>null);
    const curVer=metaSnap?.exists()?metaSnap.data().schemaVersion:"";
    if(!force&&curVer===SCHEMA_VERSION)return{ok:true,alreadyCurrent:true,data:metaSnap.data()};
    const payload={
      schemaVersion:SCHEMA_VERSION,
      appVersion:APP_VERSION,
      migrationStatus:"completed",
      migratedBy:auth.currentUser?.email||"",
      migratedAt:Date.now()
    };
    await setDoc(metaRef,payload,{merge:true});
    for(const [roleId,roleDef] of Object.entries(DEFAULT_ROLES)){
      const rRef=doc(db,"roles",roleId);
      const rSnap=await getDoc(rRef).catch(()=>null);
      if(!rSnap||!rSnap.exists()||force){
        await setDoc(rRef,{...roleDef,updatedAt:Date.now()},{merge:true});
      }
    }
    await logAdminAudit("SCHEMA_INIT","system_metadata/schema",`Initialized v${SCHEMA_VERSION} roles & metadata`);
    return{ok:true,alreadyCurrent:false,data:payload};
  }catch(err){
    console.warn("Schema check note:",err?.message||err);
    return{ok:false,error:err?.message||"Permission or network error"};
  }
}

export async function loadRolesList(){
  try{
    const snap=await getDocs(collection(db,"roles"));
    if(snap.empty)return Object.values(DEFAULT_ROLES);
    return snap.docs.map(d=>({id:d.id,...d.data()}));
  }catch(_){
    return Object.values(DEFAULT_ROLES);
  }
}

export async function loadAuditLogsList(maxRows=50){
  try{
    const snap=await getDocs(query(collection(db,"admin_audit_logs"),orderBy("timestamp","desc"),limit(maxRows)));
    return snap.docs.map(d=>({id:d.id,...d.data()}));
  }catch(err){
    return{error:err?.message||"Cannot load audit logs"};
  }
}
