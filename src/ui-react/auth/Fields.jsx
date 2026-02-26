/**
 * @docs
 * # Form Fields
 *
 * Універсальні поля форми, що працюють з доменною моделлю.
 *
 * ### Особливості
 * - [x] Використовує метадані з Body
 * - [x] Автоматична валідація
 */
export function TextField({ name, value, onChange, errors, Body }) {
	const fieldConfig = Body[name] || {}
	const placeholder = fieldConfig.placeholder || `Enter ${name}`
	const label = fieldConfig.label || name.charAt(0).toUpperCase() + name.slice(1)

	return (
		<div className="field">
			<label htmlFor={name}>{label}</label>
			<input
				type="text"
				id={name}
				name={name}
				value={value}
				onChange={(e) => onChange(e.target.value)}
				placeholder={placeholder}
				className={errors?.[name] ? 'invalid' : ''}
				minLength={fieldConfig.minlength}
				maxLength={fieldConfig.maxlength}
			/>
			{errors?.[name] && (
				<span className="error">
					{Array.isArray(errors[name]) ? errors[name].join(', ') : errors[name]}
				</span>
			)}
			{fieldConfig.help && <small>{fieldConfig.help}</small>}
		</div>
	)
}

export function PasswordField({ name, value, onChange, errors, Body }) {
	const fieldConfig = Body[name] || {}
	const placeholder = fieldConfig.placeholder || 'Enter password'
	const label = fieldConfig.label || 'Password'

	return (
		<div className="field">
			<label htmlFor={name}>{label}</label>
			<input
				type="password"
				id={name}
				name={name}
				value={value}
				onChange={(e) => onChange(e.target.value)}
				placeholder={placeholder}
				className={errors?.[name] ? 'invalid' : ''}
				minLength={fieldConfig.minlength}
			/>
			{errors?.[name] && (
				<span className="error">
					{Array.isArray(errors[name]) ? errors[name].join(', ') : errors[name]}
				</span>
			)}
			{fieldConfig.help && <small>{fieldConfig.help}</small>}
		</div>
	)
}

export function CheckboxField({ name, value, onChange, Body }) {
	const fieldConfig = Body[name] || {}
	const label = fieldConfig.label || name.charAt(0).toUpperCase() + name.slice(1)

	return (
		<div className="field checkbox">
			<label>
				<input
					type="checkbox"
					name={name}
					checked={value}
					onChange={(e) => onChange(e.target.checked)}
				/>
				{label}
			</label>
			{fieldConfig.help && <small>{fieldConfig.help}</small>}
		</div>
	)
}
