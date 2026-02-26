import { useState, useEffect } from 'react'
import { TextField, PasswordField, CheckboxField } from './Fields.js'
import { LogIn } from '../app/messages/Auth/LogIn.js'

/**
 * @docs
 * # LoginForm
 *
 * Форма входу, що повністю інтегрована з доменною моделлю.
 *
 * ### Особливості
 * - [x] Використовує реальну модель Body
 * - [x] Динамічно формується на основі метаданих Body
 */
export default function LoginForm({ onSubmit }) {
	const [username, setUsername] = useState("")
	const [password, setPassword] = useState("")
	const [remember, setRemember] = useState(false)
	const [errors, setErrors] = useState({})

	// Отримуємо метадані з доменної моделі
	const { Body } = LogIn

	// Автоматична валідація
	useEffect(() => {
		const body = new Body({ username, password, remember })
		const msg = new LogIn({ body })

		setErrors(msg.getErrors())
	}, [username, password])

	const handleSubmit = (e) => {
		e.preventDefault()

		if (Object.keys(errors).length > 0) {
			return
		}

		onSubmit({ username, password, remember })
	}

	return (
		<form onSubmit={handleSubmit} className="login-form">
			<TextField
				name="username"
				value={username}
				onChange={setUsername}
				errors={errors}
				Body={Body}
			/>

			<PasswordField
				name="password"
				value={password}
				onChange={setPassword}
				errors={errors}
				Body={Body}
			/>

			<CheckboxField
				name="remember"
				value={remember}
				onChange={setRemember}
				Body={Body}
			/>

			<button
				type="submit"
				disabled={Object.keys(errors).length > 0}
			>
				{Body.name === "login" ? "Log In" : "Continue"}
			</button>
		</form>
	)
}
