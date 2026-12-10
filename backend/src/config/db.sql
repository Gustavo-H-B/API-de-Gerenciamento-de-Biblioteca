DROP DATABASE IF EXISTS biblioteca;

CREATE DATABASE biblioteca;
USE biblioteca;

CREATE TABLE livros (
	id INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(200) NOT NULL,
    isbn VARCHAR(20) NOT NULL UNIQUE,
    ano_publicado SMALLINT NOT NULL,
    numero_paginas INT NOT NULL,
    sinopse TEXT
);

CREATE TABLE generos (
	id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(80) NOT NULL UNIQUE
);

CREATE TABLE autores (
	id INT AUTO_INCREMENT PRIMARY KEY,
    nome_completo VARCHAR(150) NOT NULL,
    nacionalidade VARCHAR(80) NOT NULL,
    data_nascimento DATE
);

CREATE TABLE usuarios (
	id INT AUTO_INCREMENT PRIMARY KEY,
    nome_completo VARCHAR(150) NOT NULL,
    cpf VARBINARY(32) NOT NULL UNIQUE,
    cpf_iv BINARY(12) NOT NULL,
    cpf_tag BINARY(16) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
	telefone BIGINT NOT NULL UNIQUE,
    senha_hash BINARY(64) NOT NULL,
    senha_salt BINARY(16) NOT NULL,
    data_nascimento DATE,
    tipo ENUM('usuario', 'admin') NOT NULL DEFAULT 'usuario'
);

CREATE TABLE livros_genero (
	id_livro INT,
    id_genero INT,
	CONSTRAINT fk_livros_genero_livro FOREIGN KEY (id_livro) REFERENCES livros (id) ON DELETE CASCADE,
    CONSTRAINT fk_livros_genero_genero FOREIGN KEY (id_genero) REFERENCES generos (id) ON DELETE CASCADE
);

CREATE TABLE autores_livros (
id_autor INT,
id_livro INT,
CONSTRAINT fk_autores_livros_autor FOREIGN KEY (id_autor) REFERENCES autores (id) ON DELETE CASCADE,
CONSTRAINT fk_autores_livros_livro FOREIGN KEY (id_livro) REFERENCES livros (id) ON DELETE CASCADE
);

CREATE TABLE emprestimos (
	id INT AUTO_INCREMENT PRIMARY KEY,
    data_emprestimo DATE NOT NULL,
    data_devolucao DATE NOT NULL,
    id_livro INT NOT NULL,
    id_usuario INT NOT NULL,
    CONSTRAINT fk_emprestimos_livro FOREIGN KEY (id_livro) REFERENCES livros (id) ON DELETE cascade,
    CONSTRAINT fk_emprestimos_usuario FOREIGN KEY (id_usuario) REFERENCES usuarios (id) ON DELETE cascade
);

INSERT INTO generos (nome) VALUES
('Ficção Não Tão Científica'),
('Terror de Boleto Atrasado'),
('Romance com Mico em Público'),
('Autoajuda para Mágicos Falidos'),
('Suspense do Cachorro Latindo à Meia-Noite');

INSERT INTO autores (nome_completo, nacionalidade, data_nascimento) VALUES
('Machado de Cimento', 'Brasileira', '1839-06-21'),
('J.K. Rola-Rola', 'Britânica', '1965-07-31'),
('George Orelha', 'Britânica', '1903-06-25'),
('Stephen O-Brabo', 'Norte-Americana', '1947-09-21'),
('Ágata Cristaleira', 'Britânica', '1890-09-15');

INSERT INTO livros (titulo, isbn, ano_publicado, numero_paginas, sinopse) VALUES
('Dom Casmurro e o Visto no Zap', '978-85-0001-01', 1899, 250, 'Bentinho enlouquece tentando descobrir por que Capitu visualizou a mensagem e não respondeu há 3 dias.'),
('Harry Porco e a Coxinha Filosofal', '978-85-0001-02', 1997, 310, 'Um garoto descobre que é bruxo e usa magia proibida apenas para conseguir coxinha grátis no Recreio.'),
('1984: O Ano do Wi-Fi Lento', '978-85-0001-03', 1949, 328, 'O Grande Irmão controla a sociedade limitando a velocidade da internet a 512kbps.'),
('O Iluminado pelo Farol do Carro', '978-85-0001-04', 1977, 440, 'Um escritor passa a noite aterrorizado num hotel isolado porque esqueceu a luz do carro ligada e a bateria descarregou.'),
('O Mistério dos 10 Boletos Sem Pagar', '978-85-0001-05', 1939, 220, 'Uma história aterrorizante onde os personagens somem um a um após receberem notificações do Serasa.');

