let products = JSON.parse(localStorage.getItem("products")) || [];
let currentPage = "dashboard";

const productName = document.getElementById("productName");
const quantity = document.getElementById("quantity");
const buyTotal = document.getElementById("buyTotal");
const costPerPiece = document.getElementById("costPerPiece");
const sellPrice = document.getElementById("sellPrice");

quantity.addEventListener("input", calculateCost);
buyTotal.addEventListener("input", calculateCost);

window.onload = function () {
  updateAll();
};

function calculateCost() {
  const qty = Number(quantity.value);
  const buy = Number(buyTotal.value);

  if (qty > 0 && buy > 0) {
    const cost = buy / qty;
    costPerPiece.value = `${cost.toFixed(2)} บาท/ชิ้น`;
  } else {
    costPerPiece.value = "";
  }
}

function addProduct() {
  const name = productName.value.trim();
  const qty = Number(quantity.value);
  const buy = Number(buyTotal.value);
  const sell = Number(sellPrice.value);

  if (!name || qty <= 0 || buy <= 0 || sell <= 0) {
    alert("กรุณากรอกข้อมูลให้ครบทุกช่อง");
    return;
  }

  const cost = buy / qty;
  const sales = qty * sell;
  const profit = sales - buy;

  products.unshift({
    id: Date.now(),
    name,
    qty,
    buy,
    cost,
    sell,
    sales,
    profit,
    paid: false
  });

  saveData();
  clearForm();
  updateAll();
}

function changePage(page, button) {
  currentPage = page;

  document.querySelectorAll(".menu").forEach(menu => {
    menu.classList.remove("active");
  });
  button.classList.add("active");

  document.getElementById("dashboardPage").classList.add("hidden");
  document.getElementById("productsPage").classList.add("hidden");
  document.getElementById("profitPage").classList.add("hidden");
  document.getElementById("unpaidPage").classList.add("hidden");

  if (page === "dashboard") {
    document.getElementById("dashboardPage").classList.remove("hidden");
    setTitle("หน้าหลัก", "ภาพรวมธุรกิจของคุณ");
  }

  if (page === "products") {
    document.getElementById("productsPage").classList.remove("hidden");
    setTitle("รายการสินค้า", "ดูรายการสินค้าทั้งหมด ค้นหา และจัดการข้อมูล");
  }

  if (page === "profit") {
    document.getElementById("profitPage").classList.remove("hidden");
    setTitle("รายงานกำไร", "ดูรายการที่มีกำไร และสรุปยอดขาย");
  }

  if (page === "unpaid") {
    document.getElementById("unpaidPage").classList.remove("hidden");
    setTitle("สินค้าค้างจ่าย", "ตรวจสอบรายการสินค้าที่ยังไม่ได้จ่ายเงิน");
  }

  updateAll();
}

function setTitle(title, subtitle) {
  document.getElementById("pageTitle").textContent = title;
  document.getElementById("pageSubtitle").textContent = subtitle;
}

function updateAll() {
  updateStats();
  renderDashboard();
  renderProductsPage();
  renderProfitPage();
  renderUnpaidPage();
}

function updateStats() {
  let totalSales = 0;
  let totalProfit = 0;
  let unpaidItems = 0;

  products.forEach(item => {
    totalSales += item.sales;
    totalProfit += item.profit;
    if (!item.paid) unpaidItems++;
  });

  document.getElementById("totalItems").textContent = products.length;
  document.getElementById("totalSales").textContent = totalSales.toFixed(2);
  document.getElementById("totalProfit").textContent = totalProfit.toFixed(2);
  document.getElementById("unpaidItems").textContent = unpaidItems;
}

function renderDashboard() {
  const latestList = document.getElementById("latestList");
  const latest = products.slice(0, 3);
  renderList(latestList, latest, "ยังไม่มีรายการล่าสุด");
}

function renderProductsPage() {
  const searchInput = document.getElementById("searchInput");
  const keyword = searchInput ? searchInput.value.toLowerCase() : "";

  const filtered = products.filter(item =>
    item.name.toLowerCase().includes(keyword)
  );

  renderList(document.getElementById("productList"), filtered, "ไม่พบรายการสินค้า");
}

function renderProfitPage() {
  const profitItems = products.filter(item => item.profit > 0);
  renderList(document.getElementById("profitList"), profitItems, "ยังไม่มีรายการที่มีกำไร");
}

function renderUnpaidPage() {
  const unpaidItems = products.filter(item => !item.paid);
  renderList(document.getElementById("unpaidList"), unpaidItems, "ไม่มีสินค้าค้างจ่าย");
}

function renderList(container, list, emptyText) {
  container.innerHTML = "";

  if (list.length === 0) {
    container.innerHTML = `<div class="empty">${emptyText}</div>`;
    return;
  }

  list.forEach(item => {
    const card = document.createElement("div");
    card.className = "product-card";

    card.innerHTML = `
      <div class="name">📦 ${item.name}</div>

      <div class="info">
        <span>จำนวน</span>
        <strong>${item.qty} ชิ้น</strong>
      </div>

      <div class="info">
        <span>ซื้อรวม</span>
        <strong>${item.buy.toFixed(2)} บาท</strong>
      </div>

      <div class="info">
        <span>ต้นทุน/ชิ้น</span>
        <strong class="profit">${item.cost.toFixed(2)} บาท</strong>
      </div>

      <div class="info">
        <span>ขาย/ชิ้น</span>
        <strong>${item.sell.toFixed(2)} บาท</strong>
      </div>

      <div class="info">
        <span>ยอดขายรวม</span>
        <strong>${item.sales.toFixed(2)} บาท</strong>
      </div>

      <div class="info">
        <span>กำไร</span>
        <strong class="${item.profit >= 0 ? "profit" : "loss"}">
          ${item.profit.toFixed(2)} บาท
        </strong>
      </div>

      <div>
        <label class="status">
          <input type="checkbox" ${item.paid ? "checked" : ""}
          onchange="togglePaid(${item.id}, this.checked)">
          ${item.paid ? "จ่ายแล้ว" : "ค้างจ่าย"}
        </label>

        <button class="delete-btn" onclick="deleteProduct(${item.id})">ลบ</button>
      </div>
    `;

    container.appendChild(card);
  });
}

function togglePaid(id, checked) {
  products = products.map(item => {
    if (item.id === id) {
      item.paid = checked;
    }
    return item;
  });

  saveData();
  updateAll();
}

function deleteProduct(id) {
  if (confirm("ต้องการลบสินค้านี้ใช่ไหม?")) {
    products = products.filter(item => item.id !== id);
    saveData();
    updateAll();
  }
}

function clearAll() {
  if (products.length === 0) return;

  if (confirm("ต้องการลบข้อมูลทั้งหมดใช่ไหม?")) {
    products = [];
    saveData();
    updateAll();
  }
}

function saveData() {
  localStorage.setItem("products", JSON.stringify(products));
}

function clearForm() {
  productName.value = "";
  quantity.value = "";
  buyTotal.value = "";
  costPerPiece.value = "";
  sellPrice.value = "";
  productName.focus();
}