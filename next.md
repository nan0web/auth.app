# 🔐 auth.app — next.md

> **Версія**: 1.0.0
> **Дата**: 2026-02-25

---

## ✅ Завершено (2026-02-25)

### Стабілізація + deps upgrade

- [x] `@nan0web/auth-core` → `^1.1.2` (trailing slash fix, root path fix)
- [x] `@nan0web/auth-node` → `^1.1.1` (делегація до core, clean tarball)
- [x] TypeScript build — 0 помилок (WIP адаптери excluded)
- [x] `knip` — configured, clean
- [x] `test:all` конвеєр: test → test:docs → build → knip → audit
- [x] Скрипти: `pnpm play`, `pnpm cli`, `pnpm api`
- [x] 85/85 тестів pass

### Раніше завершено

- [x] Phase 1: Stabilization — 85/85 tests
- [x] Phase 2: Sun.app Integration — `linkSoulId`, `registerForCommunity`

---

## 🔴 Наступні кроки

### 1. API стабілізація

- `src/api/AuthAPI.js` — залежить від `@nan0web/http` (не в deps)
- `src/ui-api/main.js` — потребує рефакторингу
- Включити назад у `tsconfig.json` після фіксу

### 2. React UI

- `src/ui-react/` — WIP, missing JSX files (`RememberMe.jsx`, `RegisterForm.jsx`)
- Потребує інтеграцію з `@nan0web/ui-react` і `@nan0web/ui-core`
- Створити `ui-react/app.js` для реєстрації компонентів

### 3. Strategic SSO & OIDC (Future)

- Social Auth MVP (Google/Microsoft/Facebook)
- OIDC Layer (`/.well-known/openid-configuration`)

---

## 📊 Поточний стан

| Метрика     | Значення               |
| ----------- | ---------------------- |
| Тести       | ✅ 85/85 pass          |
| Build (tsc) | ✅ pass                |
| Knip        | ✅ pass                |
| Audit       | ✅ pass                |
| CLI         | ✅ завершено (v2.2.1)  |
| API         | 🟡 needs @nan0web/http |
| React UI    | 🔴 WIP                 |
