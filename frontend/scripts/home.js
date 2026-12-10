document.addEventListener("DOMContentLoaded", () => {
    const flipCard = document.getElementById("auth-flip-card");
    const btnIrCadastro = document.getElementById("btn-ir-cadastro");
    const btnIrLogin = document.getElementById("btn-ir-login");
    const btnEsqueci = document.getElementById("btn-esqueci");
    const formLogin = document.getElementById("form-login");
    const formCadastro = document.getElementById("form-cadastro");

    // Flip 3D entre Login e Cadastro
    btnIrCadastro?.addEventListener("click", () => {
        flipCard.classList.add("is-flipped");
    });

    btnIrLogin?.addEventListener("click", () => {
        flipCard.classList.remove("is-flipped");
    });

    // Alternar visibilidade da senha
    document.querySelectorAll(".sw-eye-btn[data-toggle-pass]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const input = document.getElementById(btn.dataset.togglePass);
            if (!input) return;
            input.type = input.type === "password" ? "text" : "password";
        });
    });

    btnEsqueci?.addEventListener("click", () => {
        window.mostrarToast("Entre em contato com a biblioteca para redefinir sua senha.");
    });

    // Submit de Login -> POST /auth/login
    formLogin?.addEventListener("submit", async (event) => {
        event.preventDefault();
        const email = document.getElementById("login-email").value.trim();
        const senha = document.getElementById("login-senha").value;

        try {
            const dados = await SwamposAPI.request("/auth/login", {
                method: "POST",
                body: JSON.stringify({ email, senha })
            });

            SwamposAPI.salvarSessao(dados.token, dados.usuario);
            window.mostrarToast(`Bem-vindo(a), ${dados.usuario.nome_completo}!`);

            setTimeout(() => {
                window.location.href = "recepcao.html";
            }, 800);
        } catch (erro) {
            window.mostrarToast(erro.message || "Erro ao fazer login.", true);
        }
    });

    // Submit de Cadastro -> POST /auth/cadastrar
    formCadastro?.addEventListener("submit", async (event) => {
        event.preventDefault();

        const nome_completo = document.getElementById("cad-nome").value.trim();
        const cpf = document.getElementById("cad-cpf").value.trim();
        const email = document.getElementById("cad-email").value.trim();
        const data_nascimento = document.getElementById("cad-nascimento").value;
        const telefone = document.getElementById("cad-telefone").value.replace(/\D/g, "");
        const senha = document.getElementById("cad-senha").value;
        const confirmarSenha = document.getElementById("cad-confirmar-senha").value;

        if (senha !== confirmarSenha) {
            window.mostrarToast("As senhas não coincidem!", true);
            return;
        }

        if (!telefone) {
            window.mostrarToast("Informe um telefone válido com apenas números.", true);
            return;
        }

        try {
            await SwamposAPI.request("/auth/cadastrar", {
                method: "POST",
                body: JSON.stringify({
                    nome_completo,
                    cpf,
                    email,
                    telefone: Number(telefone),
                    senha,
                    data_nascimento
                })
            });

            window.mostrarToast("Cadastro realizado com sucesso! Agora faça login.");
            formCadastro.reset();
            flipCard.classList.remove("is-flipped");
            document.getElementById("login-email").value = email;
        } catch (erro) {
            window.mostrarToast(erro.message || "Erro ao cadastrar usuário.", true);
        }
    });
});
