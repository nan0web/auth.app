import { describe, it } from "node:test"
import assert from "node:assert"
import { AuthMessage, AuthSchema } from "./Root.js"
import LoginMessage from "./LogIn.js"

describe("AuthSchema", () => {
	it("should create instance with default values", () => {
		const schema = new AuthSchema()
		assert.strictEqual(schema.debug, false)
	})

	it("should create instance with custom values", () => {
		const schema = new AuthSchema({ debug: true })
		assert.strictEqual(schema.debug, true)
	})
})

describe("AuthMessage", () => {
	it("should create instance with default values", () => {
		const message = new AuthMessage()
		assert.ok(message.body instanceof AuthSchema)
		assert.strictEqual(message.body.debug, false)
	})

	it("should have proper static properties", () => {
		assert.strictEqual(AuthMessage.name, "auth")
		assert.strictEqual(AuthMessage.help, "User authentication commands")
		assert.ok(AuthMessage.Children.length === 1)
		assert.ok(AuthMessage.Children.[])
	})
})
