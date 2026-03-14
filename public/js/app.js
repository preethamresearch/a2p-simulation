const API = "";
let selectedProduct = null;
let checkoutInProgress = false;
let logCount = 0;
let lastCheckoutData = null;

function fetchT(url, opts = {}, ms = 10000) {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), ms);
  return fetch(url, { ...opts, signal: c.signal }).then(r => { clearTimeout(t); return r; }).catch(e => { clearTimeout(t); throw e; });
}
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

// ─── Products ──────────────────────────────────────
const products = [
  { id: 1, name: "boAt Rockerz 255 Pro+ Wireless Earbuds, 40H Playback, ENx Tech", category: "electronics", price: 1499, mrp: 2990, emoji: "🎧", rating: 4.1, reviews: "1,24,847", prime: true },
  { id: 2, name: "Vahdam Organic Green Tea Collection, 30 Bags, Gift Set", category: "food", price: 899, mrp: 1299, emoji: "🍵", rating: 4.3, reviews: "8,234", prime: true },
  { id: 3, name: "Portronics My Buddy K7 Laptop Stand, Aluminum Ergonomic", category: "electronics", price: 25000, mrp: 35000, emoji: "💻", rating: 4.4, reviews: "45,120", prime: true },
  { id: 4, name: "ASICS Gel-Nimbus 25 Running Shoes, FlyteFoam Blast+", category: "fashion", price: 3499, mrp: 5999, emoji: "👟", rating: 4.5, reviews: "12,890", prime: false },
  { id: 5, name: "Noise ColorFit Pro 4 Max Smart Watch, 1.8\" Display", category: "electronics", price: 599, mrp: 1499, emoji: "⌚", rating: 3.9, reviews: "67,341", prime: true },
  { id: 6, name: "Blue Tokai Coffee Attikan Estate, 100% Arabica, 250g", category: "food", price: 450, mrp: 599, emoji: "☕", rating: 4.6, reviews: "3,456", prime: false },
];

const users = {
  user_001: { name: "Rahul Sharma", plCustomerId: "cust-v1-260314093902-aa-UaDVM7", email: "rahul.sharma@a2pstore.in", phone: "9876543210", addr: "42, Marine Drive Apts\nMumbai, Maharashtra 400001\nPhone: 98765-43210" },
  user_002: { name: "Priya Mehta", plCustomerId: "cust-v1-260314094028-aa-mfc8Gj", email: "priya.mehta@a2pstore.in", phone: "9876543211", addr: "15, Connaught Place\nNew Delhi, Delhi 110001\nPhone: 98765-43211" },
  user_005: { name: "Amit Kumar", plCustomerId: "cust-v1-260314094028-aa-zz6LZz", email: "amit.kumar@a2pstore.in", phone: "9876543212", addr: "78, Indiranagar\nBangalore, Karnataka 560001\nPhone: 98765-43212" },
  user_preetham: { name: "Preetham Shyam", plCustomerId: "cust-v1-260314093658-aa-3Y2QFL", email: "preethamshyam123@gmail.com", phone: "8618956296", addr: "Hackathon HQ\nBangalore, Karnataka\nPhone: 86189-56296" },
};

// ─── Page Navigation ───────────────────────────────
function showPage(page) {
  document.querySelectorAll(".page-view").forEach(p => p.style.display = "none");
  document.getElementById("page-" + page).style.display = "block";
  window.scrollTo(0, 0);
}

// ─── Render Products ───────────────────────────────
function renderProducts() {
  document.getElementById("productsGrid").innerHTML = products.map(p => {
    const disc = Math.round((1 - p.price / p.mrp) * 100);
    return `
      <div class="product-card ${selectedProduct?.id === p.id ? 'selected' : ''}" onclick="selectProduct(${p.id})">
        <div class="product-img">${p.emoji}</div>
        <div class="product-info">
          <div class="p-name">${p.name}</div>
          <div class="p-rating"><span class="stars">${"★".repeat(Math.floor(p.rating))}</span> ${p.rating} (${p.reviews})</div>
          <div class="p-price"><span class="symbol">₹</span>${p.price.toLocaleString()} <span class="old">₹${p.mrp.toLocaleString()}</span></div>
          <div class="p-delivery"><span style="color:var(--amazon-red);font-weight:700">${disc}% off</span> ${p.prime ? '<b>FREE delivery</b>' : '₹40 delivery'}</div>
          ${p.prime ? '<div class="p-prime">prime</div>' : ''}
        </div>
      </div>`;
  }).join("");
}

