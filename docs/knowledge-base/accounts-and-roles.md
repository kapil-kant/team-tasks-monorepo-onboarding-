# Accounts and roles

- Open the app and choose **Need an account?** to sign up with email, name and a password of at least 8 characters.
- The very first account is a **Member**; every sign-up is a **Member**.
- The admin account is provisioned once by whoever runs the install: from `server/` run `npm run db:seed` with `ADMIN_EMAIL` and `ADMIN_PASSWORD` set. Running it again keeps that one account as the admin.
- Log in with your email and password. Your session lasts 8 hours.

| Role | Can do |
|---|---|
| Admin | Create projects, assign tasks, see the user list |
| Member | See projects, add tasks, change task status, write comments |
