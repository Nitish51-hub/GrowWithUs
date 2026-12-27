(async()=>{
const db=await GWUDB.ready(),container=document.getElementById("productContainer");
let products=db.all("SELECT * FROM products ORDER BY id");
const search=document.getElementById("searchInput"),filters=[...document.querySelectorAll(".filterBtn")],sort=document.getElementById("sortProducts");
function render(list){if(!container)return;container.innerHTML=list.map(p=>'<article class="productCard"><img src="'+p.image+'" alt="'+p.name+'"><h3>'+p.name+'</h3><div class="rating">⭐ 4.8</div><h2>₹'+Number(p.price).toLocaleString("en-IN")+'</h2><p>'+p.description+'</p><div class="buttons"><button class="cartBtn" data-add="'+p.id+'">Add To Cart</button><button class="buyBtn" data-view="'+p.id+'">View</button></div></article>').join("")||"<p>No products found.</p>";}
function filter(){let list=products;const q=(search?.value||"").toLowerCase();const category=document.querySelector(".filterBtn.active")?.dataset.category||"all";if(q)list=list.filter(p=>(p.name+" "+p.description).toLowerCase().includes(q));if(category!=="all")list=list.filter(p=>p.category===category);if(sort?.value==="low")list=[...list].sort((a,b)=>a.price-b.price);if(sort?.value==="high")list=[...list].sort((a,b)=>b.price-a.price);render(list)}
filters.forEach((b,i)=>{b.dataset.category=["all","equipment","supplement"][i]||"all";b.addEventListener("click",()=>{filters.forEach(x=>x.classList.remove("active"));b.classList.add("active");filter()})});
search?.addEventListener("input",filter);sort?.addEventListener("change",filter);
container?.addEventListener("click",async e=>{const add=e.target.closest("[data-add]"),view=e.target.closest("[data-view]");if(view){localStorage.setItem("selectedProduct",view.dataset.view);location.href="product.html";return}if(add){await GWUCart.add(Number(add.dataset.add),1);alert("Product added to your local cart.");updateBadge()}});
async function updateBadge(){const key=GWUCart.ownerKey(),r=db.one("SELECT COALESCE(SUM(quantity),0) n FROM cart_items WHERE owner_key=?",[key]);const b=document.getElementById("cartCount");if(b)b.textContent=r.n}
window.updateCartCount=updateBadge;render(products);await updateBadge();
})();