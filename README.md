# QuickLink — DevOps & Cloud companion project

QuickLink is a small URL shortener that grows chapter by chapter in the Bangla ebook
**"DevOps ও Cloud: ফুলস্ট্যাক থেকে প্রোডাকশন"** (DevOps & Cloud: Fullstack to Production)
by Salman Rahman — [www.salmanrahman.com](https://www.salmanrahman.com).

It is deliberately small, but it has everything a real service needs to teach DevOps:
a database, a cache, a read-heavy load profile, health checks, metrics and zero-downtime deploys.

## Stack

Node.js 24 · Express 5 · PostgreSQL · Redis · Nginx · Docker Compose · GitHub Actions ·
Kubernetes (Gateway API, HPA) · Helm · Argo CD · Terraform · Ansible · Prometheus · k6

## Quick start

```sh
cp .env.example .env
docker compose up -d --build
docker compose run --rm migrate

curl -X POST localhost:8080/api/links \
  -H 'content-type: application/json' -d '{"url":"https://roadmap.sh/devops"}'
```

Run the API tests (needs Postgres and Redis on localhost):

```sh
cd api && npm ci && npm test
```

## Where each folder appears in the book

| Folder | Chapter |
|---|---|
| `api/`, `web/` | 1, 3 — the app and the Nginx reverse proxy |
| `scripts/` | 2, 4 — Bash backup with `set -euo pipefail`, Python health check |
| `compose.yaml`, `*/Dockerfile` | 5 — Docker and Compose |
| `.github/workflows/` | 6 — CI/CD with GitHub Actions |
| `k8s/` | 8 — Kubernetes Deployment, probes, HPA, Gateway API |
| `charts/`, `gitops/` | 9 — Helm and Argo CD |
| `infra/terraform/`, `infra/ansible/` | 10 — Infrastructure as Code |
| `monitoring/` | 11 — Prometheus scrape config and alert rules |
| `loadtest/` | 13 — k6 load test, plus the "Redis down" incident |

## What was verified

Tests, the Nginx proxy, the k6 load test, Prometheus queries, the Bash/Python scripts and the
Ansible playbook were run for real. Dockerfiles (hadolint), Compose (`docker compose config`),
workflows (actionlint) and Kubernetes manifests (kubeconform, Kubernetes 1.37) were validated
with linters. Terraform passed `fmt -check` only; it has not been applied to a real AWS account,
so start with `terraform plan`.

The image tag `3f9c2ab` in `k8s/` and `charts/` is an example — replace it with a real commit SHA
from your own CI build.