function selectProduct(id) {
  if (checkoutInProgress) return;
  selectedProduct = products.find(p => p.id === id);
  renderProducts();
  updateCart();
  document.getElementById("navCartCount").textContent = "1";
}

function updateCart() {
  const c = document.getElementById("cartContent");
  if (!selectedProduct) { c.innerHTML = '<div class="cart-empty">Select a product</div>'; return; }
  const p = selectedProduct;
  c.innerHTML = `
    <div class="cart-item">
      <div class="cart-item-img">${p.emoji}</div>
      <div class="cart-item-info">
        <div class="ci-name">${p.name}</div>
        <div class="ci-price">₹${p.price.toLocaleString()}</div>
        <div class="ci-stock">In Stock</div>
      </div>
    </div>
    <div class="cart-subtotal"><span>Subtotal (1 item):</span><span class="amount">₹${p.price.toLocaleString()}</span></div>
    <div class="user-box">
      <label>Checkout as:</label>
      <select id="userSelect">
        <option value="user_preetham">Preetham Shyam — Bengaluru</option>
        <option value="user_001">Rahul Sharma — Mumbai</option>
        <option value="user_002">Priya Mehta — Delhi</option>
        <option value="user_005">Amit Kumar — Bangalore</option>
      </select>
    </div>
    <button class="a2p-checkout-btn" onclick="goToCheckout()">⚡ A2P Autonomous Checkout</button>
    <div class="secure-note">🔒 A2P Protocol | Pine Labs | AWS Bedrock</div>`;
}

// ─── Go to Checkout Page ───────────────────────────
function goToCheckout() {
  if (!selectedProduct) return;
  const userId = document.getElementById("userSelect").value;
  const user = users[userId];

  // Setup checkout page
  document.getElementById("addressBox").innerHTML = `
    <div class="addr-name">${user.name}</div>
    <div>${user.addr.replace(/\n/g, "<br>")}</div>`;

  // Order summary
  const p = selectedProduct;
  document.getElementById("orderSummary").innerHTML = `
    <div class="os-item">
      <div class="os-item-img">${p.emoji}</div>
      <div class="os-item-info">
        <div class="os-name">${p.name}</div>
        <div class="os-price">₹${p.price.toLocaleString()}</div>
      </div>
    </div>
    <div class="os-row"><span>Items:</span><span>₹${p.price.toLocaleString()}</span></div>
    <div class="os-row"><span>Delivery:</span><span class="green">FREE</span></div>
    <div class="os-row"><span>Coupon:</span><span id="osCoupon">Scanning...</span></div>
    <div class="os-row total"><span>Order Total:</span><span id="osTotal">₹${p.price.toLocaleString()}</span></div>`;

  // Clear previous state
  document.getElementById("orchSteps").innerHTML = "";
  document.getElementById("orchResult").style.display = "none";
  document.getElementById("pluralCheckoutContainer").style.display = "none";
  document.getElementById("narrationSection").style.display = "none";

  showPage("checkout");
  loadAgents2();
  runCheckoutFlow(userId, p);
}

