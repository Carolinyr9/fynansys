async function loadDashboard() {
    try {
        const response = await fetch('http://127.0.0.1:8000/dashboard')

        if (!response.ok) {
            throw new Error(`Erro: ${response.status}`)
        }

        const dashboardData = await response.json()
        console.log("Dados recebidos:", dashboardData)

        const currencyFormatter = new Intl.NumberFormat("pt-BR", {
            style: "currency",
            currency: "BRL"
        })

        const totalIncomeElement = document.getElementById("total-income")
        totalIncomeElement.textContent = currencyFormatter.format(dashboardData.total_income)

        const totalExpensesElement = document.getElementById("total-expenses")
        totalExpensesElement.textContent = currencyFormatter.format(dashboardData.total_expenses)

        const actualBalanceElement = document.getElementById("actual-balance")
        actualBalanceElement.textContent = currencyFormatter.format(dashboardData.balance)

    } catch (error) {
        console.log("Falha na requisição: ", error.message)
    }
}

async function loadExpensesByCategory() {
    try {
        const response = await fetch('http://127.0.0.1:8000/dashboard/expenses-by-categories')

        if (!response.ok) {
            throw new Error(`Erro: ${response.status}`)
        }

        const expensesByCategory = await response.json()
        console.log("Dados recebidos:", expensesByCategory)

        const currencyFormatter = new Intl.NumberFormat("pt-BR", {
            style: "currency",
            currency: "BRL"
        })

        const expensesContainer = document.getElementById("expenses-by-categories")
        expensesContainer.innerHTML = ""

        expensesByCategory.forEach(expenseItem => {
            const categoryCard = document.createElement("div")

            const categoryNameElement = document.createElement("p")
            categoryNameElement.textContent = expenseItem.category-name
            categoryCard.appendChild(categoryNameElement)

            const expenseAmountElement = document.createElement("p")
            expenseAmountElement.textContent = currencyFormatter.format(expenseItem.total_expenses)
            categoryCard.appendChild(expenseAmountElement)

            expensesContainer.appendChild(categoryCard)
        })

    } catch (error) {
        console.log("Falha na requisição: ", error.message)
    }
}

loadDashboard()
loadExpensesByCategory()