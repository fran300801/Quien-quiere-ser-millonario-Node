const bcrypt = require('bcrypt');
const { faker, fakerES } = require('@faker-js/faker');

const genUsers = async (ctos = 1) => {

    let usersGen = []
    for(let i = 1; i <= ctos; i++) {
        const password = await bcrypt.hash('1234', 10);
        //const password = '1234';
        let u = 
            {
            // dni: fakerES.string.uuid(),
            // dni: generarDNI(),
            // tfno: generarTelefono(),
            nombre: fakerES.person.fullName(),
            email: fakerES.internet.email(),
            pass: password,
            rol: false,
            // edad: faker.number.int({ min: 18, max: 80 }),
            // createdAt: new Date(),
            // updatedAt: new Date()
            }

            usersGen.push(u)
    }

    const passwordAdmin = await bcrypt.hash('admin1234', 10);

    usersGen.push({
        nombre: 'Administrador',
        email: 'admin@admin.com',
        pass: passwordAdmin,
        rol: true
    });

    return Promise.all(usersGen);
}

module.exports = {
    genUsers
}