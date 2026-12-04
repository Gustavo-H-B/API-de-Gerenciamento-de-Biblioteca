const dotenv = require("dotenv");
dotenv.config();

const cors = require("cors")
const express = require("express");
const app = express();
const PORT = process.env.API_PORT;

const livrosRoute = require("./routes/livrosRoute");
const autoresRoute = require("./routes/autoresRoute");
const generosRoute = require("./routes/generosRoute");
const usuariosRoute = require("./routes/usuariosRoute");
const emprestimosRoute = require("./routes/emprestimosRoute");
const authRoute = require("./routes/authRoutes");

app.use(cors());
app.use(express.json());

app.use("/auth", authRoute);
app.use("/livros", livrosRoute);
app.use("/autores", autoresRoute);
app.use("/generos", generosRoute);
app.use("/usuarios", usuariosRoute);
app.use("/emprestimos", emprestimosRoute);

app.listen(PORT, () =>{
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});