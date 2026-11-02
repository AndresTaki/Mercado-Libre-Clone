document.addEventListener('DOMContentLoaded', () => {
    const getHomeUrl = () => window.location.pathname.includes('/pages/') ? '../../index.html' : 'index.html';

    // If already logged in, redirect to dashboard
    if (localStorage.getItem('token')) {
        window.location.href = getHomeUrl();
        return;
    }

    const loginForm = document.getElementById('login-form');
    const errorAlert = document.getElementById('error-alert');

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            errorAlert.style.display = 'none';

            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            try {
                const response = await httpClient.post('/auth/login', { email, password });
                if (response && response.token) {
                    localStorage.setItem('token', response.token);
                    window.location.href = getHomeUrl();
                }
            } catch (error) {
                errorAlert.style.display = 'block';
                errorAlert.textContent = error.message || 'Login failed. Please try again.';
            }
        });
    }
});
