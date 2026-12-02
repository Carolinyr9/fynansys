let incomeExpenseChartInstance = null;
let categoryChartInstance = null;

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

        renderIncomeExpenseChart(dashboardData)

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
        expensesContainer.innerHTML = "<h3>Despesas por Categoria</h3>"

        expensesByCategory.forEach(expenseItem => {
            if(expenseItem.total_expenses > 0){
                const categoryCard = document.createElement("div")

                const categoryNameElement = document.createElement("p")
                categoryNameElement.textContent = expenseItem.category_name
                categoryCard.appendChild(categoryNameElement)

                const expenseAmountElement = document.createElement("p")
                expenseAmountElement.textContent = currencyFormatter.format(expenseItem.total_expenses)
                categoryCard.appendChild(expenseAmountElement)

                expensesContainer.appendChild(categoryCard)
            }  
        })

        renderCategoryChart(expensesByCategory)

    } catch (error) {
        console.log("Falha na requisição: ", error.message)
    }
}

function renderIncomeExpenseChart(data) {
    const canvas = document.getElementById("incomeExpenseChart")
    if (!canvas || typeof Chart === "undefined") return

    if (incomeExpenseChartInstance) {
        incomeExpenseChartInstance.destroy()
    }

    incomeExpenseChartInstance = new Chart(canvas, {
        type: "bar",
        data: {
            labels: ["Total Geral", "Mês Atual"],
            datasets: [
                {
                    label: "Receitas",
                    data: [Number(data.total_income), Number(data.monthly_income)],
                    backgroundColor: "#18181b",
                    borderRadius: 4
                },
                {
                    label: "Despesas",
                    data: [Number(data.total_expenses), Number(data.monthly_expenses)],
                    backgroundColor: "#a1a1aa",
                    borderRadius: 4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: "bottom", labels: { boxWidth: 12, font: { size: 12 } } }
            },
            scales: {
                x: { grid: { display: false } },
                y: { border: { display: false }, grid: { color: "#f4f4f5" } }
            }
        }
    })
}

function renderCategoryChart(items) {
    const canvas = document.getElementById("categoryChart")
    if (!canvas || typeof Chart === "undefined") return

    const filtered = items.filter(item => Number(item.total_expenses) > 0)
    const labels = filtered.length ? filtered.map(i => i.category_name) : ["Sem despesas"]
    const values = filtered.length ? filtered.map(i => Number(i.total_expenses)) : [1]
    const colors = filtered.length
        ? ["#18181b", "#52525b", "#71717a", "#a1a1aa", "#d4d4d8", "#e4e4e7"]
        : ["#e5e7eb"]

    if (categoryChartInstance) {
        categoryChartInstance.destroy()
    }

    categoryChartInstance = new Chart(canvas, {
        type: "doughnut",
        data: {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: colors,
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: "68%",
            plugins: {
                legend: { position: "bottom", labels: { boxWidth: 12, font: { size: 12 } } }
            }
        }
    })
}

loadDashboard()
loadExpensesByCategory()
