(function(){
"use strict";
let initPromise; const DB_KEY="gwu-sqlite-v1";
const openStore=()=>new Promise((resolve,reject)=>{const r=indexedDB.open("GrowWithUsDB",1);r.onupgradeneeded=()=>r.result.createObjectStore("db");r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
async function readBytes(){const d=await openStore();return new Promise((resolve,reject)=>{const r=d.transaction("db").objectStore("db").get(DB_KEY);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
async function saveBytes(bytes){const d=await openStore();return new Promise((resolve,reject)=>{const t=d.transaction("db","readwrite");t.objectStore("db").put(bytes,DB_KEY);t.oncomplete=resolve;t.onerror=()=>reject(t.error)})}
const seed=[
[1,"Optimum Nutrition Whey Protein","supplement",2999,30,"https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=600","Premium whey protein for muscle growth."],
[2,"MuscleBlaze Biozyme Whey","supplement",2599,25,"https://images.unsplash.com/photo-1622484212850-eb596d769edc?w=600","Fast absorbing whey protein."],
[3,"Creatine Monohydrate","supplement",899,40,"https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600","Strength and workout support."],
[4,"Adjustable Dumbbells","equipment",3499,15,"https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600","Adjustable strength training dumbbells."],
[5,"Barbell Set","equipment",6499,10,"https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=600","Heavy duty barbell for strength."],
[6,"Workout Bench","equipment",7999,8,"https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=600","Workout bench for home gym."],
[7,"Mass Gainer","supplement",1899,20,"https://images.unsplash.com/photo-1622484212850-eb596d769edc?w=600","High calorie mass gainer."],
[8,"Resistance Bands","equipment",699,50,"https://images.unsplash.com/photo-1518611012118-696072aa579a?w=600","Workout bands for home gym."]
];
async function init(){
 if(initPromise)return initPromise;
 initPromise=(async()=>{
  if(!window.initSqlJs)await new Promise((ok,no)=>{const s=document.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/sql-wasm.js";s.onload=ok;s.onerror=()=>no(Error("SQLite WASM load failed. Internet connection is needed for the first load."));document.head.appendChild(s)});
  const SQL=await initSqlJs({locateFile:f=>"https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/"+f});
  const bytes=await readBytes(),db=bytes?new SQL.Database(new Uint8Array(bytes)):new SQL.Database();
  db.run("PRAGMA foreign_keys=ON; CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT NOT NULL,email TEXT NOT NULL UNIQUE,phone TEXT NOT NULL,password_hash TEXT NOT NULL,salt TEXT NOT NULL,role TEXT NOT NULL DEFAULT 'customer',created_at TEXT DEFAULT CURRENT_TIMESTAMP); CREATE TABLE IF NOT EXISTS products(id INTEGER PRIMARY KEY,name TEXT NOT NULL,category TEXT NOT NULL,price REAL NOT NULL,stock INTEGER DEFAULT 0,image TEXT,description TEXT); CREATE TABLE IF NOT EXISTS cart_items(owner_key TEXT NOT NULL,product_id INTEGER NOT NULL,quantity INTEGER NOT NULL DEFAULT 1,PRIMARY KEY(owner_key,product_id)); CREATE TABLE IF NOT EXISTS orders(id INTEGER PRIMARY KEY AUTOINCREMENT,order_code TEXT UNIQUE,user_id INTEGER NOT NULL,total REAL NOT NULL,status TEXT DEFAULT 'Processing',address_json TEXT NOT NULL,payment_method TEXT,created_at TEXT DEFAULT CURRENT_TIMESTAMP); CREATE TABLE IF NOT EXISTS order_items(id INTEGER PRIMARY KEY AUTOINCREMENT,order_id INTEGER NOT NULL,product_id INTEGER,name TEXT,price REAL,quantity INTEGER); CREATE TABLE IF NOT EXISTS profiles(user_id INTEGER PRIMARY KEY,dob TEXT,gender TEXT,address TEXT,photo TEXT);");
  try{db.run("ALTER TABLE orders ADD COLUMN order_code TEXT")}catch(e){}
  try{db.run("ALTER TABLE orders ADD COLUMN payment_method TEXT")}catch(e){}
  try{db.run("CREATE UNIQUE INDEX IF NOT EXISTS idx_orders_order_code ON orders(order_code)")}catch(e){}
  const ins=db.prepare("INSERT OR IGNORE INTO products(id,name,category,price,stock,image,description) VALUES(?,?,?,?,?,?,?)");seed.forEach(p=>ins.run(p));ins.free();
  const persist=()=>saveBytes(db.export());
  const api={
   all(sql,p=[]){const s=db.prepare(sql);try{s.bind(p);const a=[];while(s.step())a.push(s.getAsObject());return a}finally{s.free()}},
   one(sql,p=[]){return this.all(sql,p)[0]||null},
   async run(sql,p=[]){db.run(sql,p);await persist();return db.getRowsModified()},
   async batch(statements){db.run("BEGIN");try{for(const x of statements)db.run(x.sql,x.params||[]);db.run("COMMIT");await persist()}catch(e){db.run("ROLLBACK");throw e}},
   async backup(){const blob=new Blob([db.export()],{type:"application/x-sqlite3"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="grow-with-us-backup.sqlite";a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)},
   async restore(file){const bytes=new Uint8Array(await file.arrayBuffer());const restored=new SQL.Database(bytes);restored.exec("SELECT name FROM sqlite_master LIMIT 1");db.close();await saveBytes(bytes);location.reload()}
  };
  await persist();return api;
 })();return initPromise;
}
window.GWUDB={ready:init};
})();