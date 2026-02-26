import { Logger } from "@nan0web/log"
import CommandParser from "@nan0web/ui-cli/CommandParser.js"
import CommandHelp from "@nan0web/ui-cli/CommandHelp.js"
import { AuthMessage } from "../app/messages/Root.js"
import App from "../app/main.js"

/**
 * @docs
 * # CLI Entry Point
 *
 * Точка входу для командного рядка.
 *
 * ### Приклад використання
 * ```bash
 * node main.js auth login --username=test --password=secret
 * ```
 */
export default async function main() {
	const parser = new CommandParser(AuthMessage)
	const help = new CommandHelp({
		name: "auth",
		help: AuthMessage.help,
		Body: AuthMessage.Body
	})

	const logger = new Logger(Logger.detectLevel(process.argv))
	const app = new App()

	try {
		// Перевіряємо --help
		if (process.argv.includes("--help")) {
			logger.info(help.generate())
			return
		}

		// Парсимо аргументи в доменне повідомлення
		const msg = parser.parse(process.argv.slice(2))

		// Виконуємо команду
		for await (const output of app.run(msg)) {
			output.isError
				? logger.error(output.content)
				: logger.info(output.content)
		}
	} catch (error) {
		logger.error(`Error: ${error.message}`)
		process.exit(1)
	}
}

// Для безпосереднього запуску
if (import.meta.url === `file://${process.argv[1]}`) {
	main().catch(console.error)
}
