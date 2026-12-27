import './styles.css';

const root = document.querySelector('#app');

function renderHome() {
  root.innerHTML = `
    <main class="shell">
      <header class="topbar">
        <div class="brand-mark" aria-hidden="true">M</div>
        <div>
          <p class="eyebrow">RAGNAROK ONLINE CLASSIC IDLE</p>
          <h1>MyN Builds</h1>
        </div>
      </header>

      <section class="welcome" aria-labelledby="welcome-title">
        <p class="eyebrow">SEU LABORATÓRIO DE BUILDS</p>
        <h2 id="welcome-title">Tudo organizado.<br><span>Sem complicação.</span></h2>
        <p class="muted">Crie personagens, planeje atributos e compare equipamentos em um só lugar.</p>
      </section>

      <section class="actions" aria-label="Personagens">
        <button class="primary-action" type="button" id="create-character">
          <span class="action-symbol" aria-hidden="true">＋</span>
          <span><strong>Criar personagem</strong><small>Começar uma nova build</small></span>
          <span class="chevron" aria-hidden="true">›</span>
        </button>
        <div class="empty-state" id="character-list">
          <div class="empty-icon" aria-hidden="true">◇</div>
          <h3>Nenhum personagem ainda</h3>
          <p>Seus personagens aparecerão aqui depois que você criar o primeiro.</p>
        </div>
      </section>

      <footer class="footer-note">MyN Builds <span>•</span> Projeto novo, feito do zero</footer>
    </main>
  `;

  root.querySelector('#create-character').addEventListener('click', renderCreateCharacter);
}

function renderCreateCharacter() {
  root.innerHTML = `
    <main class="shell">
      <header class="subbar">
        <button class="back-button" id="back-home" type="button" aria-label="Voltar">‹</button>
        <div><p class="eyebrow">NOVO PERSONAGEM</p><h1>Criar personagem</h1></div>
      </header>
      <form class="character-form" id="character-form">
        <label>Nome do personagem<input name="name" maxlength="32" autocomplete="off" placeholder="Ex.: Meu personagem" required /></label>
        <label>Classe
          <input name="className" maxlength="60" autocomplete="off" placeholder="Selecione após carregar o catálogo" required />
          <small class="field-note">A lista oficial de classes será ativada quando o catálogo validado for incorporado.</small>
        </label>
        <div class="field-grid">
          <label>Nível base<input name="baseLevel" type="number" min="1" max="999" value="1" required /></label>
          <label>Nível de classe<input name="jobLevel" type="number" min="1" max="999" value="1" required /></label>
        </div>
        <p class="form-hint">Você poderá editar os dados do personagem depois.</p>
        <button class="submit-button" type="submit">Salvar personagem</button>
      </form>
    </main>
  `;

  root.querySelector('#back-home').addEventListener('click', renderHome);
  root.querySelector('#character-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const character = {
      id: crypto.randomUUID(),
      name: String(form.get('name')).trim(),
      className: String(form.get('className')).trim(),
      baseLevel: Number(form.get('baseLevel')),
      jobLevel: Number(form.get('jobLevel')),
      createdAt: new Date().toISOString()
    };
    const characters = loadCharacters();
    characters.push(character);
    localStorage.setItem('myn-builds.characters.v1', JSON.stringify(characters));
    renderHome();
  });
}

function loadCharacters() {
  try {
    const value = JSON.parse(localStorage.getItem('myn-builds.characters.v1') || '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

renderHome();
