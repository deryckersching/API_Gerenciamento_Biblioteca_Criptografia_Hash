const jwt = require("jsonwebtoken");
const usuariosModel = require("../models/usuariosModel");
const { criptogarafar } = require("../utils/security/criptografia");
const { gerarHash, verificarHash } = require("../utils/security/hash");

async function cadastrar(req, res) {
    try {
        const { cpf, nomeCompleto, dataAniversario, email, telefone, senha } = req.body;

        const { iv: cpfIv, tag: cpfTag, valorCriptografado: cpfCriptografado } = criptografar(cpf);
        const { salt, hash } = await gerarHashSenha(senha);

        const dadosUsuario = { cpf: cpfCryptografado, cpfIv: cpfIv, cpfTag: cpfTag, nomeCompleto, dataAniversario, email, telefone, senhaSalt: salt, senhaHash: hash };

        const id =  await usuariosModel.criar(dadosUsuario);

        return res.status(201).json({
            mensagem: "usuário criado com sucesso",
            usuario: {
                id,
                nomeCompleto: nomeCompleto,
                email: email,
                tipo: "usuario"
            }
        });

    } catch(error) {
        console.log("Erro ao cadastrar usuário:\n", error);

        if(error.code == "ER_DUP_ENTRY") {
            return res.status(409).json({
                error: "E-mail ou telefone já cadastrados"
            });
        };

        return res.status(500).json({
            error: "Erro interno ao cadastrar usuário"
        });
    };
};

async function login(req, res) {
    try {
        const { email, senha } = req.body;

        const usuario = await usuariosModel.buscarPorEmail(email);

        if(!usuario) {
            return res.status(401).json({
                error: "E-mail ou senha incorretos"
            });
        };

        const senhaVerificada = await verificarHash(senha, { 
            saltArmazenado: usuario.senhaSalt, 
            hashArmazenado: usuario.senhaHash 
        });
        
        if(!senhaVerificada) {
            return res.status(401).json({
                error: "E-mail ou senha incorretos"
            });
        };
        
        const token = jwt.sign(
            { tipo: usuario.tipo }, 
            process.env.JWT_SECRET, 
            { 
                subject: String(usuario.id),
                expiresIn: process.env.JWT_EXPIRES_IN
            }
        );

        return res.status(200).json({
            mensagem: "Login feito com sucesso",
            token,
            usuario: {
                id: usuario.id,
                nomeCompleto: usuario.nomeCompleto,
                email: usuario.email,
                tipo: usuario.tipo
            }
        });

    } catch(error) {
        console.error("Erro ao fazer login:\n", error);

        return res.status(500).json({
            error: "Erro interno ao fazer login"
        });
    };
};

module.exports = {
    cadastrar,
    login
};