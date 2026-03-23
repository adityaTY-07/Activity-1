document.addEventListener('DOMContentLoaded', () => {
  // Global State for App Integration
  window.appState = {
    currentUserId: Math.floor(Math.random() * 10) + 1, // JSON Placeholder User ID (1-10)
    currentUserName: ''
  };

  // Elements
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');
  const toast = document.getElementById('toast');

  // Utility: Show Toast
  const showToast = (message, isError = false) => {
    toast.textContent = message;
    toast.style.background = isError ? 'var(--error)' : 'var(--success)';
    toast.style.boxShadow = isError 
      ? '0 4px 15px rgba(239, 68, 68, 0.5)' 
      : '0 4px 15px rgba(16, 185, 129, 0.5)';
    toast.classList.remove('hidden');
    setTimeout(() => {
      toast.classList.add('hidden');
    }, 3000);
  };

  // Utility: Tab Switching
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      tabContents.forEach(content => content.classList.remove('active'));
      
      btn.classList.add('active');
      document.getElementById(btn.dataset.target).classList.add('active');
    });
  });

  // ========== DOG API MODULE ==========
  const dogApi = {
    currentImage: null,
    savedDogs: JSON.parse(localStorage.getItem('savedDogs')) || [],
    elements: {
      btnGenerate: document.getElementById('btn-generate-dog'),
      btnCopy: document.getElementById('btn-copy-dog'),
      btnSave: document.getElementById('btn-save-dog'),
      btnToggle: document.getElementById('btn-toggle-dog'),
      savedPanel: document.getElementById('dog-saved-panel'),
      loader: document.getElementById('dog-loader'),
      placeholder: document.getElementById('dog-placeholder'),
      img: document.getElementById('dog-img'),
      error: document.getElementById('dog-error'),
      savedList: document.getElementById('saved-dogs-list')
    },

    init() {
      this.elements.btnGenerate.addEventListener('click', () => this.fetchDog());
      this.elements.btnCopy.addEventListener('click', () => this.copyLink());
      this.elements.btnSave.addEventListener('click', () => this.saveDog());
      this.elements.btnToggle.addEventListener('click', () => this.toggleSaved());
      this.renderSaved();
      // Auto-fetch on load
      this.fetchDog();
    },

    toggleSaved() {
      const isHidden = this.elements.savedPanel.classList.toggle('hidden-panel');
      this.elements.btnToggle.innerHTML = isHidden 
        ? '<i class="fa-solid fa-images"></i> Show Saved'
        : '<i class="fa-solid fa-eye-slash"></i> Hide Saved';
    },

    async fetchDog() {
      this.setLoading(true);
      try {
        const response = await fetch('https://dog.ceo/api/breeds/image/random');
        if (!response.ok) throw new Error('Failed to fetch dog image');
        const data = await response.json();
        if (data.status === 'success') {
          this.currentImage = data.message;
          this.elements.img.src = this.currentImage;
          this.elements.img.classList.remove('hidden');
          this.elements.placeholder.classList.add('hidden');
          this.elements.error.classList.add('hidden');
          
          this.elements.btnCopy.disabled = false;
          this.elements.btnSave.disabled = false;
        } else {
          throw new Error('API returned an error');
        }
      } catch (err) {
        this.showError(err.message);
      } finally {
        this.setLoading(false);
      }
    },

    copyLink() {
      if (!this.currentImage) return;
      navigator.clipboard.writeText(this.currentImage).then(() => {
        showToast('Dog link copied!');
      });
    },

    saveDog() {
      if (!this.currentImage || this.savedDogs.includes(this.currentImage)) {
        showToast('Already saved!', true);
        return;
      }
      this.savedDogs.push(this.currentImage);
      localStorage.setItem('savedDogs', JSON.stringify(this.savedDogs));
      this.renderSaved();
      showToast('Dog saved to favorites!');
    },

    deleteDog(index) {
      this.savedDogs.splice(index, 1);
      localStorage.setItem('savedDogs', JSON.stringify(this.savedDogs));
      this.renderSaved();
    },

    renderSaved() {
      if (this.savedDogs.length === 0) {
        this.elements.savedList.innerHTML = '<p class="empty-msg">No dogs saved yet.</p>';
        return;
      }
      this.elements.savedList.innerHTML = '';
      this.savedDogs.forEach((url, i) => {
        const img = document.createElement('img');
        img.src = url;
        img.className = 'saved-dog-item';
        img.title = 'Click to open';
        img.addEventListener('click', () => window.open(url, '_blank'));
        
        const wrap = document.createElement('div');
        wrap.style.position = 'relative';
        
        const delBtn = document.createElement('button');
        delBtn.className = 'delete-btn';
        delBtn.innerHTML = '<i class="fa-solid fa-circle-xmark"></i>';
        delBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.deleteDog(i);
        });

        wrap.appendChild(img);
        wrap.appendChild(delBtn);
        this.elements.savedList.appendChild(wrap);
      });
    },

    setLoading(isLoading) {
      if (isLoading) {
        this.elements.loader.classList.remove('hidden');
        this.elements.img.classList.add('hidden');
        this.elements.placeholder.classList.add('hidden');
        this.elements.error.classList.add('hidden');
        this.elements.btnCopy.disabled = true;
        this.elements.btnSave.disabled = true;
      } else {
        this.elements.loader.classList.add('hidden');
      }
    },

    showError(msg) {
      this.elements.error.textContent = msg;
      this.elements.error.classList.remove('hidden');
      this.elements.img.classList.add('hidden');
      this.elements.placeholder.classList.add('hidden');
    }
  };


  // ========== JOKE API MODULE ==========
  const jokeApi = {
    currentJoke: null,
    savedJokes: JSON.parse(localStorage.getItem('savedJokes')) || [],
    elements: {
      btnGenerate: document.getElementById('btn-generate-joke'),
      btnCopy: document.getElementById('btn-copy-joke'),
      btnSave: document.getElementById('btn-save-joke'),
      btnToggle: document.getElementById('btn-toggle-joke'),
      savedPanel: document.getElementById('joke-saved-panel'),
      loader: document.getElementById('joke-loader'),
      placeholder: document.getElementById('joke-placeholder'),
      body: document.getElementById('joke-body'),
      setup: document.getElementById('joke-setup'),
      punchline: document.getElementById('joke-punchline'),
      error: document.getElementById('joke-error'),
      savedList: document.getElementById('saved-jokes-list')
    },

    init() {
      this.elements.btnGenerate.addEventListener('click', () => this.fetchJoke());
      this.elements.btnCopy.addEventListener('click', () => this.copyJoke());
      this.elements.btnSave.addEventListener('click', () => this.saveJoke());
      this.elements.btnToggle.addEventListener('click', () => this.toggleSaved());
      this.renderSaved();
      // Auto-fetch on load
      this.fetchJoke();
    },

    toggleSaved() {
      const isHidden = this.elements.savedPanel.classList.toggle('hidden-panel');
      this.elements.btnToggle.innerHTML = isHidden 
        ? '<i class="fa-solid fa-list"></i> Show Saved'
        : '<i class="fa-solid fa-eye-slash"></i> Hide Saved';
    },

    async fetchJoke() {
      this.setLoading(true);
      try {
        // Switched from official-joke-api due to extreme rate limits (100 per 15 mins) causing 429 timeouts
        const response = await fetch('https://v2.jokeapi.dev/joke/Any?type=twopart');
        if (!response.ok) throw new Error('Failed to fetch joke');
        const data = await response.json();
        
        // Map the payload to expected structure since the API format is slightly different
        this.currentJoke = {
          id: data.id,
          setup: data.setup,
          punchline: data.delivery
        };
        
        this.elements.setup.textContent = this.currentJoke.setup;
        this.elements.punchline.textContent = this.currentJoke.punchline;
        
        this.elements.body.classList.remove('hidden');
        this.elements.placeholder.classList.add('hidden');
        this.elements.error.classList.add('hidden');
        
        this.elements.punchline.style.animation = 'none';
        setTimeout(() => this.elements.punchline.style.animation = 'slideUp 0.5s ease', 10);

        this.elements.btnCopy.disabled = false;
        this.elements.btnSave.disabled = false;
      } catch (err) {
        this.showError(err.message);
      } finally {
        this.setLoading(false);
      }
    },

    copyJoke() {
      if (!this.currentJoke) return;
      const text = `${this.currentJoke.setup}\n\n${this.currentJoke.punchline}`;
      navigator.clipboard.writeText(text).then(() => {
        showToast('Joke copied!');
      });
    },

    saveJoke() {
      if (!this.currentJoke) return;
      const alreadySaved = this.savedJokes.some(j => j.id === this.currentJoke.id);
      if (alreadySaved) {
        showToast('Joke already saved!', true);
        return;
      }
      this.savedJokes.push(this.currentJoke);
      localStorage.setItem('savedJokes', JSON.stringify(this.savedJokes));
      this.renderSaved();
      showToast('Joke saved!');
    },

    deleteJoke(id) {
      this.savedJokes = this.savedJokes.filter(j => j.id !== id);
      localStorage.setItem('savedJokes', JSON.stringify(this.savedJokes));
      this.renderSaved();
    },

    renderSaved() {
      if (this.savedJokes.length === 0) {
        this.elements.savedList.innerHTML = '<p class="empty-msg">No jokes saved yet.</p>';
        return;
      }
      this.elements.savedList.innerHTML = '';
      [...this.savedJokes].reverse().forEach(j => {
        const div = document.createElement('div');
        div.className = 'saved-joke-item';
        div.innerHTML = `
          <button class="delete-btn" onclick="document.dispatchEvent(new CustomEvent('delete-joke', {detail: ${j.id}}))">
            <i class="fa-solid fa-xmark"></i>
          </button>
          <p>${j.setup}</p>
          <p style="color:var(--accent); font-style:italic;">${j.punchline}</p>
        `;
        this.elements.savedList.appendChild(div);
      });
    },

    setLoading(isLoading) {
      if (isLoading) {
        this.elements.loader.classList.remove('hidden');
        this.elements.body.classList.add('hidden');
        this.elements.placeholder.classList.add('hidden');
        this.elements.error.classList.add('hidden');
        this.elements.btnCopy.disabled = true;
        this.elements.btnSave.disabled = true;
      } else {
        this.elements.loader.classList.add('hidden');
      }
    },

    showError(msg) {
      this.elements.error.textContent = msg;
      this.elements.error.classList.remove('hidden');
      this.elements.body.classList.add('hidden');
      this.elements.placeholder.classList.add('hidden');
    }
  };

  document.addEventListener('delete-joke', (e) => {
    jokeApi.deleteJoke(e.detail);
  });


  // ========== RANDOM USER API MODULE ==========
  const userApi = {
    elements: {
      btnGenerate: document.getElementById('btn-generate-user'),
      loader: document.getElementById('user-loader'),
      placeholder: document.getElementById('user-placeholder'),
      profile: document.getElementById('user-profile'),
      error: document.getElementById('user-error'),
      
      avatar: document.getElementById('user-avatar'),
      name: document.getElementById('user-name'),
      email: document.getElementById('user-email'),
      location: document.getElementById('user-location'),
      phone: document.getElementById('user-phone'),
      dob: document.getElementById('user-dob')
    },

    init() {
      this.elements.btnGenerate.addEventListener('click', () => {
        // Regenerate unique linkage ID each time a new user is clicked
        window.appState.currentUserId = Math.floor(Math.random() * 10) + 1;
        this.fetchUser();
      });
    },

    async fetchUser() {
      this.setLoading(true);
      try {
        const response = await fetch('https://randomuser.me/api/');
        if (!response.ok) throw new Error('Failed to fetch user');
        const data = await response.json();
        const user = data.results[0];
        
        window.appState.currentUserName = `${user.name.first} ${user.name.last}`;
        
        this.elements.avatar.src = user.picture.large;
        this.elements.name.textContent = `${user.name.title} ${window.appState.currentUserName}`;
        this.elements.email.textContent = user.email;
        this.elements.location.textContent = `${user.location.city}, ${user.location.country}`;
        this.elements.phone.textContent = user.phone;
        
        const dobDate = new Date(user.dob.date);
        this.elements.dob.textContent = dobDate.toLocaleDateString() + ` (${user.dob.age} yrs)`;
        
        this.elements.profile.classList.remove('hidden');
        this.elements.placeholder.classList.add('hidden');
        this.elements.error.classList.add('hidden');
        
        this.elements.profile.style.animation = 'none';
        setTimeout(() => this.elements.profile.style.animation = 'fadeIn 0.5s ease', 10);

        // After fetching User, Fetch Todo automatically for mapping
        todoApi.fetchTodo();

      } catch (err) {
        this.showError(err.message);
      } finally {
        this.setLoading(false);
      }
    },

    setLoading(isLoading) {
      if (isLoading) {
        this.elements.loader.classList.remove('hidden');
        this.elements.profile.classList.add('hidden');
        this.elements.placeholder.classList.add('hidden');
        this.elements.error.classList.add('hidden');
      } else {
        this.elements.loader.classList.add('hidden');
      }
    },

    showError(msg) {
      this.elements.error.textContent = msg;
      this.elements.error.classList.remove('hidden');
      this.elements.profile.classList.add('hidden');
      this.elements.placeholder.classList.add('hidden');
    }
  };


  // ========== RANDOM TODO API MODULE ==========
  const todoApi = {
    currentTodo: null,
    savedTodos: JSON.parse(localStorage.getItem('savedTodos')) || [],
    elements: {
      btnGenerate: document.getElementById('btn-generate-todo'),
      btnSave: document.getElementById('btn-save-todo'),
      btnToggle: document.getElementById('btn-toggle-todo'),
      savedPanel: document.getElementById('todo-saved-panel'),
      loader: document.getElementById('todo-loader'),
      placeholder: document.getElementById('todo-placeholder'),
      body: document.getElementById('todo-body'),
      error: document.getElementById('todo-error'),
      savedList: document.getElementById('saved-todos-list'),
      
      icon: document.getElementById('todo-icon'),
      title: document.getElementById('todo-title'),
      id: document.getElementById('todo-id'),
      userid: document.getElementById('todo-userid'),
      dynamicUsername: document.getElementById('todo-dynamic-username')
    },

    init() {
      this.elements.btnGenerate.addEventListener('click', () => this.fetchTodo());
      this.elements.btnSave.addEventListener('click', () => this.saveTodo());
      this.elements.btnToggle.addEventListener('click', () => this.toggleSaved());
      this.renderSaved();
    },

    toggleSaved() {
      const isHidden = this.elements.savedPanel.classList.toggle('hidden-panel');
      this.elements.btnToggle.innerHTML = isHidden 
        ? '<i class="fa-solid fa-list"></i> Show Saved'
        : '<i class="fa-solid fa-eye-slash"></i> Hide Saved';
    },

    async fetchTodo() {
      this.setLoading(true);
      try {
        const userId = window.appState.currentUserId;
        const response = await fetch(`https://jsonplaceholder.typicode.com/todos?userId=${userId}`);
        
        if (!response.ok) throw new Error('Failed to fetch todo');
        const data = await response.json();
        
        const randomTask = data[Math.floor(Math.random() * data.length)];
        this.currentTodo = randomTask;
        
        this.elements.title.textContent = randomTask.title;
        this.elements.id.textContent = randomTask.id;
        this.elements.userid.textContent = randomTask.userId;
        
        this.elements.dynamicUsername.textContent = window.appState.currentUserName || `Unknown User`;

        if (randomTask.completed) {
          this.elements.icon.innerHTML = '<i class="fa-solid fa-circle-check status-done"></i>';
        } else {
          this.elements.icon.innerHTML = '<i class="fa-solid fa-clock status-pending"></i>';
        }
        
        this.elements.body.classList.remove('hidden');
        this.elements.placeholder.classList.add('hidden');
        this.elements.error.classList.add('hidden');
        
        this.elements.body.style.animation = 'none';
        setTimeout(() => this.elements.body.style.animation = 'fadeIn 0.5s ease', 10);
        
        this.elements.btnSave.disabled = false;
      } catch (err) {
        this.showError(err.message);
      } finally {
        this.setLoading(false);
      }
    },

    saveTodo() {
      if (!this.currentTodo) return;
      const alreadySaved = this.savedTodos.some(t => t.id === this.currentTodo.id);
      if (alreadySaved) {
        showToast('Task already saved!', true);
        return;
      }
      this.savedTodos.push({ ...this.currentTodo, userName: window.appState.currentUserName });
      localStorage.setItem('savedTodos', JSON.stringify(this.savedTodos));
      this.renderSaved();
      showToast('Task saved!');
    },

    deleteTodo(id) {
      this.savedTodos = this.savedTodos.filter(t => t.id !== id);
      localStorage.setItem('savedTodos', JSON.stringify(this.savedTodos));
      this.renderSaved();
    },

    renderSaved() {
      if (this.savedTodos.length === 0) {
        this.elements.savedList.innerHTML = '<p class="empty-msg">No tasks saved yet.</p>';
        return;
      }
      this.elements.savedList.innerHTML = '';
      [...this.savedTodos].reverse().forEach(t => {
        const div = document.createElement('div');
        div.className = `saved-todo-item ${t.completed ? 'completed' : 'pending'}`;
        
        const icon = t.completed ? '<i class="fa-solid fa-check"></i> Completed' : '<i class="fa-solid fa-clock"></i> Pending';
        const userHeader = t.userName ? `[${t.userName}] ` : '';
        
        div.innerHTML = `
          <button class="delete-btn" onclick="document.dispatchEvent(new CustomEvent('delete-todo', {detail: ${t.id}}))">
            <i class="fa-solid fa-xmark"></i>
          </button>
          <p>${userHeader}${t.title}</p>
          <span>${icon}</span>
        `;
        this.elements.savedList.appendChild(div);
      });
    },

    setLoading(isLoading) {
      if (isLoading) {
        this.elements.loader.classList.remove('hidden');
        this.elements.body.classList.add('hidden');
        this.elements.placeholder.classList.add('hidden');
        this.elements.error.classList.add('hidden');
        this.elements.btnSave.disabled = true;
      } else {
        this.elements.loader.classList.add('hidden');
      }
    },

    showError(msg) {
      this.elements.error.textContent = msg;
      this.elements.error.classList.remove('hidden');
      this.elements.body.classList.add('hidden');
      this.elements.placeholder.classList.add('hidden');
    }
  };

  document.addEventListener('delete-todo', (e) => {
    todoApi.deleteTodo(e.detail);
  });

  // Initialize Modules
  dogApi.init();
  jokeApi.init();
  userApi.init();
  todoApi.init();

  // Bootstrapping: Auto-trigger the user fetch on load, which cascades to fetch a Todo
  userApi.fetchUser();

});
