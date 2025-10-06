const { safeClick, safeFill, safeLocator } = require('../utils/locatorHelper')
class applicationLogin {
    constructor(page){
        this.page = page,
        this.username = 'standard_user',
        this.password = 'secret_sauce'
    }
    async goto () {
        await this.page.goto('https://www.saucedemo.com/')
    }
    async login (){
        await safeFill(this.page, "#user-name", this.username, "username field");
        await safeFill(this.page, "#passwor", this.password, "password field");
        await safeClick(this.page, "#login-butto", "login button");
    }
}

module.exports = applicationLogin;