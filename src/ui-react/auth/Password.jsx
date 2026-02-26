/**
 * @docs
 * ## PasswordField
 *
 * Input для пароля з валідацією.
 *
 * Автоматично показує помилку коли:
 * - довжина менше 6 символів
 */
export default function PasswordField({ value, onChange, errors }) {
	return (
		<div className="field">
			<label htmlFor="password">Password</label>
			<input
				type="password"
				id="password"
				value={value}
				onChange={e => onChange(e.target.value)}
				className={errors?.password ? "invalid" : ""}
			/>
			{errors?.password && (
				<span className="error">{errors.password}</span>
			)}
		</div>
	)
}
