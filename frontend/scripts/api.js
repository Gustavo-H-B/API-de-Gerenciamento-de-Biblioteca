// Configuração central da API da Biblioteca Swampos
const API_BASE_URL = "http://localhost:3001";

const SwamposAPI = {
    getToken() {
        return localStorage.getItem("swampos_token");
    },

    getUsuario() {
        try {
            return JSON.parse(localStorage.getItem("swampos_usuario") || "null");
        } catch (_) {
            return null;
        }
    },

    salvarSessao(token, usuario) {
        if (token) localStorage.setItem("swampos_token", token);
        if (usuario) localStorage.setItem("swampos_usuario", JSON.stringify(usuario));
    },

    limparSessao() {
        localStorage.removeItem("swampos_token");
        localStorage.removeItem("swampos_usuario");
    },

    async request(endpoint, options = {}) {
        const headers = {
            "Content-Type": "application/json",
            ...(options.headers || {})
        };

        const token = this.getToken();
        if (token) {
            headers.Authorization = `Bearer ${token}`;
        }

        const resposta = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            headers
        });

        const dados = await resposta.json().catch(() => ({}));

        if (!resposta.ok) {
            const msg = dados.erro || dados.mensagem || `Erro HTTP ${resposta.status}`;
            const erro = new Error(msg);
            erro.status = resposta.status;
            throw erro;
        }

        return dados;
    },

    // Favoritos salvos no navegador com os livros reais vindos do banco de dados
    getFavoritos() {
        try {
            const salvos = JSON.parse(localStorage.getItem("swampos_favoritos") || "[]");
            return Array.isArray(salvos) ? salvos : [];
        } catch (_) {
            return [];
        }
    },

    salvarFavoritos(lista) {
        localStorage.setItem("swampos_favoritos", JSON.stringify(lista));
    },

    toggleFavorito(livro) {
        const favoritos = this.getFavoritos();
        const idx = favoritos.findIndex((item) => String(item.id) === String(livro.id) || item.titulo === livro.titulo);
        let favoritado = false;

        if (idx >= 0) {
            favoritos.splice(idx, 1);
            favoritado = false;
        } else {
            favoritos.push(livro);
            favoritado = true;
        }

        this.salvarFavoritos(favoritos);
        return favoritado;
    },

    isFavorito(idOuTitulo) {
        const favoritos = this.getFavoritos();
        return favoritos.some((item) => String(item.id) === String(idOuTitulo) || item.titulo === idOuTitulo);
    },

    // Gera um gradiente elegante de capa com base no id/título
    getCapaGradiente(seed = 0) {
        const paletas = [
            "linear-gradient(160deg, #3c1f59, #1b0d2c)",
            "linear-gradient(160deg, #6e1f2d, #360c14)",
            "linear-gradient(160deg, #244f6e, #12283a)",
            "linear-gradient(160deg, #4f5e21, #262e0e)",
            "linear-gradient(160deg, #1b2d52, #0d162c)",
            "linear-gradient(160deg, #5e241b, #2c0f0c)",
            "linear-gradient(160deg, #254a24, #0f2110)",
            "linear-gradient(160deg, #6b5438, #362818)"
        ];
        const num = typeof seed === "number" ? seed : String(seed).length;
        return paletas[Math.abs(num) % paletas.length];
    }
};

window.SwamposAPI = SwamposAPI;
