/**
 * @docs
 * ## UsernameField
 *
 * Поле для введення імені користувача з валідацією.
 *
 * ### Вимоги до вводу
 * - Мінімум 3 символи
 * - Лише латинські літери, цифри, підкреслення та тире
 */
export default function UsernameField({ value, onChange, errors }) {
	return (
		<div className="field">
			<label htmlFor="username">Username</label>
			<input
				type="text"
				id="username"
				value={value}
				onChange={e => onChange(e.target.value)}
				className={errors?.username ? "invalid" : ""}
				placeholder="your_username"
				autoComplete="username"
			/>
			{errors?.username && (
				<span className="error">{errors.username}</span>
			)}
			<small>3+ characters, latin only, no spaces</small>
		</div>
	)
}
