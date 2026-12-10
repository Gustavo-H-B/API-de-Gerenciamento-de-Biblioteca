document.addEventListener("DOMContentLoaded", () => {
    const formBusca = document.getElementById("form-busca");
    const inputBusca = document.getElementById("input-busca");
    const btnToggleFiltro = document.getElementById("btn-toggle-filtro");
    const filtroChipsWrap = document.getElementById("filtro-chips");
    const btnExplorar = document.getElementById("btn-explorar");
    const btnVoltar = document.getElementById("btn-voltar-recepcao");
    const estanteSection = document.getElementById("estante-resultados");
    const estanteGrid = document.getElementById("estante-grid");

    let filtroAtivo = "todos";

    btnToggleFiltro?.addEventListener("click", () => {
        filtroChipsWrap.hidden = !filtroChipsWrap.hidden;
    });

    filtroChipsWrap?.querySelectorAll(".filtro-chip").forEach((chip) => {
        chip.addEventListener("click", () => {
            filtroChipsWrap.querySelectorAll(".filtro-chip").forEach((c) => c.classList.remove("is-selected"));
            chip.classList.add("is-selected");
            filtroAtivo = chip.dataset.filtro;
            if (!estanteSection.hidden) {
                executarBusca(inputBusca.value.trim());
            }
        });
    });

    async function carregarCatalogo() {
        const resultado = { livros: [], autores: [], generos: [], livrosSemAuth: false, erroConexao: false };

        const [resLivros, resAutores, resGeneros] = await Promise.allSettled([
            SwamposAPI.request("/livros"),
            SwamposAPI.request("/autores"),
            SwamposAPI.request("/generos")
        ]);

        if (resLivros.status === "fulfilled" && Array.isArray(resLivros.value)) {
            resultado.livros = resLivros.value;
        } else if (resLivros.status === "rejected" && resLivros.reason?.status === 401) {
            resultado.livrosSemAuth = true;
        }

        if (resAutores.status === "fulfilled" && Array.isArray(resAutores.value)) {
            resultado.autores = resAutores.value;
        }

        if (resGeneros.status === "fulfilled" && Array.isArray(resGeneros.value)) {
            resultado.generos = resGeneros.value;
        }

        if (
            resLivros.status === "rejected" &&
            resAutores.status === "rejected" &&
            resGeneros.status === "rejected" &&
            !resultado.livrosSemAuth
        ) {
            resultado.erroConexao = true;
        }

        return resultado;
    }

    function entrarModoEstante() {
        document.body.classList.add("modo-estante");
        estanteSection.hidden = false;
        btnVoltar.hidden = false;
        btnExplorar.hidden = true;
    }

    function voltarRecepcao() {
        document.body.classList.remove("modo-estante");
        estanteSection.hidden = true;
        btnVoltar.hidden = true;
        btnExplorar.hidden = false;
        inputBusca.value = "";
    }

    function renderizarResultados(itens, aviso = "") {
        estanteGrid.innerHTML = "";

        if (aviso) {
            const banner = document.createElement("div");
            banner.className = "estante-vazio";
            banner.textContent = aviso;
            estanteGrid.appendChild(banner);
        }

        if (itens.length === 0) {
            if (!aviso) {
                estanteGrid.innerHTML = `<div class="estante-vazio">Nenhum resultado encontrado no banco de dados para sua pesquisa.</div>`;
            }
            return;
        }

        itens.forEach((item) => {
            const card = document.createElement("div");
            card.className = "estante-pill";

            const favAtivo = item.tipo === "Livro" && SwamposAPI.isFavorito(item.id || item.titulo);
            const starIcon = favAtivo ? "../assets/estrela acesa.png" : "../assets/estrela apagada.png";

            card.innerHTML = `
                <span class="estante-pill-tag">${item.tipo}</span>
                <span class="estante-pill-title">${item.titulo}</span>
                ${item.subtitulo ? `<span class="estante-pill-sub">${item.subtitulo}</span>` : ""}
                ${item.tipo === "Livro" ? `
                    <button type="button" class="sw-star-btn" title="Favoritar livro">
                        <img src="${starIcon}" alt="Favoritar">
                    </button>
                ` : ""}
            `;

            if (item.tipo === "Livro") {
                const starBtn = card.querySelector(".sw-star-btn");
                starBtn.addEventListener("click", (ev) => {
                    ev.stopPropagation();
                    const agoraFav = SwamposAPI.toggleFavorito({
                        id: item.id,
                        titulo: item.titulo,
                        autor: item.subtitulo || "Biblioteca Swampos",
                        tema: SwamposAPI.getCapaGradiente(item.id)
                    });
                    starBtn.querySelector("img").src = agoraFav
                        ? "../assets/estrela acesa.png"
                        : "../assets/estrela apagada.png";
                    window.mostrarToast(agoraFav ? `"${item.titulo}" salvo nos favoritos!` : `"${item.titulo}" removido dos favoritos.`);
                });
            } else if (item.tipo === "Gênero" || item.tipo === "Autor") {
                card.addEventListener("click", () => {
                    inputBusca.value = item.titulo;
                    executarBusca(item.titulo);
                });
            }

            estanteGrid.appendChild(card);
        });
    }

    async function executarBusca(termo) {
        entrarModoEstante();
        const dados = await carregarCatalogo();

        if (dados.erroConexao) {
            renderizarResultados([], "Não foi possível conectar ao backend (http://localhost:3001). Verifique se o servidor está rodando.");
            return;
        }

        const q = termo.toLowerCase();
        const itens = [];

        if (filtroAtivo === "todos" || filtroAtivo === "livros") {
            dados.livros
                .filter((l) => !q || (l.titulo || "").toLowerCase().includes(q) || (l.isbn || "").toLowerCase().includes(q) || (l.sinopse || "").toLowerCase().includes(q))
                .forEach((l) => {
                    itens.push({
                        id: l.id,
                        tipo: "Livro",
                        titulo: l.titulo,
                        subtitulo: `ID #${l.id} • Ano ${l.ano_publicado} • ${l.numero_paginas} págs.`
                    });
                });
        }

        if (filtroAtivo === "todos" || filtroAtivo === "autores") {
            dados.autores
                .filter((a) => !q || (a.nome_completo || "").toLowerCase().includes(q) || (a.nacionalidade || "").toLowerCase().includes(q))
                .forEach((a) => {
                    itens.push({
                        id: a.id,
                        tipo: "Autor",
                        titulo: a.nome_completo,
                        subtitulo: a.nacionalidade || ""
                    });
                });
        }

        if (filtroAtivo === "todos" || filtroAtivo === "generos") {
            dados.generos
                .filter((g) => !q || (g.nome || "").toLowerCase().includes(q))
                .forEach((g) => {
                    itens.push({
                        id: g.id,
                        tipo: "Gênero",
                        titulo: g.nome,
                        subtitulo: ""
                    });
                });
        }

        const aviso = dados.livrosSemAuth && (filtroAtivo === "todos" || filtroAtivo === "livros")
            ? "Faça login na tela inicial para visualizar os livros (rota /livros exige token)."
            : "";

        renderizarResultados(itens, aviso);
    }

    formBusca?.addEventListener("submit", (event) => {
        event.preventDefault();
        executarBusca(inputBusca.value.trim());
    });

    btnExplorar?.addEventListener("click", () => {
        executarBusca("");
    });

    btnVoltar?.addEventListener("click", voltarRecepcao);
});
