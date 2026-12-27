(async()=>{
"use strict";
const db=await GWUDB.ready(),container=document.getElementById("productContainer");
let products=db.all("SELECT * FROM products WHERE stock>0 OR stock=0 ORDER BY id");
const search=document.getElementById("searchInput"),filters=[...document.querySelectorAll(".filterBtn")],sort=document.getElementById("sortProducts");
const params=new URLSearchParams(location.search),requested=params.get("category");
const categoryMap={supplements:"supplement",equipment:"equipment",all:"all"};
function render(list){if(!container)return;container.innerHTML=list.map(p=>'<article class="productCard"><img src="'+String(p.image||"")+'" alt="'+String(p.name).replace(/"/g,"&quot;")+'"><h3>'+p.name+'</h3><div class="rating">⭐ 4.8</div><h2>₹'+Number(p.price).toLocaleString("en-IN")+'</h2><p>'+p.description+'</p><p>'+Number(p.stock)+' in stock</p><div class="buttons"><button class="cartBtn" data-add="'+p.id+'" '+(p.stock<=0?"disabled":"")+'>Add To Cart</button><button class="buyBtn" data-view="'+p.id+'">View</button></div></article>').join("")||"<p>No products found.</p>";}
function filter(){let list=products;const q=(search?.value||"").toLowerCase();const active=document.querySelector(".filterBtn.active")?.dataset.category||"all";const category=categoryMap[active]||active;if(q)list=list.filter(p=>(p.name+" "+p.description).toLowerCase().includes(q));if(category!=="all")list=list.filter(p=>p.category===category);if(sort?.value==="low")list=[...list].sort((a,b)=>a.price-b.price);if(sort?.value==="high")list=[...list].sort((a,b)=>b.price-a.price);render(list)}
filters.forEach((b,i)=>{b.dataset.category=["all","equipment","supplement"][i]||"all";b.addEventListener("click",()=>{filters.forEach(x=>x.classList.remove("active"));b.classList.add("active");filter()})});
if(requested){const target=categoryMap[requested]||requested;const match=filters.find(b=>b.dataset.category===target);if(match){filters.forEach(x=>x.classList.remove("active"));match.classList.add("active")}}
search?.addEventListener("input",filter);sort?.addEventListener("change",filter);
container?.addEventListener("click",async e=>{const add=e.target.closest("[data-add]"),view=e.target.closest("[data-view]");if(view){localStorage.setItem("selectedProduct",view.dataset.view);location.href="product.html";return}if(add){try{const p=db.one("SELECT stock FROM products WHERE id=?",[Number(add.dataset.add)]);if(!p||p.stock<1)return alert("This product is out of stock.");await GWUCart.add(Number(add.dataset.add),1);alert("Product added to your local cart.");updateBadge()}catch(err){alert(err.message)}}});
async function updateBadge(){const key=GWUCart.ownerKey(),r=db.one("SELECT COALESCE(SUM(quantity),0) n FROM cart_items WHERE owner_key=?",[key]);const b=document.getElementById("cartCount");if(b)b.textContent=r.n}
window.updateCartCount=updateBadge;render(products);await updateBadge();
})();