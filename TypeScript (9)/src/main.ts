interface ApiTask {
  userId: number;
  id: number;
  title: string;
  completed: boolean;
}

type LoadState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; message: string };

type TaskFilter = "all" | "completed" | "active";

const TASKS_URL = "https://jsonplaceholder.typicode.com/todos?_limit=10";

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isApiTask(value: unknown): value is ApiTask {
  if (!isPlainObject(value)) {
    return false;
  }

  const userIdOk =
    typeof value.userId === "number" && Number.isInteger(value.userId);
  const idOk =
    typeof value.id === "number" && Number.isInteger(value.id);
  const titleOk = typeof value.title === "string";
  const completedOk = typeof value.completed === "boolean";

  return userIdOk && idOk && titleOk && completedOk;
}

function parseApiTasks(value: unknown): ApiTask[] {
  if (!Array.isArray(value)) {
    throw new Error("Ожидался массив задач");
  }

  const entries: unknown[] = value;
  const parsed: ApiTask[] = [];

  for (const entry of entries) {
    if (!isApiTask(entry)) {
      throw new Error("Получена задача неверного формата");
    }
    parsed.push(entry);
  }

  return parsed;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return "Произошла неизвестная ошибка";
}

async function loadTasks(signal?: AbortSignal): Promise<ApiTask[]> {
  const response = await fetch(TASKS_URL, { signal });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const raw: unknown = await response.json();
  return parseApiTasks(raw);
}

async function loadParallelSources(): Promise<[ApiTask[], ApiTask[]]> {
  const first = loadTasks();
  const second = loadTasks();
  return Promise.all([first, second]);
}

function filterTasks(tasks: ApiTask[], filter: TaskFilter): ApiTask[] {
  const result: ApiTask[] = [];

  for (const task of tasks) {
    if (filter === "completed" && !task.completed) {
      continue;
    }
    if (filter === "active" && task.completed) {
      continue;
    }
    result.push(task);
  }

  return result;
}

function renderState(
  state: LoadState<ApiTask[]>,
  filter: TaskFilter,
  statusEl: HTMLElement,
  listEl: HTMLUListElement
): void {
  listEl.textContent = "";

  if (state.status === "idle") {
    statusEl.textContent = "Ожидание запуска";
    return;
  }

  if (state.status === "loading") {
    statusEl.textContent = "Загрузка...";
    return;
  }

  if (state.status === "error") {
    statusEl.textContent = `Ошибка: ${state.message}`;
    return;
  }

  const visibleTasks = filterTasks(state.data, filter);

  if (state.data.length === 0) {
    statusEl.textContent = "Список задач пуст";
    return;
  }

  statusEl.textContent = `Показано задач: ${visibleTasks.length} из ${state.data.length}`;

  for (const task of visibleTasks) {
    const row = document.createElement("li");

    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = task.completed;
    box.disabled = true;

    const label = document.createElement("span");
    label.textContent = ` ${task.title}`;

    row.appendChild(box);
    row.appendChild(label);
    listEl.appendChild(row);
  }
}

function initTasksApp(): void {
  const loadBtn = document.querySelector<HTMLButtonElement>("#load-btn");
  const cancelBtn = document.querySelector<HTMLButtonElement>("#cancel-btn");
  const filterSelect = document.querySelector<HTMLSelectElement>("#status-filter");
  const statusEl = document.querySelector<HTMLElement>("#status-message");
  const listEl = document.querySelector<HTMLUListElement>("#tasks-list");

  if (!loadBtn || !cancelBtn || !filterSelect || !statusEl || !listEl) {
    return;
  }

  let currentState: LoadState<ApiTask[]> = { status: "idle" };
  let currentFilter: TaskFilter = "all";
  let activeController: AbortController | null = null;

  renderState(currentState, currentFilter, statusEl, listEl);

  loadBtn.addEventListener("click", async () => {
    activeController?.abort();
    const controller = new AbortController();
    activeController = controller;

    currentState = { status: "loading" };
    loadBtn.disabled = true;
    renderState(currentState, currentFilter, statusEl, listEl);

    try {
      const tasks = await loadTasks(controller.signal);
      currentState = { status: "success", data: tasks };
    } catch (error: unknown) {
      if (error instanceof Error && error.name === "AbortError") {
        currentState = { status: "idle" };
      } else {
        currentState = { status: "error", message: getErrorMessage(error) };
      }
    } finally {
      if (activeController === controller) {
        activeController = null;
      }
      loadBtn.disabled = false;
      renderState(currentState, currentFilter, statusEl, listEl);
    }
  });

  cancelBtn.addEventListener("click", () => {
    activeController?.abort();
  });

  filterSelect.addEventListener("change", () => {
    const val = filterSelect.value;
    if (val === "completed" || val === "active" || val === "all") {
      currentFilter = val;
      renderState(currentState, currentFilter, statusEl, listEl);
    }
  });

  void loadParallelSources;
}

document.addEventListener("DOMContentLoaded", initTasksApp);