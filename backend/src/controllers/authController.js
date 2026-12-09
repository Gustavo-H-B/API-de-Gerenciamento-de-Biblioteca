const jwt = require("jsonwebtoken");
const usuariosModel = require("../models/usuariosModel");
const { criptografar } = require("../utils/crypto/criptografia");
const { gerarHashSenha, verificarHashSenha } = require("../utils/crypto/hash");

async function cadastrar(req, res) {
    try {
        const {nome_completo, cpf, email, telefone, senha, data_nascimento} = req.body;
        const { salt, hash } = await gerarHashSenha(senha);
        const { iv, tag, valorCriptografado } = criptografar(cpf);

        if (!nome_completo || nome_completo.trim() === 0){
            return res.status(400).json({
                mensagem: "O nome completo é obrigatório e não pode ficar vazio."
            });
        };

        if (nome_completo.length > 150){
            return res.status(400).json({
                mensagem: "O nome completo não pode exceder 150 caracteres."
            });
        };

        if (!cpf || cpf.trim() === 0){
            return res.status(400).json({
                mensagem: "O cpf é obrigatório e não pode ficar vazio."
            });
        };

        if (!email || email.trim() === 0){
            return res.status(400).json({
                mensagem: "O email é obrigatório e não pode ficar vazio."
            });
        };

        if (email.length > 150){
            return res.status(400).json({
                mensagem: "O email não pode exceder 150 caracteres."
            });
        };

        if (!telefone) {
            return res.status(400).json({
                mensagem: "Um número de telefone é obrigatório"
            });
        };

        if (!data_nascimento || data_nascimento.trim().length === 0) {
            return res.status(400).json({
                mensagem: "A data de nascimento é obrigatória."
            });
        };

        if (!/^\d{4}-\d{2}-\d{2}$/.test(data_nascimento)) {
            return res.status(400).json({
                mensagem: "Formato de data inválido. Use AAAA-MM-DD."
            });
        };
        
        const id = await usuariosModel.cadastrarUsuario({
            nome_completo,
            cpf: valorCriptografado, 
            cpf_iv: iv, 
            cpf_tag: tag, 
            email, 
            telefone, 
            senha_hash: hash, 
            senha_salt: salt,
            data_nascimento
        });

        return res.status(201).json({
            mensagem: "Usuário criado com sucesso.",
            usuario: {
                id,
                nome_completo: nome_completo,
                email: email,
                tipo: "usuario"
            }
        });

    } catch (erro) {
        console.error("Erro ao cadastrar usuário:\n", erro);
        
        if(erro.code == "ER_DUP_ENTRY") {
            return res.status(409).json({
                erro: "E-mail ou telefone já cadastrados"
            });
        };

        return res.status(500).json({
            mensagem: "Erro interno ao cadastrar usuário."
        });
    };
};

async function login(req, res) {
    try {
        const { email, senha } = req.body;

        if (!email || email.trim() === 0){
            return res.status(400).json({
                mensagem: "O email é obrigatório e não pode ficar vazio."
            });
        };

        if (email.length > 150){
            return res.status(400).json({
                mensagem: "O email não pode exceder 150 caracteres."
            });
        };

        const usuario = await usuariosModel.buscarEmail(email);
        
        if(!usuario) {
            return res.status(401).json({
                erro: "E-mail ou senha incorretos"
            });
        };

        const senhaVerificada = await verificarHashSenha(senha, { 
            saltArmazenado: usuario.senha_salt, 
            hashSenhaArmazenado: usuario.senha_hash
        });

        if(!senhaVerificada) {
            return res.status(401).json({
                erro: "E-mail ou senha incorretos"
            });
        };

        const token = jwt.sign(
            { tipo: usuario.tipo}, 
            process.env.JWT_SECRET, 
            { 
                subject: String(usuario.id),
                expiresIn: process.env.JWT_SECRET_IN
            }
        );

        return res.status(200).json({
            mensagem: "login feito com sucesso",
            token,
            usuario: {
                id: usuario.id,
                nome_completo: usuario.nome_completo,
                email: usuario.email,
                tipo: usuario.tipo
            }
        });

    } catch(erro) {
        console.error("Erro ao fazer login:\n", erro);

        return res.status(500).json({
            erro: "Erro interno ao fazer login"
        });
    };
};

module.exports = {
    cadastrar,
    login
};