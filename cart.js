const addbtn = document.querySelectorAll(".addbtn");
const modelOverlay = document.querySelector(".modal-overlay");
const crossBtn = document.querySelector(".cross-btn");
const cancleBtn = document.querySelector(".cancle-btn") ;
const entryBtn = document.querySelector(".entry-btn");
const descInput = document.querySelector(".input-des");
const amountInput = document.querySelector(".input-amount");
const dateInput = document.querySelector(".input-date");
const categorySelect = document.querySelector(".sel-option");
const navbtn = document.querySelectorAll(".nav-btn");

function closeModal() {
  modelOverlay.classList.remove("open");

  descInput.value = "";
  amountInput.value = "";
  dateInput.value = "";
  categorySelect.selectedIndex = 0;
  currentType = "expense";
}


addbtn.forEach(btn => {
    btn.addEventListener('click', function (e) {
            modelOverlay.classList.add("open");
            
    });
});
crossBtn.addEventListener('click' , function(){
        modelOverlay.classList.remove("open");
        closeModal();
})

cancleBtn.addEventListener('click', function (e) {
            modelOverlay.classList.remove("open");
            closeModal();
  });

let transactions = [];
let currentType = "expense";
entryBtn.addEventListener('click', function(){

    const description = descInput.value;
    const amount = Number(amountInput.value);
    const date = dateInput.value;
    const category = categorySelect.value;

    if (description === "" || date === "" || !(amount > 0) ){
    return;
    }

    const entry = { description, amount, date, category, type: currentType };
    transactions.push(entry);

    console.log(transactions);
    
    closeModal();
});