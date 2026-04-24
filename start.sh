#!/usr/bin/env bash

set -e

ROOT="$(cd "$(dirname "$0")" && pwd)"
BACKEND="$ROOT/backend"
FRONTEND="$ROOT/frontend"

# Couleurs
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
CYAN='\033[0;36m'
NC='\033[0m'

log()  { echo -e "${GREEN}[✔]${NC} $1"; }
info() { echo -e "${CYAN}[…]${NC} $1"; }
warn() { echo -e "${YELLOW}[!]${NC} $1"; }
err()  { echo -e "${RED}[✘]${NC} $1"; exit 1; }

cleanup() {
    echo ""
    warn "Arrêt de l'application..."
    kill "$PID_BACKEND" "$PID_QUEUE" "$PID_FRONTEND" 2>/dev/null || true
    log "Application arrêtée."
}
trap cleanup EXIT INT TERM

# ── Vérifications des dépendances ──────────────────────────────────────────────
info "Vérification des dépendances..."
command -v php  >/dev/null 2>&1 || err "PHP n'est pas installé."
command -v composer >/dev/null 2>&1 || err "Composer n'est pas installé."
command -v node >/dev/null 2>&1 || err "Node.js n'est pas installé."
command -v npm  >/dev/null 2>&1 || err "npm n'est pas installé."
log "Dépendances OK."

# ── Backend ────────────────────────────────────────────────────────────────────
info "Préparation du backend..."
cd "$BACKEND"

[ ! -f .env ] && cp .env.example .env && warn ".env créé depuis .env.example — configurez DB_* si besoin."

if [ ! -d vendor ]; then
    info "Installation des dépendances PHP..."
    composer install --no-interaction --quiet
    log "Dépendances PHP installées."
fi

php artisan key:generate --no-interaction --quiet 2>/dev/null || true

info "Migration + seed de la base de données..."
php artisan migrate --seed --force --no-interaction 2>&1 | grep -E "(Migrating|Seeding|Done|ERROR)" || true
log "Base de données prête."

php artisan storage:link --quiet 2>/dev/null || true

# ── Frontend ───────────────────────────────────────────────────────────────────
info "Préparation du frontend..."
cd "$FRONTEND"

if [ ! -d node_modules ]; then
    info "Installation des dépendances npm..."
    npm install --silent
    log "Dépendances npm installées."
fi

# ── Lancement des processus ────────────────────────────────────────────────────
echo ""
echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${CYAN}   Lancement de l'application Détection de Plagiat  ${NC}"
echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"

cd "$BACKEND"
info "Démarrage du serveur Laravel (port 8000)..."
php artisan serve --host=127.0.0.1 --port=8000 > /tmp/plagiat_backend.log 2>&1 &
PID_BACKEND=$!

info "Démarrage du worker de queue..."
php artisan queue:work --sleep=3 --tries=3 > /tmp/plagiat_queue.log 2>&1 &
PID_QUEUE=$!

cd "$FRONTEND"
info "Démarrage du serveur React (port 5173)..."
npm run dev > /tmp/plagiat_frontend.log 2>&1 &
PID_FRONTEND=$!

# Attendre que les serveurs soient prêts
sleep 3

echo ""
log "Backend API  → http://localhost:8000/api"
log "Frontend     → http://localhost:5173"
log "Logs backend → /tmp/plagiat_backend.log"
log "Logs queue   → /tmp/plagiat_queue.log"
log "Logs front   → /tmp/plagiat_frontend.log"
echo ""
echo -e "${YELLOW}Comptes de test :${NC}"
echo "  DA            → da@test.com        / password"
echo "  Coordonnateur → coord@test.com     / password"
echo "  Étudiant      → etudiant@test.com  / password"
echo ""
echo -e "${YELLOW}Appuyez sur Ctrl+C pour arrêter.${NC}"
echo ""

# Garder le script actif et surveiller les processus
while true; do
    if ! kill -0 "$PID_BACKEND" 2>/dev/null; then
        err "Le serveur backend s'est arrêté. Consultez /tmp/plagiat_backend.log"
    fi
    if ! kill -0 "$PID_FRONTEND" 2>/dev/null; then
        err "Le serveur frontend s'est arrêté. Consultez /tmp/plagiat_frontend.log"
    fi
    sleep 5
done
