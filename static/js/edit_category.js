
async function loadCategory(id) {
    try {
        const response = await fetch(`http://127.0.0.1:8000/category/${id}`)

        if (!response.ok) {
            throw new Error(`Erro: ${response.status}`)
        }

        const dados = await response.json()

        const input_category_name = document.getElementById("input_name_category")

        const input_category_description = document.getElementById("input_description_category")

        input_category_name.value = dados.name
        input_category_description.value = dados.description || ""

    } catch (erro) {
        console.log("Falha na requisição: ", erro.message)
    }
}

async function updateCategory() {
    try {

        const parametros = new URLSearchParams(window.location.search)
        const id = parametros.get('id')

        const input_category_name = document.getElementById("input_name_category")
        const input_category_description = document.getElementById("input_description_category")

        const dados = {
            "name": input_category_name.value,
            "description": input_category_description.value
        }

        const response = await fetch(`http://127.0.0.1:8000/categories/${id}`, {
            method: 'PUT', 
            headers: {"Content-Type": "application/json"}, 
            body: JSON.stringify(dados)
        });

        if (!response.ok) {
            throw new Error(`Erro: ${response.status}`)
        }

        window.location.href = 'categories.html'
    } catch (erro) {
        console.log("Falha na requisição: ", erro.message)
    }
}

const form = document.getElementById("form-edit-category")

form.addEventListener("submit", (event) => {
    event.preventDefault()
    updateCategory()
})

const parametros = new URLSearchParams(window.location.search)
const id = parametros.get("id")

loadCategory(id)