//  Firebase URL 
const DB_URL = 'https://todo-app-279c1-default-rtdb.europe-west1.firebasedatabase.app/todos'

//  Завдання 6: UI стани — завантаження та помилки 
function showLoading() {
  document.getElementById('loading-indicator').classList.remove('d-none')
}

function hideLoading() {
  document.getElementById('loading-indicator').classList.add('d-none')
}

function showError(message) {
  const el = document.getElementById('error-message')
  el.textContent = message
  el.classList.remove('d-none')
}

function hideError() {
  document.getElementById('error-message').classList.add('d-none')
}

// Завдання 3: getTodos — читання даних з БД (GET) 
async function getTodos() {
  showLoading()
  hideError()

  try {
    const response = await fetch(`${DB_URL}.json`)
    if (!response.ok) throw new Error(`Помилка сервера: ${response.status}`)

    const data = await response.json()
    console.log('Дані з Firebase:', data)

    // Firebase повертає об'єкт виду { "-id1": {text, checked}, "-id2": ... }
    // або null якщо БД порожня
    // Перетворюємо на масив об'єктів з полем id
    if (!data) return []

    return Object.entries(data).map(([id, value]) => ({
      id,
      text: value.text,
      checked: value.checked,
    }))
  } catch (error) {
    showError(`Не вдалося завантажити справи: ${error.message}`)
    return []
  } finally {
    hideLoading()
  }
}

// Завдання 2: addTodo — додавання даних в БД (POST)
async function addTodo(todo) {
  showLoading()
  hideError()

  try {
    const response = await fetch(`${DB_URL}.json`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: todo.text, checked: todo.checked }),
    })
    if (!response.ok) throw new Error(`Помилка сервера: ${response.status}`)

    const data = await response.json()
    console.log('Відповідь Firebase (POST):', data)
    // data.name — унікальний Firebase id
    return data.name
  } catch (error) {
    showError(`Не вдалося додати справу: ${error.message}`)
    return null
  } finally {
    hideLoading()
  }
}

// Завдання 4: deleteTodoFromDB — видалення даних з БД (DELETE) 
async function deleteTodoFromDB(id) {
  showLoading()
  hideError()

  try {
    const response = await fetch(`${DB_URL}/${id}.json`, {
      method: 'DELETE',
    })
    if (!response.ok) throw new Error(`Помилка сервера: ${response.status}`)
    console.log(`Справу ${id} видалено з Firebase`)
  } catch (error) {
    showError(`Не вдалося видалити справу: ${error.message}`)
  } finally {
    hideLoading()
  }
}

//  Завдання 5: updateTodoInDB — оновлення даних в БД (PATCH) 
async function updateTodoInDB(id, changes) {
  showLoading()
  hideError()

  try {
    const response = await fetch(`${DB_URL}/${id}.json`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(changes),
    })
    if (!response.ok) throw new Error(`Помилка сервера: ${response.status}`)
    console.log(`Справу ${id} оновлено у Firebase`)
  } catch (error) {
    showError(`Не вдалося оновити справу: ${error.message}`)
  } finally {
    hideLoading()
  }
}

//  Стан програми 
let todos = []

//  DOM-елементи 
const list = document.getElementById('todo-list')
const itemCountSpan = document.getElementById('item-count')
const uncheckedCountSpan = document.getElementById('unchecked-count')

// Функції відображення 
function renderTodo(todo) {
  const checkedAttr = todo.checked ? 'checked' : ''
  const labelClass = todo.checked ? 'text-success text-decoration-line-through' : ''

  return `
    <li class="list-group-item">
      <input
        type="checkbox"
        class="form-check-input me-2"
        id="${todo.id}"
        ${checkedAttr}
        onchange="checkTodo('${todo.id}')"
      />
      <label for="${todo.id}">
        <span class="${labelClass}">${todo.text}</span>
      </label>
      <button class="btn btn-danger btn-sm float-end" onclick="deleteTodo('${todo.id}')">delete</button>
    </li>
  `
}

function render(todos) {
  list.innerHTML = todos.map(renderTodo).join('')
}

function updateCounter() {
  itemCountSpan.textContent = todos.length
  uncheckedCountSpan.textContent = todos.filter(todo => !todo.checked).length
}

// Функції-дії
async function newTodo() {
  const text = prompt('Введіть нове завдання:')
  if (!text || text.trim() === '') return

  const newItem = { text: text.trim(), checked: false }
  const firebaseId = await addTodo(newItem)
  if (!firebaseId) return  // якщо була помилка — не додаємо локально

  newItem.id = firebaseId
  todos.push(newItem)

  render(todos)
  updateCounter()
}

async function deleteTodo(id) {
  await deleteTodoFromDB(id)

  todos = todos.filter(todo => todo.id !== id)
  render(todos)
  updateCounter()
}

async function checkTodo(id) {
  const todo = todos.find(t => t.id === id)
  if (!todo) return

  const updatedChecked = !todo.checked
  await updateTodoInDB(id, { checked: updatedChecked })

  todos = todos.map(t =>
    t.id === id ? { ...t, checked: updatedChecked } : t
  )

  render(todos)
  updateCounter()
}

// Ініціалізація: завантажуємо дані з БД при старті
async function init() {
  todos = await getTodos()
  render(todos)
  updateCounter()
}

init()