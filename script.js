const apiUrl = 'http://localhost:3000/items'; // CORREÇÃO 1: Ajustei para localhost, o aluno deve verificar o IP/porta correta da API.zip

document.addEventListener('DOMContentLoaded', () => {
    // Referências para os elementos da página
    const itemForm = document.getElementById('item-form'); 
    const itemIdInput = document.getElementById('item-id'); 
    const itemNameInput = document.getElementById('item-name');
    const btnSave = document.getElementById('btn-save');
    const btnCancel = document.getElementById('btn-cancel');
    const itemList = document.getElementById('item-list');

    // Carrega os itens quando a página é aberta
    loadItems();

    // Adiciona ou atualiza o item ao enviar o formulário
    itemForm.addEventListener('submit', (e) => {
        e.preventDefault(); // Evita o recarregamento da página
        const id = itemIdInput.value.trim();
        const name = itemNameInput.value.trim();
        if (name) { // Verifica se o campo não está vazio
            id ? updateItem(id, name) : createItem(name);
        }
    });

    // Reseta o formulário quando o botão de cancelar é clicado
    btnCancel.addEventListener('click', resetForm);

    // Função para carregar e exibir os itens da API
    function loadItems() {
        fetch(apiUrl)
            .then(res => {
                if (!res.ok) throw new Error('Erro ao carregar itens');
                return res.json();
            }) // Adicionando tratamento de erro
            .then(items => {
                itemList.innerHTML = ''; // Limpa a lista
                if (Array.isArray(items)) {
                    items.forEach(addItemToList); // Adiciona cada item à lista
                } else {
                    console.error("Resposta da API não é um array:", items);
                }
            })
            .catch(error => {
                console.error('Erro ao carregar itens:', error); // Exibe o erro no console
                itemList.innerHTML = '<li>Erro ao carregar itens. Verifique se a API está em execução.</li>';
            });
    }

    // Função que cria a interface do item e adiciona à lista
    function addItemToList(item) {
        const li = document.createElement('li'); // Cria um novo elemento de lista
        const itemId = item.id || item.Id; // Tenta 'id' e 'Id' para maior compatibilidade
        const itemName = item.name || item.nome; // Tenta 'name' e 'nome'
        
        li.innerHTML = `<span class="item-name">${itemName}</span>
                        <div class="item-actions">
                            <button class="btn-edit">Editar</button>
                            <button class="btn-delete">Excluir</button>
                        </div>`;
        
        // Eventos dos botões de editar e excluir
        li.querySelector('.btn-edit').addEventListener('click', () => editItem(item));
        li.querySelector('.btn-delete').addEventListener('click', () => deleteItem(itemId)); 
        itemList.appendChild(li); // Adiciona o item na lista
    }

    // Função para criar um novo item via POST
    function createItem(name) {
        fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: name }) // Envia o nome do novo item no formato correto
        })
        .then(res => {
            if (!res.ok) throw new Error('Erro ao criar item');
            return res.json();
        })
        .then(item => {
            loadItems(); 
            itemForm.reset(); // Limpa o formulário
        })
        .catch(console.error); // Exibe o erro no console
    }

    // Função que preenche o formulário para edição do item
    function editItem(item) {
        const itemId = item.id || item.Id; 
        const itemName = item.name || item.nome;
        itemIdInput.value = itemId; // Preenche o ID do item
        itemNameInput.value = itemName; // Preenche o nome do item
        btnSave.textContent = 'Atualizar Item'; // Altera o texto do botão para "Atualizar"
        btnCancel.classList.remove('hidden'); // Mostra o botão de cancelar
        itemNameInput.focus(); // Coloca o foco no campo de nome
    }

    // Função para atualizar um item via PUT
    function updateItem(id, name) {
        fetch(`${apiUrl}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: name }) 
        })
        .then(res => {
            if (!res.ok) throw new Error('Erro ao atualizar item');
            return res.json(); // Tenta ler a resposta, mesmo que não seja usada
        })
        .then(() => {
            resetForm(); // Reseta o formulário após a atualização
            loadItems(); // Recarrega a lista de itens
        })
        .catch(console.error); // Exibe o erro no console
    }

    // Função para deletar um item via DELETE
    function deleteItem(id) {
        if (confirm('Tem certeza que deseja excluir este item?')) { // Confirmação
            fetch(`${apiUrl}/${id}`, { method: 'DELETE' }) // Requisição DELETE
                .then(res => {
                    if (!res.ok) throw new Error('Erro ao excluir item');
                    
                })
                .then(() => loadItems()) // Recarrega a lista após a exclusão
                .catch(console.error); // Exibe o erro no console
        }
    }

    // Função para resetar o formulário
    function resetForm() {
        itemIdInput.value = ''; // Limpa o campo ID
        itemNameInput.value = ''; // Limpa o campo de nome
        btnSave.textContent = 'Adicionar Item'; // Volta o botão para "Adicionar"
        btnCancel.classList.add('hidden'); // Esconde o botão de cancelar
    }
});