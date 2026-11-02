// Global data
let cart = [];
let currentUser = "";
let currentRole = "";

// Product price + brand map
const productData = {
  "Smart Watch": { price: 1999, mrp: 2499, brand: "Firebolt" },
  "Wireless Earbuds": { price: 1499, mrp: 1999, brand: "Boat" },
  "Fashion T-Shirt": { price: 699, mrp: 999, brand: "Puma" },
  "Toy Car": { price: 499, mrp: 799, brand: "Hotwheels" },
  "keyboard": { price: 499, mrp: 799, brand: "HP" },
  "Mobile Cover": { price: 299, mrp: 499, brand: "Spigen" },
  "Laptop Accessories": { price: 77999, mrp: 86499, brand: "HP" }
};

function $(id) {
  return document.getElementById(id);
}

// LOGIN
function login() {
  const name = $("username").value.trim();
  const role = $("role").value;

  if (!name) {
    alert("Please enter your name");
    return;
  }

  currentUser = name;
  currentRole = role;

  $("profileName").textContent = "Name: " + currentUser;
  $("profileRole").textContent = "Role: " + (currentRole === "buyer" ? "Buyer" : "Seller");

  // Hide login, show nav & home
  $("login").classList.remove("active");
  $("login").style.display = "none";

  $("navBar").style.display = "flex";
  openTab("home");

  // Seller panel visibility
  const sellerPanel = $("sellerPanel");
  sellerPanel.style.display = (currentRole === "seller") ? "block" : "none";
}

// TAB SWITCH
function openTab(tabId) {
  document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
  $(tabId).classList.add("active");
}

// ADD TO CART
function addToCart(productName) {
  if (!productData[productName]) {
    alert("Unknown product!");
    return;
  }
  cart.push(productName);
  updateCartUI();
}

// UPDATE CART UI
function updateCartUI() {
  const cartList = $("cartList");
  const cartSummary = $("cartSummary");
  cartList.innerHTML = "";

  if (cart.length === 0) {
    cartSummary.textContent = "Cart is empty.";
    return;
  }

  let total = 0;
  let mrpTotal = 0;

  cart.forEach(item => {
    const data = productData[item];
    total += data.price;
    mrpTotal += data.mrp;

    const li = document.createElement("li");
    li.innerHTML = `${item} - ₹${data.price} <small>[Brand: ${data.brand}]</small>`;
    cartList.appendChild(li);
  });

  const discountPercent = Math.round((1 - total / mrpTotal) * 100);
  const cashback = 50; // fixed cashback

  cartSummary.innerHTML = `
    <b>Price Details</b><br>
    MRP Total: ₹${mrpTotal}<br>
    Discount: ${discountPercent}%<br>
    Cashback Offer: ₹${cashback}<br>
    <b>Final Payable: ₹${total - cashback}</b>
  `;
}

// CHECKOUT
function checkout() {
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  const name = $("custName").value.trim();
  const phone = $("custPhone").value.trim();
  const address = $("custAddress").value.trim();
  const payment = $("payment").value;
  const voucher = $("voucher").value.trim();

  if (!name || !phone || !address) {
    alert("Please fill delivery details (name, phone, address)");
    return;
  }

  let total = 0;
  let mrpTotal = 0;

  cart.forEach(item => {
    const data = productData[item];
    total += data.price;
    mrpTotal += data.mrp;
  });

  let discountMsg = "";
  if (voucher.toUpperCase() === "SHOP50") {
    const extraDisc = Math.round(total * 0.5);
    total -= extraDisc;
    discountMsg = `Special Voucher Applied: SHOP50 (Extra ₹${extraDisc} OFF)<br>`;
  }

  const cashback = 50;
  const finalAmount = total - cashback;

  // Recommended products
  const recommendedText = "Recommended: Smart Watch, Earbuds, T-Shirt";

  $("orderStatus").innerHTML = `
    🎉 <b>Order Successful!</b><br><br>
    👤 ${name}<br>
    📞 ${phone}<br>
    📍 ${address}<br><br>
    Items: ${cart.length}<br>
    MRP Total: ₹${mrpTotal}<br>
    ${discountMsg}
    Cashback: ₹${cashback}<br>
    Payment Mode: ${payment}<br>
    <b>Final Amount: ₹${finalAmount}</b><br><br>
    Status: Packed 📦 → Shipped 🚚 → Out for Delivery 🛵<br><br>
    ${recommendedText}
  `;

  // Play success sound
  const audio = $("successSound");
  if (audio) audio.play();

  // Clear cart
  cart = [];
  $("cartList").innerHTML = "";
  $("cartSummary").textContent = "Cart is empty.";

  // Show feedback
  $("feedbackMsg").textContent = "Tap stars to rate your order";
  openTab("orders");
}

