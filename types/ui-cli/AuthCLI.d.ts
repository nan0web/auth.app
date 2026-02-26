/**
 * CLI UI for authentication using @nan0web/ui-cli
 *
 * Usage:
 * const cli = new AuthCLI({ db });
 * await cli.signup();
 */
export default class AuthCLI {
    constructor({ db, tokenManager, logger, tokenRotationRegistry }: {
        db: any;
        tokenManager: any;
        logger: any;
        tokenRotationRegistry: any;
    });
    db: any;
    app: AuthApp;
    adapter: CLIInputAdapter;
    logger: any;
    /**
     * Requests registration data through structured form
     */
    signup(): Promise<any>;
    /**
     * Creates field definitions for registration form
     * @private
     */
    private _createSignupFields;
    /**
     * Validates individual field
     * @param {string} name - Field name
     * @param {string} value - Field value
     * @private
     */
    private _validateFieldValue;
    /**
     * Full form validation
     * @param {Object} state - Form data
     * @private
     */
    private _validateForm;
    /**
     * Updates form state
     * @param {Object} state - Current state
     * @param {Object} newData - New data
     * @private
     */
    private _setData;
    /**
     * Processes messages from application and displays them in terminal
     * @param {string} action - Action name
     * @param {Object} input - Input data
     * @returns {Promise<Object>} Execution result
     */
    processMessages(action: string, input: any): Promise<any>;
    /**
     * Displays message in terminal
     * @param {Object} message - Message object with isError, isInfo, isSuccess properties and content array
     * @private
     */
    private _renderMessage;
}
import AuthApp from '../AuthApp.js';
import { CLIInputAdapter } from '@nan0web/ui-cli';
