const express = require("express");
const router = express.Router();

const livrosController = require("../controllers/livrosController");
const autenticacao = require("../middleware/autenticacaoMiddleware");
const autorizacao = require("../middleware/autorizacaoMiddleware");

router.get("/", autenticacao, livrosController.listarLivros);
router.get("/:id", autenticacao, livrosController.buscarIdLivro);

router.post("/", autenticacao, autorizacao("admin"), livrosController.cadastrarLivro);
router.put("/:id", autenticacao, autorizacao("admin"), livrosController.atualizarLivro);
router.delete("/:id", autenticacao, autorizacao("admin"), livrosController.deletarLivro);

module.exports = router;