-- Senha base para Chaves, Seu Madruga, Agostinho e Goku: "senha"
-- Usuario 1 (Sapo) e admin com a senha original cadastrada
INSERT INTO usuarios (nome_completo, cpf, cpf_iv, cpf_tag, email, telefone, senha_hash, senha_salt, data_nascimento, tipo) VALUES
('Sapo', UNHEX('48B725B984E38203CE7FC4'), UNHEX('E902492102A53E17BDAE6CF2'), UNHEX('4798C68044F4CFCA93A1DF5A64D76E38'), 'cartao@postal', 47912345678, UNHEX('088CF8A3F199334B312AF0EE3DB93084E00445192685C6765AB15E706C4261114BCEE5C6EAAB8899CACBC0A47B9D376CA47D57BA1E3CC6ADB26DE3DEAADC6F8E'), UNHEX('41AC27AFFFFFBA102597E8A73DD29B88'), '2077-01-01', 'admin'),
('Chaves do Oito', UNHEX('C0E6A8E37CC32265B45FD0F55E43'), UNHEX('9351B5EDAB4AFBB196320892'), UNHEX('998CE0C20CEE96B12A4761482557B2D4'), 'chaves@vilas.com', 11911111111, UNHEX('B96DFEDD6090B55C4740BB7F051AFFA34C133B9B5ECDA54BDB5822F2A7D0485D3947CD7EB07E418797379BAFCD092C471C28A54C028B3DE5A529B26ADD3BA198'), UNHEX('23B5F943F2FEF54F9A29F5AD2BEBE934'), '1971-06-20', 'usuario'),
('Seu Madruga da Silva', UNHEX('D56C18D733001BD041016B6E5ED9'), UNHEX('3A6DF644F7E9C1E0171CAAD7'), UNHEX('03649297520C4E5E74C047E7C593A910'), 'devendo14meses@aluguel.com', 11922222222, UNHEX('C3190D77F520FD856270864100B9825FADD1C442A24DD9FC7C7AF63CD097164A0933EA553F6E5B56DEA5F3EA3E25022943FDECD4867150997C8810BED8C72DC7'), UNHEX('D376D6391805A2DAE5220B84743EFD33'), '1923-09-02', 'usuario'),
('Agostinho Carrara', UNHEX('DD9C9A19A1E895962176634DAF8D'), UNHEX('ED95BF020440F0AE5DD06C52'), UNHEX('90F6C453C541E23DDF581007CF2A2CA9'), 'carrara_taxi@br.com', 21933333333, UNHEX('E247971D3D4BF060EF2582F3CD4E1D529918B88E823DC414EABB63401CD64956F7C8AD6B11F7FDB78B9148D66973BA3D701F08DBBA4814FC1111C289C40138AA'), UNHEX('70DF070A4E975817B82A09B9EABDFA77'), '1965-04-12', 'usuario'),
('Goku da Silva', UNHEX('9503AC4F764783C50BA3BE53EEB2'), UNHEX('3AB261BB1AB9A2509FDF09EC'), UNHEX('00EA29ECF944E838A0613EFBA8EBAC02'), 'kamehameha@dbz.com', 11944444444, UNHEX('BA8AA2A26E91BD1490723E6F2F4BB7E136A01DBCABE957393D4164A2C05A9ACDFCA030C4D7CD3D594D1DA2C8535296F443E261A55A87A619611616F29C9CA101'), UNHEX('203BE79696B5929BB7D853EB1457D0CC'), '1984-04-26', 'usuario');

INSERT INTO livros_genero (id_livro, id_genero) VALUES
(1, 3),
(2, 4),
(3, 1),
(4, 2),
(5, 5);

INSERT INTO autores_livros (id_autor, id_livro) VALUES
(1, 1),
(2, 2),
(3, 3),
(4, 4),
(5, 5);

INSERT INTO emprestimos (data_emprestimo, data_devolucao, id_livro, id_usuario) VALUES
('2026-09-01', '2026-09-15', 1, 4),
('2026-09-10', '2026-09-24', 2, 2),
('2026-09-15', '2026-09-29', 5, 3);

SELECT * FROM usuarios;