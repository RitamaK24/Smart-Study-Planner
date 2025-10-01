document.addEventListener('DOMContentLoaded', () =>{
    const planName = document.getElementById('plan-name');
    const dueDateInput = document.getElementById('due-date');
    const reminderTime = document.getElementById('reminder');
    const addBtn = document.getElementById('add-btn');
    const planContainer = document.getElementById('planContainer');
    const progressBar = document.getElementById('progress');
    const progressValue = document.getElementById('progress-value')

    let plans = JSON.parse(localStorage.getItem('studyPlan')) || [];

    function savePlans(){
        localStorage.setItem('studyPlan', JSON.stringify(plans));
    }
    function renderPlans(){
        plans.sort((a,b) =>{
            const dateA = new Date(a.dueDate + "T" + a.reminder);
            const dateB = new Date(b.dueDate + "T" + b.reminder);
            return dateA - dateB;
        });
        planContainer.innerHTML = '';
        plans.forEach((plan, index) => {
            const li = document.createElement('li');
            li.classList.toggle('completed', plan.completed);
            li.innerHTML = `
            <div class= "plan-details">
            <h4>${plan.title}</h4>
            <p>Due Date : ${plan.dueDate}</p>
            <p>Start Time : ${plan.reminder}</p>
            </div>
            <div class= "plan-actions">
            <button class="complete-btn" data-index="${index}"> ${plan.completed ? 'Unmark' : 'Complete'} </button>
            <button class="delete-btn" data-index="${index}">Delete</button>
            </div>
            `;
            planContainer.appendChild(li);
        });
        updateProgress(plans);
    }
    
    function updateProgress(plans){
        const totalPlans = plans.length;
        const completePlans = plans.filter(plan => plan.completed).length;
        const progressPercent = totalPlans > 0 ? (completePlans / totalPlans) * 100 : 0;
        progressBar.value = progressPercent;
        progressValue.textContent = `${Math.round(progressPercent)}%`;
    }
    
    addBtn.addEventListener('click', () => {
        const title= planName.value.trim();
        const dueDate= dueDateInput.value;
        const reminder= reminderTime.value;

        if (title && dueDate){
            const newPlan = {
                title,
                dueDate,
                reminder,
                completed: false
            };
            plans.push(newPlan);
            savePlans();
            renderPlans();
            planName.value='';
            dueDateInput.value='';
            reminderTime.value='';
            scheduleReminder(newPlan);

        }
        else{
            alert("Please fill in at least the Plan title and Due-date.");
        }
    });

    planContainer.addEventListener('click', (event) =>{
        const target = event.target;
        const index = target.dataset.index;

        if (target.classList.contains('complete-btn')) {
            plans[index].completed = !plans[index].completed;
            savePlans();
            renderPlans();
        }
        else if (target.classList.contains('delete-btn')) {
            plans.splice(index, 1);
            savePlans();
            renderPlans();
        }
    });
    
    function scheduleReminder(newPlan){
        const planDate = new Date(newPlan.dueDate + "T" + newPlan.reminder);
        const currentTime = new Date();
        if (planDate > currentTime){
            const remTime = planDate - currentTime;
            setTimeout(() => {
                if (!newPlan.completed){
                    if (Notification.permission !== "granted"){
                        Notification.requestPermission().then(permission => {
                            if (permission === "granted"){
                                new Notification("Study Reminder", {
                                    body: `It's time to Study : ${newPlan.title}`
                                });
                            }
                        });
                    }
                    else{
                        new Notification("Study Reminder",{
                            body: `It's time to study : ${newPlan.title}`
                        });
                    }
                }
            }, remTime);
        }
    }
    if (Notification.permission !== "granted"){
        Notification.requestPermission();
    }

    renderPlans();
});

    