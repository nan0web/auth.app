/**
 * @docs
 * # UI Components Registry
 *
 * Централізований реєстр компонентів для інтеграції з усіма системами.
 */
export default {
	/**
	 * Компоненти для конкретних полів
	 */
	components: new Map([
		['Auth.Username', () => import('./auth/Fields.js').then((m) => m.TextField)],
		['Auth.Password', () => import('./auth/Fields.js').then((m) => m.PasswordField)],
		['Auth.RememberMe', () => import('./auth/Fields.js').then((m) => m.CheckboxField)],
	]),

	/**
	 * Форми для збірки повноцінних інтерфейсів
	 */
	forms: new Map([['Auth.LoginForm', () => import('./auth/LoginForm.jsx')]]),

	/**
	 * Отримання компонента за шляхом
	 * @param {string} path - Наприклад "Auth.Username"
	 */
	getComponent: function (path) {
		const entry = [
			...Array.from(this.components.entries()),
			...Array.from(this.forms.entries()),
		].find(([key]) => key === path)

		return entry ? entry[1] : null
	},
}
