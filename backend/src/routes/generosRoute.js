const express = require("express");
const router = express.Router();
const generosController = require("../controllers/generosController");
const autenticacao = require("../middleware/autenticacaoMiddleware");
const autorizacao = require("../middleware/autorizacaoMiddleware");

router.get("/", autenticacao, generosController.listarGeneros);
router.get("/:id", autenticacao, generosController.buscarIdGenero);

router.post("/", autenticacao, autorizacao("admin"), generosController.cadastrarGenero);
router.put("/:id", autenticacao, autorizacao("admin"), generosController.atualizarGenero);
router.delete("/:id", autenticacao, autorizacao("admin"), generosController.deletarGenero);

module.exports = router;