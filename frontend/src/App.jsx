import axios from 'axios'

function App() {

  async function testarAPI() {

    try {

      const resposta = await axios.get(
        'http://127.0.0.1:3001/produtos'
      )

      console.log(resposta.data)

      alert('API funcionando 🚀')

    } catch (erro) {

      console.log(erro)

      alert('Erro API')

    }

  }

  return (

    <div className="bg-black text-white min-h-screen flex flex-col items-center justify-center gap-4">

      <h1 className="text-5xl">
        Sistema Octopus 🚀
      </h1>

      <button
        onClick={testarAPI}
        className="bg-blue-600 px-6 py-3 rounded-lg"
      >
        Testar API
      </button>

    </div>

  )

}

export default App