const listElement = document.querySelector(".to-do__list");
const formElement = document.querySelector(".to-do__form");
const inputElement = document.querySelector(".to-do__input");
const template = document.querySelector("#to-do__item-template");
const itemTemplate = template.content.querySelector(".to-do__item");

function loadTasks() {
  try {
    const savedTasks = localStorage.getItem(storageKey);

    if (savedTasks === null) {
      return items;
    }

    const tasks = JSON.parse(savedTasks);

    if (Array.isArray(tasks) && tasks.every((task) => typeof task === "string")) {
      return tasks;
    }
  } catch {
    return items;
  }

  return items;
}

function getTasksFromDOM() {
  const itemsNamesElements = listElement.querySelectorAll(".to-do__item-text");
  const tasks = [];

  itemsNamesElements.forEach((element) => {
    tasks.push(element.textContent);
  });

  return tasks;
}

function saveTasks(tasks) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
  } catch {
    console.warn("Браузер не смог сохранить задачи. После перезагрузки изменения могут пропасть.");
  }
}

function updateTasks() {
  const tasks = getTasksFromDOM();
  saveTasks(tasks);
}

function addTask(itemName) {
  const newItem = createItem(itemName);
  listElement.prepend(newItem);
  updateTasks();
}

function createItem(item) {
  const clone = itemTemplate.cloneNode(true);
  const textElement = clone.querySelector(".to-do__item-text");
  const deleteButton = clone.querySelector(".to-do__item-button_type_delete");
  const duplicateButton = clone.querySelector(".to-do__item-button_type_duplicate");
  const editButton = clone.querySelector(".to-do__item-button_type_edit");

  textElement.textContent = item;
  let previousText = item;

  deleteButton.addEventListener("click", () => {
    clone.remove();
    updateTasks();
  });

  duplicateButton.addEventListener("click", () => {
    const itemName = textElement.textContent;
    addTask(itemName);
  });

  editButton.addEventListener("click", () => {
    previousText = textElement.textContent;
    textElement.setAttribute("contenteditable", "true");
    textElement.focus();
  });

  textElement.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      textElement.textContent = previousText;
      textElement.blur();
    } else if (event.key === "Enter") {
      event.preventDefault();
      textElement.blur();
    }
  });

  textElement.addEventListener("blur", () => {
    textElement.setAttribute("contenteditable", "false");
    textElement.textContent = textElement.textContent.trim() || previousText;
    updateTasks();
  });

  return clone;
}

function handleFormSubmit(event) {
  event.preventDefault();

  const itemName = inputElement.value.trim();

  if (!itemName) {
    return;
  }

  addTask(itemName);
  inputElement.value = "";
}

formElement.addEventListener("submit", handleFormSubmit);

const currentTasks = loadTasks();

currentTasks.forEach((item) => {
  listElement.append(createItem(item));
});