const ACCOUNT_STORAGE_KEY = 'scoobys-cafe-account';

function openForm() {
    // hide the login form and show signup form in the same place
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('myForm');
    if (loginForm) loginForm.parentElement.style.display = 'none';
    if (signupForm) signupForm.style.display = 'block';
}

function closeForm() {
    // show the login form and hide signup form
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('myForm');
    if (loginForm) loginForm.parentElement.style.display = 'block';
    if (signupForm) signupForm.style.display = 'none';
}

function getStoredAccount() {
    try {
        return JSON.parse(localStorage.getItem(ACCOUNT_STORAGE_KEY));
    } catch (error) {
        return null;
    }
}

function saveAccount(account) {
    localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(account));
}

function validateForm() {
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('Password').value.trim();
    const account = getStoredAccount();

    if (!username || !password) {
        alert('Please enter both username and password.');
        return false;
    }

    if (!account) {
        alert('No account found. Create an account first.');
        return false;
    }

    const usernameMatches = [account.email, account.phone, account.fullName]
        .filter(Boolean)
        .some((value) => value.toLowerCase() === username.toLowerCase());

    if (!usernameMatches || account.password !== password) {
        alert('Invalid username or password.');
        return false;
    }

    localStorage.setItem('scoobys-cafe-current-user', JSON.stringify({
        fullName: account.fullName,
        email: account.email,
    }));
    window.location.href = 'index.html';
    return false;
}

document.addEventListener('DOMContentLoaded', () => {
    const signupForm = document.getElementById('signupForm');
    const popup = document.getElementById('myForm');

    signupForm.addEventListener('submit', (event) => {
        event.preventDefault();

        const formData = new FormData(signupForm);
        const account = {
            fullName: formData.get('name')?.toString().trim(),
            phone: formData.get('no')?.toString().trim(),
            email: formData.get('email')?.toString().trim(),
            password: formData.get('psw')?.toString().trim(),
        };
        const confirmPassword = formData.get('pswConfirm')?.toString().trim();

        if (!account.fullName || !account.phone || !account.email || !account.password || !confirmPassword) {
            alert('Please complete every field to create an account.');
            return;
        }

        if (account.password !== confirmPassword) {
            alert('Password and confirm password must match.');
            return;
        }

        saveAccount(account);
        signupForm.reset();
        closeForm();
        alert('Account created successfully. You can log in now.');
    });

    if (popup) {
        popup.style.display = 'none';
    }
});