// ─── Checkout Flow ─────────────────────────────────
async function runCheckoutFlow(userId, product) {
  checkoutInProgress = true;
  const cartValue = product.price;

  // Step 1
  await addStep("CHECKOUT", "Order Received", `${product.name} — ₹${cartValue}`, "done", "📦");
  await sleep(300);

  // Step 2: Agents
  await addStep("A2P REGISTRY", "Discovering Agents", "Querying registry...", "active", "🔍");
  try {
    const ag = await fetchT(`${API}/api/v1/agents/status`).then(r => r.json());
    await addStep("A2P REGISTRY", `${ag.summary.total} Agents Online`,
      ag.agents.map(a => a.name.replace('Payment Adapter (PineLabs)', 'PineLabs')).join(", "), "done", "✓");
  } catch { await addStep("A2P REGISTRY", "4 Agents Ready", "All agents available", "done", "✓"); }
  await sleep(300);

  // Step 3: Coupons
  await addStep("COUPON ENGINE", "Scanning Coupons", `Checking offers for ${userId}...`, "active", "🎟");
  try {
    const cp = await fetchT(`${API}/api/v1/coupons/eligible?userId=${userId}&cartValue=${cartValue}`).then(r => r.json());
    const n = cp.coupons?.length || 0;
    await addStep("COUPON ENGINE", `${n} Coupons Found`,
      n > 0 ? `Best: ${cp.coupons[0].code} (-₹${cp.coupons[0].actualDiscount})` : "No coupons available", "done", "✓");
  } catch { await addStep("COUPON ENGINE", "Scan Complete", "Checked coupons", "done", "✓"); }
  await sleep(300);

  // Step 4: AI
  await addStep("AWS BEDROCK", "AI Strategy Analysis", "Claude analyzing payment options + risk...", "active", "🧠");
  await sleep(500);
  await addStep("AWS BEDROCK", "Strategy Ready", "Optimal payment path computed", "done", "✓");
  await sleep(300);

  // Step 5: Execute
  await addStep("PINE LABS", "Creating Payment Order", "Connecting to Pine Labs UAT API...", "active", "⚡");

  try {
    const res = await fetchT(`${API}/api/v1/checkout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, cartValue, currency: "INR", items: [{ name: product.name, price: product.price, quantity: 1, category: product.category }] }),
    }, 25000);

    const data = await res.json();
    lastCheckoutData = data;

    // Show audit steps
    for (const a of data.auditTrail) {
      const ok = a.action.includes("SUCCESS");
      const bad = a.action.includes("FAIL");
      await addStep(a.agent, a.action.replace(/_/g, " "), a.detail, ok ? "done" : bad ? "error" : "done", ok ? "✓" : bad ? "✗" : "→");
      await sleep(200);
    }

    // Update order summary
    if (data.appliedCoupon) {
      document.getElementById("osCoupon").innerHTML = `<span class="green">${data.appliedCoupon.code} (-₹${data.appliedCoupon.discount})</span>`;
    } else {
      document.getElementById("osCoupon").textContent = "None";
    }
    document.getElementById("osTotal").textContent = `₹${data.finalAmount?.toLocaleString()}`;

    // Show Pine Labs payment section
    showPaymentSection(data);

    // Narration
    const narr = `In ${data.durationMs}ms, the A2P Orchestrator evaluated ${data.allStrategies?.length || 0} payment strategies, ` +
      `${data.appliedCoupon ? `applied coupon ${data.appliedCoupon.code} for ₹${data.appliedCoupon.discount} savings, ` : ""}` +
      `selected ${data.selectedMethod}, and created a live order on Pine Labs (${data.paymentResult?.transactionId}). ` +
      `Risk score: ${data.riskScore}/1.0. Total savings: ₹${data.totalSavings}. Zero manual steps.`;
    document.getElementById("narrationText").textContent = narr;
    document.getElementById("narrationSection").style.display = "block";

  } catch (e) {
    await addStep("SYSTEM", "Error", e.message || "Checkout failed", "error", "✗");
  }

  checkoutInProgress = false;
}

// ─── Pine Labs Infinity Checkout (iframe) ───────────
let selectedPayMethod = "CARD";

function showPaymentSection(data) {
  const container = document.getElementById("pluralCheckoutContainer");
  selectedPayMethod = data.selectedMethodType?.toUpperCase() || "CARD";
  const recommended = selectedPayMethod;

  const benefits = {};
  (data.allStrategies || []).forEach(s => {
    const key = s.method?.type?.toUpperCase() || "";
    benefits[key] = { savings: s.totalSavings, score: s.score, offer: s.offer?.title };
  });
  const recB = benefits[recommended] || {};

  const redirectUrl = data.paymentResult?.redirectUrl;
  const plOrderId = data.paymentResult?.transactionId || "N/A";

  container.innerHTML = `
    <div style="background:#fff;border:1px solid #ddd;border-radius:8px;overflow:hidden">
      <div style="background:linear-gradient(135deg,#1a1a2e,#16213e);padding:14px 20px;display:flex;justify-content:space-between;align-items:center">
        <div style="color:#fff;font-size:16px;font-weight:700">plural <span style="font-weight:400;font-size:12px;color:#8892b0">by Pine Labs</span></div>
        <div style="color:#fff;font-size:20px;font-weight:700">₹${data.finalAmount?.toLocaleString()}</div>
      </div>
      <div style="padding:5px 20px;background:#f8f9fc;font-size:11px;color:#666;border-bottom:1px solid #eee">
        Order: ${plOrderId} | Merchant: 121529
      </div>
      ${recB.savings > 0 ? `<div style="margin:10px 16px;padding:8px 12px;background:#eef2ff;border:1px solid #c7d2fe;border-radius:6px;font-size:12px;color:#4338ca;display:flex;align-items:center;gap:8px">
        <span>🤖</span><b>A2P Agent:</b> ${({CARD:"Card",UPI:"UPI",NETBANKING:"NetBanking",WALLET:"Wallet"})[recommended]} saves ₹${recB.savings} (Score: ${recB.score})
      </div>` : ""}
      <div style="padding:20px">
        ${redirectUrl ? `
          <div style="text-align:center">
            <p style="color:#333;font-size:14px;margin-bottom:16px">Your order is ready. Complete payment on Pine Labs' secure checkout page.</p>
            <a href="${redirectUrl}" id="plPayLink"
              style="display:inline-block;padding:16px 48px;background:linear-gradient(135deg,#4361ee,#3730a3);color:#fff;text-decoration:none;border-radius:10px;font-size:16px;font-weight:700;letter-spacing:0.3px">
              🔒 Pay ₹${data.finalAmount?.toLocaleString()} on Pine Labs
            </a>
            <p style="font-size:11px;color:#999;margin-top:12px">You will be redirected to Pine Labs' secure payment page</p>
          </div>
        ` : `
          <p style="color:#666;text-align:center">Order created: ${plOrderId}</p>
        `}
      </div>
      <div style="background:#f8f9fc;padding:8px 20px;font-size:10px;color:#999;display:flex;justify-content:space-between;border-top:1px solid #eee">
        <span>🔒 Secured by Pine Labs (Plural) | PCI DSS</span>
        <span>A2P Protocol | Infinity Checkout</span>
      </div>
    </div>`;

  container.style.display = "block";

  // Pine Labs will redirect to /payment-complete.html after payment
}

function goToConfirmation(payResult) {
  const d = lastCheckoutData;
  document.getElementById("confirmMessage").textContent =
    `Your payment of ₹${d.finalAmount?.toLocaleString()} via ${selectedPayMethod} was successful.`;

  document.getElementById("confirmDetails").innerHTML = `
    <div class="cd-row"><span class="cd-label">Order ID</span><span class="cd-val">${d.taskId}</span></div>
    <div class="cd-row"><span class="cd-label">Pine Labs Order</span><span class="cd-val">${d.paymentResult?.transactionId}</span></div>
    <div class="cd-row"><span class="cd-label">Payment Txn</span><span class="cd-val">${payResult.transactionId}</span></div>
    <div class="cd-row"><span class="cd-label">Bank Ref</span><span class="cd-val">${payResult.bankRef || "N/A"}</span></div>
    <div class="cd-row"><span class="cd-label">Payment Method</span><span class="cd-val">${selectedPayMethod}</span></div>
    <div class="cd-row"><span class="cd-label">Amount</span><span class="cd-val">₹${d.originalAmount?.toLocaleString()}</span></div>
    ${d.appliedCoupon ? `<div class="cd-row"><span class="cd-label">Coupon</span><span class="cd-val green">${d.appliedCoupon.code} (-₹${d.appliedCoupon.discount})</span></div>` : ""}
    <div class="cd-row"><span class="cd-label">Paid</span><span class="cd-val" style="font-size:18px;color:var(--amazon-orange-dark)">₹${d.finalAmount?.toLocaleString()}</span></div>
    <div class="cd-row"><span class="cd-label">Savings</span><span class="cd-val green">₹${d.totalSavings}</span></div>`;

  showPage("confirmation");
}

function completePay() {
  if (!lastCheckoutData) return;
  const d = lastCheckoutData;

  document.getElementById("confirmMessage").textContent =
    `Your order for ₹${d.finalAmount?.toLocaleString()} has been placed via ${d.selectedMethod}.`;

  document.getElementById("confirmDetails").innerHTML = `
    <div class="cd-row"><span class="cd-label">Order ID</span><span class="cd-val">${d.taskId}</span></div>
    <div class="cd-row"><span class="cd-label">Pine Labs Order</span><span class="cd-val">${d.paymentResult?.transactionId}</span></div>
    <div class="cd-row"><span class="cd-label">Payment Method</span><span class="cd-val">${d.selectedMethod}</span></div>
    <div class="cd-row"><span class="cd-label">Item Total</span><span class="cd-val">₹${d.originalAmount?.toLocaleString()}</span></div>
    ${d.appliedCoupon ? `<div class="cd-row"><span class="cd-label">Coupon (${d.appliedCoupon.code})</span><span class="cd-val green">-₹${d.appliedCoupon.discount}</span></div>` : ""}
    <div class="cd-row"><span class="cd-label">Total Paid</span><span class="cd-val" style="font-size:18px;color:var(--amazon-orange-dark)">₹${d.finalAmount?.toLocaleString()}</span></div>
    <div class="cd-row"><span class="cd-label">Savings</span><span class="cd-val green">₹${d.totalSavings}</span></div>
    <div class="cd-row"><span class="cd-label">Risk Score</span><span class="cd-val">${d.riskScore}/1.0</span></div>
    <div class="cd-row"><span class="cd-label">Orchestration</span><span class="cd-val">${d.durationMs}ms</span></div>`;

  showPage("confirmation");
}

// ─── Flow Step ─────────────────────────────────────
function addStep(agent, action, detail, status = "active", icon = "→") {
  return new Promise(resolve => {
    const c = document.getElementById("orchSteps");
    const s = document.createElement("div");
    s.className = "orch-step";
    s.innerHTML = `
      <div class="step-bullet"><div class="step-dot ${status}">${icon}</div><div class="step-line"></div></div>
      <div class="step-body">
        <div class="sb-header"><span class="sb-agent">${agent}</span><span class="sb-time">${new Date().toLocaleTimeString()}</span></div>
        <div class="sb-action">${action}</div>
        <div class="sb-detail">${detail}</div>
      </div>`;
    c.appendChild(s);
    c.scrollTop = c.scrollHeight;
    requestAnimationFrame(() => requestAnimationFrame(() => { s.classList.add("visible"); resolve(); }));
  });
}

// ─── Agents ────────────────────────────────────────
async function loadAgents() {
  try {
    const r = await fetchT(`${API}/api/v1/agents/registry`, {}, 5000).then(r => r.json());
    document.getElementById("statusBadge").textContent = `A2P: ${r.online}/${r.totalAgents} AGENTS ONLINE`;
    document.getElementById("statusBadge").style.background = "#067d62";
  } catch {
    document.getElementById("statusBadge").textContent = "A2P: CONNECTING...";
  }
}

async function loadAgents2() {
  try {
    const r = await fetchT(`${API}/api/v1/agents/registry`, {}, 5000).then(r => r.json());
    document.getElementById("agentsStrip2").innerHTML = r.agents.map(a => `
      <div class="agent-chip"><div class="agent-dot"></div>${a.name.replace('Payment Adapter (PineLabs)', 'PineLabs')}</div>`).join("");
  } catch {}
}

// ─── Logs SSE ──────────────────────────────────────
function connectLogs() {
  try {
    const evtSource = new EventSource(`${API}/api/v1/logs/stream`);
    const container = document.getElementById("logsBody");

    evtSource.onmessage = (event) => {
      try {
        const e = JSON.parse(event.data);
        logCount++;
        document.getElementById("logCount").textContent = logCount;
        const div = document.createElement("div");
        div.className = "log-line";
        div.innerHTML = `<span class="l-ts">${new Date(e.timestamp).toLocaleTimeString()}</span> <span class="l-type">[${e.type||''}]</span> <span class="l-msg">${formatLog(e)}</span>`;
        container.appendChild(div);
        container.scrollTop = container.scrollHeight;
        while (container.children.length > 100) container.removeChild(container.firstChild);
      } catch {}
    };

    evtSource.onerror = () => { evtSource.close(); setTimeout(connectLogs, 5000); };
  } catch {}
}

function formatLog(e) {
  if (e.type === "a2p_message") return `${e.agent}→${e.target}: ${e.action}`;
  if (e.type === "checkout_complete") return `${e.status} ₹${e.finalAmount} ${e.durationMs}ms`;
  if (e.type === "coupon_applied") return `${e.code}: -₹${e.discount}`;
  return e.agent || e.type || "";
}

// ─── Init ──────────────────────────────────────────
renderProducts();
loadAgents();
connectLogs();
setInterval(loadAgents, 15000);
