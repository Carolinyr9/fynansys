
async function loadCategories() {
    try {
        const response = await fetch('http://127.0.0.1:8000/categories')

        if (!response.ok) {
            throw new Error(`Erro: ${response.status}`)
        }

        const dados = await response.json()

        const div_principal = document.getElementById("view-categories")
        div_principal.innerHTML = ""

        dados.forEach(element => {
            const div_categorias = document.createElement("div")

            const category_name_element = document.createElement("p")
            category_name_element.textContent = element.name
            div_categorias.appendChild(category_name_element)

            const category_description_element = document.createElement("p")
            category_description_element.textContent = element.description || ""
            div_categorias.appendChild(category_description_element)

            // Botão editar
            const btn_edit = document.createElement("button")
            btn_edit.textContent = "Editar"
            btn_edit.addEventListener("click", () => {
                window.location.href = `edit_category.html?id=${element.id}`;
            })

            div_categorias.appendChild(btn_edit)

            // Botão excluir
            const btn_delete = document.createElement("button")
            btn_delete.textContent = "Excluir"
            btn_delete.addEventListener("click", () => {
                deleteCategory(element.id)
            })

            div_categorias.appendChild(btn_delete)

            div_principal.appendChild(div_categorias)
        })

    } catch (erro) {
        console.log("Falha na requisição: ", erro.message)
    }
}


async function deleteCategory(id) {
    try {
        const confirmDelete = confirm("Deseja realmente excluir esta categoria?")

        if (!confirmDelete) {
            return
        }

        const response = await fetch('http://127.0.0.1:8000/categories/' + id, {method: 'DELETE'});

        if (!response.ok) {
            throw new Error(`Erro: ${response.status}`)
        }

        await loadCategories()

    } catch (erro) {
        console.log("Falha na requisição: ", erro.message)
    }   

}

async function createCategory(){

    try{
        const input_category_name = document.getElementById("input_name_category")
        const input_category_description = document.getElementById("input_description_category")

        const dados = {
            "name": input_category_name.value,
            "description": input_category_description.value
        }

        const response = await fetch('http://127.0.0.1:8000/categories', {
            method: 'POST', 
            headers: {"Content-Type": "application/json"}, 
            body: JSON.stringify(dados)
        });

        if (!response.ok) {
            throw new Error(`Erro: ${response.status}`)
        }

        await loadCategories()
        form.reset()

    } catch (erro) {
        console.log("Falha na requisição: ", erro.message)
    }  

}


const form = document.getElementById("form-insert-category")

form.addEventListener("submit", (event) => {
    event.preventDefault()
    createCategory()
})

loadCategories()