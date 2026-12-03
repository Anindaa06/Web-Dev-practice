todo = [];
displayitems();


function addtodo(){
  let bar = document.querySelector('#addBar');
  let date = document.querySelector('#addDate');
  let task = bar.value;
  let taskDate = date.value;
  todo.push({ text: task, date: taskDate });
  bar.value = '';
  date.value = '';
  displayitems();
}

function displayitems(){
  let doc = document.querySelector('.task-container');
  let inner = '';
  for (let i = 0; i < todo.length; i++){
    inner += `
      <div class = "task">
        <span>${todo[i].text}</span>
        <span>${todo[i].date}</span>
        <button onclick = "todo.splice(${i}, 1); displayitems();">Delete</button>
      </div>
    `;
  }
  doc.innerHTML = inner;
}
