"""Run Playwright against a temporary shop on the local academic databases."""

import os
import secrets
import socket
import subprocess
import sys
import time
from contextlib import ExitStack
from dataclasses import replace
from urllib.error import URLError
from urllib.request import urlopen

from backend.config.settings import ROOT, Settings
from backend.repositories.connections import connect
from backend.shop.auth import AuthRepository
from backend.shop.models import Registration


def start(stack, command, cwd, env, url):
    process = stack.enter_context(subprocess.Popen(command, cwd=cwd, env=env))
    stack.callback(process.terminate)
    for _ in range(100):
        if process.poll() is not None:
            raise RuntimeError(f"Could not start {command[0]}")
        try:
            with urlopen(url, timeout=1):
                return
        except URLError:
            time.sleep(0.15)
    raise RuntimeError(f"Timeout waiting for {url}")


def main():
    # Refuse to run mutating tests against an unrelated process already serving a test port.
    for port in (18080, 15173):
        with socket.socket() as probe:
            probe.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            probe.bind(("127.0.0.1", port))
    namespace = "smartcommerce_e2e_" + secrets.token_hex(8)
    settings = replace(Settings.from_env(), shop_database=namespace)
    frontend = ROOT / "frontend"
    with connect(settings) as db, ExitStack() as stack:
        def cleanup():
            with db.graph_session(write=True) as graph:
                graph.run(
                    "MATCH (n) WHERE n.namespace = $namespace AND (n:SCShopper OR n:SCOrder OR n:SCItem) DETACH DELETE n",
                    namespace=namespace,
                ).consume()
            db.mongo.drop_database(namespace)

        stack.callback(cleanup)
        auth = AuthRepository(db)
        api, site = "http://127.0.0.1:18080", "http://127.0.0.1:15173"
        env = dict(os.environ, SHOP_MONGO_DATABASE=namespace, CORS_ORIGINS=site,
                   PLAYWRIGHT_BASE_URL=site, SMARTCOMMERCE_PROXY=api)
        for role in ("admin", "customer"):
            account = Registration(name="Nexora " + role, email=role + "@example.test", password=secrets.token_urlsafe(24))
            auth.create(account, role, "C0001" if role == "customer" else None)
            env[f"PLAYWRIGHT_{role.upper()}_EMAIL"] = account.email
            env[f"PLAYWRIGHT_{role.upper()}_PASSWORD"] = account.password
        start(stack, [sys.executable, "-m", "uvicorn", "backend.main:app", "--port", "18080",
                      "--no-access-log"], ROOT, env, api + "/api/health")
        start(stack, ["node_modules/.bin/vite", "preview", "--port", "15173", "--strictPort",
                      "--host", "127.0.0.1"], frontend, env, site)
        subprocess.run(["npm", "run", "test:e2e", "--", *sys.argv[1:]], cwd=frontend, env=env, check=True)


if __name__ == "__main__":
    main()
