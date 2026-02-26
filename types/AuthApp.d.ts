/**
 * AuthApp - Authentication system core, integrated with existing infrastructure
 *
 * This agnostic core can work in Web, CLI, API, and test environments.
 * It uses your existing AuthDB, TokenManager, etc. classes without HTTP dependency.
 */
export default class AuthApp extends App {
    constructor({ db, tokenManager, logger, tokenRotationRegistry, config }: {
        db: any;
        tokenManager: any;
        logger: any;
        tokenRotationRegistry: any;
        config: any;
    });
    db: any;
    tokenManager: any;
    logger: any;
    tokenRotationRegistry: any;
    config: any;
    limiter: {
        tryAttempt: () => boolean;
    };
    /**
     * Initializes the core and registers actions
     */
    init(): Promise<void>;
    /**
     * Registers a new user using existing classes
     */
    signUp(input: any, context: any): AsyncGenerator<OutputMessage, void, unknown>;
    /**
     * Confirms registration using existing services
     */
    confirmSignUp(input: any, context: any): AsyncGenerator<OutputMessage, void, unknown>;
    /**
     * User login
     */
    login(input: any, context: any): AsyncGenerator<OutputMessage, void, unknown>;
    /**
     * Forgot password - sends reset code
     */
    forgotPassword(input: any, context: any): AsyncGenerator<OutputMessage, void, unknown>;
    /**
     * Reset password with code
     */
    resetPassword(input: any, context: any): AsyncGenerator<OutputMessage, void, unknown>;
    /**
     * Updates user information
     */
    updateInfo(input: any, context: any): AsyncGenerator<OutputMessage, void, unknown>;
    /**
     * Authenticates user by token
     */
    authenticate(token: any): Promise<any>;
    /**
     * Hashes a value (as in AuthServer)
     */
    getShortHash(value: any): any;
}
import { App } from '@nan0web/co';
import { OutputMessage } from '@nan0web/co';
