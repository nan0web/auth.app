/**
 * @docs
 * # React App Registry
 *
 * Центральний реєстр компонентів для інтеграції з усіма системами.
 *
 * ### Як використовувати
 * ```js
 * const components = createAppRegistry()
 * components.get("Auth.Username")?.()
 * components.get("Auth.LoginForm")?.()
 * ```
 */
export function createAppRegistry() {
	return {
		components: new Map([
			["Auth.Username", () => import("./auth/Username.jsx")],
			["Auth.Password", () => import("./auth/Password.jsx")],
			["Auth.RememberMe", () => import("./auth/RememberMe.jsx")],
		]),
		forms: new Map([
			["Auth.LoginForm", () => import("./auth/LoginForm.jsx")],
			["Auth.RegisterForm", () => import("./auth/RegisterForm.jsx")],
		]),
		/*
		 * Перевага: легко розширювати
		 * без зміни основної структури
		 */
		getComponent: (path) => {
			const entry = [
				...this.components.entries(),
				...this.forms.entries()
			].find(([key]) => key === path)

			return entry ? entry[1] : null
		}
	}
}
