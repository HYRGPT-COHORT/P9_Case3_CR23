export default class User {
    constructor(userId, name, email, password, profile, role) {
        this.userId = userId;
        this.name = name;
        this.email = email;
        this.password = password;
        this.profile = profile;
        this.role = role; 
    }
}