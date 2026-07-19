const STORAGE_KEY = 'expense-tracker-v1';

let entries = loadEntries();

const form = document.getElementById('entry-form');
const descInput = document.getElementById('desc-input');
const amountInput = document.getElementById('amount-input');
const typeInput = document.getElementById('type-input');
const categoryInput = document.getElementById('category-input');

const balanceEl = document.getElementById('balance');
const totalIncomeEl = document.getElementById('total-income');
const totalExpenseEl = document.getElementById('total-expense');
const entryList = document.getElementById('entry-list');
const categoryBars = document.getElementById('category-bars');

function loadEntries() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveEntries() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function formatMoney(n) {
  return `₹${n.toFixed(2)}`;
}

function addEntry(desc, amount, type, category) {
  entries.push({ id: Date.now(), desc, amount, type, category });
  saveEntries();
  render();
}

function deleteEntry(id) {
  entries = entries.filter(e => e.id !== id);
  saveEntries();
  render();
}

function computeTotals() {
  const income = entries.filter(e => e.type === 'income').reduce((sum, e) => sum + e.amount, 0);
  const expense = entries.filter(e => e.type === 'expense').reduce((sum, e) => sum + e.amount, 0);
  return { income, expense, balance: income - expense };
}

function computeCategoryTotals() {
  const totals = {};
  entries.filter(e => e.type === 'expense').forEach(e => {
    totals[e.category] = (totals[e.category] || 0) + e.amount;
  });
  return totals;
}

function renderCategoryBars() {
  const totals = computeCategoryTotals();
  const categories = Object.keys(totals);
  categoryBars.innerHTML = '';

  if (categories.length === 0) {
    const p = document.createElement('p');
    p.className = 'empty-note';
    p.textContent = 'No expenses logged yet.';
    categoryBars.appendChild(p);
    return;
  }

  const max = Math.max(...Object.values(totals));

  categories
    .sort((a, b) => totals[b] - totals[a])
    .forEach(category => {
      const row = document.createElement('div');
      row.className = 'category-bar-row';

      const label = document.createElement('span');
      label.className = 'category-bar-label';
      label.textContent = category;

      const track = document.createElement('div');
      track.className = 'category-bar-track';
      const fill = document.createElement('div');
      fill.className = 'category-bar-fill';
      fill.style.width = `${(totals[category] / max) * 100}%`;
      track.appendChild(fill);

      const amount = document.createElement('span');
      amount.className = 'category-bar-amount';
      amount.textContent = formatMoney(totals[category]);

      row.append(label, track, amount);
      categoryBars.appendChild(row);
    });
}

function renderEntries() {
  entryList.innerHTML = '';

  if (entries.length === 0) {
    const li = document.createElement('li');
    li.className = 'empty-note';
    li.textContent = 'No transactions yet. Add one above.';
    entryList.appendChild(li);
    return;
  }

  [...entries].reverse().forEach(entry => {
    const li = document.createElement('li');
    li.className = 'entry-item';

    const info = document.createElement('div');
    info.className = 'entry-info';
    const desc = document.createElement('span');
    desc.className = 'entry-desc';
    desc.textContent = entry.desc;
    const meta = document.createElement('span');
    meta.className = 'entry-meta';
    meta.textContent = entry.category;
    info.append(desc, meta);

    const right = document.createElement('div');
    right.className = 'entry-right';

    const amount = document.createElement('span');
    amount.className = `entry-amount ${entry.type}`;
    amount.textContent = `${entry.type === 'income' ? '+' : '-'}${formatMoney(entry.amount)}`;

    const del = document.createElement('button');
    del.className = 'delete-entry';
    del.textContent = 'Remove';
    del.addEventListener('click', () => deleteEntry(entry.id));

    right.append(amount, del);
    li.append(info, right);
    entryList.appendChild(li);
  });
}

function render() {
  const { income, expense, balance } = computeTotals();
  balanceEl.textContent = formatMoney(balance);
  totalIncomeEl.textContent = formatMoney(income);
  totalExpenseEl.textContent = formatMoney(expense);
  renderCategoryBars();
  renderEntries();
}

form.addEventListener('submit', e => {
  e.preventDefault();
  const desc = descInput.value.trim();
  const amount = parseFloat(amountInput.value);
  const type = typeInput.value;
  const category = categoryInput.value;

  if (!desc || isNaN(amount) || amount <= 0) return;

  addEntry(desc, amount, type, category);
  descInput.value = '';
  amountInput.value = '';
  descInput.focus();
});

render();
