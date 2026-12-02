async function loadTransactions() {
    try{
        const response = await fetch('http://127.0.0.1:8000/transactions')

        if (!response.ok) {
            throw new Error(`Erro: ${response.status}`)
        }

        transactions = await response.json()

        const transactionContainer = document.getElementById("view-transactions")
        transactionContainer.innerHTML = ""

        transactions.forEach(transaction => {
            const transactionCard = document.createElement("div")

            const transactionTitleElement = document.createElement("p")
            transactionTitleElement.textContent = transaction.title
            transactionCard.appendChild(transactionTitleElement)

            const transactionTypeElement = document.createElement("p")
            if(transaction.transaction_type.equals("INCOME")){
                transactionTypeElement.textContent = "Recebido"
            } else {
                transactionTypeElement.textContent = "Gasto"
            }
            transactionCard.appendChild(transactionTypeElement)

            const transactionDescriptionElement = document.createElement("p")
            transactionDescriptionElement.textContent = transaction.description
            transactionCard.appendChild(transactionDescriptionElement)

            const transactionAmountElement = document.createElement("p")
            transactionAmountElement.textContent = transaction.amount
            transactionCard.appendChild(transactionAmountElement)

            // Botão editar
            const editButton = document.createElement("button")
            editButton.textContent = "Editar"
            editButton.addEventListener("click", () => {
                window.location.href = `edit-transaction.html?id=${transaction.id}`
            })

            transactionCard.appendChild(editButton)

            // Botão excluir
            const deleteButton = document.createElement("button")
            deleteButton.textContent = "Excluir"
            deleteButton.addEventListener("click", () => {
                deleteTransaction(transaction.id)
            })

            transactionCard.appendChild(deleteButton)

            transactionContainer.appendChild(transactionCard)
        });

    } catch(error){
        console.log("Falha na requisição: ", error.message)
    }
}

async function deleteTransaction(transactionId) {
    try{
        const isConfirmed = confirm("Deseja realmente excluir esta transação?")

        if (!isConfirmed) {
            return
        }

        const response = await fetch(`http://127.0.0.1:8000/transactions/${transactionId}`, {
            method: 'DELETE'
        })

        if (!response.ok) {
            throw new Error(`Erro: ${response.status}`)
        }

        await loadTransactions()

    } catch (error) {
        console.log("Falha na requisição: ", error.message)
    }
}

async function createTransaction() {
    try{
        const title = document.getElementById("input-title-transaction")
        const transactionType = document.getElementById("transaction-type")
        const description = document.getElementById("input-description-transaction")
        const amount = document.getElementById("input-amount")
        const isInstallments = document.getElementsByName("installments")
        const totalInstallments = document.getElementById("total-installments")
        const actualInstallments = document.getElementById("actual-installment")
        const valueInstallments = amount / actualInstallments
        const categoryName = document.getElementById("category")




    }catch(error){
        console.log("Falha na requisição: ", error.message)
    }
}