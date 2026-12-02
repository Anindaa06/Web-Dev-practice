todo = [];
displayitems();


function addtodo(){
  let bar = document.querySelector('#addBar');
  let task = bar.value;
  todo.push(task);
  bar.value = '';
  displayitems();
}

function displayitems(){
  let doc = document.querySelector('.task-container');
  let inner = '';
  for (let i = 0; i < todo.length; i++){
    inner += `
      <div class = "task">
        <span>${todo[i]}</span>
        <button onclick = "todo.splice(${i}, 1); displayitems();">Delete</button>
      </div>
    `;
  }
  doc.innerHTML = inner;
}
