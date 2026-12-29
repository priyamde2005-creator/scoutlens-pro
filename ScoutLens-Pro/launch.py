import socket
import threading
import time
import webbrowser
import uvicorn


def open_site():
    for _ in range(100):
        try:
            with socket.create_connection(("127.0.0.1", 8000), timeout=0.25):
                webbrowser.open("http://127.0.0.1:8000")
                return
        except OSError:
            time.sleep(0.25)


if __name__ == "__main__":
    threading.Thread(target=open_site, daemon=True).start()
    uvicorn.run("backend.main:app", host="127.0.0.1", port=8000)
