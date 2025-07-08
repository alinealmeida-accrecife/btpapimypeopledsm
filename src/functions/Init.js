const apiFunctions = require("./Function")

module.exports = {
    initWay: async (userName) => {
        // start - My People 2.0
        var getBrand = (array) => {
            const brandsSet = new Set();
            //var sArray = ""
            array.forEach((line, i) => {
                //if (i === 0) {
                //   sArray = `${line}`
                //} else {
                //    sArray = `${sArray},${line}`
                //}
                // if (i === array.length - 1) {
                //    sArray = `${sArray},${line}`
                //}
                brandsSet.add(line);
            })
            //return sArray
            return Array.from(brandsSet).join(',');
        }
        
        var getDealers = (array) => {
            const dealersSet = new Set();

            array.forEach((item) => {
                item.OICdetails.forEach((dealer) => {
                    dealersSet.add(dealer.SINCOM);
                });
            });
            return Array.from(dealersSet).join(',');

        }
        // End - My People 2.0
        try {
            const myPeopleData = await apiFunctions.checkUserOnMyPeople(userName)
            console.log(myPeopleData)
            if (myPeopleData.Response.STATUS !== 'SUCCESS' || myPeopleData === "") {
                throw ({ data: myPeopleData.Response, code: 400 })
            }
            if (userName.includes("%")) {
                userName = myPeopleData.Response.User.Attributes.USERNAME
            }
            const btpUser = await apiFunctions.checkUserOnBTP(userName)
            console.log(btpUser)
            if (btpUser === undefined) {
                var oCopy = myPeopleData.Response.User.Attributes
                var oSend = {}
                // start - My People 2.0
                var oOIcs = myPeopleData.Response.User.OICs
                // End - My People 2.0
                oSend.userName = oCopy.USERNAME
                oSend.name = {
                    familyName: oCopy.LASTNAME,
                    givenName: oCopy.FIRSTNAME
                }
                oSend.emails = [
                    {
                        type: "string",
                        value: oCopy.EMAIL,
                        primary: true
                    }
                ]
                oSend.active = true
                oSend.verified = true

                const userCreated = await apiFunctions.createUserOnBTP(oSend)
                // console.log(userCreated)
                // if (!userCreated.userName) {
                //     if(userCreated.message.replace(/[^0-9]/g,"") === "409"){
                //         var nRetur = {
                //             code : userCreated.message.replace(/[^0-9]/g, ""),
                //             message : `Ha ocurrido un error al intentar procesar su solicitud.
                //                        Por favor, verifique con el administrador MyPeople de su concesionario que el email configurado para su usuario sea correcto y no esté siendo utilizado por otro usuario. 
                //                        Si el problema persiste, póngase en contacto con mesa de ayuda. 
                //                        Muchas gracias.`
                //         }

                //     }else{
                //         var nRetur = {
                //             code : userCreated.message.replace(/[^0-9]/g, ""),
                //             message : userCreated.message
                //         }
                //     }
                //     return nRetur
                // }
                const roles = await apiFunctions.getRoles()
                console.log(roles)
                if (!roles.value) {
                    throw (`Nenhuma role cadastrada na tabela Z.`)
                }
                const updated = await apiFunctions.updateRolesFromMyPeopleToBTP(userCreated, myPeopleData.Response.User.Applications, roles.value, 1)
                console.log(updated)
                if (!updated) {
                    throw (updated)
                }
                var oValue = myPeopleData.Response.User.Applications[0]
                var oDate = new Date()
                var oData = {
                    userName: oCopy.USERNAME,
                    creationDate: apiFunctions.formatarData(oDate),
                    creationTime: apiFunctions.formatarHoras(oDate),
                    email: oCopy.EMAIL,
                    firstName: oCopy.FIRSTNAME,
                    lastName: oCopy.LASTNAME,
                    userType: oValue.APPLICATION.split('.')[1] === 'HQ' ? 1 : 2,
                    profile: oValue.PROFILE,
                    // start - My People 2.0
                    //dealer: oCopy.MAINSINCOM ? oCopy.MAINSINCOM : "",
                    dealer: (() => {
                        if (oCopy.USERTYPE === "DEALER") {
                            return oOIcs.length > 0 && oOIcs[0].OICdetails.length > 0
                                ? getDealers(oOIcs)
                                : (oCopy.MAINSINCOM || "");
                        } else {
                            return oCopy.MAINSINCOM || "";
                        }
                    })(),
                    // end - My People 2.0
                    brand: oCopy.USERTYPE !== "DEALER" ? getBrand(oValue.HQATTRIBUTES.BRANDS) : "",
                    lastDateCheck: apiFunctions.formatarData(oDate),
                    lastTimeCheck: apiFunctions.formatarHoras(oDate),
                }
                const sender = await apiFunctions.saveOrUpdateOnHana(oData, 1)
                console.log(sender)
                if (!sender) {
                    throw (sender)
                }
                return { data: sender, code: 200 }
            } else {
                var oCopy = myPeopleData.Response.User.Attributes
                // start - My People 2.0
                var oOIcs = myPeopleData.Response.User.OICs
                // end - My People 2.0
                const roles = await apiFunctions.getRoles()
                if (!roles.value) {
                    throw (`Nenhuma Role Cadastrada na Tabela Z.`)
                }
                const updated = await apiFunctions.updateRolesFromMyPeopleToBTP(btpUser, myPeopleData.Response.User.Applications, roles.value, 2)
                if (updated.data === "NAR") {
                    var aData = await apiFunctions.getUserFromVisility(oCopy.EMAIL)
                    if (aData.value.length > 0) {
                        var iIndex = aData.value.length - 1
                        var oData = aData.value[iIndex]
                        var oDate = new Date()
                        oData.lastDateCheck = apiFunctions.formatarData(oDate)
                        oData.lastTimeCheck = apiFunctions.formatarHoras(oDate)

                        const sender = await apiFunctions.saveOrUpdateOnHana(oData, 2)
                        if (!sender) {
                            throw (sender)
                        }
                        return { data: sender, code: 200 }
                    } else {
                        var oValue = myPeopleData.Response.User.Applications[0]
                        var oDate = new Date()
                        var oData = {
                            userName: oCopy.USERNAME,
                            creationDate: apiFunctions.formatarData(oDate),
                            creationTime: apiFunctions.formatarHoras(oDate),
                            email: String(oCopy.EMAIL).toLowerCase(),
                            firstName: oCopy.FIRSTNAME,
                            lastName: oCopy.LASTNAME,
                            userType: oCopy.USERTYPE === 'DEALER' ? 2 : 1,
                            profile: oValue.PROFILE,
                            // start - My People 2.0
                            //dealer: oCopy.MAINSINCOM ? oCopy.MAINSINCOM : "",
                            dealer: (() => {
                                if (oCopy.USERTYPE === "DEALER") {
                                    return oOIcs.length > 0 && oOIcs[0].OICdetails.length > 0
                                        ? getDealers(oOIcs)
                                        : (oCopy.MAINSINCOM || "");
                                } else {
                                    return oCopy.MAINSINCOM || "";
                                }
                            })(),
                            // end - My People 2.0
                            brand: oCopy.USERTYPE !== "DEALER" ? getBrand(oValue.HQATTRIBUTES.BRANDS) : "",
                            lastDateCheck: apiFunctions.formatarData(oDate),
                            lastTimeCheck: apiFunctions.formatarHoras(oDate),
                        }
                        const sender = await apiFunctions.saveOrUpdateOnHana(oData, 1)
                        if (!sender) {
                            throw (sender)
                        }
                        return { data: sender, code: 200 }
                    }
                } else {
                    var oValue = myPeopleData.Response.User.Applications[0]
                    var oDate = new Date()
                    var oData = {
                        userName: oCopy.USERNAME,
                        creationDate: apiFunctions.formatarData(oDate),
                        creationTime: apiFunctions.formatarHoras(oDate),
                        email: String(oCopy.EMAIL).toLowerCase(),
                        firstName: oCopy.FIRSTNAME,
                        lastName: oCopy.LASTNAME,
                        userType: oCopy.USERTYPE === 'DEALER' ? 2 : 1,
                        profile: oValue.PROFILE,
                        // start - My People 2.0
                        //dealer: oCopy.MAINSINCOM ? oCopy.MAINSINCOM : "",
                        dealer: (() => {
                            if (oCopy.USERTYPE === "DEALER") {
                                return oOIcs.length > 0 && oOIcs[0].OICdetails.length > 0
                                    ? getDealers(oOIcs)
                                    : (oCopy.MAINSINCOM || "");
                            } else {
                                return oCopy.MAINSINCOM || "";
                            }
                        })(),
                        // end - My People 2.0
                        brand: oCopy.USERTYPE !== "DEALER" ? getBrand(oValue.HQATTRIBUTES.BRANDS) : "",
                        lastDateCheck: apiFunctions.formatarData(oDate),
                        lastTimeCheck: apiFunctions.formatarHoras(oDate),
                    }
                    const sender = await apiFunctions.saveOrUpdateOnHana(oData, 1)
                    if (!sender) {
                        throw (sender)
                    }
                    return { data: sender, code: 200 }
                }
            }
        } catch (err) {
            if (err.way === 'Create User') {
                if (err.error.message.replace(/[^0-9]/g, "") === "409") {
                    var nRetur = {
                        code: err.error.message.replace(/[^0-9]/g, ""),
                        message: `Ha ocurrido un error al intentar procesar su solicitud.
                                   Por favor, verifique con el administrador MyPeople de su concesionario que el email configurado para su usuario sea correcto y no esté siendo utilizado por otro usuario. 
                                   Si el problema persiste, póngase en contacto con mesa de ayuda. 
                                   Muchas gracias.`
                    }

                } else {
                    var nRetur = {
                        code: err.error.message.replace(/[^0-9]/g, ""),
                        message: err.error.message
                    }
                }
            }

            return nRetur
        }
    }
}