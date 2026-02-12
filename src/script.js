class Todo {
    selectors = {
        root: '[data-js-todo]',
        newTaskForm: '[data-js-todo-new-task-form]',
        newTaskInput: '[data-js-todo-new-task-input]',
        searchTaskForm: '[data-js-todo-search-task-form]',
        searchTaskInput: '[data-js-todo-search-task-input]',
        totalTasks: '[data-js-todo-total-tasks]',
        deleteAllButton: '[data-js-todo-delete-all-button]',
        list: '[data-js-todo-list]',
        item: '[data-js-todo-item]',
        itemCheckbox: '[data-js-todo-item-checkbox]',
        itemLabel: '[data-js-todo-item-label]',
        itemDeleteButton: '[data-js-todo-item-delete-button]',
        emptyMessage: '[data-js-todo-empty-message]',
        itemEditButton: '[data-js-todo-item-edit-button]'
    }

    stateClasses = {
        isVisible: 'is-visible',
        isDisappearing: 'is-disappearing',
    }

    localStorageKey = 'todo-item'

    constructor() {
        this.rootElement = document.querySelector(this.selectors.root)
        this.newTaskFormElement = this.rootElement.querySelector(this.selectors.newTaskForm)
        this.newTaskInputElement = this.rootElement.querySelector(this.selectors.newTaskInput)
        this.searchTaskFormElement = this.rootElement.querySelector(this.selectors.searchTaskForm)
        this.searchTaskInputElement = this.rootElement.querySelector(this.selectors.searchTaskInput)
        this.totalTasksElement = this.rootElement.querySelector(this.selectors.totalTasks)
        this.deleteAllButtonElement = this.rootElement.querySelector(this.selectors.deleteAllButton)
        this.listElement = this.rootElement.querySelector(this.selectors.list)
        this.emptyMessageElement = this.rootElement.querySelector(this.selectors.emptyMessage)

        this.state = {
            items: this.getItemsFromLocalStorage(),
            filteredItems: null,
            // filteredItems: null -  оно отвечает за отфильтрованные элементы, то есть после совершения поиска
            searchQuery: '',
            // searchQuery: '' - это текст поискового запроса
        }
        this.render()
        this.bindEvents()
    }

    getItemsFromLocalStorage(){
        const rawData = localStorage.getItem(this.localStorageKey)

        if(!rawData) {
            return []
        }

        try {
            const parsedData = JSON.parse(rawData)

            return Array.isArray(parsedData) ? parsedData : []
        } catch{
            console.error('Todo items parse error')
            return []
        }
    }

    saveItemsToLocalStorage() {
      localStorage.setItem(
          this.localStorageKey,
          JSON.stringify(this.state.items)
        // JSON.stringify(this.state.items) - превращаем все в строку и передаем актуальное состояние (items) todo листа
      )
    }

    render() {
        this.totalTasksElement.textContent = this.state.items.length

        this.deleteAllButtonElement.classList.toggle(

            this.stateClasses.isVisible,
            this.state.items.length > 0
        )

        const items = this.state.filteredItems ?? this.state.items

        this.listElement.innerHTML = items.map(({id, title, isChecked, createdAt}) => `
            <li class="todo__item todo-item" data-js-todo-item>
                <input
                        class="todo-item__checkbox"
                        id="${id}"
                        type="checkbox"
                        ${isChecked ? 'checked' : ''}
                        data-js-todo-item-checkbox
                />
                <label
                        class="todo-item__label"
                        for="${id}"
                        data-js-todo-item-label
                >
                    ${title}
                </label>
                <div class="todo__time">
                    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="12" cy="12" r="10" stroke="#999" stroke-width="2" fill="none"/>
                        <line x1="12" y1="6" x2="12" y2="12" stroke="#999" stroke-width="2" stroke-linecap="round"/>
                        <line x1="12" y1="12" x2="16" y2="14" stroke="#999" stroke-width="2" stroke-linecap="round"/>
                    </svg>
                    <span>${createdAt}</span> 
                </div>
<!--                <button class="todo-item__edit-button"-->
<!--                        type="button"-->
<!--                        title="Edit"-->
<!--                        aria-label="Edit"-->
<!--                        data-js-todo-item-edit-button-->
<!--                >-->
<!--                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">-->
<!--                         <path d="M3 17.25V21h3.75l11-11.03-3.75-3.75L3 17.25zM20.71 7.04a1.003 1.003 0 0 0 0-1.42l-2.34-2.34a1.003 1.003 0 0 0-1.42 0l-1.83 1.83 3.75 3.75 1.84-1.82z" fill="#000"/>-->
<!--                    </svg>-->
<!--                </button>-->
                <button
                        class="todo-item__delete-button"
                        type="button"
                        aria-label="Delete"
                        title="Delete"
                        data-js-todo-item-delete-button
                >
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M15 5L5 15M5 5L15 15" stroke="#757575" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </button>
            </li>
        `).join('')

        const isEmptyFilteredItems = this.state.filteredItems?.length === 0
        const isEmptyItems = this.state.items.length === 0


        this.emptyMessageElement.textContent =
            isEmptyFilteredItems ? 'Задачи не найдены'
                : isEmptyItems ? 'Задач пока нет'
                : ''
    }

    addItem(title) {
        this.state.items.push({
            id: crypto?.randomUUID() ?? Date.now().toString(),
            title,
            isChecked: false,
            createdAt: new Date().toLocaleTimeString([],{ hour: '2-digit', minute: '2-digit' }),
        })
        this.saveItemsToLocalStorage()
        this.render()
    }

    deleteItem(id) {
        this.state.items = this.state.items.filter((item) => item.id !== id)
        this.saveItemsToLocalStorage()
        this.render()
    }

    toggleCheckedState(id) {
        this.state.items = this.state.items.map((item) => {
            if(item.id === id){
                return {
                   ...item,
                    isChecked: !item.isChecked,
                }
            }
            return item
        })
    }

    filter() {
        const queryFormatted = this.state.searchQuery.toLowerCase()

        this.state.filteredItems = this.state.items.filter(({title}) => {
            const titleFormatted = title.toLowerCase()

            return titleFormatted.includes(queryFormatted)
        })
        this.render()
    }

    resetFilter() {
        this.state.filteredItems = null
        this.state.searchQuery = ''
        this.render()
    }

    onNewTaskFormSubmit = (event) => {
        event.preventDefault()

        const newTodoItemTitle = this.newTaskInputElement.value

        if (newTodoItemTitle.trim().length > 0){
            this.addItem(newTodoItemTitle)
            this.resetFilter()
            this.newTaskInputElement.value = ''
            this.newTaskInputElement.focus()
        }
    }

    onSearchTaskFormSubmit = (event) => {
        event.preventDefault()
    }

    onTaskInputChange = ({target}) => {
        const value = target.value.trim()

        if(value.length > 0){
            this.state.searchQuery = value
            this.filter()
        }else {
            this.resetFilter()
        }
    }

    onDeleteAllButtonClick = () => {
        const isConfirmed = confirm('Are you sure you want to delete all ?')

        if (isConfirmed){
            this.state.items = []
            this.saveItemsToLocalStorage()
            this.render()
        }
    }

    onClick = ({target}) => {
         if (target.matches(this.selectors.itemDeleteButton)) {
             const itemElement = target.closest(this.selectors.item)
             const itemCheckboxElement = itemElement.querySelector(this.selectors.itemCheckbox)

             itemElement.classList.add(this.stateClasses.isDisappearing)

             setTimeout(() => {
                 this.deleteItem(itemCheckboxElement.id)
             }, 400)
         }
    }

    onChange = ({target}) => {
        if(target.matches(this.selectors.itemCheckbox)){
            this.toggleCheckedState(target.id)
        }
    }

    bindEvents() {
        this.newTaskFormElement.addEventListener('submit', this.onNewTaskFormSubmit)
        this.searchTaskFormElement.addEventListener('submit', this.onSearchTaskFormSubmit)
        this.searchTaskInputElement.addEventListener('input', this.onTaskInputChange)
        this.deleteAllButtonElement.addEventListener('click', this.onDeleteAllButtonClick)
        this.listElement.addEventListener('click', this.onClick)
        this.listElement.addEventListener('change', this.onChange)
    }
}

new Todo()
