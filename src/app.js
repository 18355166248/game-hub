const grid = document.querySelector("#game-grid");
const count = document.querySelector("#game-count");
const buildTime = document.querySelector("#build-time");

const escapeHtml = (value) => String(value)
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;")
  .replaceAll("'", "&#039;");

try {
  const response = await fetch("./games.json", { cache: "no-store" });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const manifest = await response.json();
  count.textContent = manifest.games.length;
  buildTime.textContent = `BUILD ${new Date(manifest.builtAt).toLocaleDateString("zh-CN")}`;
  grid.innerHTML = manifest.games.map((game, index) => `
    <a class="game-card" data-theme="${escapeHtml(game.theme)}" href="./games/${encodeURIComponent(game.id)}/">
      <div class="card-visual" aria-hidden="true"><span class="orb"></span><span class="ring"></span><span class="pixel"></span></div>
      <span class="card-number">GAME_${String(index + 1).padStart(2, "0")}</span>
      <div class="card-copy">
        <small>${escapeHtml(game.eyebrow)}</small>
        <h3>${escapeHtml(game.title)}</h3>
        <p>${escapeHtml(game.description)}</p>
        <span class="play">开始游戏 <i>→</i></span>
      </div>
    </a>
  `).join("");
} catch (error) {
  count.textContent = "0";
  grid.innerHTML = `<div class="loading">游戏列表加载失败，请刷新重试。<br><small>${escapeHtml(error.message)}</small></div>`;
}
