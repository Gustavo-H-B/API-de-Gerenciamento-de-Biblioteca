const express = require("express");
const router = express.Router();
const emprestimosController = require("../controllers/emprestimosController");
const autenticacao = require("../middleware/autenticacaoMiddleware");
const autorizacao = require("../middleware/autorizacaoMiddleware");

router.get("/", autenticacao, emprestimosController.listarEmprestimos);
router.get("/:id", autenticacao, emprestimosController.buscarIdEmprestimo);

router.post("/", autenticacao, autorizacao("admin"), emprestimosController.cadastrarEmprestimo);
router.put("/:id", autenticacao, autorizacao("admin"), emprestimosController.atualizarEmprestimo);
router.delete("/:id", autenticacao, autorizacao("admin"), emprestimosController.deletarEmprestimo);

module.exports = router;