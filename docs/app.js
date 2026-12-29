const banner = document.getElementById("banner");
let home = null;

function showBanner(message) {
  banner.hidden = !message;
  banner.textContent = message || "";
}

function renderHistory(history) {
  document.getElementById("history-list").innerHTML = history
    .map(
      (item) => `
        <article class="history-item">
          <span class="risk ${item.risk}">${item.risk}</span>
          <div>${item.preview}</div>
          <div class="meta">${item.signCount} warning sign(s)</div>
        </article>
      `
    )
    .join("");
}

function renderHome() {
  document.getElementById("disclaimer").textContent = home.disclaimer;
  document.getElementById("sample-list").innerHTML = home.samples
    .map((sample) => `<button type="button" data-sample="${sample.id}">${sample.title}</button>`)
    .join("");
  renderHistory(home.history);
}

function renderResult(result) {
  const signs = result.signs.length
    ? result.signs
        .map((sign) => `<article class="sign"><strong>${sign.label}</strong><div class="meta">${sign.explain}</div></article>`)
        .join("")
    : `<p class="meta">No listed warning signs matched this paste.</p>`;
  const steps = result.saferNextSteps.map((step) => `<li>${step}</li>`).join("");
  document.getElementById("result").classList.remove("empty");
  document.getElementById("result").innerHTML = `
    <p><span class="risk ${result.risk}">${result.risk} risk</span> · score ${result.score}</p>
    <p>${result.summary}</p>
    <h3>Warning signs</h3>
    ${signs}
    <h3>Safer next steps</h3>
    <ol>${steps}</ol>
  `;
}

async function loadHome() {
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
  const id = event.target.getAttribute("data-sample");
  if (!id) return;
  const sample = home.samples.find((item) => item.id === id);
  document.getElementById("message").value = sample.message;
});

document.getElementById("check-btn").addEventListener("click", async () => {
  try {
    const result = await post("/api/check", { message: document.getElementById("message").value });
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
  document.getElementById("result").className = "result empty";
  document.getElementById("result").textContent = "No message checked yet.";
  showBanner("Demo data restored from the seed file.");
});

loadHome().catch((error) => showBanner(error.message));
