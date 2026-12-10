const usuariosModel = require("../models/usuariosModel");
const { gerarHashSenha, verificarHashSenha } = require("../utils/crypto/hash");
const { criptografar, descriptografar } = require("../utils/crypto/criptografia");

const listarUsuarios = async (req, res) => {
    try {
        const usuarios = await usuariosModel.listarUsuarios();
        
        if (!usuarios || usuarios.length === 0){
            return res.status(404).json({
                mensagem: "Nenhum usuário encontrado."
            });
        };

        const usuariosFormatados = usuarios.map(usuario => {
            const cpfDescriptografado = descriptografar({
                ivArmazenado: usuario.cpf_iv, 
                tagArmazenada: usuario.cpf_tag, 
                valorArmazenado: usuario.cpf
            });
            
            return {
                id: usuario.id,
                cpf: cpfDescriptografado,
                nomeCompleto: usuario.nome_completo,
                dataAniversario: usuario.data_aniversario,
                email: usuario.email,
                telefone: usuario.telefone
            };
        });
        
        res.status(200).json(usuariosFormatados);

    } catch (erro) {
        console.error(erro);
        res.status(500).json({
            mensagem: "Erro interno no servidor."
        });
    };
};

const buscarIdUsuario = async (req, res) => {
    try {
        const id = req.params.id;

        if (!/^\d+$/.test(id)){
            return res.status(400).json({
                mensagem: "Id inválido, o id deve ser um número inteiro."
            });
        };
        
        const usuario = await usuariosModel.buscarIdUsuario(id);
        
        if (!usuario){
            return res.status(404).json({
                mensagem:"Usuário não encontrado."
            });
        };

        const cpf = descriptografar({
            ivArmazenado: usuario.cpf_iv, 
            tagArmazenada: usuario.cpf_tag, 
            valorArmazenado: usuario.cpf
        });
        
        res.status(200).json({
            id: usuario.id,
            cpf: cpf,
            nomeCompleto: usuario.nome_completo,
            dataAniversario: usuario.data_aniversario,
            email: usuario.email,
            telefone: usuario.telefone
        });

    } catch (erro) {
        console.error(erro);
        res.status(500).json({
            mensagem: "Erro interno no servidor."
        });
    };
};

const atualizarUsuario = async (req, res) => {
    try {
        const id = await req.params.id;
        const usuario = await usuariosModel.buscarIdUsuario(id);

        if(!usuario){
            return res.status(404).json({
                mensagem: "Usuário não encontrado."
            });
        };

        const {nome_completo, cpf, email, telefone, senha, data_nascimento} = req.body;
        const dadosAtualizados = {};

        if(nome_completo !== undefined) {
            dadosAtualizados.nome_completo = nome_completo;
        };

        if(email !== undefined) {
            dadosAtualizados.email = email;
        };

        if(telefone !== undefined) {
            dadosAtualizados.telefone = telefone;
        };

        if(data_nascimento !== undefined) {
            dadosAtualizados.data_nascimento = data_nascimento;
        };

        if(cpf !== undefined) {
            const {iv: cpf_iv, tag: cpf_tag, valorCriptografado: cpfCriptografado} = criptografar(cpf)
            dadosAtualizados.cpf = cpfCriptografado;
            dadosAtualizados.cpf_iv = cpf_iv;
            dadosAtualizados.cpf_tag = cpf_tag;
        };

        if(senha !== undefined) {
            const {salt: senha_salt, hash: senha_hash} = await gerarHashSenha(senha);
            dadosAtualizados.senha_salt = senha_salt;
            dadosAtualizados.senha_hash = senha_hash;
        };

        await usuariosModel.atualizarUsuario(id, dadosAtualizados);
        return res.status(202).json({
            mensagem: "Usuário editado com sucesso."
        });

    } catch (erro) {
        console.error(erro);
        res.status(500).json({
            mensagem: "Erro interno no servidor."
        });
    };
};

const deletarUsuario = async (req, res) => {
    try {
        const id = await req.params.id;

        if (!/^\d+$/.test(id)){
            return res.status(400).json({
                mensagem: "Id inválido, o id deve ser um número inteiro."
            });
        };

        const usuario = await usuariosModel.buscarIdUsuario(id);

        if (!usuario){
            return res.status(404).json({
                mensagem:"Usuário não encontrado."
            });
        };

        await usuariosModel.deletarUsuario(id);

        res.status(200).json({
            mensagem: `O usuario do id: ${id} foi deletado com sucesso.`
        });

    } catch (erro) {
        console.error(erro);
        res.status(500).json({
            mensagem: "Erro interno no servidor."
        });
    };
};

module.exports = {
    listarUsuarios,
    buscarIdUsuario,
    atualizarUsuario,
    deletarUsuario
};