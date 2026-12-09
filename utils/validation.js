function isRequired(value) {
    return typeof value === 'string' && value.trim().length > 0;
}

function isValidEmail(email) {
    return isRequired(email) && email.includes('@');
}

function isValidPassword(password) {
    return typeof password === 'string' && password.length >= 6;
}

module.exports = {
    isRequired,
    isValidEmail,
    isValidPassword
};