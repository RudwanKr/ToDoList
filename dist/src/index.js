"use strict";
var Colors;
(function (Colors) {
    Colors["c1"] = "#ff4747";
    Colors["c2"] = "#4d4dff";
    Colors["c3"] = "#faa209";
    Colors["c4"] = "#1ea31e";
    Colors["c5"] = "#c9c90b";
    Colors["c6"] = "#800080";
    Colors["c7"] = "#2f2f2f";
    Colors["c8"] = "#704e1d";
    Colors["c9"] = "#e140a1";
})(Colors || (Colors = {}));
const taskTitleInput = document.getElementById("task-title-input");
const choosedColor = document.querySelector(".choosed-color");
choosedColor.style.backgroundColor = Colors.c6;
const addBtn = document.querySelector(".add-task");
const colorBtn = document.getElementById("color-btn");
const allTasks = document.getElementById("all-tasks");
let currentId = 0;
function getNextTaskId() {
    const savedId = localStorage.getItem("taskId");
    let nextId = savedId ? parseInt(savedId) + 1 : 1;
    localStorage.setItem("taskId", nextId.toString());
    currentId = nextId;
    return nextId;
}
function saveTasksToLocalStorage() {
    const tasks = Array.from(allTasks.querySelectorAll("li.task")).map(taskEl => {
        var _a;
        const task = taskEl;
        return {
            id: parseInt(task.dataset.id || "0"),
            title: ((_a = task.querySelector(".task-title")) === null || _a === void 0 ? void 0 : _a.textContent) || "",
            color: [...task.classList].find(c => c.startsWith("c")) || "",
            checked: task.classList.contains("checked")
        };
    });
    localStorage.setItem("tasks", JSON.stringify(tasks));
}
function loadTasksFromLocalStorage() {
    const savedTasks = localStorage.getItem("tasks");
    if (!savedTasks)
        return;
    const tasks = JSON.parse(savedTasks);
    tasks.forEach(task => {
        const li = createTaskElement(task);
        allTasks.prepend(li);
    });
    reorderTasks();
}
document.addEventListener("DOMContentLoaded", () => {
    loadTasksFromLocalStorage();
});
function hexToRgb(hex) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgb(${r}, ${g}, ${b})`;
}
function createTaskElement(task) {
    const li = document.createElement("li");
    li.className = `task ${task.color}`;
    if (task.checked)
        li.classList.add("checked");
    li.dataset.id = task.id.toString();
    li.innerHTML = `
        <p class="task-title">${task.title}</p>
        <div class="info">
            <label class="circle-checkbox">
                <input type="checkbox" ${task.checked ? "checked" : ""}>
                <span class="checkmark"></span>
            </label>
            <i class="options fa-solid fa-ellipsis-vertical">
                <div class="options-box">
                    <button class="delete-task"><i class="fa-solid fa-trash"></i></button>
                    <button class="edit-task"><i class="fa-solid fa-pen-to-square"></i></button>
                </div>
            </i>
        </div>
    `;
    return li;
}
addBtn.addEventListener("click", () => {
    if (taskTitleInput.value.trim() === "") {
        alert("Please add a title to your task first");
        return;
    }
    let colorClass = "";
    for (const key in Colors) {
        const value = Colors[key];
        const rgbValue = hexToRgb(value);
        if (choosedColor.style.backgroundColor === rgbValue) {
            colorClass = key;
            break;
        }
    }
    const newTask = {
        id: getNextTaskId(),
        title: taskTitleInput.value.trim(),
        color: colorClass,
        checked: false
    };
    const li = createTaskElement(newTask);
    allTasks.prepend(li);
    saveTasksToLocalStorage();
    reorderTasks();
    taskTitleInput.value = "";
    choosedColor.style.backgroundColor = Colors.c6;
});
function reorderTasks() {
    const tasks = Array.from(allTasks.children);
    tasks.sort((a, b) => {
        const aId = parseInt(a.dataset.id || "0");
        const bId = parseInt(b.dataset.id || "0");
        return aId - bId; // Sort by newest (highest ID) first
    });
    const uncheckedTasks = tasks.filter(task => !task.classList.contains("checked"));
    const checkedTasks = tasks.filter(task => task.classList.contains("checked"));
    allTasks.innerHTML = "";
    checkedTasks.forEach(task => allTasks.appendChild(task));
    uncheckedTasks.forEach(task => allTasks.appendChild(task));
}
colorBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const colorsBox = document.querySelector(".color-box");
    colorsBox === null || colorsBox === void 0 ? void 0 : colorsBox.classList.toggle("show");
    const colors = document.querySelectorAll(".color");
    colors.forEach((color) => {
        color.addEventListener("click", () => {
            if (color instanceof HTMLElement) {
                choosedColor.style.backgroundColor = color.dataset.color || "";
            }
        });
    });
});
window.addEventListener("click", () => {
    const colorsbox = document.querySelectorAll(".color-box");
    colorsbox.forEach(element => {
        if (element === null || element === void 0 ? void 0 : element.classList.contains("show")) {
            element.classList.remove("show");
        }
    });
    const optionsBox = document.querySelectorAll(".options-box");
    optionsBox.forEach(element => {
        if (element === null || element === void 0 ? void 0 : element.classList.contains("show")) {
            element.classList.remove("show");
        }
    });
});
const confirmDialog = document.getElementById("confirmDialog");
const yesBtn = document.getElementById("yesBtn");
const noBtn = document.getElementById("noBtn");
allTasks === null || allTasks === void 0 ? void 0 : allTasks.addEventListener("click", (event) => {
    var _a;
    const target = event.target;
    const optionsIcon = target.closest("i.options");
    if (optionsIcon) {
        event.stopPropagation();
        const optionsBox = optionsIcon.querySelector(".options-box");
        if (optionsBox) {
            allTasks.querySelectorAll(".options-box.show").forEach(box => {
                if (box !== optionsBox)
                    box.classList.remove("show");
            });
            optionsBox.classList.toggle("show");
        }
    }
    let taskToDelete = null;
    const deleteBtn = target.closest(".delete-task");
    if (deleteBtn) {
        const taskItem = deleteBtn.closest("li.task");
        if (taskItem instanceof HTMLElement) {
            taskToDelete = taskItem;
            confirmDialog.showModal();
        }
    }
    yesBtn === null || yesBtn === void 0 ? void 0 : yesBtn.addEventListener("click", () => {
        if (taskToDelete) {
            taskToDelete.remove();
            saveTasksToLocalStorage();
            confirmDialog.close();
            taskToDelete = null; // reset
        }
    });
    noBtn === null || noBtn === void 0 ? void 0 : noBtn.addEventListener("click", () => {
        confirmDialog.close();
        taskToDelete = null; // reset
    });
    const editBtn = target.closest(".edit-task");
    if (editBtn) {
        const taskItem = editBtn.closest("li.task");
        if (!taskItem)
            return;
        taskItem.classList.add("editing");
        const oldTitle = ((_a = taskItem.querySelector(".task-title")) === null || _a === void 0 ? void 0 : _a.textContent) || "";
        const oldColorClass = [...taskItem.classList].find(cls => cls.startsWith("c")) || "";
        // Replace title with input
        const titleEl = taskItem.querySelector(".task-title");
        if (titleEl) {
            titleEl.outerHTML = `<input class="edit-title-input" type="text" value="${oldTitle}" />`;
        }
        const optionsIcon = taskItem.querySelector(".options");
        if (optionsIcon) {
            optionsIcon.style.display = "none";
        }
        const checkbox = taskItem.querySelector(".circle-checkbox");
        if (checkbox) {
            checkbox.style.display = "none";
        }
        // Add color selector & save button
        const infoDiv = taskItem.querySelector(".info");
        if (infoDiv) {
            const editColorIcon = document.createElement("i");
            editColorIcon.className = "fa-solid fa-palette color-btn";
            const colorBox = document.createElement("div");
            colorBox.className = "color-box";
            for (const key in Colors) {
                const color = Colors[key];
                colorBox.innerHTML += `<div class="color ${key}" data-color="${color}" style="background-color: ${color}"></div>`;
            }
            const selectedColor = document.createElement("div");
            selectedColor.className = "choosed-color-edit";
            selectedColor.style.backgroundColor = Colors[oldColorClass] || Colors.c6;
            const saveBtn = document.createElement("button");
            saveBtn.className = "save-edit-btn";
            saveBtn.textContent = "Save";
            // Append UI
            editColorIcon.appendChild(colorBox);
            infoDiv.appendChild(selectedColor);
            infoDiv.appendChild(editColorIcon);
            infoDiv.appendChild(saveBtn);
            editColorIcon.addEventListener("click", (e) => {
                e.stopPropagation();
                colorBox === null || colorBox === void 0 ? void 0 : colorBox.classList.toggle("show");
            });
            // Color logic
            colorBox.querySelectorAll(".color").forEach(c => {
                c.addEventListener("click", () => {
                    const color = c.dataset.color || Colors.c6;
                    selectedColor.style.backgroundColor = color;
                });
            });
            // Save logic
            saveBtn.addEventListener("click", () => {
                const newTitleInput = taskItem.querySelector(".edit-title-input");
                const newTitle = newTitleInput === null || newTitleInput === void 0 ? void 0 : newTitleInput.value.trim();
                if (!newTitle) {
                    alert("Title cannot be empty.");
                    return;
                }
                // Update title
                newTitleInput.outerHTML = `<p class="task-title">${newTitle}</p>`;
                // Update color
                const newColorHex = selectedColor.style.backgroundColor;
                let newColorClass = "";
                for (const key in Colors) {
                    const color = Colors[key];
                    const rgbColor = hexToRgb(color);
                    if (newColorHex === rgbColor) {
                        newColorClass = key;
                        break;
                    }
                }
                // Remove old color classes
                Object.keys(Colors).forEach(key => {
                    taskItem.classList.remove(key);
                });
                taskItem.classList.add(newColorClass);
                // Cleanup
                taskItem.classList.remove("editing");
                editColorIcon.remove();
                colorBox.remove();
                selectedColor.remove();
                saveBtn.remove();
                optionsIcon.style.display = "block";
                checkbox.style.display = "block";
                saveTasksToLocalStorage();
                reorderTasks();
            });
        }
        return;
    }
    const checkbox = target.closest("input[type='checkbox']");
    if (checkbox) {
        const taskItem = checkbox.closest("li.task");
        if (taskItem) {
            taskItem.classList.toggle("checked");
            saveTasksToLocalStorage();
            reorderTasks();
        }
    }
});
