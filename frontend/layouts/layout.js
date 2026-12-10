async function carregarLayout() {
    // 1. Injeta o layout.css automaticamente no <head> da página
    if (!document.querySelector('link[href="../layouts/layout.css"]')) {
        const linkCss = document.createElement("link");
        linkCss.rel = "stylesheet";
        linkCss.href = "../layouts/layout.css";
        document.head.appendChild(linkCss);
    }

    // 2. Procura os elementos com class="header" e class="footer"
    const headerEl = document.querySelector(".header");
    const footerEl = document.querySelector(".footer");

    // 3. Carrega e insere o HTML do header
    if (headerEl) {
        const respostaHeader = await fetch("../layouts/header.html");
        headerEl.innerHTML = await respostaHeader.text();
        inicializarHeader();
    }

    // 4. Carrega e insere o HTML do footer
    if (footerEl) {
        const respostaFooter = await fetch("../layouts/footer.html");
        footerEl.innerHTML = await respostaFooter.text();
    }
}

function inicializarHeader() {
    const paginaAtual = window.location.pathname.split("/").pop() || "home.html";

    // Marca em vermelho o ícone da página atual
    document.querySelectorAll(".sw-nav-btn[data-page]").forEach((link) => {
        if (link.dataset.page === paginaAtual && paginaAtual !== "home.html") {
            link.classList.add("is-active");
        }
    });

    // Atualiza tooltip do avatar com o nome do usuário logado
    const avatarEl = document.getElementById("sw-user-avatar");
    try {
        const usuario = JSON.parse(localStorage.getItem("swampos_usuario") || "null");
        if (usuario && avatarEl) {
            avatarEl.title = `${usuario.nome_completo} (${usuario.tipo})`;
            avatarEl.href = "recepcao.html";
        }
    } catch (_) {
        // ignora erro de parse
    }

    // Botão de logout limpa sessão ao clicar (se não estiver já na home)
    const logoutBtn = document.getElementById("sw-logout-btn");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", () => {
            if (paginaAtual !== "home.html") {
                localStorage.removeItem("swampos_token");
                localStorage.removeItem("swampos_usuario");
            }
        });
    }

    // Dropdown de notificações (Imagem 2) alimentado pelos empréstimos reais do backend
    const notifBtn = document.getElementById("sw-notif-btn");
    const notifDropdown = document.getElementById("sw-notif-dropdown");

    if (notifBtn && notifDropdown) {
        carregarNotificacoesReais();

        notifBtn.addEventListener("click", (event) => {
            event.stopPropagation();
            const aberto = notifDropdown.classList.toggle("is-open");
            notifBtn.classList.toggle("is-active", aberto);
            notifBtn.setAttribute("aria-expanded", String(aberto));
            notifDropdown.setAttribute("aria-hidden", String(!aberto));
        });

        document.addEventListener("click", (event) => {
            if (!notifDropdown.contains(event.target) && !notifBtn.contains(event.target)) {
                notifDropdown.classList.remove("is-open");
                notifBtn.classList.remove("is-active");
                notifBtn.setAttribute("aria-expanded", "false");
                notifDropdown.setAttribute("aria-hidden", "true");
            }
        });
    }
}

async function carregarNotificacoesReais() {
    const listaEl = document.getElementById("sw-notif-list");
    const badgeEl = document.getElementById("sw-notif-count");
    if (!listaEl || !badgeEl) return;

    try {
        const token = localStorage.getItem("swampos_token");
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        const resposta = await fetch("http://localhost:3001/emprestimos", { headers });
        if (!resposta.ok) return;
        const emprestimos = await resposta.json();

        if (!Array.isArray(emprestimos) || emprestimos.length === 0) {
            listaEl.innerHTML = "<li>Nenhuma pendência de devolução no momento.</li>";
            badgeEl.textContent = "0";
            return;
        }

        listaEl.innerHTML = emprestimos
            .map((emp) => {
                const data = String(emp.data_devolucao || "").slice(0, 10).split("-").reverse().join("/");
                return `<li>Devolver "${emp.Titulo_da_Obra}" até ${data} (${emp["Usuário"]})</li>`;
            })
            .join("");
        badgeEl.textContent = String(emprestimos.length);
    } catch (_) {
        // Mantém fallback se o servidor estiver desligado
    }
}

// Helper global de toast para feedback elegante nas páginas
window.mostrarToast = function (mensagem, isError = false) {
    let toast = document.getElementById("sw-toast");
    if (!toast) {
        toast = document.createElement("div");
        toast.id = "sw-toast";
        toast.className = "sw-toast";
        document.body.appendChild(toast);
    }

    toast.textContent = mensagem;
    toast.classList.toggle("is-error", isError);
    toast.classList.add("is-visible");

    clearTimeout(window.__swToastTimer);
    window.__swToastTimer = setTimeout(() => {
        toast.classList.remove("is-visible");
    }, 3400);
};

carregarLayout();
