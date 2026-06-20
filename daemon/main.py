import uvicorn
import os
import sys

# Ensure current daemon folder path is added to PYTHONPATH
sys.path.append(os.path.join(os.path.dirname(__file__)))

if __name__ == "__main__":
    uvicorn.run("app.main:app", host="127.0.0.1", port=4949, reload=True)
