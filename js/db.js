(function(){
let promise;
const key="gwu-sqlite-v1";
const openStore=()=>new Promise((ok,no)=>{const r=indexedDB.open("GrowWithUsDB",1);r.onupgradeneeded=()=>r.result.createObjectStore("db");r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function saved(bytes){const d=await openStore();return new Promise((ok,no)=>{const t=d.transaction("db","readwrite");t.objectStore("db").put(bytes,key);t.oncomplete=ok;t.onerror=()=>no(t.error)})}
async function load(){const d=await openStore();return new Promise((ok,no)=>{const r=d.transaction("db").objectStore("db").get(key);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
async function init(){
if(promise)return promise;
promise=(async()=>{
if(!window.initSqlJs)await new Promise((ok,no)=>{const s=document.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/sql-wasm.js";s.onload=ok;s.onerror=()=>no(Error("SQLite WASM load failed. Connect once and reload."));document.head.appendChild(s)});
const SQL=await initSqlJs({locateFile:f=>"https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/"+f});
const bytes=await load(),db=bytes?new SQL.Database(new Uint8Array(bytes)):new SQL.Database();
db.run("PRAGMA foreign_keys=ON; CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT NOT NULL,email TEXT NOT NULL UNIQUE,phone TEXT NOT NULL,password_hash TEXT NOT NULL,salt TEXT NOT NULL,role TEXT NOT NULL DEFAULT 'customer',created_at TEXT DEFAULT CURRENT_TIMESTAMP); CREATE TABLE IF NOT EXISTS products(id INTEGER PRIMARY KEY,name TEXT NOT NULL,category TEXT NOT NULL,price REAL NOT NULL,stock INTEGER DEFAULT 0,image TEXT,description TEXT); CREATE TABLE IF NOT EXISTS carts(user_id INTEGER REFERENCES users(id),product_id INTEGER REFERENCES products(id),quantity INTEGER NOT NULL,PRIMARY KEY(user_id,product_id)); CREATE TABLE IF NOT EXISTS orders(id INTEGER PRIMARY KEY AUTOINCREMENT,user_id INTEGER REFERENCES users(id),total REAL NOT NULL,status TEXT DEFAULT 'Processing',address_json TEXT NOT NULL,created_at TEXT DEFAULT CURRENT_TIMESTAMP); CREATE TABLE IF NOT EXISTS order_items(id INTEGER PRIMARY KEY AUTOINCREMENT,order_id INTEGER REFERENCES orders(id),product_id INTEGER,name TEXT,price REAL,quantity INTEGER);");
if(!db.exec("SELECT id FROM products LIMIT 1").length){const st=db.prepare("INSERT INTO products VALUES(?,?,?,?,?,?,?)");[[1,"Whey Protein","supplement",2999,30,"https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=600","Premium whey protein"],[2,"Creatine","supplement",899,40,"https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600","Strength support"],[3,"Dumbbells","equipment",3499,15,"https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600","Strength training"],[4,"Resistance Bands","equipment",699,50,"https://images.unsplash.com/photo-1518611012118-696072aa579a?w=600","Home workout"]].forEach(p=>st.run(p));st.free()}
const persist=()=>saved(db.export());
return {all(sql,p=[]){const s=db.prepare(sql);try{s.bind(p);let a=[];while(s.step())a.push(s.getAsObject());return a}finally{s.free()}},one(sql,p=[]){return this.all(sql,p)[0]||null},async run(sql,p=[]){db.run(sql,p);await persist()},async export(){const u=URL.createObjectURL(new Blob([db.export()],{type:"application/x-sqlite3"}));const a=document.createElement("a");a.href=u;a.download="grow-with-us-backup.sqlite";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}};
})();return promise;
}
window.GWUDB={ready:init};
})();