import { App, OutputMessage } from '@nan0web/co'
import { Membership } from '@nan0web/auth-core'
import { Logger } from '@nan0web/log'
import {
	SignUpMessage,
	ConfirmSignUpMessage,
	LoginMessage,
	UpdateInfoMessage,
} from './messages/index.js'

/**
 * AuthApp - Authentication system core, integrated with existing infrastructure
 *
 * This agnostic core can work in Web, CLI, API, and test environments.
 * It uses your existing AuthDB, TokenManager, etc. classes without HTTP dependency.
 */
export default class AuthApp extends App {
	/**
	 * @param {Object} options - Configuration options
	 * @param {Object} options.db - Database instance
	 * @param {Object} options.tokenManager - Token manager instance
	 * @param {Object} [options.logger] - Logger instance
	 * @param {Object} [options.tokenRotationRegistry] - Token rotation registry instance
	 * @param {Object} [options.config] - Additional configuration
	 */
	constructor({ db, tokenManager, logger, tokenRotationRegistry, config }) {
		super()
		this.#db = db
		this.#tokenManager = tokenManager
		this.#logger = logger
		this.#tokenRotationRegistry = tokenRotationRegistry
		this.#config = config || {}
		this.#limiter = { tryAttempt: () => true } // Rate limiter mock
	}

	/** @type {Object} */
	#db

	/** @type {Object} */
	#tokenManager

	/** @type {Object} */
	#logger

	/** @type {Object} */
	#tokenRotationRegistry

	/** @type {Object} */
	#config

	/** @type {Object} */
	#limiter

	/** @returns {Logger} */
	get logger() {
		return this.#logger
	}

	/**
	 * Initializes the core and registers actions
	 */
	async init() {
		this.#logger?.debug('AuthApp initializing')

		this.on('user:created', (ctx) => {
			this.#logger?.info('User created:', ctx.data.email)
		})

		this.on('user:confirmed', (ctx) => {
			this.#logger?.info('User confirmed:', ctx.data.user?.email)
		})

		this.on('user:logged-in', (ctx) => {
			this.#logger?.info('User logged in:', ctx.data.user?.email)
		})
	}

	/**
	 * Registers a new user using existing classes
	 * @param {SignUpMessage} input - Sign up message with email, username and password
	 * @yields {OutputMessage} Registration result messages
	 */
	async *signUp(input) {
		const message = SignUpMessage.from(input)

		this.#logger?.debug('Sign-up attempt', message.body.email)

		if (!message.isValid) {
			this.#logger?.warn('Sign-up validation failed', message.body.email)
			yield new OutputMessage({
				error: new Error('Sign-up validation failed'),
				body: message.errors,
			})
			return
		}

		try {
			// Use AuthDB to check if user exists
			const existingUser = await this.#db.getUser(message.body.username)
			if (existingUser) {
				this.logger?.debug('Signup failed: User already exists:', message.body.username)
				yield new OutputMessage(new Error('User already exists'))
				return
			}

			const user = await this.#db.createUser(message)
			this.emit('user:created', { email: user.email || message.body.email, user })

			// Use TokenManager to generate code
			const verificationCode = this.#tokenManager
				.getShortHash(Math.random().toString())
				.substring(0, 6)
				.toUpperCase()

			// Save code through AuthDB
			await this.#db.saveVerificationCode(user.email || message.body.email, verificationCode)

			yield new OutputMessage([
				'Registration successful',
				'Check your email to confirm registration',
			])

			this.#logger?.info('Sign-up success', user.email || message.body.email)
		} catch (error) {
			this.logger?.error('Sign-up error', error)
			yield new OutputMessage(new Error('Registration failed'))
		}
	}

	/**
	 * Confirms registration using existing services
	 * @param {ConfirmSignUpMessage} input - Confirmation message with contact and code
	 * @yields {OutputMessage} Confirmation result messages
	 */
	async *confirmSignUp(input) {
		const message = ConfirmSignUpMessage.from(input)

		this.#logger?.debug('Handling confirm signup for:', message.body.contact)

		const user = await this.#db.getUserByEmail(message.body.contact)
		if (!user) {
			this.logger?.debug('Signup confirmation failed: User not found:', message.body.contact)
			yield new OutputMessage(new Error('User not found'))
			return
		}

		if (user.verified) {
			this.#logger?.debug(
				'Signup confirmation failed: User already verified:',
				message.body.contact,
			)
			yield new OutputMessage(new Error('User already verified'))
			return
		}

		if (user.verificationCode !== message.body.code) {
			this.logger?.debug(
				'Signup confirmation failed: Invalid verification code for:',
				message.body.contact,
			)
			yield new OutputMessage(new Error('Invalid confirmation code'))
			return
		}

		// Update user through AuthDB
		user.verified = true
		user.verificationCode = null
		user.updatedAt = new Date()
		await this.#db.saveUser(user)

		// Use TokenManager to generate tokens
		const tokenPair = this.#tokenManager.createTokenPair(user.name)
		await this.#db.updateTokens(user.name, tokenPair)
		this.#tokenRotationRegistry.registerToken(tokenPair.refreshToken, user.name)

