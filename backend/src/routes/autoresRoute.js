const express = require("express");
const router = express.Router();
const autoresController = require("../controllers/autoresController");
const autenticacao = require("../middleware/autenticacaoMiddleware");
const autorizacao = require("../middleware/autorizacaoMiddleware");

router.get("/", autenticacao, autoresController.listarAutores);
router.get("/:id", autenticacao, autoresController.buscarIdAutor);

router.post("/", autenticacao, autorizacao("admin"), autoresController.cadastrarAutor);
router.put("/:id", autenticacao, autorizacao("admin"), autoresController.atualizarAutor);
router.delete("/:id", autenticacao, autorizacao("admin"), autoresController.deletarAutor);

module.exports = router;