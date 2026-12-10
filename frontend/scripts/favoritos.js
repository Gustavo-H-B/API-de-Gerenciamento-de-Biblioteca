document.addEventListener("DOMContentLoaded", () => {
    const grid = document.getElementById("favoritos-grid");
    const inputBusca = document.getElementById("input-busca-fav");
    const formBusca = document.getElementById("form-busca-fav");

    function renderizar(filtro = "") {
        const termo = filtro.trim().toLowerCase();
        const favoritos = SwamposAPI.getFavoritos().filter((livro) => {
            if (!termo) return true;
            return (
                (livro.titulo || "").toLowerCase().includes(termo) ||
                (livro.autor || "").toLowerCase().includes(termo)
            );
        });

        grid.innerHTML = "";

        if (favoritos.length === 0) {
            grid.innerHTML = `<div class="favoritos-vazio">Nenhum livro favorito encontrado. Clique na estrela em qualquer livro para salvar aqui!</div>`;
            return;
        }

        favoritos.forEach((livro, idx) => {
            const card = document.createElement("article");
            card.className = "sw-book-card";

            card.innerHTML = `
                <button type="button" class="sw-star-btn desfavoritar" title="Remover dos favoritos">
                    <img src="../assets/estrela acesa.png" alt="Desfavoritar">
                </button>

                <div class="sw-book-cover" style="background: ${livro.tema || SwamposAPI.getCapaGradiente(livro.id || idx)}">
                    <span class="sw-book-cover-author">${livro.autor || "Autor"}</span>
                    <span class="sw-book-cover-title">${livro.titulo}</span>
                    <span class="sw-book-cover-meta">Favorito</span>
                </div>
            `;

            card.querySelector(".desfavoritar").addEventListener("click", () => {
                SwamposAPI.toggleFavorito(livro);
                window.mostrarToast(`"${livro.titulo}" removido dos favoritos.`);
                renderizar(inputBusca.value);
            });

            grid.appendChild(card);
        });
    }

    inputBusca?.addEventListener("input", () => renderizar(inputBusca.value));
    formBusca?.addEventListener("submit", (event) => {
        event.preventDefault();
        renderizar(inputBusca.value);
    });

    renderizar();
});
