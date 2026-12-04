const usuariosModel = require("../models/usuariosModel");
const { gerarHashSenha, verificarHashSenha } = require("../utils/security/hash");
const { criptografar, descriptografar } = require("../utils/security/criptografia");

async function buscarTodos(req, res) {
    try {
        const usuarios = await usuariosModel.buscarTodos();
        return res.json(usuarios);
    } catch(error) {
        console.log(error);
        return res.status(500).json({error: "Erro ao buscar usuários"});
    };
};

const buscarPorId = async (req, res) => {
    try {
        const id = req.params.id;
        const usuario = await usuariosModel.buscarPorId(id);

        if(!usuario){
            return res.status(404).json({error: "Usuário não encontrado"});
        };

        const cpf = descriptografar({
            ivArmazenado: usuario.cpf_iv, 
            tagArmazenada: usuario.cpf_tag, 
            valorArmazenado: usuario.cpf
        });

        return res.json({
            id: usuario.id,
            cpf: cpf,
            nomeCompleto: usuario.nome_completo,
            dataAniversario: usuario.data_aniversario,
            email: usuario.email,
            telefone: usuario.telefone
        });
    } catch(error) {
        console.log(error);
        return res.status(500).json({error: "Erro ao buscar usuário"});
    };
};

async function editar(req, res) {
    try {
        const id = req.params.id;
        const usuario = await usuariosModel.buscarPorId(id);

        if(!usuario) {
            return res.status(404).json({
                error: "Usuário não encontrado"
            });
        };

        const { cpf, nomeCompleto, dataNascimento, email, telefone, senha } = req.body;
        const dadosAtualizados = {};

        if(nomeCompleto !== undefined) {
            dadosAtualizados.nomeCompleto = nomeCompleto;
        }

        if(dataNascimento !== undefined) {
            dadosAtualizados.dataNascimento = dataNascimento;
        }

        if(email !== undefined) {
            dadosAtualizados.email = email;
        }

        if(telefone !== undefined) {
            dadosAtualizados.telefone = telefone;
        }

        if(cpf !== undefined) {
            const { iv: cpfIv, tag: cpfTag, valorCriptografado: cpfCriptografado } = criptografar(cpf);
            dadosAtualizados.cpf = cpf;
            dadosAtualizados.cpfIv = cpf;
            dadosAtualizados.cpfTag = cpfTag;
        };

        if(senha !== undefined) {
            const { salt: senhaSalt, hash: senhaHash } = gerarHashSenha(senha);
            dadosAtualizados.senhaSalt = senhaSalt;
            dadosAtualizados.senhaHash = senhaHash;
            
        };

        await usuariosModel.editar(id, dadosAtualizados);

        return res.json({
            mensagem: "Usuário editado com sucesso"
        });
    }catch(error) {
        console.log(error);
        return res.status(500).json({
            mensagem: "Erro ao editar usuário"
        });
    };
};

async function excluir(req, res) {
    try {
        const id = req.params.id;
        const usuario = await usuariosModel.buscarPorId(id);

        if(!usuario){
            return res.status(404).json({error: "Usuário não encontrado"});
        };

        await usuariosModel.excluir(id);

        return res.json({
            mensagem: "Usuário excluído com sucesso"
        });
    } catch(error) {
        console.log(error);
        return res.status(500).json({error: "Erro ao excluir usuário"});
    };
};

module.exports = {
    buscarTodos,
    buscarPorId,
    criar,
    editar,
    excluir
};