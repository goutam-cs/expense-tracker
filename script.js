const STORAGE_KEY = "spendwise-transactions-v1";
const categories = {
  expense: ["Food", "Transport", "Shopping", "Bills", "Health", "Education", "Entertainment", "Other"],
  income: ["Salary", "Freelance", "Business", "Gift", "Investment", "Other"]
};

const $ = (id) => document.getElementById(id);
const dialog = $("transaction-dialog");
const form = $("transaction-form");
let transactions = loadTransactions();
let chart;

function loadTransactions() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function money(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 2
  }).format(value);
}

function formatDate(dateString) {
  const date = new Date(`${dateString}T00:00:00`);
  return Number.isNaN(date.getTime()) ? dateString : date.toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric"
  });
}

function updateCategories(selected = "") {
  const type = $("type").value;
  $("category").innerHTML = categories[type]
    .map(category => `<option value="${category}">${category}</option>`).join("");
  if (selected && categories[type].includes(selected)) $("category").value = selected;
}

function openDialog() {
  form.reset();
  $("date").value = new Date().toISOString().slice(0, 10);
  $("type").value = "expense";
  updateCategories();
  $("form-error").textContent = "";
  dialog.showModal();
  $("description").focus();
}

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2400);
}

function renderSummary() {
  const income = transactions.filter(t => t.type === "income").reduce((sum, t) => sum + t.amount, 0);
  const expenses = transactions.filter(t => t.type === "expense").reduce((sum, t) => sum + t.amount, 0);
  $("income").textContent = money(income);
  $("expenses").textContent = money(expenses);
  $("balance").textContent = money(income - expenses);
}

function renderTransactions() {
  const query = $("search-input").value.trim().toLowerCase();
  const filter = $("filter-select").value;
  const filtered = transactions
    .filter(t => filter === "all" || t.type === filter)
    .filter(t => `${t.description} ${t.category}`.toLowerCase().includes(query))
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);

  $("transaction-list").innerHTML = filtered.map(t => `
    <tr>
      <td>${escapeHTML(t.description)}</td>
      <td><span class="category-pill">${escapeHTML(t.category)}</span></td>
      <td>${formatDate(t.date)}</td>
      <td class="${t.type === "income" ? "amount-income" : "amount-expense"}">
        ${t.type === "income" ? "+" : "−"}${money(t.amount)}
      </td>
      <td><button class="delete-button" data-delete="${t.id}" aria-label="Delete ${escapeHTML(t.description)}" title="Delete transaction">×</button></td>
    </tr>`).join("");

  const hasRows = filtered.length > 0;
  $("empty-state").classList.toggle("visible", !hasRows);
  $("transaction-list").parentElement.style.display = hasRows ? "table" : "none";
  $("empty-state").querySelector("strong").textContent =
    transactions.length === 0 ? "No transactions yet" : "No matching transactions";
  $("empty-state").querySelector("p").textContent =
    transactions.length === 0 ? "Add your first income or expense to get started." : "Try another search or filter.";
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[char]);
}

function renderChart() {
  const totals = {};
  transactions.filter(t => t.type === "expense").forEach(t => {
    totals[t.category] = (totals[t.category] || 0) + t.amount;
  });
  const labels = Object.keys(totals);
  $("chart-empty").style.display = labels.length ? "none" : "block";
  if (chart) chart.destroy();
  if (!labels.length) return;

  chart = new Chart($("expenseChart"), {
    type: "doughnut",
    data: {
      labels,
      datasets: [{
        data: labels.map(label => totals[label]),
        backgroundColor: ["#287a56", "#8ebc9f", "#e6b86d", "#7c9bc2", "#cf8585", "#9a8bc2", "#75aaa8", "#b0b9a8"],
        borderWidth: 0,
        hoverOffset: 5
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "68%",
      plugins: {
        legend: { position: "right", labels: { usePointStyle: true, pointStyle: "circle", boxWidth: 7, padding: 14, font: { size: 10 } } },
        tooltip: { callbacks: { label: context => ` ${context.label}: ${money(context.raw)}` } }
      }
    }
  });
}

function render() {
  renderSummary();
  renderTransactions();
  renderChart();
}

$("type").addEventListener("change", () => updateCategories());
form.addEventListener("submit", event => {
  event.preventDefault();
  const description = $("description").value.trim();
  const amount = Number($("amount").value);
  const date = $("date").value;
  if (!description || !Number.isFinite(amount) || amount <= 0 || !date) {
    $("form-error").textContent = "Enter a description, a valid amount and a date.";
    return;
  }
  transactions.push({
    id: (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`),
    description,
    amount,
    type: $("type").value,
    category: $("category").value,
    date,
    createdAt: Date.now()
  });
  saveTransactions();
  render();
  dialog.close();
  showToast("Transaction added successfully.");
});

$("transaction-list").addEventListener("click", event => {
  const button = event.target.closest("[data-delete]");
  if (!button) return;
  transactions = transactions.filter(t => t.id !== button.dataset.delete);
  saveTransactions();
  render();
  showToast("Transaction deleted.");
});

["search-input", "filter-select"].forEach(id => $(id).addEventListener(id === "search-input" ? "input" : "change", renderTransactions));
["open-form-btn", "tip-add-btn", "empty-add-btn"].forEach(id => $(id).addEventListener("click", openDialog));
$("close-dialog").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});

$("current-date").textContent = new Date().toLocaleDateString("en-IN", {
  weekday: "short", day: "numeric", month: "short", year: "numeric"
});
$("today-label").textContent = new Date().toLocaleDateString("en-IN", {
  month: "long", year: "numeric"
}).toUpperCase();

updateCategories();
render();
