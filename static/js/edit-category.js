async function loadCategory(categoryId) {
    try {
        const response = await fetch(`http://127.0.0.1:8000/category/${categoryId}`)

        if (!response.ok) {
            throw new Error(`Erro: ${response.status}`)
        }

        const categoryData = await response.json()

        const nameInput = document.getElementById("input-name-category")
        const descriptionInput = document.getElementById("input-description-category")

        nameInput.value = categoryData.name
        descriptionInput.value = categoryData.description || ""

    } catch (error) {
        console.log("Falha na requisição: ", error.message)
    }
}

async function updateCategory() {
    try {
        const urlParams = new URLSearchParams(window.location.search)
        const categoryId = urlParams.get('id')

        const nameInput = document.getElementById("input-name-category")
        const descriptionInput = document.getElementById("input-description-category")

        const updatedCategory = {
            name: nameInput.value,
            description: descriptionInput.value
        }

        const response = await fetch(`http://127.0.0.1:8000/categories/${categoryId}`, {
            method: 'PUT',
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(updatedCategory)
        })

        if (!response.ok) {
            throw new Error(`Erro: ${response.status}`)
        }

        window.location.href = 'categories.html'
    } catch (error) {
        console.log("Falha na requisição: ", error.message)
    }
}

const editCategoryForm = document.getElementById("form-edit-category")

editCategoryForm.addEventListener("submit", (event) => {
    event.preventDefault()
    updateCategory()
})

const urlParams = new URLSearchParams(window.location.search)
const categoryId = urlParams.get("id")

loadCategory(categoryId)