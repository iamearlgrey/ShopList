import { onListChange, startSync, saveList } from "./data.js";
import { formatDayLabel, isToday, makeMealPlan } from "./dates.js";

let state = null;
let activeTab = "plan";
let saveTimer = null;

const $app = document.getElementById("app");

function scheduleSave(immediate = false) {
  clearTimeout(saveTimer);
  if (immediate) {
    saveList(state);
    return;
  }
  saveTimer = setTimeout(() => saveList(state), 400);
}

// ---------------------------------------------------------------- render

function render() {
  if (!state) {
    $app.innerHTML = `<div class="loading">Loading your list…</div>`;
    return;
  }
  $app.innerHTML = `
    ${renderHeader()}
    <main>${activeTab === "plan" ? renderPlan() : renderShop()}</main>
  `;
}

function renderHeader() {
  return `
    <header class="app-header">
      <h1>This Week</h1>
      <div class="tabs">
        <button class="tab ${activeTab === "plan" ? "active" : ""}" data-tab="plan">Plan</button>
        <button class="tab ${activeTab === "shop" ? "active" : ""}" data-tab="shop">Shop</button>
      </div>
    </header>
  `;
}

function renderPlan() {
  const mealCards = state.mealPlan
    .map((day, i) => {
      const today = isToday(day.date);
      return `
      <div class="day-card ${today ? "today" : ""}">
        <div class="day-label">${formatDayLabel(day.date)}</div>
        <input class="temp-input" type="text" inputmode="numeric" placeholder="temp"
               value="${escapeAttr(day.temp)}" data-day="${i}" data-field="temp" maxlength="6" />
        <textarea class="notes-input" placeholder="dinner / notes" data-day="${i}" data-field="notes">${escapeHtml(day.notes)}</textarea>
      </div>`;
    })
    .join("");

  const categories = Object.entries(state.categories)
    .map(([catName, items]) => {
      if (items.length === 0 && catName !== "Other") return catRow(catName, items);
      return catRow(catName, items);
    })
    .join("");

  return `
    <section class="meal-plan">
      <div class="meal-plan-scroll">${mealCards}</div>
    </section>

    <button class="new-week-btn" id="new-week-btn">Start New Week</button>

    <section class="plan-categories">
      ${categories}
    </section>
  `;

  function catRow(catName, items) {
    const chips = items
      .map((item) => {
        const selected = !!state.thisWeek.selected[item.id];
        return `<button class="chip ${selected ? "selected" : ""}" data-item="${item.id}">${escapeHtml(item.name)}</button>`;
      })
      .join("");
    return `
      <div class="category-block">
        <h2>${escapeHtml(catName)}</h2>
        <div class="chip-row">${chips}</div>
        <form class="add-item-form" data-cat="${escapeAttr(catName)}">
          <input type="text" placeholder="+ add item to ${escapeAttr(catName)}" />
        </form>
      </div>
    `;
  }
}

function renderShop() {
  const groups = Object.entries(state.categories)
    .map(([catName, items]) => {
      const picked = items.filter((it) => state.thisWeek.selected[it.id]);
      if (picked.length === 0) return "";
      const rows = picked
        .map((item) => {
          const checked = !!state.thisWeek.checked[item.id];
          return `
          <li class="shop-row ${checked ? "checked" : ""}" data-item="${item.id}">
            <span class="stamp"></span>
            <span class="item-name">${escapeHtml(item.name)}</span>
          </li>`;
        })
        .join("");
      return `<div class="shop-category"><h2>${escapeHtml(catName)}</h2><ul class="shop-list">${rows}</ul></div>`;
    })
    .join("");

  const totalPicked = Object.values(state.thisWeek.selected).filter(Boolean).length;
  const totalChecked = Object.keys(state.thisWeek.checked).filter((id) => state.thisWeek.checked[id] && state.thisWeek.selected[id]).length;

  if (totalPicked === 0) {
    return `<div class="empty-state">Nothing on the list yet — add items from the Plan tab.</div>`;
  }

  return `
    <div class="shop-toolbar">
      <div class="progress">${totalChecked} of ${totalPicked} picked up</div>
      <button id="share-btn" class="share-btn">Share as image</button>
    </div>
    <div id="shop-capture">${groups}</div>
  `;
}

// ---------------------------------------------------------------- helpers

function escapeHtml(s) {
  return (s || "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
}
function escapeAttr(s) {
  return escapeHtml(s).replace(/"/g, "&quot;");
}

// ---------------------------------------------------------------- events

$app.addEventListener("click", (e) => {
  const tabBtn = e.target.closest(".tab");
  if (tabBtn) {
    activeTab = tabBtn.dataset.tab;
    render();
    return;
  }

  const chip = e.target.closest(".chip");
  if (chip) {
    const id = chip.dataset.item;
    const isSelected = !!state.thisWeek.selected[id];
    if (isSelected) {
      delete state.thisWeek.selected[id];
      delete state.thisWeek.checked[id];
    } else {
      state.thisWeek.selected[id] = true;
    }
    scheduleSave(true);
    render();
    return;
  }

  const shopRow = e.target.closest(".shop-row");
  if (shopRow) {
    const id = shopRow.dataset.item;
    if (state.thisWeek.checked[id]) {
      delete state.thisWeek.checked[id];
    } else {
      state.thisWeek.checked[id] = true;
    }
    scheduleSave(true);
    render();
    return;
  }

  if (e.target.id === "new-week-btn") {
    if (confirm("Start a new week? This clears this week's picks and meal notes (your item list stays put).")) {
      state.mealPlan = makeMealPlan();
      state.thisWeek = { selected: {}, checked: {} };
      scheduleSave(true);
      render();
    }
    return;
  }

  if (e.target.id === "share-btn") {
    shareAsImage();
    return;
  }
});

$app.addEventListener("input", (e) => {
  if (e.target.matches(".temp-input, .notes-input")) {
    const day = Number(e.target.dataset.day);
    const field = e.target.dataset.field;
    state.mealPlan[day][field] = e.target.value;
    scheduleSave(false);
  }
});

$app.addEventListener("submit", (e) => {
  const form = e.target.closest(".add-item-form");
  if (!form) return;
  e.preventDefault();
  const input = form.querySelector("input");
  const name = input.value.trim();
  if (!name) return;
  const catName = form.dataset.cat;
  const id = crypto.randomUUID();
  state.categories[catName].push({ id, name });
  state.thisWeek.selected[id] = true; // you're adding it because you need it now
  scheduleSave(true);
  render();
});

async function shareAsImage() {
  const node = document.getElementById("shop-capture");
  const canvas = await html2canvas(node, { backgroundColor: "#FAF6EF", scale: 2 });
  canvas.toBlob(async (blob) => {
    const file = new File([blob], "grocery-list.png", { type: "image/png" });
    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: "Grocery list" });
        return;
      } catch (e) {
        // fall through to download if share is cancelled/unsupported
      }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "grocery-list.png";
    a.click();
    URL.revokeObjectURL(url);
  }, "image/png");
}

// ---------------------------------------------------------------- boot

onListChange((data) => {
  state = data;
  render();
});
startSync();
