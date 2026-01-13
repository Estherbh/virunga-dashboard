# 🔧 Solution au problème Pydantic Core

## Problème
```
ModuleNotFoundError: No module named 'pydantic_core._pydantic_core'
```

Ce problème survient souvent avec Python 3.14 sur Windows car `pydantic_core` nécessite une compilation C qui peut échouer.

---

## ✅ Solution rapide

### Option 1 : Script automatique (RECOMMANDÉ)

**PowerShell :**
```powershell
.\fix-pydantic.ps1
```

**Ou Batch :**
```cmd
fix-pydantic.bat
```

### Option 2 : Commandes manuelles

Dans votre terminal backend (avec venv activé) :

```powershell
cd "C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed\backend"
.\venv\Scripts\Activate.ps1

# Désinstaller pydantic
pip uninstall -y pydantic pydantic-core pydantic-settings

# Mettre à jour pip, wheel et setuptools
pip install --upgrade pip wheel setuptools

# Réinstaller pydantic sans cache
pip install --no-cache-dir pydantic==2.5.3
pip install --no-cache-dir pydantic-core
pip install --no-cache-dir pydantic-settings==2.1.0

# Tester
python -c "import pydantic; import pydantic_core; print('✅ OK!')"
```

---

## 🔄 Si le problème persiste

### Solution alternative : Réinstaller toutes les dépendances

```powershell
cd "C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed\backend"
.\venv\Scripts\Activate.ps1

# Réinstaller toutes les dépendances avec force
pip install --force-reinstall --no-cache-dir -r requirements.txt
```

### Solution ultime : Recréer l'environnement virtuel

```powershell
cd "C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed\backend"

# Supprimer l'ancien venv
Remove-Item -Recurse -Force venv

# Créer un nouveau venv
python -m venv venv

# Activer
.\venv\Scripts\Activate.ps1

# Installer les dépendances
pip install --upgrade pip wheel setuptools
pip install -r requirements.txt
```

---

## ✅ Vérification

Après la correction, testez :

```powershell
# Test 1 : Import
python -c "import pydantic; import pydantic_core; print('✅ OK!')"

# Test 2 : Initialisation DB
python -c "from app.core.database import init_db; init_db(); print('✅ DB OK!')"

# Test 3 : Démarrer le serveur
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

---

## 📝 Notes

- Python 3.14 est très récent, certaines bibliothèques peuvent avoir des problèmes de compatibilité
- Si le problème persiste, envisagez d'utiliser Python 3.11 ou 3.12 qui sont plus stables
- Le mode `--no-cache-dir` force la réinstallation complète sans utiliser le cache pip

---

## 🚀 Après correction

Une fois le problème résolu, vous pouvez démarrer le backend normalement :

```powershell
cd "C:\EPx\Mnb\appli optimise\virunga-dashboard-fixed\backend"
.\venv\Scripts\Activate.ps1
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
