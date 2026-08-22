import os
import sys
import subprocess

# Ensure backend root is on sys.path
backend_dir = os.path.dirname(os.path.abspath(__file__))
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

# Auto-detect .venv site-packages if running with system/global python
venv_dir = os.path.join(backend_dir, ".venv")
venv_site_packages = os.path.join(venv_dir, "Lib", "site-packages")
if os.path.exists(venv_site_packages) and venv_site_packages not in sys.path:
    sys.path.insert(0, venv_site_packages)

# Ensure uvicorn is importable; if not, re-execute with .venv python
try:
    import uvicorn
except ImportError:
    venv_python = os.path.join(venv_dir, "Scripts", "python.exe")
    if os.path.exists(venv_python) and sys.executable != venv_python:
        sys.exit(subprocess.call([venv_python] + sys.argv))
    else:
        print("[ERROR] uvicorn is not installed. Please install requirements:")
        print("        pip install -r requirements.txt")
        sys.exit(1)

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8000))
    print(f"[START] Starting GlobeTrotter Backend API on http://localhost:{port}")
    print(f"[DOCS] Swagger Docs available at http://localhost:{port}/docs")
    uvicorn.run("app.main:app", host="0.0.0.0", port=port, reload=True)
