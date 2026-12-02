async function loadTransactions() {
    const transactionContainer = document.getElementById("view-transactions");
    if (!transactionContainer) {
        return;
    }

    try {
        const response = await fetch("http://127.0.0.1:8000/transactions");

        if (!response.ok) {
            throw new Error(`Erro: ${response.status}`);
        }

        const transactions = await response.json();
        transactionContainer.innerHTML = "";

        transactions.forEach((transaction) => {
            const transactionCard = document.createElement("div");

            const transactionTitleElement = document.createElement("p");
            transactionTitleElement.textContent = transaction.title;
            transactionCard.appendChild(transactionTitleElement);

            const transactionTypeElement = document.createElement("p");
            if (transaction.transaction_type === "INCOME") {
                transactionTypeElement.textContent = "Receita";
            } else {
                transactionTypeElement.textContent = "Despesa";
            }
            transactionCard.appendChild(transactionTypeElement);

            const transactionDescriptionElement = document.createElement("p");
            transactionDescriptionElement.textContent = transaction.description || "";
            transactionCard.appendChild(transactionDescriptionElement);

            const transactionAmountElement = document.createElement("p");
            transactionAmountElement.textContent = transaction.amount;
            transactionCard.appendChild(transactionAmountElement);

            // Botão editar
            const editButton = document.createElement("button");
            editButton.textContent = "Editar";
            editButton.addEventListener("click", () => {
                window.location.href = `edit-transaction.html?id=${transaction.id}`;
            });
            transactionCard.appendChild(editButton);

            // Botão excluir
            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Excluir";
            deleteButton.addEventListener("click", () => {
                deleteTransaction(transaction.id);
            });
            transactionCard.appendChild(deleteButton);

            transactionContainer.appendChild(transactionCard);
        });
    } catch (error) {
        console.log("Falha na requisição: ", error.message);
    }
}

async function deleteTransaction(transactionId) {
    try {
        const isConfirmed = confirm("Deseja realmente excluir esta transação?");

        if (!isConfirmed) {
            return;
        }

        const response = await fetch(`http://127.0.0.1:8000/transactions/${transactionId}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error(`Erro: ${response.status}`);
        }

        await loadTransactions();
    } catch (error) {
        console.log("Falha na requisição: ", error.message);
    }
}
async function createTransaction() {
    try {
        const title = document.getElementById("input-title-transaction").value.trim();

        const checkedType = document.querySelector('input[name="transaction-type"]:checked');
        const transactionType = checkedType ? checkedType.value : null;

        const description = document.getElementById("input-description-transaction").value.trim() || null;

        const rawAmount = document.getElementById("input-amount").value;
        const amount = rawAmount !== "" ? Number(rawAmount) : null;

        const rawDate = document.getElementById("date")?.value;
        const date = rawDate ? rawDate : null;

        const checkedInstallment = Array.from(document.getElementsByName("installments"))
            .find((el) => el.checked);
        const isInstallments = checkedInstallment ? checkedInstallment.value === "true" : false;

        const rawTotal = document.getElementById("total-installments").value;
        const totalInstallments = rawTotal !== "" ? Number(rawTotal) : 0;

        const rawActual = document.getElementById("actual-installment").value;
        const actualInstallment = rawActual !== "" ? Number(rawActual) : 0;

        const valueInstallment =
            amount !== null && totalInstallments > 0
                ? Number((amount / totalInstallments).toFixed(2))
                : 0;

        const categoryId = document.getElementById("category").value.trim();

        const newTransaction = {
            title: title || null,
            transaction_type: transactionType,
            description: description,
            amount: amount,
            ...(date ? { date: date } : {}),
            is_installments: isInstallments,
            total_installments: totalInstallments,
            value_installment: valueInstallment,
            actual_installment: actualInstallment,
            category_id: categoryId
        };

        const response = await fetch("http://127.0.0.1:8000/transactions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(newTransaction)
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);
            console.log("Detalhes do erro 422:", errorData);
            alert(`Erro: ${response.status}`)
            throw new Error(`Erro: ${response.status}`);
        }

        await loadTransactions();
        document.getElementById("form-insert-transaction")?.reset();
    } catch (error) {
        console.log("Falha na requisição: ", error.message);
    }
}

loadTransactions();

const transactionForm = document.getElementById("form-insert-transaction");

if (transactionForm) {
    transactionForm.addEventListener("submit", (event) => {
        event.preventDefault();
        createTransaction();
    });
}