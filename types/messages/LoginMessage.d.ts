/**
 * @typedef {Object} LoginBody
 * @property {string} identifier - Username or email
 * @property {string} password - Password
 */
/**
 * LoginMessage - model for user login requests
 */
export default class LoginMessage extends InputMessage {
    /**
     * Creates an instance from input
     * @param {any} input - Input data
     * @return {LoginMessage}
     */
    static from(input: any): LoginMessage;
    constructor(input?: {});
    /** @type {LoginBody} */
    body: LoginBody;
    /**
     * Returns errors for each field
     * @returns {Array<string>}
     */
    get errors(): string[];
    get identifierLabel(): string;
    get identifierHelp(): string;
    get identifierPlaceholder(): string;
    get passwordLabel(): string;
    get passwordHelp(): string;
    get passwordType(): string;
}
export type LoginBody = {
    /**
     * - Username or email
     */
    identifier: string;
    /**
     * - Password
     */
    password: string;
};
import { InputMessage } from '@nan0web/co';
