const dotenv = require("dotn")

const jwt = require("jsonwebtoken");
const usuarioModel = require("../models/usuariosModel");

async function autenticar(req, res, next) {
    try {
        const authorization = req.headers.authorization;

        if (!authorization) {
            return res.status(401).json({
                erro: "Acess não autorizado. Token não informado"
            });
        };

        const [ tipo, token ] = authorization.split(" ");
        const dadosToken = jwt.verify(
            token,
            process.env.JWT_SECRET,
            {
                algorithms: ["HS256"]
            }
        );

        const usuario = await usuarioModel.buscarPorId(Number(dadosToken.sub));

        if (!usuario) {
            return res.status(404).json({
                erro: "Usuário não encontrado"
            });
        };

        req.usuario = {
            id: usuario.id,
            tipo: usuario.tipo
        };

        next();
    } catch(erro) {
        console.error("Erro interno na autentificação:\n", error);
        
        if (erro.name === "TokenExpiredError") {
            return res.status(401).json({
                erro: "Token inválido ou expirado"
            });
        };


        return res.status(500).json({
            erro: "Erro interno na autentificação"
        });
    };
};

module.exports = autenticacao;