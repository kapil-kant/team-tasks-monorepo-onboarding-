# Accounts and roles

- Open the app and choose **Need an account?** to sign up with email, name and a password of at least 8 characters.
- The very first account becomes an **Admin**. Everyone after is a **Member**.
- Log in with your email and password. Your session lasts 1 hour by default; the server sets the length with `JWT_TOKEN_LIFETIME`.

| Role | Can do |
|---|---|
| Admin | Create projects, assign tasks, see the user list |
| Member | See projects, add tasks, change task status, write comments |
