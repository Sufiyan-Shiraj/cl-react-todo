import { useEffect, useState } from 'react';

const STORAGE_KEY = 'mulearn-react-todos-v1';

function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [todos, setTodos] = useState(loadTodos);
  const [text, setText] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch {
      // ignore storage quota errors
    }
  }, [todos]);

  function handleAdd(e) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    setTodos((prev) => [
      { id: crypto.randomUUID(), title: trimmed, completed: false, createdAt: Date.now() },
      ...prev,
    ]);
    setText('');
  }

  function toggleTodo(id) {
    setTodos((prev) =>
      prev.map((todo) => (todo.id === id ? { ...todo, completed: !todo.completed } : todo)),
    );
  }

  function deleteTodo(id) {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  }

  function clearCompleted() {
    setTodos((prev) => prev.filter((todo) => !todo.completed));
  }

  const remaining = todos.filter((t) => !t.completed).length;
  const completedCount = todos.length - remaining;

  const visibleTodos = todos.filter((todo) => {
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true;
  });

  return (
    <main className="app">
      <header className="header">
        <h1>To-Do List</h1>
        <p className="subtitle">Organize your day. Stored locally in your browser.</p>
      </header>

      <form className="add-form" onSubmit={handleAdd}>
        <label className="sr-only" htmlFor="todo-input">New task</label>
        <input
          id="todo-input"
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a new task..."
          autoComplete="off"
        />
        <button type="submit">Add</button>
      </form>

      <div className="toolbar">
        <div className="filters" role="group" aria-label="Filter tasks">
          {['all', 'active', 'completed'].map((key) => (
            <button
              key={key}
              type="button"
              className={`filter-btn${filter === key ? ' active' : ''}`}
              onClick={() => setFilter(key)}
            >
              {key[0].toUpperCase() + key.slice(1)}
            </button>
          ))}
        </div>
        <span className="stats">{remaining} left</span>
      </div>

      {visibleTodos.length === 0 ? (
        <p className="empty">
          {todos.length === 0 ? 'No tasks yet. Add one above!' : 'No tasks match this filter.'}
        </p>
      ) : (
        <ul className="todo-list">
          {visibleTodos.map((todo) => (
            <li key={todo.id} className={`todo-item${todo.completed ? ' done' : ''}`}>
              <label className="todo-check">
                <input
                  type="checkbox"
                  checked={todo.completed}
                  onChange={() => toggleTodo(todo.id)}
                />
                <span>{todo.title}</span>
              </label>
              <button
                type="button"
                className="delete-btn"
                onClick={() => deleteTodo(todo.id)}
                aria-label={`Delete ${todo.title}`}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}

      {completedCount > 0 && (
        <footer className="footer">
          <button type="button" className="clear-btn" onClick={clearCompleted}>
            Clear completed ({completedCount})
          </button>
        </footer>
      )}
    </main>
  );
}
