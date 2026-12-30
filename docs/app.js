const banner = document.getElementById("banner");
const messageField = document.getElementById("message");
const charCount = document.getElementById("char-count");
let home = null;

function showBanner(message) {
  banner.hidden = !message;
  banner.textContent = message || "";
}

function updateCharCount() {
  if (!charCount) return;
  charCount.textContent = `${messageField.value.length} / 4000`;
}

function renderHistory(history) {
  const list = document.getElementById("history-list");
  if (!history.length) {
    list.innerHTML = `<p class="meta">No recent checks yet.</p>`;
    return;
  }
  list.innerHTML = history
    .map(
      (item) => `
        <article class="history-item">
          <span class="risk ${item.risk}">${item.risk}</span>
          <div class="history-preview">${item.preview}</div>
          <div class="meta">${item.signCount} warning sign(s)</div>
        </article>
      `
    )
    .join("");
}

function renderHome() {
  document.getElementById("disclaimer").textContent = home.disclaimer;
  document.getElementById("sample-list").innerHTML = home.samples
    .map(
      (sample) => `
        <button type="button" data-sample="${sample.id}">
          <span class="sample-title">${sample.title}</span>
          <span class="sample-hint ${sample.riskHint || ""}">${sample.riskHint || "sample"} hint</span>
        </button>
      `
    )
    .join("");
  renderHistory(home.history);
}

function renderEmptyResult() {
  const result = document.getElementById("result");
  result.className = "result empty";
  result.innerHTML = `
    <p class="empty-title">No message checked yet.</p>
    <p class="empty-copy">Choose a sample or paste a message, then check warning signs to see the risk, explanations, and safer next steps.</p>
  `;
}

function renderResult(result) {
  const signs = result.signs.length
    ? result.signs
        .map((sign) => `<article class="sign"><strong>${sign.label}</strong><div class="meta">${sign.explain}</div></article>`)
        .join("")
    : `<p class="meta">No listed warning signs matched this paste.</p>`;
  const steps = result.saferNextSteps.map((step) => `<li>${step}</li>`).join("");
  const resultEl = document.getElementById("result");
  resultEl.classList.remove("empty");
  resultEl.innerHTML = `
    <div class="result-summary ${result.risk}">
      <p class="result-topline"><span class="risk ${result.risk}">${result.risk} risk</span> · score ${result.score}</p>
      <p>${result.summary}</p>
      <div class="score-track" aria-hidden="true"><div class="score-fill" style="width: ${Math.max(6, result.score)}%"></div></div>
    </div>
    <h3>Warning signs</h3>
    ${signs}
    <h3>Safer next steps</h3>
    <ol>${steps}</ol>
  `;
}

async function loadHome() {
  if (globalThis.__staticReady) await globalThis.__staticReady;
  const response = await fetch("/api/home");
  home = await response.json();
  renderHome();
}

async function post(url, body) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : "{}",
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}

document.getElementById("sample-list").addEventListener("click", (event) => {
  const button = event.target.closest("[data-sample]");
  const id = button && button.getAttribute("data-sample");
  if (!id) return;
  const sample = home.samples.find((item) => item.id === id);
  messageField.value = sample.message;
  updateCharCount();
});

messageField.addEventListener("input", updateCharCount);

document.getElementById("check-btn").addEventListener("click", async () => {
  try {
    const result = await post("/api/check", { message: messageField.value });
    renderResult(result);
    renderHistory(result.history);
    showBanner("Check complete. Review the warning signs and safer next steps.");
  } catch (error) {
    showBanner(error.message);
  }
});

document.getElementById("reset-btn").addEventListener("click", async () => {
  home = await post("/api/reset");
  renderHome();
  renderEmptyResult();
  showBanner("Demo data restored from the seed file.");
});

updateCharCount();
loadHome().catch((error) => showBanner(error.message));
