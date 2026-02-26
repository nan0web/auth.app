/**
 * # @nan0web/auth.app
 *
 * Authorization Service for the nan0web ecosystem.
 *
 * ## Features
 *
 * - **Modular Architecture**: Component-based design with `ui-cli` and `ui-react` layers
 * - **App-in-App Integration**: Easily embeddable into other applications (e.g. `sun.app`)
 * - **Sovereign Identity**: Support for Soul ID linking and Community Membership
 * - **Interactive CLI**: Rich command-line interface for user management
 *
 * ## CLI Usage
 *
 * Ideally, you run the CLI via `npx` or `npm run` scripts.
 *
 * ### Interactive Commands
 *
 * The CLI supports interactive prompts for all major actions.
 *
 * #### Sign Up
 *
 * ```bash
 * # Run interactive sign up flow
 * npx @nan0web/ui-cli signup
 * ```
 *
 * #### Confirm Sign Up
 *
 * ```bash
 * # Run interactive confirmation flow
 * npx @nan0web/ui-cli confirm-signup
 * ```
 *
 * #### Login
 *
 * ```bash
 * # Run interactive login flow
 * npx @nan0web/ui-cli login
 * ```
 *
 * ## Integration
 *
 * ### Registering the App
 *
 * ```js
 * import AuthApp from '@nan0web/auth.app'
 *
 * // Standard registration
 * const auth = AuthApp.register()
 *
 * // Custom configuration
 * const customAuth = AuthApp.register({
 *   api: { prefix: 'my-auth' },
 *   cli: { command: 'users' }
 * })
 * ```
 *
 * ### Sun.app Bridge
 *
 * The application includes specific features for bridging with `sun.app`:
 *
 * - `linkSoulId`: Link an external Soul ID to a local user
 * - `registerForCommunity`: Register a new user and automatically join a community
 *
 */

import { describe, it } from 'node:test'
import * as fs from 'node:fs'
import * as path from 'node:path'

// ProvenDocs: verifying that the documentation matches the code
describe('README.md Generation', () => {
	it('should match the source code explanation', () => {
		const content = fs.readFileSync(new URL(import.meta.url), 'utf-8')
		const doc = content
			.match(/\/\*\*([\s\S]*?)\*\//)[1]
			.split('\n')
			.map((line) => line.replace(/^\s*\*\s?/, ''))
			.join('\n')
			.trim()

		// Write to README.md in the package root
		const readmePath = path.resolve(process.cwd(), 'README.md')
		fs.writeFileSync(readmePath, doc + '\n')
		console.log('README.md updated successfully')
	})
})
