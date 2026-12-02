import express from "express"
import conexao from "./db.js"

const app = express() 
const PORTA = 3000

app.use(express.json())

//rodar o servidor
app.listen(PORTA, () => {
    console.log(`Servidor novo rodando em http://localhost:${PORTA}`)
})

app.get('/produtos', async (req, res) => {
    try{
        //executar a consulta sql para selecioanr todas as linhas da tabela produtos
        //a desestrutução [linhas] pega apenas o array de registros retornados pelo banco
        const [linhas] = await conexao.query('SELECT * FROM produtos')
        //retorna os produtos encontrados em formato JSON
        res.json(linhas)

    } catch (error) {
        //se ocorrer algum erro na consulta ou na conexão, retorna status 500(Erro interno do servidor)
        res.status(500).json({
            mensagem: "Erro ao buscar produtos no banco de dados"
        })
    }
})

app.post('/produtos', async (req, res) => {
    //capturar os dados enviados no corpo da requisição
    const {nome, preco} = req.body
    try {
        //comando SQL com '?' para evitar SQL injection
        const sql = 'INSERT INTO produtos (nome, preco) VALUES (?,?)'

        //executa o insert passando os valores correspondentes aos '?'
        const [resultado] = await conexao.query(sql, [nome, preco])

        res.status(201).json({
            mensagem: 'Produto cadastrado com sucesso',
            produto: {
                id: resultado.insertId,
                nome,
                preco
            }
        })
    } catch (error) {
        res.status(500).json({
            mensagem: 'Erro ao cadastrar produto'
        })
    }
})

app.put('/produtos/:id', async (req, res) => {
    //captura o parâmetro dinâmico ':id' da url (ex. ://produtos/3 -> id = '3')
    const {id} = req.params

    //captura os novos valores de 'nome' e 'preco' enviados no corpo da requisição
    const{nome, preco} = req.body
    try{
        //atualizar nome e preco apenas na linha onde o "id" corresponde ao informado
        const sql = 'update produtos set nome = ?, preco = ? where id = ?'
        const [resultado] = await conexao.query(sql, [nome, preco,id])

        //confirma que a atualização deu certo
        res.json({
            mensagem: 'Produto alterado com sucesso'
        })

    } catch (error) {
        res.status(500).json({
            mensagem: 'Erro ao atualizar produto'
        })
    }
})

app.delete('/produtos/:id', async (req, res) => {
    const {id} = req.params
    try {
        const sql = 'delete from produtos where id = ?'
        const [resultado] = await conexao.query(sql, [id])

        if(resultado.affectedRows === 0){
            return res.status(404).json({
                mensagem: 'Produto não encontrado para exclusão'
            })
        }

        res.json({
            mensagem: 'Produto deletado com sucesso'
        })
    } catch (error) {
        res.status(500).json({
            mensagem: 'Erro ao excluir o produto'
        })
    }
})
