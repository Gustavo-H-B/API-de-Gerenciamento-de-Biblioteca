document.addEventListener("DOMContentLoaded", () => {
    const tabBtns = document.querySelectorAll(".livro-tab-btn");
    const modoTitulo = document.getElementById("livro-modo-titulo");
    const painelForm = document.getElementById("painel-form-livro");
    const painelRemover = document.getElementById("painel-remover-livro");
    const barraIdAtualizar = document.getElementById("barra-id-atualizar");
    const btnBuscarLivro = document.getElementById("btn-buscar-livro");
    const btnSubmitLivro = document.getElementById("btn-submit-livro");
    const formLivro = document.getElementById("form-livro");
    const formRemover = document.getElementById("form-remover-livro");

    const capaInput = document.getElementById("livro-capa-input");
    const capaPlaceholder = document.getElementById("capa-placeholder");
    const capaPreviewImg = document.getElementById("capa-preview-img");

    let modoAtual = "publicar";

    function trocarModo(modo) {
        modoAtual = modo;

        tabBtns.forEach((btn) => {
            btn.classList.toggle("is-active", btn.dataset.modo === modo);
        });

        if (modo === "publicar") {
            modoTitulo.textContent = "Publique um livro:";
            painelForm.hidden = false;
            painelRemover.hidden = true;
            barraIdAtualizar.hidden = true;
            btnSubmitLivro.textContent = "Publicar livro";
        } else if (modo === "atualizar") {
            modoTitulo.textContent = "Atualize um livro:";
            painelForm.hidden = false;
            painelRemover.hidden = true;
            barraIdAtualizar.hidden = false;
            btnSubmitLivro.textContent = "Atualizar livro";
        } else if (modo === "remover") {
            modoTitulo.textContent = "Remova um livro:";
            painelForm.hidden = true;
            painelRemover.hidden = false;
        }
    }

    tabBtns.forEach((btn) => {
        btn.addEventListener("click", () => trocarModo(btn.dataset.modo));
    });

    // Pré-visualização local da imagem da capa
    capaInput?.addEventListener("change", () => {
        const arquivo = capaInput.files?.[0];
        if (!arquivo) return;
        const leitor = new FileReader();
        leitor.onload = (ev) => {
            capaPreviewImg.src = ev.target.result;
            capaPreviewImg.hidden = false;
            capaPlaceholder.hidden = true;
        };
        leitor.readAsDataURL(arquivo);
    });

    // Buscar livro por ID no modo Atualizar -> GET /livros/:id
    btnBuscarLivro?.addEventListener("click", async () => {
        const id = document.getElementById("livro-id-atualizar").value.trim();
        if (!id) {
            window.mostrarToast("Digite o ID do livro primeiro.", true);
            return;
        }

        try {
            const livro = await SwamposAPI.request(`/livros/${id}`);
            document.getElementById("livro-titulo").value = livro.titulo || "";
            document.getElementById("livro-isbn").value = livro.isbn || "";
            document.getElementById("livro-ano").value = livro.ano_publicado ?? "";
            document.getElementById("livro-paginas").value = livro.numero_paginas ?? "";
            document.getElementById("livro-sinopse").value = livro.sinopse || "";
            window.mostrarToast(`Livro #${id} carregado!`);
        } catch (erro) {
            window.mostrarToast(erro.message || "Erro ao buscar livro.", true);
        }
    });

    // Publicar (POST /livros) ou Atualizar (PUT /livros/:id)
    formLivro?.addEventListener("submit", async (event) => {
        event.preventDefault();

        const payload = {
            titulo: document.getElementById("livro-titulo").value.trim(),
            isbn: document.getElementById("livro-isbn").value.trim(),
            ano_publicado: Number(document.getElementById("livro-ano").value),
            numero_paginas: Number(document.getElementById("livro-paginas").value),
            sinopse: document.getElementById("livro-sinopse").value.trim()
        };

        try {
            if (modoAtual === "publicar") {
                await SwamposAPI.request("/livros", {
                    method: "POST",
                    body: JSON.stringify(payload)
                });
                window.mostrarToast(`Livro "${payload.titulo}" publicado com sucesso!`);
                formLivro.reset();
                capaPreviewImg.hidden = true;
                capaPlaceholder.hidden = false;
            } else if (modoAtual === "atualizar") {
                const id = document.getElementById("livro-id-atualizar").value.trim();
                if (!id) {
                    window.mostrarToast("Informe o ID do livro para atualizar.", true);
                    return;
                }
                await SwamposAPI.request(`/livros/${id}`, {
                    method: "PUT",
                    body: JSON.stringify(payload)
                });
                window.mostrarToast(`Livro #${id} atualizado com sucesso!`);
            }
        } catch (erro) {
            window.mostrarToast(erro.message || "Erro ao salvar livro (verifique se está logado como admin).", true);
        }
    });

    // Remover livro -> DELETE /livros/:id
    formRemover?.addEventListener("submit", async (event) => {
        event.preventDefault();
        const id = document.getElementById("livro-id-remover").value.trim();
        if (!id) return;

        try {
            const resp = await SwamposAPI.request(`/livros/${id}`, {
                method: "DELETE"
            });
            window.mostrarToast(resp.mensagem || `Livro #${id} removido com sucesso!`);
            formRemover.reset();
        } catch (erro) {
            window.mostrarToast(erro.message || "Erro ao remover livro (verifique se está logado como admin).", true);
        }
    });
});
