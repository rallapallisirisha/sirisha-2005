# Git Commands to Upload FocusGuard to GitHub

Follow each step in order. Open Command Prompt (cmd) or PowerShell.

---

## Step 1: Go to your project folder

```cmd
cd C:\Users\WIN11\Desktop\html\js\FocusGuard\project1
```

---

## Step 2: Initialize git repository

```cmd
git init
```

---

## Step 3: Add all files

```cmd
git add .
```

---

## Step 4: Check what will be committed

```cmd
git status
```

---

## Step 5: Create first commit

```cmd
git commit -m "Initial commit: FocusGuard Chrome Extension"
```

---

## Step 6: Set the main branch

```cmd
git branch -M main
```

---

## Step 7: Connect to your GitHub repo

```cmd
git remote add origin https://github.com/rallapallisirisha/sirisha-2005.git
```

---

## Step 8: Pull remote first (if repo already has files)

```cmd
git pull origin main --allow-unrelated-histories
```

---

## Step 9: Push to GitHub

```cmd
git push -u origin main
```

---

## If You Get Errors

### Error: "remote origin already exists"
```cmd
git remote remove origin
git remote add origin https://github.com/rallapallisirisha/sirisha-2005.git
```

### Error: "authentication failed"
Go to https://github.com/settings/tokens
Click "Generate new token (classic)"
Give it name: "focusguard"
Check the "repo" box
Click "Generate token"
Copy the token
Use that token as your password when Git asks

### Error: "pull conflicts"
```cmd
git pull origin main --allow-unrelated-histories
git push -u origin main
```

---

## If Git Asks for Your Name and Email

Run these first, then retry:

```cmd
git config --global user.name "Sirisha Rallapalli"
git config --global user.email "your-email@gmail.com"
```

---

## Quick Copy-Paste (All Commands Together)

```cmd
cd C:\Users\WIN11\Desktop\html\js\FocusGuard\project1
git init
git add .
git status
git commit -m "Initial commit: FocusGuard Chrome Extension"
git branch -M main
git remote add origin https://github.com/rallapallisirisha/sirisha-2005.git
git pull origin main --allow-unrelated-histories
git push -u origin main
```
