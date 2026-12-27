(async()=>{
"use strict";
const d=await GWUDB.ready(),u=JSON.parse(sessionStorage.getItem("gwuSession")||"null");
if(!u){location.href="login.html";return}
let cart=await GWUCart.items();const box=document.getElementById("checkoutItems");
const subtotal=()=>cart.reduce((n,x)=>n+x.price*x.quantity,0),s=subtotal(),off=s>=5000?500:0,ship=s?99:0,total=s-off+ship;
if(box)box.innerHTML=cart.length?cart.map(x=>'<div class="summaryItem"><span>'+x.name+' × '+x.quantity+'</span><span>₹'+x.price*x.quantity+'</span></div>').join(""):"<h3>Your cart is empty.</h3>";
const put=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v};put("subtotal","₹"+s.toLocaleString("en-IN"));put("discount","- ₹"+off.toLocaleString("en-IN"));put("delivery","₹"+ship.toLocaleString("en-IN"));put("total","₹"+total.toLocaleString("en-IN"));
const name=document.getElementById("name"),phone=document.getElementById("phone");if(name)name.value=u.name;if(phone)phone.value=u.phone;
document.getElementById("placeOrderBtn")?.addEventListener("click",async()=>{
 if(!cart.length)return alert("Cart is empty.");
 const n=name?.value.trim(),p=phone?.value.trim(),pin=document.getElementById("pin")?.value.trim(),addr=document.getElementById("address")?.value.trim();
 if(!n||!p||!/^[6-9]\d{9}$/.test(p)||!/^\d{6}$/.test(pin||"")||!addr)return alert("Enter name, valid 10-digit Indian phone, 6-digit PIN and address.");
 const pay=document.querySelector('input[name="payment"]:checked'),method=pay?.parentElement?.textContent.trim()||"Cash on Delivery",code="GWU"+Date.now(),address=JSON.stringify({name:n,phone:p,pincode:pin,address:addr});
 try{
  const statements=[{sql:"INSERT INTO orders(order_code,user_id,total,status,address_json,payment_method) VALUES(?,?,?,'Processing',?,?)",params:[code,u.id,total,address,method]}];
  for(const x of cart){const product=d.one("SELECT stock FROM products WHERE id=?",[x.id]);if(!product||product.stock<x.quantity)return alert("Insufficient stock for "+x.name+". Please update your cart.");statements.push({sql:"UPDATE products SET stock=stock-? WHERE id=? AND stock>=?",params:[x.quantity,x.id,x.quantity]});statements.push({sql:"INSERT INTO order_items(order_id,product_id,name,price,quantity) VALUES((SELECT id FROM orders WHERE order_code=?),?,?,?,?)",params:[code,x.id,x.name,x.price,x.quantity]})}
  statements.push({sql:"DELETE FROM cart_items WHERE owner_key=?",params:["user:"+u.id]});
  await d.batch(statements);alert("Local demo order placed successfully! Order ID: "+code);location.href="orders.html";
 }catch(err){alert("Order could not be placed: "+err.message)}
});
})();