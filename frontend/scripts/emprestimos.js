document.addEventListener("DOMContentLoaded", async () => {
    const grid = document.getElementById("emprestimos-grid");

    let lista = [];
    try {
        const dados = await SwamposAPI.request("/emprestimos");
        lista = Array.isArray(dados) ? dados : [];
    } catch (erro) {
        grid.innerHTML = `<div class="emprestimos-vazio">Não foi possível carregar os empréstimos do backend (${erro.message}). Verifique se o servidor está rodando em http://localhost:3001.</div>`;
        return;
    }

    function formatarData(valor) {
        if (!valor) return "";
        const str = String(valor).slice(0, 10);
        const partes = str.split("-");
        if (partes.length === 3) return `${partes[2]}/${partes[1]}/${partes[0]}`;
        return str;
    }

    grid.innerHTML = "";

    if (lista.length === 0) {
        grid.innerHTML = `<div class="emprestimos-vazio">Nenhum empréstimo registrado no banco de dados no momento.</div>`;
        return;
    }

    lista.forEach((emp, idx) => {
        const titulo = emp.Titulo_da_Obra || emp.titulo || "Livro sem título";
        const autor = emp.Autor || emp.autor || "Autor desconhecido";
        const leitor = emp["Usuário"] || "";
        const favAtivo = SwamposAPI.isFavorito(emp.id || titulo);
        const starImg = favAtivo ? "../assets/estrela acesa.png" : "../assets/estrela apagada.png";

        const card = document.createElement("article");
        card.className = "sw-book-card";

        card.innerHTML = `
            <button type="button" class="sw-star-btn" title="Favoritar livro">
                <img src="${starImg}" alt="Favorito">
            </button>

            <div class="sw-book-cover" style="background: ${SwamposAPI.getCapaGradiente(emp.id || idx)}">
                <span class="sw-book-cover-author">${autor}</span>
                <span class="sw-book-cover-title">${titulo}</span>
                <span class="sw-book-cover-meta">${leitor || "Emprestado"}</span>
            </div>

            ${emp.data_devolucao ? `<span class="emprestimo-prazo">Devolver até ${formatarData(emp.data_devolucao)}</span>` : ""}

            <button class="ler" type="button">Continuar lendo</button>
        `;

        card.querySelector(".sw-star-btn").addEventListener("click", (ev) => {
            const agoraFav = SwamposAPI.toggleFavorito({
                id: emp.id || idx + 200,
                titulo,
                autor,
                tema: SwamposAPI.getCapaGradiente(emp.id || idx)
            });
            ev.currentTarget.querySelector("img").src = agoraFav
                ? "../assets/estrela acesa.png"
                : "../assets/estrela apagada.png";
            window.mostrarToast(agoraFav ? `"${titulo}" adicionado aos favoritos!` : `"${titulo}" removido dos favoritos.`);
        });

        card.querySelector(".ler").addEventListener("click", () => {
            window.mostrarToast(`Abrindo leitura de "${titulo}"...`);
        });

        grid.appendChild(card);
    });
});
