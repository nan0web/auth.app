import Message from "@nan0web/co"

export class LogInBody {
	static ERRORS = {
		usernameMin: "Username must be at least 3 characters",
		usernameOnly: "Username must contain only letters, numbers, underscores or dashes",
		passwordMin: "Password must be at least 6 characters",
		passwordOnly: "Password cannot have spaces",
	}
	static username = {
		minlength: 3,
		label: "Username",
		help: "Username or email (identifier)",
		placeholder: "username or email@example.com",
		type: "text",
		/** @param {string} username @returns {string | true} */
		validation: (username) => {
			if (username.length < LogInBody.username.minlength) {
				return LogInBody.ERRORS.usernameMin
			}
			if (!/^[a-zA-Z0-9_-]+$/.test(username)) {
				return LogInBody.ERRORS.usernameOnly
			}
			return true
		}
	}
	/** @type {string} */
	username = ""

	static password = {
		label: "Password",
		help: "Your password",
		type: "password",
		/** @param {string} password @returns {string[] | true} */
		validation: (password) => {
			const errors = []
			if (password.length < 6) {
				errors.push(LogInBody.ERRORS.passwordMin)
			}
			if (/\s+/.test(password)) {
				errors.push(LogInBody.ERRORS.passwordOnly)
			}
			return errors.length ? errors : true
		}
	}
	/** @type {string} */
	password = ""

	/** @type {boolean} */
	remember = false

	/**
	 *
	 * @param {Partial<LogInBody>} input
	 */
	constructor(input = {}) {
		const {
			username = this.username,
			password = this.password,
			remember = this.remember,
		} = input
		this.username = String(username)
		this.password = String(password)
		this.remember = Boolean(remember)
	}
}

export default class LogIn extends Message {
	static Body = LogInBody
	/** @type {LogInBody} */
	body

	static name = "login"
	static help = "Sign in to your account"

	constructor(input = {}) {
		super(input)
		this.body = new LogInBody(input.body)
	}
}
