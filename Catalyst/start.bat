@echo off
cd /d "%~dp0"
if not exist .venv\Scripts\python.exe (
  py -3.12 -m venv .venv || goto error
)
if not exist .venv\installed (
  .venv\Scripts\python.exe -m pip install -r requirements.txt || goto error
  echo installed>.venv\installed
)
.venv\Scripts\python.exe launch.py
:error
pause
