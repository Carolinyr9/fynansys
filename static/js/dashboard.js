async function loadDashboard() {

    try {
        const response = await fetch('http://127.0.0.1:8000/dashboard')

        if (!response.ok) {
            throw new Error(`Erro: ${response.status}`)
        }

        const dados = await response.json()
        console.log("Dados recebidos:", dados)

        const currency = new Intl.NumberFormat("pt-BR", {style: "currency",currency: "BRL"})

        const total_income = document.getElementById("total_income")
        total_income.textContent = currency.format(dados.total_income)

        const total_expenses = document.getElementById("total_expenses")
        total_expenses.textContent = currency.format(dados.total_expenses)

        const actual_balance = document.getElementById("actual_balance")
        actual_balance.textContent = currency.format(dados.balance)

    } catch (erro) {
        console.log("Falha na requisição: ", erro.message)
    }
}

async function loadExpensesByCategory() {

    try {
        const response = await fetch('http://127.0.0.1:8000/dashboard/expenses-by-categories')

        if (!response.ok) {
            throw new Error(`Erro: ${response.status}`)
        }

        const dados = await response.json()
        console.log("Dados recebidos:", dados)

        const currency = new Intl.NumberFormat("pt-BR", {style: "currency",currency: "BRL"})

        const div_principal = document.getElementById("expenses_by_categories")
        div_principal.innerHTML = ""

        dados.forEach(element => {            
            const div_categorias = document.createElement("div")

            const category_name_element= document.createElement("p")
            category_name_element.textContent = element.category_name
            div_categorias.appendChild(category_name_element)
            
            const expense_element = document.createElement("p")
            expense_element.textContent = currency.format(element.total_expenses)
            div_categorias.appendChild(expense_element)

            div_principal.appendChild(div_categorias)
        });
            
    } catch (erro) {
        console.log("Falha na requisição: ", erro.message)
    }
}

loadDashboard()
loadExpensesByCategory()