// FEEDBACK STARS
function giveStar(n) {
  $("feedbackMsg").textContent = `Thanks for giving ${n} ⭐ rating!`;
  alert("Thank you for your " + n + " star feedback!");
}

// SEARCH SYSTEM
function searchProducts() {
  const q = $("searchBox").value.toLowerCase();
  const products = document.querySelectorAll(".product");

  products.forEach(p => {
    const name = p.dataset.name.toLowerCase();
    const cat = p.dataset.category.toLowerCase();
    const text = name + " " + cat;
    if (text.includes(q)) {
      p.style.display = "flex";
    } else {
      p.style.display = "none";
    }
  });
}

// SELLER UPLOAD
function uploadProduct() {
  const name = $("newProductName").value.trim();
  const cat = $("newProductCategory").value;

  if (!name) {
    alert("Enter product name");
    return;
  }

  // Default values for seller product
  productData[name] = {
    price: 999,
    mrp: 1299,
    brand: "Seller Brand"
  };

  const homeTab = $("home");
  const div = document.createElement("div");
  div.className = "product";
  div.dataset.name = name;
  div.dataset.category = cat;
  div.innerHTML = `
    <img src="https://i.imgur.com/Z8d9Y1A.png" alt="${name}">
    <div class="info">
      <h4>${name}</h4>
      <p>Brand: Seller Brand</p>
      <p class="price">₹999 <span class="mrp">₹1299</span> <span class="off">23% OFF</span></p>
      <p>Rating: ⭐⭐⭐⭐☆ (4.0)</p>
      <button onclick="addToCart('${name}')">Add to Cart</button>
    </div>
  `;
  homeTab.appendChild(div);

  $("newProductName").value = "";
  alert("Product uploaded successfully!");
}

// CHAT
function sendMsg() {
  const msgInput = $("msg");
  const text = msgInput.value.trim();
  if (!text) return;

  const chatBox = $("chatBox");
  const userMsg = document.createElement("p");
  userMsg.textContent = "You: " + text;
  chatBox.appendChild(userMsg);

  msgInput.value = "";

  setTimeout(() => {
    const botMsg = document.createElement("p");
    botMsg.textContent = "Support: Your order is safe and will be delivered soon ✅";
    chatBox.appendChild(botMsg);
    chatBox.scrollTop = chatBox.scrollHeight;
  }, 800);
}

// DARK MODE
function toggleDark() {
  const mob = $("mobile");
  mob.classList.toggle("dark");
}
// ===== WISHLIST SYSTEM =====
let wishlist = [];

// ✅ ADD TO WISHLIST
function addToWishlist(product){
  if(!wishlist.includes(product)){
    wishlist.push(product);
    alert(product + " added to Wishlist ❤️");
    updateWishlist();
  }else{
    alert("Already in Wishlist!");
  }
}

// ✅ UPDATE WISHLIST UI
function updateWishlist(){
  wishlistItems.innerHTML = "";
  wishlist.forEach(item=>{
    let li = document.createElement("li");
    li.innerHTML = `
      ${item} 
      <button onclick="moveToCart('${item}')">Add to Cart</button>
    `;
    wishlistItems.appendChild(li);
  });
}

// ✅ MOVE FROM WISHLIST → CART
function moveToCart(product){
  cart.push(product);
  updateWishlist();
  alert(product + " moved to Cart 🛒");
}
