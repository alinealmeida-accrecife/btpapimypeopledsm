const sapCfAxios = require('sap-cf-axios').default
const DSMDB = sapCfAxios('DsmDb')
const BTPUSERS = sapCfAxios('BtpUsers')
const MYPEOPLE = sapCfAxios('MyPeople')

const env = process.env

module.exports = {
    checkUserOnMyPeople: async userName => {
        try {
            if (userName.includes("%")) {
                const result = await MYPEOPLE({
                    method: "POST",
                    url: "/http/getInfo/mypeople",
                    headers: {
                        "content-type": "application/json"
                    },
                    data: {
                        "token": userName
                    },
                    xsrfHeaderName: "x-csrf-token",
                })
                if (result) {
                    return result.data
                } else {
                    return ""
                }
            } else {
                const result = await MYPEOPLE({
                    method: "POST",
                    url: "/http/getInfo/mypeople",
                    headers: {
                        "content-type": "application/json"
                    },
                    data: {
                        "userName": userName
                    },
                    xsrfHeaderName: "x-csrf-token",
                })
                if (result) {
                    return result.data
                } else {
                    return ""
                }
            }

        } catch (err) {
            throw {way : 'Get User From MyPeople', error : err}
        }
    },
    checkUserOnBTP: async userName => {
        try {
            const result = await BTPUSERS({
                method: "GET",
                url: `/Users?filter=userName+eq+%22${userName.toLowerCase()}%22`
            })

            if (result) {
                return result.data.resources[0]
            } else {
                return ""
            }
        } catch (err) {
            throw {way : 'Get User From BTP', error : err}
        }
    },
    createUserOnBTP: async userData => {
        userData.origin = env.originKey

        try {
            const result = await BTPUSERS({
                method: "POST",
                url: "/Users",
                data: userData
            })
            if (result) {
                return result.data
            } else {
                return ""
            }
        } catch (err) {
            throw {way : 'Create User', error : err}
        }

    },
    getRoles: async () => {
        try {
            const aRoles = await DSMDB({
                method: "GET",
                url: "/dsm/Roles"
            })
            if (aRoles) {
                return aRoles.data
            } else {
                return ""
            }
        } catch (err) {
            throw {way : 'Get Roles', error : err}
        }
    },
    updateRolesFromMyPeopleToBTP: async (btpUser, userMypeopleRoles, roles, way) => {
        if (way === 1) {
            const rolesToAdd = roles.filter(role => {
                return userMypeopleRoles.some(link => link.PROFILE === role.mypeople)
            })
            if (rolesToAdd.length > 0) {
                var oSend = {
                    origin: env.originKey,
                    type: "USER",
                    value: btpUser.id
                }
                var aPromises = []
                rolesToAdd.forEach(role => {
                    aPromises.push(new Promise(async (res, rej) => {
                        let results = await BTPUSERS({
                            method: "POST",
                            url: `/Groups/${role.BTP}/members`,
                            data: oSend
                        });
                        res(results)
                    }))
                })
                try {
                    const result = await Promise.all(aPromises)
                    return result
                } catch (err) {
                    console.log(err)
                    throw (err)
                }
            }
        } else {
            try {
                const rolesToAdd = roles.filter(role => {
                    return userMypeopleRoles.some(link => link.PROFILE === role.mypeople)
                })
                if (rolesToAdd.length > 0) {
                    var oSend = {
                        origin: env.originKey,
                        type: "USER",
                        value: btpUser.id
                    }

                    var rolesToRemove = roles.filter(role => {
                        var btpRole = btpUser.groups.find(myData => myData.value === role.BTP)
                        if(btpRole){
                            return userMypeopleRoles.some(data => data.PROFILE !== role.mypeople && role.BTP === btpRole.value)
                        }
                    })

                    var rolesRemove = rolesToRemove.filter( role => rolesToAdd.some(data => role.BTP !== data.BTP))

                    try {
                        var aPromises = []
                        rolesToAdd.forEach(role => {
                            aPromises.push(new Promise(async (res, rej) => {
                                try {
                                    let results = await BTPUSERS({
                                        method: "POST",
                                        url: `/Groups/${role.BTP}/members`,
                                        data: oSend
                                    });
                                    res(results)
                                } catch (err) {
                                    res(err)
                                }
                            }))
                        })
                        if (rolesRemove.length) {
                            rolesRemove.forEach(role => {
                                aPromises.push(new Promise(async (res, rej) => {
                                    try {
                                        let results = await BTPUSERS({
                                            method: "DELETE",
                                            url: `/Groups/${role.BTP}/members/${btpUser.id}`,
                                            data: oSend
                                        });
                                        res(results)
                                    } catch (err) {
                                        res(err)
                                    }
                                }))
                            })
                        }
                        const result = await Promise.all(aPromises)
                        return result
                    } catch (err) {
                        console.log(err)
                        throw err
                    }
                } else {
                    return { data: 'NAR' }
                }
            } catch (err) {
                console.log(err)
                throw err
            }
        }
    },

    saveOrUpdateOnHana: async (userData, way) => {
        console.log(userData)
        if (way === 1) {
            try {

                const value = await DSMDB({
                    method: "POST",
                    url: "/dsm/Visibility",
                    data: userData
                })
                if (value.data) {
                    return value.data
                }
            } catch (err) {
               throw {way : 'Create Visibility 1', error : err}
            }
        } else {

            try {
                const value = await DSMDB({
                    method: "PUT",
                    url: `/dsm/Visibility(userName='${userData.userName}',creationDate=${userData.creationDate},creationTime=${userData.creationTime})`,
                    data: userData
                })
                if (value.data) {
                    return value.data
                }
            } catch (err) {
                throw {way : 'Create Visibility 2', error : err}
            }
        }
    },
    getVisibilyData: async () => {
        try {
            const value = await DSMDB({
                method: "GET",
                url: "/dsm/Visibility"
            })
            if (value.data) {
                return value.data
            }
        } catch (err) {
            throw {way : 'Get Visibility', error : err}
        }
    },
    getUserFromVisility: async (email) => {
        try {
            const value = await DSMDB({
                method: "GET",
                url: `/dsm/Visibility?$filter=email eq '${email}'`
            })
            if (value.data) {
                return value.data
            }
        } catch (err) {
            throw {way : 'Get User Visibility', error : err}
        }
    },
    formatarData: (objetoData) => {
        // Obtém os componentes da data
        const ano = objetoData.getFullYear();
        const mes = String(objetoData.getMonth() + 1).padStart(2, '0'); // Adiciona zero à esquerda, se necessário
        const dia = String(objetoData.getDate()).padStart(2, '0'); // Adiciona zero à esquerda, se necessário

        // Concatena os componentes para formar a string no formato desejado
        const dataFormatada = `${ano}-${mes}-${dia}`;

        return dataFormatada;
    },

    formatarHoras: (data) => {
        // Obtém os componentes de horas, minutos e segundos

        // Obtém a hora, minuto e segundo da data fornecida
        var hora = data.getUTCHours();
        var minuto = data.getUTCMinutes();
        var segundo = data.getUTCSeconds();

        // Formata a hora, minuto e segundo para dois dígitos

        hora = hora < 10 ? '0' + hora : hora;
        if (hora === '00') {
            hora = (parseInt(hora) + 24 - 3)
        } else if (hora === '01') {
            hora = (parseInt(hora) + 24 - 3)
        } else if (hora === '02') {
            hora = (parseInt(hora) + 24 - 3)
        } else {
            hora = (parseInt(hora) - 3)
        }
        hora = hora < 10 ? '0' + hora : hora;
        minuto = minuto < 10 ? '0' + minuto : minuto;
        segundo = segundo < 10 ? '0' + segundo : segundo;

        // Concatena os componentes para formar a string no formato desejado
        const horasFormatadas = `${hora}:${minuto}:${segundo}`;

        return horasFormatadas;
    },

    checkUserOnZTable: (user) => {

    }

}