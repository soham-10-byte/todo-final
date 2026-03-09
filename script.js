

const todo = document.querySelector('#todo');
const progress = document.querySelector('#progress');
const done = document.querySelector('#done');

let dragElement = null;


function updateTaskCount(){
    [todo,progress,done].forEach(col=>{
        const tasks = col.querySelectorAll(".task");
        const count = col.querySelector(".right");
        count.innerText = tasks.length;
    });
}

function addDragEventOnColumn(column){

    column.addEventListener("dragenter",(e)=>{
        e.preventDefault();
        column.classList.add("hover-over");
    });

    column.addEventListener("dragover",(e)=>{
        e.preventDefault();
        column.classList.add("hover-over");
    });

    column.addEventListener("dragleave",()=>{
        column.classList.remove("hover-over");
    });

    column.addEventListener("drop",()=>{
        column.classList.remove("hover-over");

        if(dragElement){
            column.appendChild(dragElement);
        }

        updateTaskCount();
        saveTasksToLocalStorage();   // <-- call the function
    });
}

addDragEventOnColumn(todo);
addDragEventOnColumn(progress);
addDragEventOnColumn(done);


const toggleModal = document.querySelector('#toggle-modal');
const modalBg = document.querySelector('.modal-add-new-task .bg');
const modal = document.querySelector('.modal-add-new-task');
const addTaskButton = document.querySelector('#add-new-task');
toggleModal.addEventListener("click",()=>{
    modal.classList.toggle("active");
})

modalBg.addEventListener("click",()=>{
    modal.classList.remove("active");
});

addTaskButton.addEventListener("click",()=>{
    const taskTitle = document.querySelector("#task-title-input").value;
    const taskDesc = document.querySelector("#task-desc-input").value;

    const div = document.createElement("div");
    div.classList.add("task");
    div.setAttribute("draggable","true");

    div.innerHTML = `
        <h2>${taskTitle}</h2>
        <p>${taskDesc}</p>
        <button>Delete</button>
    `;
    const deletebtn = div.querySelector("button");
    deletebtn.addEventListener("click",()=>{
        div.remove();
        updateTaskCount();
        saveTasksToLocalStorage();
    });

    div.addEventListener("dragstart",(e)=>{
        dragElement = div;
    });

    todo.appendChild(div);

    updateTaskCount();
    saveTasksToLocalStorage();

    modal.classList.remove("active");
});

document.querySelectorAll(".task").forEach(task=>{
    task.addEventListener("dragstart",(e)=>{
        dragElement = task;
    });
}); 

function saveTasksToLocalStorage() {
    const columns = [todo, progress, done];

    const data = { todo: [], progress: [], done: [] };

    document.querySelectorAll("#todo .task").forEach(task => {
        data.todo.push({
            title: task.querySelector("h2").innerText,
            desc: task.querySelector("p").innerText
        });
    });
    document.querySelectorAll("#progress .task").forEach(task => {
        data.progress.push({
            title: task.querySelector("h2").innerText,
            desc : task.querySelector("p").innerText
        })
    });
    document.querySelectorAll("#done .task").forEach(task=>{
        data.done.push({
            title : task.querySelector("h2").innerText,
            desc : task.querySelector("p").innerText
        })
    });
    localStorage.setItem("Kanban", JSON.stringify(data));
}

function LoadTasksFromLocalStorage() {

    const saved = localStorage.getItem("Kanban");
    if(!saved) return;

    const data = JSON.parse(saved);

    // remove only tasks, keep headings
    todo.querySelectorAll(".task").forEach(task => task.remove());
    progress.querySelectorAll(".task").forEach(task => task.remove());
    done.querySelectorAll(".task").forEach(task => task.remove());


    function createTask(taskData, column){

        const div = document.createElement("div");
        div.classList.add("task");
        div.setAttribute("draggable","true");

        div.innerHTML = `
            <h2>${taskData.title}</h2>
            <p>${taskData.desc}</p>
            <button class="delete-btn">Delete</button>
        `;

        div.addEventListener("dragstart", () => {
            dragElement = div;
        });

        const deleteBtn = div.querySelector(".delete-btn");

        deleteBtn.addEventListener("click", () => {
            div.remove();
            updateTaskCount();
            saveTasksToLocalStorage();
        });

        column.appendChild(div);
    }

    data.todo.forEach(task => createTask(task, todo));
    data.progress.forEach(task => createTask(task, progress));
    data.done.forEach(task => createTask(task, done));

    updateTaskCount();
}
LoadTasksFromLocalStorage();