		this.#logger?.info('User account verified:', user.name)

		yield new OutputMessage(['Account verified successfully', 'You are now part of our community'])

		// Optionally return tokens if UI needs them
		yield new OutputMessage({
			type: OutputMessage.TYPES.SUCCESS,
			body: {
				message: 'Token generated',
				accessToken: tokenPair.accessToken,
				refreshToken: tokenPair.refreshToken,
			},
		})
	}

	/**
	 * User login
	 * @param {LoginMessage} input - Login message with identifier and password
	 * @yields {OutputMessage} Login result messages
	 */
	async *login(input) {
		const message = LoginMessage.from(input)
		this.#logger?.debug('Handling signin for:', message.body.identifier)

		const user = await this.#db.getUser(message.body.identifier)
		if (!user) {
			this.logger?.debug('Signin failed: User not found:', message.body.identifier)
			yield new OutputMessage(new Error('Invalid credentials'))
			return
		}

		if (!user.verified) {
			this.logger?.debug('Signin failed: Account not verified:', message.body.identifier)
			yield new OutputMessage(new Error('Account not verified'))
			return
		}

		// Hash password as in AuthServer
		const inputPasswordHash = this.getShortHash(message.body.password)
		if (user.passwordHash !== inputPasswordHash) {
			this.logger?.debug('Signin failed: Invalid password for user:', message.body.identifier)
			yield new OutputMessage(new Error('Invalid credentials'))
			return
		}

		const tokenPair = this.#tokenManager.createTokenPair(user.name)
		await this.#db.updateTokens(user.name, tokenPair)
		this.#tokenRotationRegistry.registerToken(tokenPair.refreshToken, user.name)
		await this.#tokenRotationRegistry.save() // Save changes

		this.#logger?.info('User signin successful:', user.name)

		yield new OutputMessage({
			content: ['Welcome!', 'You have been successfully logged in'],
		})

		// Return tokens
		yield new OutputMessage({
			type: OutputMessage.TYPES.SUCCESS,
			body: {
				message: 'Token generated',
				accessToken: tokenPair.accessToken,
				refreshToken: tokenPair.refreshToken,
			},
		})
	}

	/**
	 * Forgot password - sends reset code
	 * @param {{ body: { username: string } }} input - Input with username
	 * @yields {OutputMessage} Forgot password result message
	 */
	async *forgotPassword(input) {
		const { username } = input.body
		this.#logger?.debug('Handling forgot password for:', username)

		const user = await this.#db.getUser(username)
		if (!user) {
			this.logger?.debug('Forgot password failed: User not found:', username)
			yield new OutputMessage(new Error('User not found'))
			return
		}

		// Generate reset code
		const resetCode = this.#tokenManager
			.getShortHash(Math.random().toString())
			.substring(0, 6)
			.toUpperCase()

		user.resetCode = resetCode
		user.updatedAt = new Date()
		await this.#db.saveUser(user)

		this.#logger?.info('Password reset code sent for user:', username)

		yield new OutputMessage({
			content: ['Password reset code sent'],
		})
	}

	/**
	 * Reset password with code
	 * @param {{ body: { username: string, code: string, password: string } }} input - Input with username, code and new password
	 * @yields {OutputMessage} Reset password result messages
	 */
	async *resetPassword(input) {
		const { username, code, password } = input.body
		this.#logger?.debug('Handling password reset for:', username)

		const user = await this.#db.getUser(username)
		if (!user) {
			this.logger?.debug('Password reset failed: User not found:', username)
			yield new OutputMessage(new Error('User not found'))
			return
		}

		if (user.resetCode !== code) {
			this.logger?.debug('Password reset failed: Invalid reset code for user:', username)
			yield new OutputMessage(new Error('Invalid reset code'))
			return
		}

		user.passwordHash = this.getShortHash(password)
		user.resetCode = null
		user.updatedAt = new Date()

		await this.#db.saveUser(user)
		this.#logger?.info('Password reset successful for user:', username)

		if (this.#config?.clearTokensOnPasswordReset) {
			await this.#db.clearTokens(user.name)
			this.#tokenRotationRegistry.clearUserTokens(user.name)
			this.#logger?.debug('Previous tokens cleared for user:', username)
		}

		const tokenPair = this.#tokenManager.createTokenPair(username)
		await this.#db.updateTokens(username, tokenPair)
		this.#tokenRotationRegistry.registerToken(tokenPair.refreshToken, username)
		await this.#tokenRotationRegistry.save() // Save changes

		yield new OutputMessage({
			content: ['Password reset successful'],
		})

		// Return new tokens
		yield new OutputMessage({
			type: OutputMessage.TYPES.SUCCESS,
			body: {
				message: 'New token generated',
				accessToken: tokenPair.accessToken,
				refreshToken: tokenPair.refreshToken,
			},
		})
	}

	/**
	 * Updates user information
	 * @param {UpdateInfoMessage} input - Update info message with user data and authorization header
	 * @yields {OutputMessage} Update info result message
	 */
	async *updateInfo(input) {
		const message = UpdateInfoMessage.from(input)
		const user = await this.authenticate(message.head.authorization)

		if (!user || user.name !== message.body.username) {
			yield new OutputMessage(new Error('Unauthorized'))
			return
		}

		// Update user
		Object.assign(user, message.body)
		user.updatedAt = new Date()

		await this.#db.saveUser(user)
		this.#logger?.info('User info updated:', user.name)

		yield new OutputMessage('User information updated')
	}

	/**
	 * Authenticates user by token
	 * @param {string} token - Authorization token
	 * @returns {Promise<Object|null>} User object or null if authentication fails
	 */
	async authenticate(token) {
		if (!token) return null

		const authToken = token.replace(/^Bearer\s+/, '')
		if (this.#db.auth) {
			return await this.#db.auth(authToken)
		}
		return null
	}

	/**
	 * Hashes a value (as in AuthServer)
	 * @param {string} value - Value to hash
	 * @returns {string} Short hash of the value
	 */
	getShortHash(value) {
		return this.#tokenManager.getShortHash(value)
	}

	/**
	 * Refreshes user access token
	 * @param {{ body: { refreshToken: string } }} input - Input with refresh token
	 * @yields {OutputMessage} Refresh token result messages
	 */
	async *refreshToken(input) {
		const { refreshToken } = input.body
		this.#logger?.debug('Handling token refresh')

		// Check if refresh token exists and is valid
		const username = this.#tokenRotationRegistry.validateToken(refreshToken)
		if (!username) {
			this.logger?.debug('Token refresh failed: Invalid refresh token')
			yield new OutputMessage(new Error('Invalid refresh token'))
			return
		}

		// Get user from database
		const user = await this.#db.getUser(username)
		if (!user) {
			this.logger?.debug('Token refresh failed: User not found:', username)
			yield new OutputMessage(new Error('User not found'))
			return
		}

		// Create new token pair
		const tokenPair = this.#tokenManager.createTokenPair(username)

		// Update tokens in database
		await this.#db.updateTokens(username, tokenPair)

		// Register new refresh token
		this.#tokenRotationRegistry.registerToken(tokenPair.refreshToken, username)

		// Revoke old refresh token
		this.#tokenRotationRegistry.revokeToken(refreshToken)

		// Save registry changes
		await this.#tokenRotationRegistry.save()

		this.#logger?.info('Token refresh successful for user:', username)

		// Return new tokens
		yield new OutputMessage({
			type: OutputMessage.TYPES.SUCCESS,
			body: {
				message: 'Token refreshed',
				accessToken: tokenPair.accessToken,
				refreshToken: tokenPair.refreshToken,
			},
		})
	}
	/**
	 * Links a sovereign Soul ID to an existing user account.
	 * @param {{ body: { username: string, soulId: string } }} input
	 * @yields {OutputMessage} Link result
	 */
	async *linkSoulId(input) {
		const { username, soulId } = input.body
		this.#logger?.debug('Linking Soul ID to user:', username)

		const user = await this.#db.getUser(username)
		if (!user) {
			yield new OutputMessage(new Error('User not found'))
			return
		}

		user.soulId = soulId
		user.updatedAt = new Date()
		await this.#db.saveUser(user)

		this.#logger?.info('Soul ID linked:', username, '→', soulId)
		yield new OutputMessage({ content: ['Soul ID linked successfully'] })
	}

	/**
	 * Registers a new user with community membership.
	 * @param {Object} input - SignUpMessage + soulId + membership config
	 * @yields {OutputMessage} Registration result
	 */
	async *registerForCommunity(input) {
		// 1. Standard signUp flow
		let userCreated = false
		for await (const output of this.signUp(input)) {
			// Check if signup successful
			if (output.isError) {
				yield output
				return // Abort if signup failed
			}
			// Look for success signal (e.g. 'Registration successful')
			if (output.content && output.content.includes('Registration successful')) {
				userCreated = true
			}
			yield output // Forward output
		}

		if (!userCreated) return

		// 2. Create Membership and link Soul ID
		const { username, soulId } = input.body
		// Wait a bit or assume user is in DB immediately (DB is usually sync or fast enough locally)
		const user = await this.#db.getUser(username)

		if (user) {
			try {
				const membership = Membership.from(user)
				// Default to 'seeker' (user) role for new registrations
				membership.join('willni', 'user', new Set(['r', 'w']), {
					dailyCoins: 100n, // Use BigInt for coins
					registeredAt: new Date().toISOString(),
				})

				// Link Soul ID
				if (soulId) {
					user.soulId = soulId
				}

				// Merge membership data back to user object before saving
				Object.assign(user, membership.toObject())

				await this.#db.saveUser(user)
				this.#logger?.info('Community membership created for:', username)

				yield new OutputMessage({
					content: ['Community membership activated'],
				})
			} catch (e) {
				this.#logger?.error('Failed to create membership:', e)
				// Don't fail the whole registration, just log? Or yield error?
				yield new OutputMessage(new Error('Membership creation failed'))
			}
		}
	}
}
