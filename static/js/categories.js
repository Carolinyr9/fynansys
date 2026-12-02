async function loadCategories() {
    const categoriesContainer = document.getElementById("view-categories");
    if (!categoriesContainer) {
        return;
    }

    try {
        const response = await fetch("http://127.0.0.1:8000/categories");

        if (!response.ok) {
            throw new Error(`Erro: ${response.status}`);
        }

        const categories = await response.json();
        categoriesContainer.innerHTML = "";

        categories.forEach((category) => {
            const categoryCard = document.createElement("div");

            const categoryNameElement = document.createElement("p");
            categoryNameElement.textContent = category.name;
            categoryCard.appendChild(categoryNameElement);

            const categoryDescriptionElement = document.createElement("p");
            categoryDescriptionElement.textContent = category.description || "";
            categoryCard.appendChild(categoryDescriptionElement);

            // Botão editar
            const editButton = document.createElement("button");
            editButton.textContent = "Editar";
            editButton.addEventListener("click", () => {
                window.location.href = `edit-category.html?id=${category.id}`;
            });
            categoryCard.appendChild(editButton);

            // Botão excluir
            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Excluir";
            deleteButton.addEventListener("click", () => {
                deleteCategory(category.id);
            });
            categoryCard.appendChild(deleteButton);

            categoriesContainer.appendChild(categoryCard);
        });
    } catch (error) {
        console.log("Falha na requisição: ", error.message);
    }
}

async function deleteCategory(categoryId) {
    try {
        const isConfirmed = confirm("Deseja realmente excluir esta categoria?");

        if (!isConfirmed) {
            return;
        }

        const response = await fetch(`http://127.0.0.1:8000/categories/${categoryId}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error(`Erro: ${response.status}`);
        }

        await loadCategories();
    } catch (error) {
        console.log("Falha na requisição: ", error.message);
    }
}

async function createCategory() {
    const categoryForm = document.getElementById("form-insert-category");
    const nameInput = document.getElementById("input-name-category");
    const descriptionInput = document.getElementById("input-description-category");

    if (!categoryForm || !nameInput || !descriptionInput) {
        return;
    }

    try {
        const newCategory = {
            name: nameInput.value.trim(),
            description: descriptionInput.value.trim() || null
        };

        const response = await fetch("http://127.0.0.1:8000/categories", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(newCategory)
        });

        if (!response.ok) {
            throw new Error(`Erro: ${response.status}`);
        }

        await loadCategories();
        categoryForm.reset();
    } catch (error) {
        console.log("Falha na requisição: ", error.message);
    }
}

export async function searchCategory(categoryName) {
    try {
        const response = await fetch(
            `http://127.0.0.1:8000/categories/by-name/${encodeURIComponent(categoryName)}`
        );

        if (!response.ok) {
            throw new Error(`Erro: ${response.status}`);
        }

        const foundCategory = await response.json();
        return foundCategory.id;
    } catch (error) {
        console.log("Falha na requisição: ", error.message);
        return null;
    }
}

const categoryForm = document.getElementById("form-insert-category");

if (categoryForm) {
    categoryForm.addEventListener("submit", (event) => {
        event.preventDefault();
        createCategory();
    });
}

loadCategories();