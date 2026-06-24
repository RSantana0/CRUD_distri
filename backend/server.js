const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();

app.use(cors());
app.use(express.json());

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database:  'distribuidoraOctopus',
  password:'123456',
  port: 5432,
});

// TESTE
app.get('/', async (req, res)=>{
  const result = await pool.query('SELECT NOW()');
  res.json(result.rows);
});


// CADASTRAR PRODUTO
app.post('/produtos', async (req, res) => {
  const { nome, codigo_barras, preco, estoque } = req.body;

  const result = await pool.query(
    `INSERT INTO produtos (nome, codigo_barras, preco, estoque)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [nome, codigo_barras, preco, estoque]
  );

    res.json(result.rows[0]);
});

// LISTAR PRODUTOS
app.get('/produtos', async (req, res) => {
  const result = await pool.query(
    'SELECT * FROM produtos ORDER BY id DESC'
  );

  res.json(result.rows);
});

//BUSCAR PRODUTO VIA CÓDIGO
app.get('/produtos/:codigo', async (req, res) => {
  const { codigo } = req.params;

  const result = await pool.query(
    'SELECT * FROM produtos WHERE codigo_barras = $1',
    [codigo]
  );

  res.json(result.rows[0] || null);
});

// REALIZAR VENDA
app.post('/vendas', async (req, res) => {

  const { codigo_barras, quantidade } = req.body;

  // BUSCAR PRODUTO
  const produtoResult = await pool.query(
    'SELECT * FROM produtos WHERE codigo_barras = $1',
    [codigo_barras]
  );

  const produto = produtoResult.rows[0];

  // VERIFICA SE PRODUTO EXISTE
  if (!produto) {
    return res.status(404).json({
      erro: 'Produto não encontrado'
    });
  }

  // VERIFICA ESTOQUE
  if (produto.estoque < quantidade) {
    return res.status(400).json({
      erro: 'Estoque insuficiente'
    });
  }

  // CALCULA VALOR TOTAL
  const valor_total = produto.preco * quantidade;

  // REGISTRA VENDA
  const vendaResult = await pool.query(
    `INSERT INTO vendas
    (produto_id, quantidade, valor_total)
    VALUES ($1, $2, $3)
    RETURNING *`,
    [produto.id, quantidade, valor_total]
  );

  // BAIXA ESTOQUE
  await pool.query(
    `UPDATE produtos
     SET estoque = estoque - $1
     WHERE id = $2`,
    [quantidade, produto.id]
  );

  res.json({
    mensagem: 'Venda realizada com sucesso',
    venda: vendaResult.rows[0]
  });

});

app.listen(3001, () => {
  console.log('Servidor rodando');
});