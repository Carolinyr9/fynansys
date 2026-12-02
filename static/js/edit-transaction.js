async function loadTransactions(transactionId) {
    try {
        const response = await fetch(`http://127.0.0.1:8000/transactions/${transactionId}`);

        if (!response.ok) {
            throw new Error(`Erro: ${response.status}`);
        }

        const transaction = await response.json();

        document.getElementById("input-title-transaction").value = transaction.title ?? "";

        const typeRadio = document.querySelector(
            `input[name="transaction-type"][value="${transaction.transaction_type}"]`
        );
        if (typeRadio) {
            typeRadio.checked = true;
        }

        document.getElementById("input-description-transaction").value = transaction.description ?? "";
        document.getElementById("input-amount").value = transaction.amount ?? "";

        const dateInput = document.getElementById("date");
        if (dateInput && transaction.date) {
            dateInput.value = String(transaction.date).slice(0, 10);
        }

        const installmentRadio = document.querySelector(
            `input[name="installments"][value="${Boolean(transaction.is_installments)}"]`
        );
        if (installmentRadio) {
            installmentRadio.checked = true;
        }

        document.getElementById("total-installments").value = transaction.total_installments ?? 0;
        document.getElementById("actual-installment").value = transaction.actual_installment ?? 0;
        document.getElementById("category").value = transaction.category_id ?? "";
    } catch (error) {
        console.log("Falha na requisição: ", error.message);
    }
}

async function updateTransaction() {
    try {
        const urlParams = new URLSearchParams(window.location.search);
        const transactionId = urlParams.get("id");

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

        const rawCategory = document.getElementById("category").value.trim();
        const categoryId = rawCategory !== "" ? Number(rawCategory) : null;

        const updatedTransaction = {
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

        const response = await fetch(`http://127.0.0.1:8000/transactions/${transactionId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(updatedTransaction)
        });
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => null);
            console.log("Detalhes do erro 422:", errorData);
            alert(`Erro: ${response.status}`);
            throw new Error(`Erro: ${response.status}`);
        }

        window.location.href = "transactions.html";
    } catch (error) {
        console.log("Falha na requisição: ", error.message);
    }
}

const urlParams = new URLSearchParams(window.location.search);
const transactionId = urlParams.get("id");

if (transactionId) {
    loadTransactions(transactionId);
}

const editTransactionForm = document.getElementById("form-edit-transaction");

if (editTransactionForm) {
    editTransactionForm.addEventListener("submit", (event) => {
        event.preventDefault();
        updateTransaction();
    });
}