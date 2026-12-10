const express = require("express");
const router = express.Router();
const usuariosController = require("../controllers/usuariosController");
const autenticacao = require("../middleware/autenticacaoMiddleware");
const autorizacao = require("../middleware/autorizacaoMiddleware");

router.get("", autenticacao, usuariosController.listarUsuarios);
router.get("/:id", autenticacao, usuariosController.buscarIdUsuario);

router.put("/:id", autenticacao, autorizacao("admin"), usuariosController.atualizarUsuario);
router.delete("/:id", autenticacao, autorizacao("admin"), usuariosController.deletarUsuario);

module.exports = router;