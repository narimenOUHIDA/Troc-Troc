import argon2 from "argon2";

const newPassword = "0000";

const hash = await argon2.hash(newPassword);

console.log(hash);


// 3 | Narimen   | ouhida       | narimen@oclock.com 
// mot de pase : 1234

// 1 | Dupont    | Alice        | alice@example.com 
// mot de passe : 0000