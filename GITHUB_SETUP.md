# GitHub Setup Guide

This guide will help you upload your project to GitHub.

## Prerequisites

1. **Install Git** (if not already installed):
   - Download from: https://git-scm.com/download/win
   - Or use: `winget install Git.Git` in PowerShell (Windows 11)
   - Verify installation: Open a new terminal and run `git --version`

2. **Create a GitHub Account** (if you don't have one):
   - Go to: https://github.com
   - Sign up for a free account

## Step-by-Step Instructions

### Step 1: Initialize Git Repository

Open PowerShell or Command Prompt in your project directory and run:

```powershell
cd "C:\Users\jimmo\OneDrive\Desktop\V1.0"
git init
```

### Step 2: Configure Git (if first time)

Set your name and email (replace with your GitHub credentials):

```powershell
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

### Step 3: Add All Files

```powershell
git add .
```

This will add all files except those in `.gitignore` (like `node_modules/`, `.env`, etc.)

### Step 4: Create Initial Commit

```powershell
git commit -m "Initial commit: Kingdom Clash Web game"
```

### Step 5: Create Repository on GitHub

1. Go to https://github.com/new
2. Repository name: `kingdom-clash-web` (or your preferred name)
3. Description: "A fantasy tower defense game built with React, PixiJS, and Go"
4. Choose **Public** or **Private**
5. **DO NOT** initialize with README, .gitignore, or license (you already have these)
6. Click **Create repository**

### Step 6: Connect Local Repository to GitHub

After creating the repository, GitHub will show you commands. Use these (replace `YOUR_USERNAME` with your GitHub username):

```powershell
git remote add origin https://github.com/YOUR_USERNAME/kingdom-clash-web.git
git branch -M main
git push -u origin main
```

You'll be prompted for your GitHub username and password (or personal access token).

### Step 7: Set Up Authentication (if needed)

If you encounter authentication issues:

1. **Use Personal Access Token** (recommended):
   - Go to: https://github.com/settings/tokens
   - Click "Generate new token (classic)"
   - Select scopes: `repo` (full control of private repositories)
   - Copy the token
   - Use the token as your password when pushing

2. **Or use GitHub CLI**:
   ```powershell
   winget install GitHub.cli
   gh auth login
   ```

## Quick Command Reference

```powershell
# Initialize repository
git init

# Add all files
git add .

# Commit changes
git commit -m "Your commit message"

# Add remote (first time only)
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git

# Push to GitHub
git push -u origin main

# Check status
git status

# View remote
git remote -v
```

## Future Updates

After making changes to your code:

```powershell
git add .
git commit -m "Description of changes"
git push
```

## Troubleshooting

### "Git is not recognized"
- Install Git from https://git-scm.com/download/win
- Restart your terminal after installation

### "Authentication failed"
- Use a Personal Access Token instead of password
- Or set up SSH keys: https://docs.github.com/en/authentication/connecting-to-github-with-ssh

### "Repository already exists"
- If you accidentally initialized with files on GitHub, you can force push:
  ```powershell
  git push -u origin main --force
  ```
  ⚠️ **Warning**: Only use `--force` if you're sure you want to overwrite the remote repository

### Large Files
- Your `.gitignore` already excludes `node_modules/` and other large files
- If you have very large sprite files, consider using Git LFS:
  ```powershell
  git lfs install
  git lfs track "*.png"
  git add .gitattributes
  ```

## What Gets Uploaded

✅ **Included:**
- All source code (`.ts`, `.tsx`, `.go`, etc.)
- Configuration files (`package.json`, `go.mod`, etc.)
- Documentation (`.md` files)
- Sprite images (`.png` files)
- Docker files

❌ **Excluded** (via `.gitignore`):
- `node_modules/` - Dependencies (will be installed via `npm install`)
- `.env` files - Environment variables (use `ENV_TEMPLATE.txt` as reference)
- Build outputs (`dist/`, `build/`, `*.exe`)
- Log files
- Database files
- Editor configs (`.vscode/`, `.idea/`)

## Next Steps After Upload

1. **Add a License**: Consider adding a LICENSE file
2. **Set up GitHub Actions**: For CI/CD (optional)
3. **Add Topics**: On GitHub, add topics like `tower-defense`, `react`, `golang`, `pixijs`
4. **Create Releases**: Tag important versions
5. **Set up Branch Protection**: Protect your `main` branch (Settings → Branches)

---

**Need Help?** Check out:
- [Git Documentation](https://git-scm.com/doc)
- [GitHub Docs](https://docs.github.com)
- [GitHub Desktop](https://desktop.github.com/) - GUI alternative if you prefer

