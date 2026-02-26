/**
 * # Messages
 * 
 * This package contains message classes that define the structure and validation of different types of communications.
 * 
 * ## Classes
 * 
 * ### AuthorizedMessage
 * Base class for messages that require authorization. Contains an authorization header.
 * 
 * ### RegistrationMessage
 * Message for user registration requests. Validates username and password requirements.
 * 
 * ### UpdateInfoMessage
 * Message for updating user information. Extends AuthorizedMessage to include authorization requirements.
 * 
 * ## Usage
 * 
 * Each message class can be instantiated with an input object and provides validation methods:
 * 
 * ```js
 * const registration = new RegistrationMessage({
 *   body: {
 *     username: "testuser",
 *     password: "password123"
 *   }
 * })
 * 
 * if (registration.isUsernameValid && registration.isPasswordValid) {
 *   // Process valid registration
 * }
 * ```
 */