export default class SignUpMessage extends InputMessage {
    static from(input: any): SignUpMessage;
    constructor(input?: {});
    /** @type {Object} */
    body: any;
    get isValid(): any;
    get errors(): (string | (string | {
        min: number;
    })[])[];
    get emailLabel(): string;
    get emailHelp(): string;
    get emailPlaceholder(): string;
    get emailType(): string;
    get passwordLabel(): string;
    get passwordHelp(): string;
    get passwordType(): string;
    get usernameLabel(): string;
    get usernameHelp(): string;
    get usernameMinLength(): number;
}
import { InputMessage } from '@nan0web/co';
