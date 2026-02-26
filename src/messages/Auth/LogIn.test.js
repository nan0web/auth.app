import { describe, it } from "node:test"
import assert from "node:assert"
import LogIn, { LogInBody } from "./LogIn.js"

describe("LogInBody", () => {
	it("should create instance with default values", () => {
		const body = new LogInBody()
		assert.strictEqual(body.username, "")
		assert.strictEqual(body.password, "")
		assert.strictEqual(body.remember, false)
	})

	it("should validate username correctly", () => {
		const validUsername = LogInBody.username.validation("username")
		assert.strictEqual(validUsername, true)

		const shortUsername = LogInBody.username.validation("ab")
		assert.strictEqual(shortUsername, LogInBody.ERRORS.usernameMin)

		const invalidUsername = LogInBody.username.validation("user name")
		assert.strictEqual(invalidUsername, LogInBody.ERRORS.usernameOnly)

		assert.strictEqual(LogInBody.username.validation("user123"), true)
		assert.strictEqual(LogInBody.username.validation("user_name"), true)
		assert.strictEqual(LogInBody.username.validation("user-name"), true)
	})

	it("should validate password correctly", () => {
		const validPassword = LogInBody.password.validation("password123")
		assert.strictEqual(validPassword, true)

		const shortPassword = LogInBody.password.validation("12345")
		assert.deepStrictEqual(shortPassword, [LogInBody.ERRORS.passwordMin])

		const spacePassword = LogInBody.password.validation("pass word")
		assert.deepStrictEqual(spacePassword, [LogInBody.ERRORS.passwordOnly])

		const multipleErrors = LogInBody.password.validation("1 ")
		assert.deepStrictEqual(multipleErrors, [
			LogInBody.ERRORS.passwordMin,
			LogInBody.ERRORS.passwordOnly
		])
	})
})

describe("LogIn", () => {
	it("should create instance with default values", () => {
		const message = new LogIn()
		assert.ok(message.body instanceof LogInBody)
		assert.strictEqual(message.body.username, "")
		assert.strictEqual(message.body.password, "")
		assert.strictEqual(message.body.remember, false)
	})

	it("should create instance with provided values", () => {
		const message = new LogIn({
			body: {
				username: "testuser",
				password: "password123",
				remember: true
			}
		})
		assert.strictEqual(message.body.username, "testuser")
		assert.strictEqual(message.body.password, "password123")
		assert.strictEqual(message.body.remember, true)
	})

	it("should validate correctly with valid input", () => {
		const message = new LogIn({
			body: {
				username: "testuser",
				password: "password123"
			}
		})
		assert.ok(message.isValid)
	})

	it("should fail validation with empty username", () => {
		const message = new LogIn({
			body: {
				username: "",
				password: "password123"
			}
		})
		assert.ok(!message.isValid)
	})

	it("should fail validation with empty password", () => {
		const message = new LogIn({
			body: {
				username: "testuser",
				password: ""
			}
		})
		assert.ok(!message.isValid)
	})

	it("should have proper UI labels and placeholders", () => {
		assert.strictEqual(LogInBody.username.label, "Username")
		assert.strictEqual(LogInBody.username.placeholder, "username or email@example.com")
		assert.strictEqual(LogInBody.password.label, "Password")
	})

	it("from method should return same instance if already LogIn", () => {
		const original = new LogIn()
		const result = LogIn.from(original)
		assert.strictEqual(result, original)
	})

	it("from method should create new instance from plain object", () => {
		const input = {
			body: {
				username: "newuser",
				password: "newpassword"
			}
		}
		const result = new LogIn(input)
		assert.ok(result instanceof LogIn)
		assert.strictEqual(result.body.username, "newuser")
		assert.strictEqual(result.body.password, "newpassword")
	})

	it("should return errors for invalid fields", () => {
		const msg = new LogIn({ username: "ab", password: "12345" })
		const errors = msg.getErrors()
		assert.deepStrictEqual(errors, {
			username: ["Username must be at least 3 characters"],
			password: ["Password must be at least 6 characters"],
		})
	})

	it("should return empty errors for valid fields", () => {
		const body = new LogIn({ body: { username: "username", password: "123456" } })
		const errors = body.getErrors()
		assert.deepStrictEqual(errors, {})
	})
})
